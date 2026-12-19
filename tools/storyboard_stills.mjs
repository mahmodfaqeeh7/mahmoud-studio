// Render one JPG per beat of the E005 manifest (storyboard review): node tools/storyboard_stills.mjs [B01 B02 ...] -> /tmp/sb
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'fs';
const m = JSON.parse(fs.readFileSync('episodes/episode-005-the-hole/manifest.json'));
const serveUrl = await bundle({entryPoint: 'src/index.ts'});
const exe = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
fs.mkdirSync('/tmp/sb', {recursive: true});
const only = process.argv.slice(2);
for (const s of m.scenes) {
  if (only.length && !only.includes(s.id)) continue;
  try {
  const comp = await selectComposition({serveUrl, id: 'E005-Beat', inputProps: {manifest: m, beat: s.id}, browserExecutable: exe});
  const frame = Math.min(comp.durationInFrames - 1, Math.round(comp.durationInFrames * 0.7));
  await renderStill({serveUrl, composition: comp, inputProps: {manifest: m, beat: s.id}, frame, output: `/tmp/sb/${s.id}.jpg`, imageFormat: 'jpeg', jpegQuality: 70, browserExecutable: exe, scale: 0.5});
  process.stdout.write(s.id + ' ');
  } catch (e) { console.log('\nFAIL', s.id, s.visual.component, String(e.message).slice(0, 120)); }
}
