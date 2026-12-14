---
name: mahmoud-short-standalone
description: Make a standalone YouTube Short (25–55 s, not cut from an episode) for Mahmoud.exe in the vertical endless-board style — idea, script, sources, voice, Remotion board, cover, title/tags. Use for "a separate short", "short for an empty day", or any new standalone Short.
---

# Standalone Shorts (vertical board) — accepted Dec 2026

Purpose: fill the empty days of the calendar (`docs/CALENDAR.md`) with Shorts on the channel's topics
(tech, AI, scams, psychology of money/attention) so they bring the RIGHT subscribers. 25–55 s.
Reference implementation: `episodes/solo-001-price99/` + `src/board/Solo001.tsx` (blocks in `src/board/kit.tsx`).
Rules adapted from Hasan Aboul Hasan's MIT project "claude-faceless-shorts-creator" (learnwithhasan.com guide) + our skills
`mahmoud-script`, `mahmoud-board`, research report "YouTube reach for new Arabic channel".

## 1. Plan first (Mahmoud approves the script before anything is rendered)
Structure:
1. **Frame 0 = the payoff/hook already on screen.** No fade from black, no logo intro. Frame 0 is also the cover in the feed.
2. **One piece of context** — only what the payoff needs, no topic history.
3. **Reveal in 2–4 steps**, each landing on a spoken word.
4. **Twist** worth sharing (for Arabic viewers, look for the angle that hits *them*).
5. **Loop:** the last frame = the first frame (camera flies back to the start, extra marks fade out). No "comment below / subscribe" outro.
- Length: ~2.5 Arabic words per second → 100 words ≈ 40 s. Too long? Cut words, never speed the voice up.
- Name a phenomenon in **Arabic + English** the first time («تحيّز الرقم الأول»… أو بالإنجليزي: Left-Digit Bias). On screen: Arabic big, English (Inter) small under it.
- Facts need sources → `episodes/<id>/research/sources.md`. Unverified numbers stay out.

## 2. Files
```
episodes/solo-NNN-slug/
  manifest.json        one scene per line (lines c0-1, c0-2 … chapters of ≤3 lines = small voice takes)
  script/script.md     the approved script
  research/sources.md
  exports/youtube.md   title, description, hashtags, tags, Related video, pinned comment
  exports/cover.jpg    = frame 0
config/episodes.json   entry {id, comp: "SoloNNN", out, title, solo: true}   (NOT "current")
config/voice.json      pronunciation for every English word / number (spoken in Arabic letters; subtitles show the written form)
src/board/SoloNNN.tsx  the board (copy Solo001 as a start) · registered in src/Root.tsx (folder "Solo")
```

## 3. The vertical board (follow `mahmoud-board`)
- Canvas 1080×1920. Content anchored at screen (470, 690): **content zone ≈ y 120–1250**.
- **Safe areas:** keep the bottom 340 px and the right 160 px free of key content (YouTube UI). Captions at y≈1300–1560 on a dark band.
- Camera moves 25–50% of the screen between lines; one step back (scale ≈0.75) to frame two ideas together; final fly-back to the start for the loop.
- Timing comes from the voice (line start = previous line end + 250 ms); inside a line place elements at fractions of the line (`k(i, 0.6)`) where the key word falls.
- Music: `public/music/*.mp3` at volume ≈0.1 (free library, no credits).

## 4. Commands (Mahmoud's PC)
```
git pull
npm run solo -- --id=solo-NNN-slug        # voice (V4 + primer, small takes) if missing → render → out/solo/<id>/short.mp4
npm run solo -- --id=... --render-only    # re-render after visual fixes (0 credits)
```
Voice cost ≈ characters of the script + the primer per take (≈ 700–900 credits for a 40 s Short).

## 5. Check before delivering
Render stills at each payoff moment and confirm the thing being said is on screen; check frame 0 and the last frame match;
check nothing important sits in the bottom 340 px / right 160 px; spelling (ة/ه, أ/إ/ا).

## 6. Publish package
Title ≤ 50 chars, keyword-first; 2–3 hashtags; tags = spelling variants + English terms; Related video = the closest episode;
pinned comment = a question (no links). Shorts are judged on engaged views / viewed-vs-swiped and subscribers gained, not raw views.
