// Generate narration for manifest lines with ElevenLabs, clean it with FFmpeg, and write audio + word timings back.
// Usage:
//   npm run voice -- --beats=B01,B02,B03        only these beats
//   npm run voice -- --lines=c0-1,c2-4          only these lines
//   npm run voice -- --all                      every line that has no audio yet
//   add --force to regenerate (new version, old file kept), --preset=B to try another preset
//   add --fit to keep each line's previous length (tiny tempo change) so `npm run patch` can re-render only those scenes
import {pickEpisode} from './lib/episode.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {tts, toWords, forSpeech, forPace, voiceConfig} from './lib/eleven.mjs';
import {PRESETS, DEFAULT_PRESET} from './lib/presets.mjs';

const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}`))?.split('=')[1];
const flag = (k) => process.argv.includes(`--${k}`);
const EP = pickEpisode().id;
const presetName = arg('preset') ?? DEFAULT_PRESET;
const preset = PRESETS[presetName];
if (!preset) throw new Error(`Unknown preset ${presetName}`);

const manifestPath = `episodes/${EP}/manifest.json`;
const m = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const beats = arg('beats')?.split(',');
const onlyLines = arg('lines')?.split(',');
if (!beats && !onlyLines && !flag('all')) {
  console.log('Pick what to voice: --beats=B01,B02  or  --lines=c0-1  or  --all');
  process.exit(1);
}

const allLines = m.scenes.flatMap((s) => s.lines.map((l) => ({scene: s, line: l})));
const todo = allLines.filter(({scene, line}) =>
  (beats ? beats.includes(scene.id) : true) && (onlyLines ? onlyLines.includes(line.id) : true) && (flag('force') || !line.audio));

const pubDir = `public/episodes/${EP}/audio`;
fs.mkdirSync(`${pubDir}/raw`, {recursive: true});
const ffprobeMs = (f) => Math.round(Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString()) * 1000);
const save = () => fs.writeFileSync(manifestPath, JSON.stringify(m, null, 2) + '\n');

console.log(`Voicing ${todo.length} line(s) with preset ${presetName} (${preset.model})…`);
let chars = 0;
for (const {scene, line} of todo) {
  const idx = allLines.findIndex((x) => x.line === line);
  const spoken = forPace(forSpeech(line.text));
  const text = preset.tag ? `${preset.tag} ${spoken}` : spoken;
  const prevVer = Number(line.audio?.file.match(/_v(\d+)\.mp3$/)?.[1] ?? 0);
  const ver = prevVer + 1;
  const base = `${line.id}_v${ver}`;
  try {
    const r = await tts(text, {
      model: preset.model, settings: preset.settings,
      previous: allLines[idx - 1]?.line.text, next: allLines[idx + 1]?.line.text,
    });
    const raw = `${pubDir}/raw/${base}.mp3`;
    const clean = `${pubDir}/${base}.mp3`;
    fs.writeFileSync(raw, r.audio);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-af', voiceConfig.cleanupChain, '-ar', '44100', '-b:a', '192k', clean]);
    let words = toWords(r.alignment);
    let dur = ffprobeMs(clean);
    const target = line.audio?.durationMs;
    if (flag('fit') && target) {
      const factor = dur / target; // >1 = new take is longer → speed up
      if (factor > 0.87 && factor < 1.15) {
        const fitted = `${pubDir}/${base}_fit.mp3`;
        const samples = Math.round((target / 1000) * 44100);
        execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', clean, '-af', `atempo=${factor.toFixed(5)},apad,atrim=end_sample=${samples}`, '-ar', '44100', '-b:a', '192k', fitted]);
        fs.renameSync(fitted, clean);
        words = words.map((w) => ({...w, startMs: Math.round(w.startMs / factor), endMs: Math.round(w.endMs / factor)}));
        console.log(`   ↔ fitted to previous length ${(target / 1000).toFixed(2)}s (tempo ×${factor.toFixed(3)})`);
        dur = target;
      } else {
        console.log(`   ⚠️  new take is ${(factor * 100 - 100).toFixed(0)}% different in length — kept natural; this change needs a full render`);
        m.needsFullRender = true;
      }
    }
    line.audio = {file: path.posix.join('episodes', EP, 'audio', `${base}.mp3`), durationMs: dur};
    line.words = words;
    line.spoken = spoken;
    scene.history.push({at: new Date().toISOString(), what: 'voice', line: line.id, version: ver, preset: presetName});
    m.pendingPatch = [...new Set([...(m.pendingPatch ?? []), scene.id])];
    chars += text.length;
    save();
    console.log(`✅ ${scene.id}/${line.id} v${ver}: ${(line.audio.durationMs / 1000).toFixed(1)}s, ${line.words.length} words`);
  } catch (e) {
    console.log(`❌ ${scene.id}/${line.id}: ${e.message}`);
  }
}
console.log(`\nDone. ~${chars} credits. Manifest updated: ${manifestPath}`);
