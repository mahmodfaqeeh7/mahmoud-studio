// Generate Veo clips and Nano Banana images with gflow-cli, using ONLY the free daily Flow credits.
// Usage:
//   npm run flow                 videos, in priority order, until today's free credits run out
//   npm run flow -- --images     all images + drawn portraits (no credits, daily image quota)
//   npm run flow -- --dry-run    show what would run and the credit plan
//   npm run flow -- --beats=B17  only these beats (add --force to redo)
// Never uses the paid API. Beats without footage use the animated fallback in src/fallbacks.ts.
import {pickEpisode} from './lib/episode.mjs';
import fs from 'node:fs';
import {execFileSync, spawnSync} from 'node:child_process';

const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}`))?.split('=')[1];
const flag = (k) => process.argv.includes(`--${k}`);
const EP = pickEpisode().id;
const manifestPath = `episodes/${EP}/manifest.json`;
const m = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const save = () => fs.writeFileSync(manifestPath, JSON.stringify(m, null, 2) + '\n');
const visDir = `public/episodes/${EP}/visuals`;
fs.mkdirSync(visDir, {recursive: true});

const VIDEO_MODEL = 'veo-lite';
const CREDITS_PER_CLIP = 10;
// Most important shots first: the opening, the core image of the promise, then the lab and the fall.
const VIDEO_PRIORITY = m.videoPriority ?? m.scenes.filter((s) => s.visual.type === 'veo').map((s) => s.id);

const onlyBeats = arg('beats')?.split(',');
const dry = flag('dry-run');
const force = flag('force');
const byId = Object.fromEntries(m.scenes.map((s) => [s.id, s]));
const ms = (f) => Math.round(Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString()) * 1000);

const credits = () => {
  const r = spawnSync('gflow', ['credits', 'user'], {encoding: 'utf8'});
  if (r.error) { console.log(`   ⚠️  could not start gflow: ${r.error.message}`); return null; }
  const n = `${r.stdout ?? ''}${r.stderr ?? ''}`.match(/Credits:\s*(\d+)/);
  return n ? Number(n[1]) : null;
};

let lastExit = 0;
const sleep = (sec) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, sec * 1000);
const gflow = (args) => {
  console.log(`   $ gflow ${args.map((a) => (a.includes(' ') ? JSON.stringify(a.slice(0, 60) + '…') : a)).join(' ')}`);
  if (dry) return true;
  const r = spawnSync('gflow', args, {encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']});
  if (r.error) { console.log(`   ⚠️  could not start gflow: ${r.error.message}`); lastExit = 11; return false; }
  lastExit = r.status;
  if (r.status !== 0) {
    const out = (r.stderr || r.stdout).trim();
    const detail = out.match(/"detail":\s*"([^"]+)"/)?.[1];
    const charged = out.match(/"charged":\s*"([^"]+)"/)?.[1];
    console.log(`   ⚠️  exit ${r.status}${charged ? ` (charged: ${charged})` : ''}: ${detail ?? out.split('\n').slice(-2).join(' | ')}`);
  }
  return r.status === 0;
};

const history = (s, what, file) => {
  s.history.push({at: new Date().toISOString(), what, file});
  m.pendingPatch = [...new Set([...(m.pendingPatch ?? []), s.id])];
};

async function videos() {
  let left = credits();
  console.log(`Free Flow credits right now: ${left ?? 'unknown'}`);
  if (left === null) { console.log('Could not read credits. Run: gflow auth status'); return; }
  const queue = (onlyBeats ?? VIDEO_PRIORITY).map((id) => byId[id]).filter((s) => s?.visual.type === 'veo' && (force || !s.visual.asset));
  console.log(`${queue.length} clip(s) waiting; today's credits cover ${Math.floor(left / CREDITS_PER_CLIP)}.`);
  let fails = 0;
  for (const s of queue) {
    if (fails >= 2) { console.log('\n🛑 Two clips failed in a row without spending credits — Flow\'s page or login probably changed. Stopping (see the fix in the error above).'); break; }
    if (left < CREDITS_PER_CLIP) { console.log(`\n⏸  Out of free credits. Run again tomorrow to continue (${queue.indexOf(s)} done this run).`); break; }
    const ver = (Number(s.visual.asset?.match(/_v(\d+)\.mp4$/)?.[1] ?? 0)) + 1;
    const rel = `episodes/${EP}/visuals/${s.id}_v${ver}.mp4`;
    console.log(`\n🎬 ${s.id} (v${ver})`);
    const args = ['video', 't2v', s.visual.prompt, '--aspect', '16:9', '--model', VIDEO_MODEL,
      '--max-credits', String(CREDITS_PER_CLIP), '--out-file', `public/${rel}`];
    let ok = gflow(args);
    // Flow refuses submits that come too fast ("UNUSUAL_ACTIVITY", nothing charged): wait and try once more.
    if (!ok && !dry && lastExit === 10) { console.log('   ⏳ Flow asked to slow down — waiting 90 s, then one retry…'); sleep(90); ok = gflow(args); }
    if (!dry) sleep(30);   // breathing room between clips
    if (dry) { left -= CREDITS_PER_CLIP; continue; }
    if (!ok && lastExit === 11) { console.log('\n🛑 Configuration error (nothing charged). Stopping so it does not repeat for every beat.'); break; }
    const now = credits() ?? left - CREDITS_PER_CLIP;
    fails = ok ? 0 : (now >= left ? fails + 1 : 0);
    if (ok && fs.existsSync(`public/${rel}`)) {
      s.visual.asset = rel;
      s.visual.assetMs = ms(`public/${rel}`);
      history(s, 'veo', rel);
      save();
      console.log(`   ✅ saved ${rel} (${(s.visual.assetMs / 1000).toFixed(1)}s) · credits left ${now}`);
    } else if (now < left) {
      console.log(`   ❌ failed but credits were spent (${left - now}). Check the Flow project before retrying.`);
    }
    left = now;
  }
}

async function images() {
  const jobs = [];
  for (const s of m.scenes) {
    const v = s.visual;
    if (v.type === 'image' && (force || !v.asset)) jobs.push({s, kind: 'image', prompt: v.prompt, aspect: '16:9'});
    if (v.component === 'FactCard' && v.props?.portraitPrompt && (force || !v.props.portrait))
      jobs.push({s, kind: 'portrait', aspect: '3:4',
        prompt: `${v.props.portraitPrompt} Portrait, chest-up, in the Mahmoud.exe channel illustration style: bold clean comic lines, dark navy background, cobalt blue rim light and warm orange key light. Drawn character, not photorealistic, no text.`});
  }
  const todo = jobs.filter((j) => !onlyBeats || onlyBeats.includes(j.s.id));
  console.log(`${todo.length} image(s) to generate (no credits; daily image quota).`);
  for (const j of todo) {
    const base = `episodes/${EP}/visuals/${j.s.id}_${j.kind}_v1`;
    // gflow may save .jpg even when asked for .png — accept either.
    const found = () => ['.png', '.jpg', '.jpeg', '.webp'].map((e) => base + e).find((f) => fs.existsSync(`public/${f}`));
    let rel = force ? undefined : found();
    console.log(`\n🖼  ${j.s.id} ${j.kind}${rel ? ' (already generated, registering)' : ''}`);
    if (!rel) {
      const ok = gflow(['image', 't2i', j.prompt, '--model', 'nano2', '--aspect', j.aspect, '--out-file', `public/${base}.png`]);
      if (dry) continue;
      rel = found();
      if (!rel) { console.log(`   ⚠️  ${ok ? 'gflow finished but no file was found at ' + base + '.*' : 'generation failed'}`); continue; }
    }
    if (j.kind === 'image') j.s.visual.asset = rel;
    else j.s.visual.props.portrait = rel;
    history(j.s, j.kind, rel);
    save();
    console.log(`   ✅ ${rel}`);
  }
  // Re-used portraits (e.g. B49 reuses B23's Balwani portrait).
  for (const s of m.scenes) {
    const ref = s.visual.props?.portraitRef;
    if (ref && byId[ref]?.visual.props?.portrait && !s.visual.props.portrait) s.visual.props.portrait = byId[ref].visual.props.portrait;
  }
  if (!dry) save();
}

if (flag('images')) await images();
else await videos();
console.log('\nDone. Preview with: npm run studio');
