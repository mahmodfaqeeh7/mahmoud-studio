---

> **Rule (Mahmoud, Dec 2026): the host character is NOT the default.** The channel isn't a known brand yet, so his face doesn't make people click. Use the SUBJECT instead: a real object/photo/logo the story is about (goldfish bowl, cigarette + tobacco brands, phones + app logos, a quantum computer…). Use the character only when Mahmoud asks for it.
name: mahmoud-thumbnail
description: Design and render YouTube thumbnails for the channel "Mahmoud.exe | محمود" — the "one giant word" style (huge heavy Arabic word, B&W subject standing inside it) plus the cinematic AI-background style. Use for any thumbnail request, A/B thumbnail sets, or reviewing a thumbnail idea.
---

# Mahmoud.exe thumbnails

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

## Rules (both)
- Never use film stills, other channels' images, or real people's photos without a licence; real people are drawn.
- Logos only when the user supplies them; never draw a logo.
- The thumbnail and title must not say the same words — the title adds the question, the thumbnail the feeling.
- Check at 25% size (phone): if the word isn't readable instantly, make it bigger or shorter.
