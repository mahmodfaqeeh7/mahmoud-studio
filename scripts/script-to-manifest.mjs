// Load the approved script (script/script.md) into the manifest: one beat per line for now.
// The storyboard step regroups lines into beats and picks visuals later; line ids and audio stay.
// Usage: npm run script:load            (current episode)   · re-run safely: keeps audio for unchanged lines
import fs from 'node:fs';
import {pickEpisode} from './lib/episode.mjs';

const EP = pickEpisode().id;
const mp = `episodes/${EP}/manifest.json`;
const m = JSON.parse(fs.readFileSync(mp, 'utf8'));
const md = fs.readFileSync(`episodes/${EP}/${m.script ?? 'script/script.md'}`, 'utf8');

const old = new Map(m.scenes.flatMap((s) => s.lines).map((l) => [l.id, l]));
let chapter = 'افتتاحية';
const scenes = [];
for (const raw of md.split('\n')) {
  const h = raw.match(/^##\s+(.+)/);
  if (h) { chapter = h[1].replace(':', ' ·').trim(); continue; }
  const l = raw.match(/^\*\*\[(c\d+-\d+)\]\*\*\s*(.+)$/);
  if (!l) continue;
  const [, id, text] = l;
  const prev = old.get(id);
  const line = prev && prev.text === text.trim() ? prev : {id, text: text.trim()};
  const n = String(scenes.length + 1).padStart(2, '0');
  scenes.push({
    id: `B${n}`, version: 1, status: 'script', chapter, lines: [line],
    estSeconds: Math.round(text.split(/\s+/).length / 2 * 10) / 10,
    visual: {type: 'remotion', component: 'TitleCard', props: {title: chapter}},
    transition: 'fade', history: [],
  });
}
m.scenes = scenes;
m.status = 'script';
fs.writeFileSync(mp, JSON.stringify(m, null, 2) + '\n');
const changed = scenes.filter((s) => !s.lines[0].audio).length;
console.log(`✅ ${EP}: ${scenes.length} lines loaded (${changed} need voice).`);
