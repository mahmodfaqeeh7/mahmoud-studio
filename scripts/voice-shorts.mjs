// Voice the NEW hook lines of an episode's Shorts (house standard: default preset, Jordanian primer (auto-cut), accent tag, seed, chapter-style cleanup).
// Usage: npm run voice:shorts            (only hooks without audio)   · add --force to redo
import fs from 'node:fs';
import {execFileSync, spawnSync} from 'node:child_process';
import {tts, toWords, forSpeech, forPace, voiceConfig} from './lib/eleven.mjs';
import {PRESETS, DEFAULT_PRESET} from './lib/presets.mjs';
import {pickEpisode} from './lib/episode.mjs';
import {lufs} from './lib/audio.mjs';

const EP = pickEpisode().id;
const file = `episodes/${EP}/shorts.json`;
const sf = JSON.parse(fs.readFileSync(file, 'utf8'));
const preset = PRESETS[DEFAULT_PRESET];
const force = process.argv.includes('--force');
const dir = `public/episodes/${EP}/audio/shorts`;
fs.mkdirSync(`${dir}/raw`, {recursive: true});
const CLEAN = process.argv.find((a) => a.startsWith('--clean='))?.split('=')[1] ?? voiceConfig.cleanup ?? 'A';
const CHAIN = (voiceConfig.cleanupChains?.[CLEAN] ?? voiceConfig.cleanupChain).replace(/,?loudnorm=[^,]*/, '');
const ms = (f) => Math.round(Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString()) * 1000);

let used = 0;
for (const sd of sf.shorts) {
  for (const l of sd.lines) {
    if (!('hook' in l) || (l.audio && !force)) continue;
    const spoken = forPace(forSpeech(l.text));
    const tag = preset.model === 'eleven_v3' ?  // no English tag on v4: it shifts v4's timestamps
      `[Jordanian (Ammani) Levantine Arabic accent, consistent throughout, ${voiceConfig.defaultTone}, intriguing hook] ` : '';
    const primer = voiceConfig.primer ? `${voiceConfig.primer}\n\n` : '';  // accent primer, cut out below
    const text = `${tag}${primer}${spoken}`;
    const ver = Number(l.audio?.file.match(/_v(\d+)\.mp3$/)?.[1] ?? 0) + 1;
    const raw = `${dir}/raw/${l.hook}_v${ver}.mp3`, wav = `${dir}/raw/${l.hook}_v${ver}.wav`, out = `${dir}/${l.hook}_v${ver}.mp3`;
    const r = await tts(text, {model: preset.model, settings: preset.settings, seed: 4242});
    fs.writeFileSync(raw, r.audio);
    // where the hook really starts (after the primer), matching letters only
    const isL = (c) => /[\p{L}\p{N}]/u.test(c);
    const map = []; let flat = '';
    r.alignment.characters.forEach((c, k) => { if (isL(c)) { flat += c; map.push(k); } });
    const probe = [...spoken].filter(isL).join('').slice(0, 10);
    const at = flat.lastIndexOf(probe);
    let cut = primer && at >= 0 ? Math.max(0, r.alignment.character_start_times_seconds[map[at]] - 0.12) : 0;
    // snap the cut into the real pause between the primer and the hook (timestamps can be a bit off)
    if (primer) {
      const log = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', raw, '-af', 'silencedetect=noise=-38dB:d=0.12', '-f', 'null', '-'], {encoding: 'utf8'}).stderr ?? '';
      const sil = []; let s0 = null;
      for (const ln of log.split('\n')) { const a = ln.match(/silence_start: ([\d.]+)/); if (a) s0 = Number(a[1]); const b = ln.match(/silence_end: ([\d.]+)/); if (b && s0 !== null) { sil.push([s0, Number(b[1])]); s0 = null; } }
      const near = sil.filter(([a, b]) => Math.abs((a + b) / 2 - cut) < 0.9).sort((x, y) => (y[1] - y[0]) - (x[1] - x[0]))[0];
      if (near) cut = Math.max(near[0], near[1] - 0.12);
    }
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', cut.toFixed(3), '-i', raw, '-af', CHAIN, '-ar', '44100', wav]);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wav, '-af', `volume=${(-16 - lufs(wav)).toFixed(2)}dB,alimiter=limit=0.89`, '-b:a', '192k', out]);
    l.audio = {file: `episodes/${EP}/audio/shorts/${l.hook}_v${ver}.mp3`, durationMs: ms(out)};
    l.words = toWords(r.alignment).filter((w) => w.startMs >= cut * 1000).map((w) => ({...w, startMs: w.startMs - Math.round(cut * 1000), endMs: w.endMs - Math.round(cut * 1000)}));
    used += text.length;
    fs.writeFileSync(file, JSON.stringify(sf, null, 2) + '\n');
    console.log(`✅ Short ${sd.n} hook ${l.hook} v${ver}: ${(l.audio.durationMs / 1000).toFixed(1)}s`);
  }
}
console.log(`Done. ~${used} credits.`);
