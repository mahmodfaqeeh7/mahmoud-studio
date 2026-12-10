// Transcribe an audio/video file with ElevenLabs Speech-to-Text (Arabic) → JSON (word timings) + readable Markdown.
// Cost ≈ 330 credits per minute. Usage:
//   npm run transcribe -- "inbox/_work/speech16k.wav"
import fs from 'node:fs';
import path from 'node:path';

const KEY = process.env.ELEVENLABS_API_KEY;
if (!KEY) { console.error('Missing ELEVENLABS_API_KEY in .env'); process.exit(1); }
const file = process.argv.slice(2).find((a) => !a.startsWith('--'));
const model = process.argv.find((a) => a.startsWith('--model='))?.split('=')[1] ?? 'scribe_v1';
if (!file || !fs.existsSync(file)) { console.error(`File not found: ${file}`); process.exit(1); }

const form = new FormData();
form.append('model_id', model);
form.append('language_code', 'ara');
form.append('tag_audio_events', 'false');
form.append('timestamps_granularity', 'word');
form.append('file', new Blob([fs.readFileSync(file)]), path.basename(file));

console.log(`📝 Transcribing ${file} with ${model}…`);
const res = await fetch('https://api.elevenlabs.io/v1/speech-to-text', {method: 'POST', headers: {'xi-api-key': KEY}, body: form});
if (!res.ok) { console.error(`ElevenLabs ${res.status}: ${(await res.text()).slice(0, 400)}`); process.exit(1); }
const j = await res.json();

const base = file.replace(/\.[^.]+$/, '') + '_transcript';
fs.writeFileSync(`${base}.json`, JSON.stringify(j, null, 1));
// readable version: a new paragraph at every pause longer than 0.9 s, with a timestamp
const words = (j.words ?? []).filter((w) => w.type === 'word' || w.type === undefined);
const paras = [];
let cur = null, last = -1;
for (const w of words) {
  if (!cur || w.start - last > 0.9) { cur = {t: w.start, text: []}; paras.push(cur); }
  cur.text.push(w.text);
  last = w.end;
}
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
fs.writeFileSync(`${base}.md`, paras.map((p) => `[${mmss(p.t)}] ${p.text.join(' ')}`).join('\n\n') + '\n');
console.log(`✅ ${words.length} words → ${base}.md (+ .json with timings)`);
