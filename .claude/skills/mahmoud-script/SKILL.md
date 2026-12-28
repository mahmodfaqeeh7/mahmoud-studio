---
name: mahmoud-script
description: Write, rewrite or review an episode or Short script for the YouTube channel "Mahmoud.exe | محمود" in Mahmoud's Jordanian (Ammani) voice, ready for his ElevenLabs voice clone. Use for any new episode script, rewriting an old video or transcript, Short hooks, fixing lines that the AI voice reads badly, or checking a script before voicing.
---

# Mahmoud.exe script writer

Scripts on this channel are read by an AI clone of Mahmoud's voice (ElevenLabs eleven_v4, Jordanian primer before each take).
A script is good when it sounds like Mahmoud talking to a friend about something important, AND the voice can read every line cleanly the first time.

## Workflow (follow in order)

1. **Research first.** Facts go in `episodes/<id>/research/sources.md` with links. Use the web for anything current. Re-read each study: who, when, how many people, what was measured, what it did NOT show. Never repeat a claim from memory or from an old video without checking it.
2. **Find the angle + hook** (see `references/structure.md`). Use `claude-youtube` sub-skills `ideate` and `hook` for options; pick one and say why.
3. **Outline** the chapters (9–12 min ≈ 1,100–1,400 words at ~140 words/min for V4; Shorts 35–55 s ≈ 80–120 words).
4. **Write** in Mahmoud's voice (`references/voice.md`) with the TTS rules (`references/tts-rules.md`).
5. **Self-review** with `references/checklist.md` — every box, every line. Fix before showing.
6. **Deliver** `episodes/<id>/script/script.md` in the house format, then run `npm run script:load` and `npm run voice:check`. Mahmoud approves before any voicing.

## House format

```
# سكربت الحلقة: <title>
<one-line note: what changed / length estimate>

**[c0-1]** أول سطر…

## الفصل ١: <chapter title>
**[c1-1]** …
```
- `c<chapter>-<n>`, one line = one or two short sentences = one voice clip.
- c0 is the cold open (no chapter heading). Chapter headings become YouTube chapters and on-screen tags.
- Digits are fine in the script (subtitles show them); the pronunciation map in `config/voice.json` converts them. Add any new English word or number to that map.

## Non-negotiables
- Jordanian (Ammani) only — never mix in Egyptian, Gulf, Lebanese or Syrian forms (see voice.md "never" list).
- Every factual line traceable to `sources.md`; mark anything unverified `[VERIFY]` and do not voice it until resolved.
- Studies stated exactly: sample size, what was measured, and limits ("دراسة أولية", "قبل المراجعة") when true.
- Real people: tell their story fairly, no invented quotes, no mocking of private people.
- No copyrighted lyrics, film quotes or clip dialogue in the script.
- End every long episode with a callback to the cold open + one question for the comments.
- **Channel intro line (every long episode, Mahmoud Dec 2026):** right after the cold open, one line spoken over the channel intro animation. It describes what the viewer GETS from the channel, never a list of topics (Mahmoud: general, not limited to subjects), e.g. «أنا محمود. وهون بنفهم سوا القصص اللي بتغيّر عالمنا… ببساطة.» (Mahmoud, Dec 21 2026: «وبدون تهويل» is removed for good — never use it again) Keep the same line every episode (it's the channel's signature) unless Mahmoud changes it; ≤ 6 s. In the manifest it is its own beat right after `introAfter` with `visual.component: "Intro"` (Episode then skips the silent intro).
- **Two subscribe asks — ALWAYS, every long episode, no exceptions (Mahmoud):** (1) mid-video, right after a payoff moment at ~35–45 %, tied to what's coming next («إذا فهمت … لهون، اشترك بالقناة. لأنه الجاي…»); (2) at the end, after the comment question and before «Peace.». One sentence each, never begging, never at the very start. Visual: `Character` pointing/waving with caption «اشترك بالقناة».
- Use line ids `cx-1/2/3` for these when adding them to a finished episode, so only they get voiced (0 re-takes of approved chapters).

## Board runs
Mark 3–4 min per episode of explaining passages with `[BOARD]` … `[/BOARD]` (runs of 40–90 s). Lines inside should build an argument step by step (claim → evidence → twist → number) so each line can become one board moment. Details: skill `mahmoud-board`.

## Naming a phenomenon or an abbreviation (Mahmoud, Dec 2026)
The first time a syndrome, bias, scientific term **or abbreviation** (NSA, NIST, AI, BIP, RSA…) is named, say it in Arabic and then in English: «تحيّز الرقم الأول»… أو بالإنجليزي: Left-Digit Bias. Write the English in Latin letters in the script and add its Arabic-letter spelling to `config/voice.json` pronunciation (the voice reads Arabic letters; subtitles show the English). After the first time, Arabic only (an abbreviation may stay as the short form after that). Example: «وكالة الأمن القومي الأمريكية… أو بالإنجليزي: NSA».

## The first 60 seconds (from real retention, Dec 28 2026: `docs/ANALYTICS.md`)
Ep5 and Ep6 both lost half the viewers by 0:30 and about two thirds by 1:20; whoever passed that point stayed almost to the end. So the opening is the part to fix.
1. First sentence = a person in a strange situation. Never a date, a year, a court or a university name.
2. Deliver what the title and thumbnail promised inside the first 10 seconds. In a film episode, the film and its hero come first. (Ep5 opened with Stanford and named the film only at 1:31.) Science or history parallels come later, inside the story.
3. Open ONE question and leave it open. Never summarise the outcome. (Ep6 told verdict, annulment, release and lawyer in 40 s.)
4. Signature line by about 0:30 and into the story by 0:35. The story does not restart from «خلينا نرجع لورا» with background facts: the next line is an action.
5. Keep admin lines out of the hook («القصة مش حقيقية», «رح نحكي النهاية»): the spoiler note goes on screen as small text and in the description.
6. Before sending a script, print the first 60 s and write next to each line what makes the viewer stay. Delete lines with no answer.

## Film episodes (learned on Ep7 «كفرناحوم», Dec 27 2026)
- Follow ONE character from start to end. Actors and the making-of get a line or two at most.
- Find the object that carries the story (Ep7: the missing paper) and bring it back in every chapter; it also becomes the morph thread on screen.
- Pull out the film's real question and say it plainly once, at the peak. Then give the opposing view or the answer from our religion when he asks for it.
- **Raise the problem, don't give solutions** (his call): no advice lists, unless the topic is a scam or something practical.
- His opinions are firm: «أكيد مستحيل يبرّر», not «بس برأيي ما بيبرّر». Ask him before writing an opinion in his voice.
- The last scene of the film is the emotional end: its own chapter, short lines, music off for two seconds, then the question to the viewer.
- Heavy content (drugs, abuse, pregnancy): one line, no details, no methods.
- He sends the plot summary or watches the film; check it against two other sources and mark the differences.
- **Play a game with the viewer** when the film gives one (Ep8: the room behind the text changes; at the middle we ask what changed; one scene repeats word for word and the narrator says «لأ، الفيديو ما علّق»). It must be the film's own idea, not a gimmick.
- Look for the official screenplay PDF (studios publish them for awards season): best source for exact events.
- **Quran and hadith:** check the exact text and reference online. The verse is shown on screen in full (`VerseCard`); the voice gives only the meaning, in his words. Keep the full idea (Ep7: trusting God for provision AND being responsible for your children).
- Names that can be misread get a pronunciation entry («سحر» -> «سَحَر»).

## Words Mahmoud corrected
- «هسا», never «هلأ / هلّق» (also in chat replies to Mahmoud).
- «الأغلب», never «المعدّل» for "most people".
