// Generate narration chapter by chapter, each chapter in SMALL TAKES (≤ ~380 chars / 3 lines, the Jordanian primer before each),
// then cut each take into per-line clips: ElevenLabs character timings, snapped to real pauses (silencedetect) so no cut lands inside a word.
// --chunk=500 → bigger takes · --reuse → re-cut saved takes for 0 credits
// Usage:
//   npm run voice:chapters -- --chapters=c1            test one chapter (saves out/ep<N>/voice/c1.mp3 to listen)
//   npm run voice:chapters -- --chapters=all           every chapter (needs a full render afterwards)
//   npm run voice:chapters -- --lines=c7-11 --fit    redo single lines: same voice, primer and cleanup as the chapter;
//                                                    --fit keeps the old length, so nothing else in the episode moves
//   --preset=B (default from presets.mjs) · --seed=1234 (same seed = same performance style)
//   --tone="calm, mysterious documentary narrator"   one tone for this run (v3 audio tag)
//   config/voice.json → chapterTones: {"c0": "mysterious, low", "c9": "serious"}   tone per chapter
import {pickEpisode, epOut} from './lib/episode.mjs';
import {lufs} from './lib/audio.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync, spawnSync} from 'node:child_process';
import {tts, forSpeech, forPace, voiceConfig} from './lib/eleven.mjs';
import {PRESETS, DEFAULT_PRESET} from './lib/presets.mjs';

const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}`))?.split('=')[1];
const EPI = pickEpisode();
const EP = EPI.id;
const VDIR = `${epOut(EPI)}/voice`;   // e.g. out/ep3/voice/c0.mp3 (listen) · work/ = temp files
const presetName = arg('preset') ?? DEFAULT_PRESET;
const preset = PRESETS[presetName];
const SEED = Number(arg('seed') ?? 4242);
const manifestPath = `episodes/${EP}/manifest.json`;
const m = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const save = () => fs.writeFileSync(manifestPath, JSON.stringify(m, null, 2) + '\n');
const pubDir = `public/episodes/${EP}/audio`;
fs.mkdirSync(`${pubDir}/raw`, {recursive: true});
fs.mkdirSync(`${VDIR}/work`, {recursive: true});

// One chain for the whole chapter (no per-line loudnorm), then one static gain → identical tone for every line.
const CLEAN = process.argv.find((a) => a.startsWith('--clean='))?.split('=')[1] ?? voiceConfig.cleanup ?? 'A';
const CHAIN = (voiceConfig.cleanupChains?.[CLEAN] ?? voiceConfig.cleanupChain).replace(/,?loudnorm=[^,]*/, '');
const TARGET_LUFS = -16;

const all = m.scenes.flatMap((s) => s.lines.map((l) => ({scene: s, line: l, ch: l.id.split('-')[0]})));
const chapters = [...new Set(all.map((x) => x.ch))];
const onlyLines = arg('lines')?.split(',').filter(Boolean);
const FIT = process.argv.includes('--fit');
const missing = (onlyLines ?? []).filter((id) => !all.some((x) => x.line.id === id));
if (missing.length) { console.log(`Unknown line(s): ${missing.join(', ')}`); process.exit(1); }
const want = onlyLines ? onlyLines : arg('chapters') === 'all' ? chapters : (arg('chapters') ?? '').split(',').filter(Boolean);
if (!want.length) { console.log(`Pick chapters: --chapters=c1  or  --chapters=all   (${chapters.join(' ')})`); process.exit(1); }

const sh = (cmd, args) => execFileSync(cmd, args, {stdio: ['ignore', 'pipe', 'pipe']}).toString();
const measureLufs = lufs;

/** Locate each line's characters inside the alignment, return [firstCharIdx, lastCharIdx] per line.
 *  Matches on letters only (ignores spaces/punctuation), because ElevenLabs may normalise "…", commas or spaces. */
const isLetter = (c) => /[\p{L}\p{N}]/u.test(c);
function locate(chars, lines, skip = '') {
  const map = [];
  let flat = '';
  chars.forEach((c, k) => { if (isLetter(c)) { flat += c; map.push(k); } });
  const letters = (t) => [...t].filter(isLetter).join('');
  let cursor = 0;
  if (skip) { const tail = letters(skip).slice(-10); const k = flat.indexOf(tail); if (k >= 0) cursor = k + tail.length; }  // start after the primer
  return lines.map((t) => {
    const probe = letters(t);
    let i = flat.indexOf(probe, cursor);
    if (i < 0) i = flat.indexOf(probe.slice(0, 10), cursor); // tolerate tiny differences
    if (i < 0) throw new Error(`Could not find line in alignment: ${t.slice(0, 30)}…`);
    const e = Math.min(i + probe.length - 1, map.length - 1);
    cursor = e + 1;
    return [map[i], map[e]];
  });
}

// Real pauses in a take (ffmpeg silencedetect) → cut points are snapped into them, so no cut lands inside a word
// even when ElevenLabs' timestamps are a bit off (eleven_v4).
function silenceList(file) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'silencedetect=noise=-38dB:d=0.12', '-f', 'null', '-'], {encoding: 'utf8'}).stderr ?? '';
  const list = []; let s0 = null;
  for (const line of r.split('\n')) {
    const a = line.match(/silence_start: ([\d.]+)/); if (a) s0 = Number(a[1]);
    const b = line.match(/silence_end: ([\d.]+)/); if (b && s0 !== null) { list.push([s0, Number(b[1])]); s0 = null; }
  }
  return list;
}
// nearest pause to t (within ±win s): its middle; else t
const snap = (sil, t, win = 0.45) => {
  let best = null;
  for (const [a, b] of sil) {
    const mid = (a + b) / 2, d = t < a ? a - t : t > b ? t - b : 0;
    if (d <= win && (!best || d < best.d)) best = {d, mid: Math.min(Math.max(mid, a + 0.04), b - 0.04)};
  }
  return best ? best.mid : t;
};
// first pause that starts after t (end of the last spoken word) → cut there (drops any extra speech after the line)
const pauseAfter = (sil, t) => sil.find(([a]) => a >= t - 0.15);

// Split a chapter into small takes (≤ ~380 chars, ≤ 3 lines): long takes are where repeats and drift happen.
const MAX_CHARS = Number(arg('chunk') ?? 380);
function chunksOf(items, spoken) {
  const out = []; let cur = [];
  items.forEach((it, i) => {
    const len = cur.reduce((n, j) => n + spoken[j].length, 0);
    if (cur.length && (len + spoken[i].length > MAX_CHARS || cur.length >= 3)) { out.push(cur); cur = []; }
    cur.push(i);
  });
  if (cur.length) out.push(cur);
  return out;
}

// loudness of the first/last 60 ms of a clip: speech there means the cut landed inside a word
function edgeLevels(file) {
  const raw = spawnSync('ffmpeg', ['-v', 'error', '-i', file, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], {maxBuffer: 1 << 28}).stdout;
  const n = raw.length >> 1, w = 960, skip = 160;
  const db = (from, to) => { let e = 0; for (let i = from; i < to; i++) { const v = raw.readInt16LE(i * 2) / 32768; e += v * v; } return 10 * Math.log10(e / Math.max(1, to - from) + 1e-12); };
  return {head: db(skip, Math.min(n, skip + w)), tail: db(Math.max(0, n - skip - w), Math.max(0, n - skip))};
}
const cutWarnings = [];
let used = 0;
for (const ch of want) {
  const items = all.filter((x) => (onlyLines ? x.line.id : x.ch) === ch);
  const spokenAll = items.map((x) => forPace(forSpeech(x.line.text)));
  const tone = arg('tone') ?? voiceConfig.chapterTones?.[ch.split('-')[0]];
  const ACCENT = 'Jordanian (Ammani) Levantine Arabic accent, consistent throughout';
  const usedTone = tone ?? voiceConfig.defaultTone ?? 'conversational, medium pace';
  // v3 handles an English audio tag; eleven_v4's timestamps count the tag as if it were spoken and shift every cut
  // (seen in ep2: ~4 s of the take assigned to tag text) → for v4 the Jordanian primer alone holds the accent.
  const tag = preset.model === 'eleven_v3' || process.argv.includes('--tag') ? `[${ACCENT}, ${usedTone}]` : '';
  // Accent primer (cut out later): Jordanian marker words first, so the model locks the dialect. Before EVERY take.
  const primer = process.argv.includes('--noprimer') ? '' : (voiceConfig.primer ?? '');
  const lead = primer ? `${primer}\n\n` : '';
  const parts = chunksOf(items, spokenAll);
  console.log(`\n🎙  ${ch}: ${items.length} lines in ${parts.length} small takes (preset ${presetName}, seed ${SEED}${tone ? `, tone: ${tone}` : ''})`);
  const chapterParts = [];
  for (const [k, idx] of parts.entries()) {
    const spoken = idx.map((i) => spokenAll[i]);
    const body = spoken.join('\n\n');
    const text = tag ? `${tag} ${lead}${body}` : `${lead}${body}`;
    const rawTake = `${pubDir}/raw/${ch}_${k + 1}_take.mp3`;
    const alFile = rawTake.replace(/\.mp3$/, '.alignment.json');
    // --reuse: re-cut the saved take without calling ElevenLabs again (0 credits)
    const reuse = process.argv.includes('--reuse') && fs.existsSync(rawTake) && fs.existsSync(alFile);
    const r = reuse ? {audio: fs.readFileSync(rawTake), alignment: JSON.parse(fs.readFileSync(alFile, 'utf8'))}
                    : await tts(text, {model: preset.model, settings: preset.settings, seed: SEED});
    if (!reuse) { used += text.length; fs.writeFileSync(rawTake, r.audio); fs.writeFileSync(alFile, JSON.stringify(r.alignment)); }
    const al = r.alignment;
    const cleanTake = `${VDIR}/work/${ch}_${k + 1}_clean.wav`;
    sh('ffmpeg', ['-v', 'error', '-y', '-i', rawTake, '-af', CHAIN, '-ar', '44100', cleanTake]);
    const gain = TARGET_LUFS - measureLufs(cleanTake);
    const levelled = `${VDIR}/work/${ch}_${k + 1}_level.wav`;
    sh('ffmpeg', ['-v', 'error', '-y', '-i', cleanTake, '-af', `volume=${gain.toFixed(2)}dB,alimiter=limit=0.89`, levelled]);
    const sil = silenceList(levelled);
    const st = al.character_start_times_seconds, en = al.character_end_times_seconds;
    const spans = locate(al.characters, spoken, primer);
    let partStart = null, partEnd = null;
    spans.forEach(([a, b], j) => {
      const {scene, line} = items[idx[j]];
      const prevEnd = j > 0 ? en[spans[j - 1][1]] : null;
      const nextStart = j < spans.length - 1 ? st[spans[j + 1][0]] : null;
      let from = prevEnd !== null ? snap(sil, (prevEnd + st[a]) / 2) : snap(sil, st[a] - 0.12, 0.5);
      let to;
      if (nextStart !== null) to = snap(sil, (en[b] + nextStart) / 2);
      else { const p = pauseAfter(sil, en[b]); to = p ? Math.min(p[0] + 0.25, p[1]) : en[b] + 0.3; }
      from = Math.max(0, Math.min(from, st[a] - 0.02));
      if (partStart === null) partStart = from;
      partEnd = to;
      const ver = Number(line.audio?.file.match(/_v(\d+)\.mp3$/)?.[1] ?? 0) + 1;
      const rel = path.posix.join('episodes', EP, 'audio', `${line.id}_v${ver}.mp3`);
      sh('ffmpeg', ['-v', 'error', '-y', '-i', levelled, '-ss', from.toFixed(3), '-to', to.toFixed(3),
        '-af', 'afade=t=in:d=0.015,areverse,afade=t=in:d=0.03,areverse', '-b:a', '192k', `public/${rel}`]);
      const words = [];
      let cur = null;
      for (let q = a; q <= b; q++) {
        const c = al.characters[q];
        if (/\s/.test(c)) { if (cur) { words.push(cur); cur = null; } continue; }
        if (!cur) cur = {text: '', startMs: Math.max(0, Math.round((st[q] - from) * 1000)), endMs: 0};
        cur.text += c;
        cur.endMs = Math.round((en[q] - from) * 1000);
      }
      if (cur) words.push(cur);
      // keep the script's spelling for the screen when the voice only said a word differently («أف» → «أوفف»)
      const written = line.text.split(/\s+/).filter(Boolean);
      if (onlyLines && written.length === words.length) words.forEach((w, q) => { w.text = written[q]; });
      let dur = Math.round((to - from) * 1000);
      const target = line.audio?.durationMs;
      let fitted = false;
      if (FIT && target) {
        const factor = dur / target; // >1 = the new take is longer → speed it up a little
        if (factor > 0.87 && factor < 1.15) {
          const tmp = `public/${rel}`.replace(/\.mp3$/, '_fit.mp3');
          sh('ffmpeg', ['-v', 'error', '-y', '-i', `public/${rel}`, '-af', `atempo=${factor.toFixed(5)},apad,atrim=end_sample=${Math.round(target * 44.1)}`, '-ar', '44100', '-b:a', '192k', tmp]);
          fs.renameSync(tmp, `public/${rel}`);
          for (const w of words) { w.startMs = Math.round(w.startMs / factor); w.endMs = Math.min(target, Math.round(w.endMs / factor)); }
          dur = target; fitted = true;
          console.log(`   ↔ kept the old length ${(target / 1000).toFixed(2)}s (tempo ×${factor.toFixed(3)})`);
        } else console.log(`   ⚠️ the new take is ${((factor - 1) * 100).toFixed(0)}% different in length, kept natural → full render needed`);
      }
      if (fitted) m.pendingPatch = [...new Set([...(m.pendingPatch ?? []), scene.id])];
      else m.needsFullRender = true;
      line.audio = {file: rel, durationMs: dur};
      line.words = words;
      line.spoken = spoken[j];
      (scene.history ??= []).push({at: new Date().toISOString(), what: 'voice-chapter', line: line.id, version: ver, preset: presetName, seed: SEED, take: `${ch}_${k + 1}`});
      const edge = edgeLevels(`public/${rel}`);
      const warn = edge.head > -34 || edge.tail > -34 ? `  ⚠️ cut may be inside a word (start ${edge.head.toFixed(0)} dB, end ${edge.tail.toFixed(0)} dB)` : '';
      if (warn) cutWarnings.push(line.id);
      console.log(`   ✂️  ${line.id} v${ver}: ${(to - from).toFixed(1)}s${warn}`);
    });
    const partFile = `${VDIR}/work/${ch}_${k + 1}.wav`;
    sh('ffmpeg', ['-v', 'error', '-y', '-i', levelled, '-ss', partStart.toFixed(3), '-to', partEnd.toFixed(3), partFile]);
    chapterParts.push(partFile);
  }
  // the chapter as one file to listen to (parts joined with a short breath)
  const listFile = `${VDIR}/work/${ch}_parts.txt`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', '0.35', `${VDIR}/work/_breath.wav`]);
  fs.writeFileSync(listFile, chapterParts.flatMap((f, i) => [`file '${path.basename(f)}'`, ...(i < chapterParts.length - 1 ? ["file '_breath.wav'"] : [])]).join('\n') + '\n');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', listFile, '-ac', '1', '-b:a', '192k', `${VDIR}/${ch}.mp3`]);
  save();
  console.log(`   🎧 listen to it: ${VDIR}/${ch}.mp3`);
}
// One file with every chapter in order, for a quick accent check without rendering video.
const order = onlyLines ? [] : chapters.filter((c) => fs.existsSync(`${VDIR}/${c}.mp3`));
if (order.length) {
  const list = `${VDIR}/_list.txt`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', '1.2', '-b:a', '192k', `${VDIR}/_gap.mp3`]);
  fs.writeFileSync(list, order.flatMap((c) => [`file '${c}.mp3'`, `file '_gap.mp3'`]).join('\n') + '\n');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-ac', '1', '-b:a', '192k', `${VDIR}/all.mp3`]);
  console.log(`\n🎧 Review everything in one file: ${VDIR}/all.mp3  (chapters in order: ${order.join(' → ')})`);
  console.log('   Accent slipped in a chapter? Redo just that one:  npm run voice:chapters -- --chapters=c7 --seed=777');
}
if (cutWarnings.length) console.log(`\n⚠️  ${cutWarnings.length} line(s) may have a cut inside a word: ${cutWarnings.join(', ')}. Listen to them; send me the list.`);
console.log(`\nDone. ~${used} credits. ${m.needsFullRender ? "Render the full episode (npm run patch can't be used for this)." : 'Only these scenes changed → npm run patch'}`);
