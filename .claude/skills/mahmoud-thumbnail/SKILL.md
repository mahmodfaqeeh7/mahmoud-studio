---
name: mahmoud-thumbnail
description: Design and render YouTube thumbnails for the channel "Mahmoud.exe | محمود" — the "one giant word" style (huge heavy Arabic word, B&W subject standing inside it) plus the cinematic AI-background style. Use for any thumbnail request, A/B thumbnail sets, or reviewing a thumbnail idea.
---

# Mahmoud.exe thumbnails

> **Rule (Mahmoud, Dec 2026): the host character is NOT the default.** The channel isn't a known brand yet, so his face doesn't make people click. Use the SUBJECT instead: a real object/photo/logo the story is about (goldfish bowl, cigarette + tobacco brands, phones + app logos, a quantum computer…). Use the character only when Mahmoud asks for it.

Two styles. Default to **A (one giant word)**; use **B** when a strong cinematic image is the whole idea.
Make 2–3 options per episode for YouTube Test & Compare (it picks the winner by watch time share). Each option must be a different idea, not a small tweak.

## A — "One giant word" (learned from top Arabic essay channels, Mahmoud's choice Dec 2026)
What makes it work:
1. **ONE word** = the episode's concept, not the title (الهوية، التركيز، نسخة، مسروق، الشك…). Max 2 short lines. Readable at phone size.
2. **Huge heavy Arabic letters** filling the width: font **Lalezar** (OFL, `public/fonts/lalezar-arabic-400-normal.woff2`), 360–420 px on 1280×720.
3. **Tatweel (ـ) opens a gap** in the middle of the word, and **one subject stands in the gap**, covering only the stretched part so the word still reads (الهـــــويّة، التـــركيز).
4. **Subject in black & white, high contrast** (cut-out PNG: host pose from `public/brand/poses/`, or an object). Only the word is coloured.
5. **Hard drop shadow** on the word (≈14 px offset, near-black). No glow, no gradients on text.
6. **Plain background**: Paper `#F4EFE6` (default, stands out in a dark feed) or Night/Navy for dark topics.
7. **Nothing else**: no extra text, no arrows, no emojis, no logos unless the topic needs them (then small, bottom-left via `badge`).
Colour: word `#D8431B` (brand orange-red) on Paper, `#FF7A00` on Night.

Render: composition `ThumbnailWord` (src/ThumbnailWord.tsx):
```
npx remotion still src/index.ts ThumbnailWord episodes/<id>/exports/thumbnail_word.png \
  --props='{"lines":["الهـــــويّة"],"subject":"brand/poses/thoughtful-anime-avatar-in-black-hoodie.png","size":400,"subjectHeight":600}'
```
Props: `lines`, `subject`, `bg` ('paper'|'night'), `color`, `size`, `subjectHeight`, `subjectX`, `badge` (logo PNG paths).
Tune the number of ـ so the subject covers only the tatweel. Pick a pose whose emotion matches the word (thinking, surprised, pointing).

## B — Cinematic AI background
Flow/Nano Banana image (no text, no logos in the prompt, leave empty tiles/space), then composite real logos and an Arabic title in `ThumbnailAI` (src/ThumbnailAI.tsx). Good for "AI plugged into the brain" type metaphors.

## C — Film layers (Mahmoud, 28 Dec 2026, first used for Ep7; default for the film series)
Main character HUGE on the RIGHT, 2–4 words on the LEFT in two lines (small line + giant key word in the accent colour), and a real place from the film behind them. The background must have visible texture and depth: never a flat colour.
Layers back to front: place → colour wash → haze → character → words → grain and vignette. Composition `ThumbnailFilm` (src/ThumbnailFilm.tsx), moods `night` (blue), `ember` (orange), `paper` (cream).
1. Take stills from the trailer he supplied (`inbox/epN/`). Pick eyes that look at us, or toward the words (`--flip`).
2. `python3 tools/thumb_cut.py still.png public/thumbs/epN/x.png` cuts him out; `--shade` and `--fade` sink someone standing in front of him into shadow.
3. Remove any burned text from the place still (patch it with another part of the same frame).
4. Never change the person: no added tears, no new clothes, no new expression. Crop, colour grade and light only.
5. The words are his voice or the case itself («ليش خلّفتوني؟», «المتّهم أهلي», «أنا مش موجود»), not the film's name.
Stills and finished thumbnails stay out of git (`public/thumbs/ep*/`).

## Rules (both)
- Film stills: only from the trailer Mahmoud supplied, for the film series (style C). Never other channels' images.
- Logos only when the user supplies them; never draw a logo.
- The thumbnail and title must not say the same words — the title adds the question, the thumbnail the feeling.
- Check at 25% size (phone): if the word isn't readable instantly, make it bigger or shorter.
