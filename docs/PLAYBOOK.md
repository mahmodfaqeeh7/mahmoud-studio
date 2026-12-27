# Mahmoud.exe — Production Playbook (house standard)

Locked after episode 1 (Theranos), approved by Mahmoud on 2026-12-10.
Every new episode follows this exactly unless Mahmoud asks otherwise. Settings live in `config/`.

---

## 1. Brand
- Colours: Night `#070F26` · Navy `#0D1B4A` · Cobalt `#0B4BD4` · **Orange `#FF7A00` = one thing per frame** · Paper `#F4EFE6` · Mist `#8A97B8`
- Fonts: Cairo 900/700 (Arabic), Inter 800 (Mahmoud.exe wordmark, numbers, Latin-only text)
- Style: **comic host, cinematic world**. Host = the illustrated Mahmoud (14 poses in `public/brand/poses`).
- Retired: teal, purple, mint, red, the fox, neon city.
- Latin-only text inside Arabic layouts must stay LTR (`ltrIfLatin()` in `src/brand.ts`) or dates flip.

## 2. Script (Mahmoud writes or approves)
- Jordanian/Levantine, conversational, documentary/thriller tone. Lines marked `**[c<chapter>-<n>]**`.
- Structure that worked: **cold open (2–3 lines) → channel intro → chapters → callback to the opening → question to the audience**.
- A "recipe"/motif introduced early and called back at the end (B04 → B16 → B58 in ep1).
- Every factual claim → `research/sources.md` (claim · status · source). Re-check anything that may have changed (sentences, dates, releases).
- Legal care: present findings as "according to SEC / DOJ / his account"; give the defence's position; distinguish convictions from acquittals.
- Target 8–10 min narration (~1,300 words at ~130 wpm).

## 3. Storyboard → `manifest.json`
- **One beat ≈ 10 s** (one visual per beat; a beat carries 1–2 script lines). Ep1: 60 beats.
- `introAfter` = last cold-open beat. `chapter` label on each beat (shown as a tag when it changes).
- Mix: aim ~70% Remotion animation; AI footage only as far as **free daily Flow credits** reach (no paid API, ever).
- Real people: **drawn portraits** (FactCard) or licensed photos — never photorealistic AI likenesses. Veo prompts: no faces, no logos, no text.
- Every Veo/image beat needs a `fallback: {text, sub}` (animated MoodScene) so the episode never has gaps.
- **Motion style (accepted Dec 27 2026):** read skill `mahmoud-motion` before storyboarding. Fast one-shape hook, word-by-word text (`"kinetic": true`), one key word per chapter that turns into what it means, morph + board for the argument, slow 3D or film clips for the emotional moments.
- **Board runs (accepted Dec 2026):** 3–4 min per episode, split into runs of 40–90 s in explaining chapters, in the "endless board" style — skill `mahmoud-board` (camera shifts 25–50% of a screen, content draws in place, zoom-out recap at the end of each run). Mark them `[BOARD]…[/BOARD]` in the script.
- Scene types (`src/scenes`): TitleCard · StatCounter · Timeline · Character · ImageScene · VideoScene · Viewfinder · Checklist · CycleDiagram · SplitVerdict · NameMorph · FactCard · NameWall · DocumentCard · Headline · VerdictBoard · MoodScene.

## 4. Voice (ElevenLabs, Instant clone of Mahmoud)
- **Chapter takes only:** `npm run voice:chapters -- --chapters=all` (one take per chapter keeps accent + feeling constant).
- From episode 2 (new voice): preset **V4** (`eleven_v4`, stability 0.5, similarity 0.9, accent + tone tag), **seed 4242**.
- Chapters are recorded in **small takes** (≤ ~380 chars / 3 lines) and every cut is snapped to a real pause; clips whose edges are loud are listed as ⚠️ at the end.
- **No English tag with eleven_v4** (its timestamps count the tag as speech and shift every cut). v3 still uses it.
- **Jordanian primer before EVERY take** (chapters and Short hooks): `config/voice.json` → `primer`. It is cut out automatically by the character timestamps.
- Script for the voice: short sentences, one idea each; English words and numbers are converted by the pronunciation map; run `npm run voice:check` before recording.
- Episode 1 (old voice) used preset **B** (`eleven_v3`, stability 1.0, similarity 0.6). Fallback for the new voice: **H** (`eleven_multilingual_v2`, similarity 1.0).
- Accent tag on every take: `[Jordanian (Ammani) Levantine Arabic accent, consistent throughout, …]`. Tone per chapter: `config/voice.json → chapterTones`.
- Numbers after بـ / و: add spelled-out forms to `pronunciation` (بـ34 → بأربعة وتلاتين). Do this **before** generating.
- Review: listen to `out/ep<N>/voice/all.mp3` (one folder per episode: `out/ep3/voice/c0.mp3`, `out/ep3/shorts/short1.mp4`); redo one chapter with `--seed=<other>`.
- Cost ≈ 1 credit/char → ~9k credits per episode.

## 5. Music
- Reusable library (`public/music`, generated once with `npm run music`): **mystery · tension · pulse · reflective**, 75 s seamless loops at −20 LUFS.
- Per episode: `episodes/<id>/music.json` → mood per chapter, intro/outro moods, silence beats, volumes.
- **~90% covered**; silence ≈5% at the mid-episode twist and on the final lines to the audience (ep1: B20–B22, B59–B60).
- Ducking: 0.22 under voice, 0.50 in pauses, 10-frame ramps; 30-frame crossfades between moods.

## 6. Visual generation (Flow via gflow-cli, free credits only)
- `npm run flow -- --images` first (free): scene images 16:9 + drawn portraits 3:4, model `nano2`. gflow saves **.jpg** — the script accepts it.
- `npm run flow` → Veo 3.1 **Lite**, 16:9, **no `--duration` flag** (refused on this account; default ≈8 s, 720p/24fps). 10 credits/clip, 50 free/day → 5 clips/day, in `videoPriority` order. Stops itself when credits run out; rerun next day.
- Clips shorter than their beat slow down (≥0.6×) then hold the last frame.

## 7. Render & fixes
- Full render (voice + music + video mixed): `npm run render` (≈30–60 min on the Intel MacBook).
- Small fixes without a full render: regenerate with `--fit` (keeps length) or add new images/clips, then `npm run patch` → `out/<ep>_patched.mp4`. Patch refuses if timing changed.
- Previews: `npm run studio` → `Beat` (one beat), `ColdOpen`, full episode.

## 7b. Shorts (3 per episode)
- Defined in `episodes/<id>/shorts.json`: each Short = existing episode lines (by id, `fromWord` to cut a context-dependent opening) + optional NEW spoken hook (`{hook, text, visual}`).
- Pick standalone stories of 40–58 s that make sense without the episode; strongest hook in the first 2 s.
- Layout 1080×1920: hook title top (orange box) · beat visual in the middle · big word-by-word captions · bottom ~350 px kept clear for YouTube's UI · end card "الحلقة كاملة على القناة".
- Commands: `npm run voice:shorts` (new hooks, ~100 credits each) → `npm run shorts` → `out/shorts/*.mp4` + `exports/shorts.md` (titles/descriptions).
- Post during the week after the episode, one every 2 days.

## 8. QC before delivery
- Subtitles in sync and spelled right (ة/ه, أ/إ/ا) · numbers spoken correctly · no accent slips (all.mp3) · music silent at the planned beats · no placeholder cards left · loudness ≈ −14 to −16 LUFS · 1920×1080 · thumbnail Arabic spelling.

## 9. New episode — checklist
```bash
npm run new-episode -- --slug=<topic> --title="العنوان | Title"
# research → script.md (approve) → storyboard into manifest.json (approve) → music.json moods
npm run voice:chapters -- --chapters=all
npm run flow -- --images && npm run flow        # then `npm run flow` daily until done
npm run render
```

## 10. Lessons learned (ep1)
- Per-line TTS = mood/accent drift → always chapter takes.
- Instant clone copies room noise → record clean (closet, 15–20 cm, AC off, "Remove background noise" on upload); cleanup chain handles the rest.
- Without the primer the model drifts Egyptian (both v2 and v3) → always keep the primer.
- "بـ" + digits is misread → spell numbers out.
- gflow: no `--duration` on Veo Lite; images come back as .jpg.
- Never put secrets in chat or git: keys live only in `.env`.
