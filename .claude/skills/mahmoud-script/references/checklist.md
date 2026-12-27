# Before showing the script to Mahmoud — check every box

## Content
- [ ] Cold open hooks in the first line and pays off the title/thumbnail within 30 s.
- [ ] Every fact has a line in `research/sources.md` (link + what it says). No `[VERIFY]` left in lines that will be voiced.
- [ ] Studies: sample size, what was measured, and limits are stated correctly.
- [ ] There is an "other side" chapter, and a practical chapter (not in film/human stories).
- [ ] Channel intro line about Mahmoud right after the cold open (over the Intro animation).
- [ ] Subscribe ask #1 mid-video (~35–45 %, after a payoff) and #2 at the end before «Peace.».
- [ ] Ending calls back the cold open + asks one comment question + «Peace.»
- [ ] Length: 1,150–1,400 words (count only the `[cX-n]` lines). Never under 1,050.

- [ ] Film episode: one character, one object thread, the film's question said once, no solutions list, the ending has its own chapter.
- [ ] Each chapter has one key word that can turn into the thing it means (note it in `director_notes.md`).

## Voice (Mahmoud)
- [ ] Only Jordanian forms (رح، شو، مش، هاد، بدنا، هسا) — none from the "Not" column in voice.md (no «هلأ»).
- [ ] Every scientific term / abbreviation: Arabic then English the first time, English spelling in config/voice.json.
- [ ] Sounds like a person talking, not an article (read each line out loud in your head).
- [ ] At least two of his own phrases appear naturally (not forced).

## AI voice (TTS)
- [ ] No sentence over ~15 words; no line over ~25 words.
- [ ] No «حـ» future; no ambiguous words (إلها، إلي…); hamzas correct.
- [ ] No two consecutive lines start/end with the same word or repeat the same pattern.
- [ ] Max one «…» per line.
- [ ] Every English word and digit is in the pronunciation map → `npm run voice:check` passes.

## Format
- [ ] `**[cX-n]**` ids are continuous; c0 has no heading; chapter headings `## الفصل N: …`.
- [ ] `npm run script:load` runs clean.
