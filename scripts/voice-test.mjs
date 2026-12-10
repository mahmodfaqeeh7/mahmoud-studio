// Pronunciation + dialect test: one paragraph, two models. Listen and pick.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {voiceConfig} from './lib/eleven.mjs';
import {tts, forSpeech, durationMs} from './lib/eleven.mjs';

const TEXT =
  'قبل ما تدخل السجن بـ34 يوم… إليزابيث هولمز فتحت باب بيتها للكاميرا. ' +
  'هولمز رجعت عرضتها مرة ثانية… وأخدت نفس الجواب. فبدل ما توقف… راحت لبروفيسور ثاني: تشانينغ روبرتسون. وهاد… صدّقها. ' +
  'وبـ2014، وصل تقييم Theranos لحوالي 9 مليار دولار… ومنهم وزيرين خارجية: جورج شولتز وهنري كيسنجر.';

const models = process.argv[2] ? [process.argv[2]] : ['eleven_v3'];
fs.mkdirSync('out/voice-test', {recursive: true});
fs.writeFileSync('out/voice-test/text.txt', forSpeech(TEXT));

for (const model of models) {
  try {
    const t0 = Date.now();
    const r = await tts(forSpeech(TEXT), {model});
    const file = `out/voice-test/${model}.mp3`;
    fs.writeFileSync(file, r.audio);
    const clean = file.replace('.mp3', '_clean.mp3');
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', file, '-af', voiceConfig.cleanupChain, '-b:a', '192k', clean]);
    console.log(`✅ ${model}: ${(durationMs(r.alignment) / 1000).toFixed(1)}s audio, ${r.chars} chars, ${((Date.now() - t0) / 1000).toFixed(1)}s → ${file} (+ _clean)`);
  } catch (e) {
    console.log(`❌ ${model}: ${e.message}`);
  }
}
console.log('\nListen:  open out/voice-test');
