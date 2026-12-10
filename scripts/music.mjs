// Generate the reusable music library ONCE with ElevenLabs Music (≈900 credits per minute).
// 4 loops × 75s ≈ 5 min ≈ 4,500 credits. Each loop is made seamless and levelled to -20 LUFS.
// Usage:  npm run music            (skips cues that already exist)
//         npm run music -- --only=tension --force
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';

const KEY = process.env.ELEVENLABS_API_KEY;
if (!KEY) { console.error('Missing ELEVENLABS_API_KEY in .env'); process.exit(1); }
const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}`))?.split('=')[1];
const force = process.argv.includes('--force');
const cfg = JSON.parse(fs.readFileSync('config/music.json', 'utf8'));
const only = arg('only')?.split(',');
fs.mkdirSync('public/music/raw', {recursive: true});

const lufs = (f) => {
  const r = execFileSync('sh', ['-c', `ffmpeg -hide_banner -i "${f}" -af ebur128 -f null - 2>&1`]).toString();
  return Number([...r.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop()[1]);
};

async function compose(prompt, ms, instrumental = true) {
  const body = {prompt, music_length_ms: ms};
  if (instrumental) body.force_instrumental = true;
  const res = await fetch('https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128', {
    method: 'POST', headers: {'xi-api-key': KEY, 'Content-Type': 'application/json'}, body: JSON.stringify(body),
  });
  if (!res.ok) {
    const t = await res.text();
    if (instrumental && res.status === 422 && /force_instrumental/.test(t)) return compose(prompt, ms, false);
    throw new Error(`ElevenLabs Music ${res.status}: ${t.slice(0, 300)}`);
  }
  return Buffer.from(await res.arrayBuffer());
}

const XF = 4; // seconds of crossfade used to make the loop seamless
for (const [name, cue] of Object.entries(cfg.cues)) {
  if (only && !only.includes(name)) continue;
  const out = `public/${cue.file}`;
  if (fs.existsSync(out) && !force) { cue.ready = true; console.log(`⏭  ${name} exists`); continue; }
  console.log(`🎵 ${name}: composing ${cfg.loopSeconds + XF}s…`);
  const raw = `public/music/raw/${name}.mp3`;
  fs.writeFileSync(raw, await compose(cue.prompt, (cfg.loopSeconds + XF) * 1000));
  // Seamless loop: take the last XF seconds and crossfade them over the first XF seconds.
  const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', raw]).toString());
  const body = dur - XF;
  const tmp = `public/music/raw/${name}_loop.wav`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-filter_complex',
    `[0:a]asplit=2[s1][s2];[s1]atrim=0:${body.toFixed(3)},asetpts=PTS-STARTPTS,asplit=2[a1][a2];[s2]atrim=${body.toFixed(3)},asetpts=PTS-STARTPTS[t];` +
    `[a1]atrim=0:${XF},asetpts=PTS-STARTPTS[h];[a2]atrim=${XF},asetpts=PTS-STARTPTS[rest];` +
    `[t]afade=t=out:d=${XF}[tf];[h]afade=t=in:d=${XF}[hf];[tf][hf]amix=inputs=2:normalize=0[x];[x][rest]concat=n=2:v=0:a=1[o]`,
    '-map', '[o]', tmp]);
  const gain = cfg.loudnessLufs - lufs(tmp);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', tmp, '-af', `volume=${gain.toFixed(2)}dB,alimiter=limit=0.9`, '-b:a', '192k', out]);
  fs.unlinkSync(tmp);
  cue.ready = true;
  cue.loopMs = Math.round(body * 1000);
  fs.writeFileSync('config/music.json', JSON.stringify(cfg, null, 2) + '\n');
  console.log(`   ✅ ${out} (${body.toFixed(1)}s loop, levelled to ${cfg.loudnessLufs} LUFS)`);
}
console.log('\nPreview the loops:  open public/music');
