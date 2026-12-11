// Accent test for a (new) voice: the current episode's first lines, several presets, NO cleanup (raw ElevenLabs).
// Usage: npm run voice:accent            (presets E F G H)   ·   npm run voice:accent -- B E   (pick presets)
// The Jordanian primer sentence is kept at the start here so you can hear it (add --noprimer to compare).
// Listen: out/voice-accent/<preset>.mp3 — then use the winner:  npm run voice:chapters -- --chapters=c0 --preset=<winner>
import fs from 'node:fs';
import {pickEpisode} from './lib/episode.mjs';
import {tts, forSpeech, forPace, voiceConfig} from './lib/eleven.mjs';
import {PRESETS} from './lib/presets.mjs';

const EP = pickEpisode().id;
const m = JSON.parse(fs.readFileSync(`episodes/${EP}/manifest.json`, 'utf8'));
const lines = m.scenes.flatMap((s) => s.lines).slice(0, 4).map((l) => forPace(forSpeech(l.text)));
const body = lines.join('\n\n');
const ACCENT = `[Jordanian (Ammani) Levantine Arabic accent, NOT Egyptian, consistent throughout, ${voiceConfig.defaultTone}]`;
const PRIMER = process.argv.includes('--noprimer') ? '' : `${voiceConfig.primer}\n\n`;
const pick = process.argv.slice(2).filter((a) => PRESETS[a]);
const names = pick.length ? pick : ['E', 'F', 'G', 'H'];
fs.mkdirSync('out/voice-accent', {recursive: true});
let credits = 0;
for (const n of names) {
  const p = PRESETS[n];
  const text = /eleven_v[34]/.test(p.model) ? `${ACCENT} ${PRIMER}${body}` : `${PRIMER}${body}`;
  try {
    const r = await tts(text, {model: p.model, settings: p.settings, seed: 4242});
    fs.writeFileSync(`out/voice-accent/${n}.mp3`, r.audio);
    credits += text.length;
    console.log(`✅ ${n} (${p.model}, stability ${p.settings.stability}, similarity ${p.settings.similarity_boost}) → out/voice-accent/${n}.mp3`);
  } catch (e) { console.log(`❌ ${n}: ${e.message}`); }
}
console.log(`\n~${credits} credits used. Open the folder:  start out\\voice-accent`);
