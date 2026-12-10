// Generate several voice variants of the same paragraph, each auto-cleaned. Listen and pick one.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {KEY, VOICE, voiceConfig, forSpeech} from './lib/eleven.mjs';

// Medium pace: "…" makes long dramatic pauses, so most become commas; keep a few for effect.
const TEXT =
  'قبل ما تدخل السجن بـ34 يوم، إليزابيث هولمز فتحت باب بيتها للكاميرا. ' +
  'هولمز رجعت عرضتها مرة ثانية، وأخدت نفس الجواب. فبدل ما توقف، راحت لبروفيسور ثاني: تشانينغ روبرتسون. وهاد… صدّقها. ' +
  'وبـ2014، وصل تقييم الشركة لحوالي 9 مليار دولار، ومنهم وزيرين خارجية: جورج شولتز وهنري كيسنجر.';

const TAG = '[Jordanian Arabic accent, conversational, medium pace]';

const VARIANTS = [
  {name: 'A_v3_natural', model: 'eleven_v3', text: `${TAG} ${TEXT}`, s: {stability: 0.5, similarity_boost: 0.65, style: 0.15, use_speaker_boost: false}},
  {name: 'B_v3_robust', model: 'eleven_v3', text: `${TAG} ${TEXT}`, s: {stability: 1.0, similarity_boost: 0.6, style: 0, use_speaker_boost: false}},
  {name: 'C_v3_lowsim', model: 'eleven_v3', text: `${TAG} ${TEXT}`, s: {stability: 0.5, similarity_boost: 0.45, style: 0.1, use_speaker_boost: false}},
  {name: 'D_v2_steady', model: 'eleven_multilingual_v2', text: TEXT, s: {stability: 0.6, similarity_boost: 0.6, style: 0.1, use_speaker_boost: false, speed: 1.05}},
];

const pick = process.argv.slice(2);
fs.mkdirSync('out/voice-variants', {recursive: true});
let credits = 0;
for (const v of VARIANTS.filter((v) => !pick.length || pick.some((p) => v.name.startsWith(p)))) {
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: {'xi-api-key': KEY, 'Content-Type': 'application/json'},
    body: JSON.stringify({text: forSpeech(v.text), model_id: v.model, voice_settings: v.s}),
  });
  if (!res.ok) {
    console.log(`❌ ${v.name}: ${res.status} ${(await res.text()).slice(0, 300)}`);
    continue;
  }
  const raw = `out/voice-variants/${v.name}_raw.mp3`;
  const clean = `out/voice-variants/${v.name}.mp3`;
  fs.writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-af', voiceConfig.cleanupChain, '-b:a', '192k', clean]);
  const dur = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', clean]).toString().trim();
  credits += v.text.length;
  console.log(`✅ ${v.name}: ${Number(dur).toFixed(1)}s → ${clean}`);
}
console.log(`\n~${credits} credits used. Listen: open out/voice-variants`);
