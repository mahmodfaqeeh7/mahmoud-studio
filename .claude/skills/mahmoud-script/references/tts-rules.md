# Writing for the AI voice (lessons from episodes 1–2)

ElevenLabs reads exactly what is written. Every rule here comes from a real problem we had.

## Sentences
- **Short.** One idea per sentence, max ~15 words. A line (`[cX-n]`) = 1–2 sentences, ≤ ~25 words. Long multi-clause lines made the voice rush, stumble and sound "ugly".
- **Full stops are breaths.** Use «.» to end, «،» for a short pause, «…» only for a deliberate dramatic pause (max one per line). Too many «…» = choppy.
- **No back-to-back repeated patterns.** The voice makes them sound like a glitch/repeat. Real cuts we had to make:
  - «مش مطلوب نبعد عنه. مطلوب نعرف نستعمله» → keep only the second.
  - «كلام أكتر، وموقف أقل. محتوى أكتر، وبصمة أقل.» → keep one pair.
  - «…نتيجة قرارك. فاسأل حالك: قديش من قرارك…» → same word twice across two lines = sounds repeated. Change one.
  If two consecutive lines end or start with the same word or structure, rewrite one.
- **No line that only repeats the previous line's idea** (repetition reads as an error in AI voice, even if it was rhetorical in a human recording).

## Spelling for the voice
- Dialect words in their common spelling: هاد، هسا، إشي، كتير، شو، رح.
- Future = «رح», never «حـ» (حـ pulls the voice toward Egyptian).
- Avoid ambiguous unvowelled words that could be read as another word: e.g. «إلها» (could read إلهًا) → «طعمها», «إلي» → «تبعتي».
- Keep hamza where it changes reading (قرأوا، نتائج، أسئلة).
- No tashkeel except a shadda where it prevents a misreading (تسلّمه، بيمثّلنا).

## English words and numbers
- Allowed in the script (subtitles show them as written), but each must be in `config/voice.json` → `pronunciation` (spoken Arabic spelling). Run `npm run voice:check` — it must say every line is plain Arabic.
- Numbers after a prefix (بـ٣٤، و٣) are the riskiest — write them as words or add a map entry.
- Years: «سنة 2024» is mapped; new years need an entry.
- Study titles in English (e.g. Your Brain on ChatGPT): map the whole title.

## Length & takes
- Episode: target 1,150–1,400 words → 8:30–11:00 with intro/outro (V4 ≈ 140–145 words/min of speech).
- Never let a script drop under 1,050 words (the video must stay > 8 min).
- Shorts hook lines: one sentence each, ≤ 12 words.

## The primer
The Jordanian primer sentence is added by the tools before every take and cut out automatically — never write it into the script.
