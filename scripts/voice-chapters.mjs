// Generate narration ONE CHAPTER PER TAKE, so the feeling, energy and accent stay constant,
// then cut the take back into per-line clips using ElevenLabs character timings.
// Usage:
//   npm run voice:chapters -- --chapters=c1            test one chapter (saves out/voice-chapters/c1.mp3 to listen)
//   npm run voice:chapters -- --chapters=all           every chapter (needs a full render afterwards)
//   --preset=B (default from presets.mjs) · --seed=1234 (same seed = same performance style)
//   --tone="calm, mysterious documentary narrator"   one tone for this run (v3 audio tag)
//   config/voice.json → chapterTones: {"c0": "mysterious, low", "c9": "serious"}   tone per chapter
import {pickEpisode} from './lib/episode.mjs';
import {lufs} from './lib/audio.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {tts, forSpeech, forPace, voiceConfig} from './lib/eleven.mjs';
import {PRESETS, DEFAULT_PRESET} from './lib/presets.mjs';

const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}`))?.split('=')[1];
const EP = pickEpisode().id;
const presetName = arg('preset') ?? DEFAULT_PRESET;
const preset = PRESETS[presetName];
const SEED = Number(arg('seed') ?? 4242);
const manifestPath = `episodes/${EP}/manifest.json`;
const m = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const save = () => fs.writeFileSync(manifestPath, JSON.stringify(m, null, 2) + '\n');
const pubDir = `public/episodes/${EP}/audio`;
fs.mkdirSync(`${pubDir}/raw`, {recursive: true});
fs.mkdirSync('out/voice-chapters', {recursive: true});

// One chain for the whole chapter (no per-line loudnorm), then one static gain → identical tone for every line.
const CLEAN = process.argv.find((a) => a.startsWith('--clean='))?.split('=')[1] ?? voiceConfig.cleanup ?? 'A';
const CHAIN = (voiceConfig.cleanupChains?.[CLEAN] ?? voiceConfig.cleanupChain).replace(/,?loudnorm=[^,]*/, '');
const TARGET_LUFS = -16;

const all = m.scenes.flatMap((s) => s.lines.map((l) => ({scene: s, line: l, ch: l.id.split('-')[0]})));
const chapters = [...new Set(all.map((x) => x.ch))];
const want = arg('chapters') === 'all' ? chapters : (arg('chapters') ?? '').split(',').filter(Boolean);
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

let used = 0;
for (const ch of want) {
  const items = all.filter((x) => x.ch === ch);
  const spoken = items.map((x) => forPace(forSpeech(x.line.text)));
  const body = spoken.join('\n\n');
  const tone = arg('tone') ?? voiceConfig.chapterTones?.[ch];
  const ACCENT = 'Jordanian (Ammani) Levantine Arabic accent, consistent throughout';
  const usedTone = tone ?? voiceConfig.defaultTone ?? 'conversational, medium pace';
  const tag = /eleven_v[34]/.test(preset.model) ? `[${ACCENT}, ${usedTone}]` : '';
  // Accent primer (cut out later): Jordanian marker words first, so the model locks the dialect.
  const primer = arg('noprimer') !== undefined || process.argv.includes('--noprimer') ? '' : (voiceConfig.primer ?? '');
  const lead = primer ? `${primer}\n\n` : '';
  const text = tag ? `${tag} ${lead}${body}` : `${lead}${body}`;
  console.log(`\n🎙  ${ch}: ${items.length} lines, ${text.length} chars, one take (preset ${presetName}, seed ${SEED}${tone ? `, tone: ${tone}` : ''})`);
  const rawTake = `${pubDir}/raw/${ch}_take.mp3`;
  const alFile = rawTake.replace(/\.mp3$/, '.alignment.json');
  // --reuse: re-cut the last take of this chapter without calling ElevenLabs again (0 credits)
  const reuse = process.argv.includes('--reuse') && fs.existsSync(rawTake) && fs.existsSync(alFile);
  const r = reuse ? {audio: fs.readFileSync(rawTake), alignment: JSON.parse(fs.readFileSync(alFile, 'utf8'))}
                  : await tts(text, {model: preset.model, settings: preset.settings, seed: SEED});
  if (reuse) console.log('   ♻️  reusing the saved take (0 credits)'); else used += text.length;
  const al = r.alignment;
  const cleanTake = `out/voice-chapters/${ch}_clean.wav`;
  if (!reuse) { fs.writeFileSync(rawTake, r.audio); fs.writeFileSync(alFile, JSON.stringify(al)); }
  sh('ffmpeg', ['-v', 'error', '-y', '-i', rawTake, '-af', CHAIN, '-ar', '44100', cleanTake]);
  const gain = TARGET_LUFS - measureLufs(cleanTake);
  const levelled = `out/voice-chapters/${ch}_level.wav`;
  sh('ffmpeg', ['-v', 'error', '-y', '-i', cleanTake, '-af', `volume=${gain.toFixed(2)}dB,alimiter=limit=0.89`, levelled]);
  const st = al.character_start_times_seconds, en = al.character_end_times_seconds;
  const spans = locate(al.characters, spoken, primer);
  const startAt = Math.max(0, st[spans[0][0]] - 0.15);
  sh('ffmpeg', ['-v', 'error', '-y', '-ss', startAt.toFixed(3), '-i', levelled, '-b:a', '192k', `out/voice-chapters/${ch}.mp3`]);
  const takeEnd = en[en.length - 1];
  spans.forEach(([a, b], i) => {
    const {scene, line} = items[i];
    const prevEnd = i > 0 ? en[spans[i - 1][1]] : null;
    const nextStart = i < spans.length - 1 ? st[spans[i + 1][0]] : null;
    const from = Math.max(0, prevEnd !== null ? (prevEnd + st[a]) / 2 : st[a] - 0.08);  // first line starts after the primer
    const to = nextStart !== null ? (en[b] + nextStart) / 2 : Math.min(takeEnd + 0.1, en[b] + 0.35);
    const ver = Number(line.audio?.file.match(/_v(\d+)\.mp3$/)?.[1] ?? 0) + 1;
    const rel = path.posix.join('episodes', EP, 'audio', `${line.id}_v${ver}.mp3`);
    sh('ffmpeg', ['-v', 'error', '-y', '-i', levelled, '-ss', from.toFixed(3), '-to', to.toFixed(3),
      '-af', 'afade=t=in:d=0.02,areverse,afade=t=in:d=0.04,areverse', '-b:a', '192k', `public/${rel}`]);
    // words of this line, relative to the clip start
    const words = [];
    let cur = null;
    for (let k = a; k <= b; k++) {
      const c = al.characters[k];
      if (/\s/.test(c)) { if (cur) { words.push(cur); cur = null; } continue; }
      if (!cur) cur = {text: '', startMs: Math.round((st[k] - from) * 1000), endMs: 0};
      cur.text += c;
      cur.endMs = Math.round((en[k] - from) * 1000);
    }
    if (cur) words.push(cur);
    line.audio = {file: rel, durationMs: Math.round((to - from) * 1000)};
    line.words = words;
    line.spoken = spoken[i];
    scene.history.push({at: new Date().toISOString(), what: 'voice-chapter', line: line.id, version: ver, preset: presetName, seed: SEED});
    console.log(`   ✂️  ${line.id} v${ver}: ${((to - from)).toFixed(1)}s`);
  });
  m.needsFullRender = true;
  save();
  console.log(`   🎧 whole chapter to listen to: out/voice-chapters/${ch}.mp3`);
}
// One file with every chapter in order, for a quick accent check without rendering video.
const order = chapters.filter((c) => fs.existsSync(`out/voice-chapters/${c}.mp3`));
if (order.length) {
  const list = 'out/voice-chapters/_list.txt';
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', '1.2', '-b:a', '192k', 'out/voice-chapters/_gap.mp3']);
  fs.writeFileSync(list, order.flatMap((c) => [`file '${c}.mp3'`, `file '_gap.mp3'`]).join('\n') + '\n');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-ac', '1', '-b:a', '192k', 'out/voice-chapters/all.mp3']);
  console.log(`\n🎧 Review everything in one file: out/voice-chapters/all.mp3  (chapters in order: ${order.join(' → ')})`);
  console.log('   Accent slipped in a chapter? Redo just that one:  npm run voice:chapters -- --chapters=c7 --seed=777');
}
console.log(`\nDone. ~${used} credits. Timing changed → render the full episode (npm run patch can't be used for this).`);
