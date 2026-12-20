// Review sheet for an episode's Shorts: one still per line (middle of each beat). node tools/shorts_stills.mjs E005 [n...] -> /tmp/shs/S<n>_<i>.jpg
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'fs';
const [prefix, ...only] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: 'src/index.ts'});
const exe = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
fs.mkdirSync('/tmp/shs', {recursive: true});
for (const n of only.length ? only : [1, 2, 3, 4, 5]) {
  const comp = await selectComposition({serveUrl, id: `${prefix}-Short${n}`, browserExecutable: exe});
  const steps = 12;
  for (let i = 0; i < steps; i++) {
    const frame = Math.round(((i + 0.5) / steps) * (comp.durationInFrames - 100));
    await renderStill({serveUrl, composition: comp, frame, output: `/tmp/shs/S${n}_${String(i).padStart(2, '0')}.jpg`, imageFormat: 'jpeg', jpegQuality: 60, scale: 0.3, browserExecutable: exe});
  }
  process.stdout.write(`S${n} `);
}
