// Voice the NEW hook lines of an episode's Shorts (house standard: preset B, accent tag, seed, chapter-style cleanup).
// Usage: npm run voice:shorts            (only hooks without audio)   · add --force to redo
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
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
const CHAIN = voiceConfig.cleanupChain.replace(/,?loudnorm=[^,]*/, '');
const ms = (f) => Math.round(Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString()) * 1000);

let used = 0;
for (const sd of sf.shorts) {
  for (const l of sd.lines) {
    if (!('hook' in l) || (l.audio && !force)) continue;
    const spoken = forPace(forSpeech(l.text));
    const text = `[Jordanian (Ammani) Levantine Arabic accent, consistent throughout, intriguing hook, conversational] ${spoken}`;
    const ver = Number(l.audio?.file.match(/_v(\d+)\.mp3$/)?.[1] ?? 0) + 1;
    const raw = `${dir}/raw/${l.hook}_v${ver}.mp3`, wav = `${dir}/raw/${l.hook}_v${ver}.wav`, out = `${dir}/${l.hook}_v${ver}.mp3`;
    const r = await tts(text, {model: preset.model, settings: preset.settings, seed: 4242});
    fs.writeFileSync(raw, r.audio);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-af', CHAIN, '-ar', '44100', wav]);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wav, '-af', `volume=${(-16 - lufs(wav)).toFixed(2)}dB,alimiter=limit=0.89`, '-b:a', '192k', out]);
    l.audio = {file: `episodes/${EP}/audio/shorts/${l.hook}_v${ver}.mp3`, durationMs: ms(out)};
    l.words = toWords(r.alignment);
    used += text.length;
    fs.writeFileSync(file, JSON.stringify(sf, null, 2) + '\n');
    console.log(`✅ Short ${sd.n} hook ${l.hook} v${ver}: ${(l.audio.durationMs / 1000).toFixed(1)}s`);
  }
}
console.log(`Done. ~${used} credits.`);
