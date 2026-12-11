// ElevenLabs client: TTS with character timestamps → word timings, plus text prep for medium pace.
import fs from 'node:fs';

const API = 'https://api.elevenlabs.io/v1';
export const KEY = process.env.ELEVENLABS_API_KEY;
export const VOICE = process.env.ELEVENLABS_VOICE_ID;
if (!KEY || !VOICE) {
  console.error('Missing ELEVENLABS_API_KEY or ELEVENLABS_VOICE_ID in .env');
  process.exit(1);
}

export const voiceConfig = JSON.parse(fs.readFileSync(new URL('../../config/voice.json', import.meta.url)));

/** Apply the pronunciation map (spoken text only). */
export const forSpeech = (text) => {
  let t = text;
  for (const [from, to] of Object.entries(voiceConfig.pronunciation ?? {})) t = t.split(from).join(to);
  return t;
};

/** Medium pace: "…" becomes a comma, except a short dramatic beat (≤2 words before the next stop). */
export const forPace = (text) =>
  text.replace(/…\s*/g, (m, offset, all) => {
    const rest = all.slice(offset + m.length);
    const next = rest.split(/[.؟?!…،,:]/)[0].trim();
    const words = next ? next.split(/\s+/).length : 0;
    return words > 0 && words <= 2 ? '… ' : '، ';
  }).replace(/،\s*([.؟?!])/g, '$1').trim();

export async function tts(text, {model = voiceConfig.model, settings = voiceConfig.settings, previous, next, seed, format = 'mp3_44100_128'} = {}) {
  const body = {text, model_id: model, voice_settings: settings};
  if (seed !== undefined) body.seed = seed;
  if (!/eleven_v[34]/.test(model)) {
    if (previous) body.previous_text = previous;
    if (next) body.next_text = next;
  }
  const res = await fetch(`${API}/text-to-speech/${VOICE}/with-timestamps?output_format=${format}`, {
    method: 'POST',
    headers: {'xi-api-key': KEY, 'Content-Type': 'application/json'},
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${(await res.text()).slice(0, 400)}`);
  const json = await res.json();
  return {audio: Buffer.from(json.audio_base64, 'base64'), alignment: json.normalized_alignment ?? json.alignment};
}

/** Character timestamps → [{text, startMs, endMs}] words. Drops v3 [audio tags]. */
export function toWords(alignment) {
  const {characters: ch, character_start_times_seconds: st, character_end_times_seconds: en} = alignment;
  const words = [];
  let cur = null;
  let inTag = false;
  for (let i = 0; i < ch.length; i++) {
    const c = ch[i];
    if (c === '[') { inTag = true; continue; }
    if (inTag) { if (c === ']') inTag = false; continue; }
    if (/\s/.test(c)) {
      if (cur) { words.push(cur); cur = null; }
      continue;
    }
    if (!cur) cur = {text: '', startMs: Math.round(st[i] * 1000), endMs: 0};
    cur.text += c;
    cur.endMs = Math.round(en[i] * 1000);
  }
  if (cur) words.push(cur);
  return words;
}

export const durationMs = (alignment) => {
  const e = alignment.character_end_times_seconds;
  return Math.round((e[e.length - 1] ?? 0) * 1000);
};
