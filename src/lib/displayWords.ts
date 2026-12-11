// The voice reads English words and numbers spelled in Arabic letters (config/voice.json "pronunciation"),
// so the word timings come back as "تشات جي بي تي". Subtitles must show what the script says ("ChatGPT").
// This merges those spoken word runs back into the written form, keeping their timing.
import voice from '../../config/voice.json' with {type: 'json'};

type W = {text: string; startMs: number; endMs: number};
const PUNCT = /[.،,؟?!:;…"«»]+$/u;
const bare = (t: string) => t.replace(PUNCT, '');

// spoken (as tokens) → written, longest first so "يور برين أون تشات جي بي تي" wins over "تشات جي بي تي"
const RULES = Object.entries((voice as {pronunciation?: Record<string, string>}).pronunciation ?? {})
  .filter(([written, spoken]) => /[A-Za-z0-9]/.test(written) && written.trim() !== spoken.trim())
  .map(([written, spoken]) => ({written: written.trim(), spoken: spoken.trim().split(/\s+/).map(bare)}))
  .sort((a, b) => b.spoken.length - a.spoken.length);

export const displayWords = <T extends W>(words: T[]): T[] => {
  const out: T[] = [];
  for (let i = 0; i < words.length; ) {
    const rule = RULES.find((r) => r.spoken.every((s, k) => words[i + k] && bare(words[i + k].text) === s));
    if (!rule) { out.push(words[i]); i++; continue; }
    const last = words[i + rule.spoken.length - 1];
    const tail = last.text.match(PUNCT)?.[0] ?? '';
    out.push({...words[i], text: rule.written.replace(/[.]$/, '') + tail, endMs: last.endMs});
    i += rule.spoken.length;
  }
  return out;
};
