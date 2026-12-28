// Re-render only changed scenes and splice them into an existing full render.
// Usage:
//   npm run patch                                   patches scenes listed in manifest.pendingPatch into out/episode-001.mp4
//   npm run patch -- --beats=B05,B12                patch specific beats
//   npm run patch -- --video=out/episode-001.mp4    choose the base video
// Works only while the episode timing is unchanged (use `npm run voice -- ... --fit`). Otherwise do a full render.
import {pickEpisode} from './lib/episode.mjs';
import {npx} from './lib/audio.mjs';
import fs from 'node:fs';
import {execFileSync, spawnSync} from 'node:child_process';
import {timeline, episodeFrames, INTRO_FRAMES, TRANSITION_FRAMES} from '../src/lib/manifest.ts';

const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}`))?.split('=')[1];
const EP = pickEpisode().id;
const manifestPath = `episodes/${EP}/manifest.json`;
const m = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const EPI = pickEpisode();
const base = arg('video') ?? EPI.out;
const outFile = base.replace(/\.mp4$/, '_patched.mp4');
const beats = arg('beats')?.split(',') ?? m.pendingPatch ?? [];
const t0 = Date.now();
const die = (msg) => { console.log(`🛑 ${msg}`); process.exit(1); };

if (!beats.length) die('Nothing to patch. Use --beats=B01,B02 or regenerate lines with --fit.');
if (m.needsFullRender) die('A change altered the episode length. Run a full render instead (then the flag is cleared).');
if (!fs.existsSync(base)) die(`Base video not found: ${base}`);

const fps = m.fps;
const total = episodeFrames(m);
const probe = (args) => execFileSync('ffprobe', ['-v', 'error', ...args, base]).toString().trim();
const baseFrames = Math.round(Number(probe(['-show_entries', 'format=duration', '-of', 'csv=p=0'])) * fps);
// Renders made before the intro was counted correctly have the same scenes at the same frames plus 4.6 s of empty tail → cut it.
const oldTail = Math.abs(baseFrames - total - (INTRO_FRAMES - TRANSITION_FRAMES)) <= 3;
if (oldTail) console.log('Old empty 4.6 s at the end will be removed.');
else if (Math.abs(baseFrames - total) > 2) die(`Base video is ${baseFrames} frames but the episode is now ${total}. Timing changed → full render needed.`);

// Frame ranges of the beats (each beat including its transition overlaps), merged.
const tl = timeline(m);
const ranges = beats
  .map((id) => tl.find((x) => x.id === id) ?? die(`Unknown beat ${id}`))
  .map((x) => [Math.max(0, x.from), Math.min(total, x.to) - 1])
  .sort((a, b) => a[0] - b[0])
  .reduce((acc, r) => {
    const last = acc[acc.length - 1];
    if (last && r[0] <= last[1] + 1) last[1] = Math.max(last[1], r[1]);
    else acc.push([...r]);
    return acc;
  }, []);
const patchFrames = ranges.reduce((a, [s, e]) => a + e - s + 1, 0);
console.log(`Patching ${beats.join(', ')} → ${ranges.length} range(s), ${(patchFrames / fps).toFixed(1)}s of ${(total / fps / 60).toFixed(1)} min`);

fs.mkdirSync('out/patch', {recursive: true});
const remotion = (args) => {
  const r = npx(['remotion', 'render', 'src/index.ts', EPI.comp, ...args]);
  if (r.status !== 0) die('Remotion render failed.');
};

console.log('\n🔊 Rendering the full audio track (fast, no video)…');
remotion(['out/patch/audio.wav', '--codec=wav']);

const segs = ranges.map(([s, e], i) => {
  const f = `out/patch/seg_${i}.mp4`;
  console.log(`\n🎞  Scenes frames ${s}–${e}`);
  remotion([f, `--frames=${s}-${e}`, '--muted', '--crf=16']);
  return {f, s, e};
});

console.log('\n🧩 Splicing into the existing video…');
const inputs = ['-i', base, ...segs.flatMap((x) => ['-i', x.f]), '-i', 'out/patch/audio.wav'];
let chain = '';
let last = '0:v';
segs.forEach((x, i) => {
  const from = x.s / fps, to = (x.e + 0.5) / fps;
  chain += `[${i + 1}:v]setpts=PTS-STARTPTS+${from.toFixed(6)}/TB[s${i}];`;
  chain += `[${last}][s${i}]overlay=enable='between(t,${(from - 0.5 / fps).toFixed(6)},${to.toFixed(6)})':eof_action=pass[v${i}];`;
  last = `v${i}`;
});
execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', chain.replace(/;$/, ''), '-map', `[${last}]`, '-map', `${segs.length + 1}:a`, '-t', (total / fps).toFixed(3),
  '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', outFile], {stdio: 'inherit'});

m.pendingPatch = (m.pendingPatch ?? []).filter((b) => !beats.includes(b));
fs.writeFileSync(manifestPath, JSON.stringify(m, null, 2) + '\n');
console.log(`\n✅ ${outFile} in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
console.log(`   Happy with it? Make it the new base:  mv ${outFile} ${base}`);
