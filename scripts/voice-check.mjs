// Pronunciation check before spending credits: shows what ElevenLabs will actually read,
// and flags anything risky (digits, Latin words) that the pronunciation map didn't convert.
// Usage: npm run voice:check
import fs from 'node:fs';
import {pickEpisode} from './lib/episode.mjs';
const voiceConfig = JSON.parse(fs.readFileSync('config/voice.json', 'utf8'));

const EP = pickEpisode().id;
const m = JSON.parse(fs.readFileSync(`episodes/${EP}/manifest.json`, 'utf8'));
const forSpeech = (t) => { for (const [a, b] of Object.entries(voiceConfig.pronunciation ?? {})) t = t.split(a).join(b); return t; };
let bad = 0;
for (const l of m.scenes.flatMap((s) => s.lines)) {
  const said = forSpeech(l.text);
  const risky = said.match(/[0-9]+|[A-Za-z][A-Za-z.'-]*/g);
  if (risky) { bad++; console.log(`⚠️  ${l.id}: ${risky.join(', ')}\n    ${said}`); }
}
console.log(bad ? `\n${bad} line(s) still have digits/English → add them to config/voice.json "pronunciation".` : '✅ Every line is plain Arabic for the voice.');
