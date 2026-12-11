// Publishing exports for the current episode: Arabic .srt subtitles + YouTube chapter timestamps.
// Usage: npm run exports   → episodes/<id>/exports/{subtitles.ar.srt, chapters.txt}
import fs from 'node:fs';
import {lineOffsets, timeline, TRANSITION_FRAMES} from '../src/lib/manifest.ts';
import {pickEpisode} from './lib/episode.mjs';
import {displayWords} from '../src/lib/displayWords.ts';

const ep = pickEpisode();
const m = JSON.parse(fs.readFileSync(`episodes/${ep.id}/manifest.json`, 'utf8'));
const fps = m.fps;
const tl = timeline(m);
const byId = Object.fromEntries(m.scenes.map((s) => [s.id, s]));
const out = `episodes/${ep.id}/exports`;
fs.mkdirSync(out, {recursive: true});

const ts = (ms, sep = ',') => {
  const h = Math.floor(ms / 3600000), mi = Math.floor((ms % 3600000) / 60000), s = Math.floor((ms % 60000) / 1000), r = Math.round(ms % 1000);
  return `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}:${String(s).padStart(2, '0')}${sep}${String(r).padStart(3, '0')}`;
};
const yt = (ms) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

// Same grouping as the on-screen subtitles: ≤6 words or ≤2.6 s, break after punctuation.
const paginate = (words, maxWords = 6, maxMs = 2600) => {
  const pages = []; let cur = [];
  for (const w of words) {
    if (cur.length && (cur.length >= maxWords || w.endMs - cur[0].startMs > maxMs)) { pages.push(cur); cur = []; }
    cur.push(w);
    if (/[.!?؟…،]$/.test(w.text)) { pages.push(cur); cur = []; }
  }
  if (cur.length) pages.push(cur);
  // never leave a lonely 1-word cue: glue it to the previous page (up to 8 words)
  for (let i = pages.length - 1; i > 0; i--) {
    if (pages[i].length === 1 && pages[i - 1].length + 1 <= 8) { pages[i - 1].push(...pages[i]); pages.splice(i, 1); }
  }
  return pages;
};

const cues = [];
const chapters = [];
for (const x of tl) {
  const s = byId[x.id];
  if (!s) continue;
  const startMs = ((x.from + TRANSITION_FRAMES) / fps) * 1000;
  if (s.chapter && !chapters.some((c) => c.name === s.chapter)) chapters.push({name: s.chapter, ms: Math.max(0, (x.from / fps) * 1000)});
  const offs = lineOffsets(s);
  s.lines.forEach((l, i) => {
    if (!l.words?.length) return;
    for (const p of paginate(displayWords(l.words))) {
      cues.push({a: startMs + offs[i] + p[0].startMs, b: startMs + offs[i] + p[p.length - 1].endMs + 150, t: p.map((w) => w.text).join(' ')});
    }
  });
}
// no overlaps
for (let i = 0; i < cues.length - 1; i++) cues[i].b = Math.min(cues[i].b, cues[i + 1].a - 20);
fs.writeFileSync(`${out}/subtitles.ar.srt`, cues.map((c, i) => `${i + 1}\n${ts(c.a)} --> ${ts(c.b)}\n${c.t}\n`).join('\n'));

// YouTube chapters: first must be 0:00, each ≥10 s.
chapters[0].ms = 0;
const intro = tl.find((x) => x.id === 'INTRO');
const list = chapters.filter((c, i) => i === 0 || c.ms - chapters[i - 1].ms >= 10000);
fs.writeFileSync(`${out}/chapters.txt`, list.map((c) => `${yt(c.ms)} ${c.name.replace(/^الفصل [^·]+· /, '')}`).join('\n') + '\n');
const end = tl[tl.length - 1].to / fps;
console.log(`✅ ${cues.length} subtitle cues → ${out}/subtitles.ar.srt`);
console.log(`✅ ${list.length} chapters → ${out}/chapters.txt   (video ${yt(end * 1000)}${intro ? `, intro at ${yt(intro.from / fps * 1000)}` : ''})`);
console.log(fs.readFileSync(`${out}/chapters.txt`, 'utf8'));
