---
name: mahmoud-motion
description: Mahmoud.exe house motion style — text that arrives word by word with the voice, text turning into shapes and shapes into text, one-shape hooks with no cuts, worn-ink/cut-paper texture, realistic Three.js shots, and mixing all of it with the endless board. Use for every episode from Ep7 on, whenever you storyboard, build, improve or review on-screen text, graphics, hooks, transitions or 3D shots.
---

# Mahmoud's motion style (accepted Dec 27, 2026: «very, very, very perfect»)

Everything on screen is one material that keeps changing. A box breaks into letters, letters fold into the thing they name, that thing becomes the next idea.

## The five motion rules (his own, always on)
1. **Speed:** launch fast, brake softly (ease out).
2. **Motion blur** on fast moves; without it they look choppy.
3. **Overlap:** the next element starts before the last one stops.
4. **Weight:** stretch in flight, squash on landing.
5. **Continuity:** nothing disappears. Every shape turns into the next one, no cuts.

## Which tool for which moment
| Moment | Use | How |
|---|---|---|
| Hook (first 10–25 s) | one shape, no cuts | `src/motion/HookMorph.tsx` + `references/morphs.md` |
| Any sentence on screen | word by word, synced to the voice | `references/kinetic-text.md` |
| 1 key word per chapter (max 2) | text <-> shape | `src/motion/TextMorphDemo.tsx` + `references/morphs.md` |
| Explaining / building an argument | board + morph | skill `mahmoud-board`, section "Mixed with morphs" |
| Emotional peak, a real place | Three.js or a film clip, slow and calm | `references/three-d.md` |
| A Quran verse | `VerseCard`: whole, still, clean | rules below |

**Balance:** the hook is fast; chapters are carried by word-by-word text; one key word per chapter transforms; sad scenes stay slow. If every sentence transforms, people watch the effect and stop listening.

## Meaning before effect
A word must turn into the thing it means, and the change must land on the spoken word. «ورقة» becomes the paper, its «؟» becomes the hospital cross, the cross becomes the stamp «ممنوع». If you can't say in one sentence why A becomes B, use a plain word-by-word line.
Look for one object that can travel through the whole episode (Ep7: the missing paper: empty certificate in the hook -> filled ID at the end).

## Workflow
1. **Storyboard** (`episodes/<id>/storyboard/build_storyboard.py`): mark each special beat with `plan(visual, 'what must be built')`, and write the word -> object of each chapter in `script/director_notes.md`.
2. **Voice first.** Build final timings only after `lines[].words` exist: beat frame = `TRANSITION_FRAMES + (lineOffset + word.startMs) / 1000 * fps`.
3. Build in `src/motion/` or `src/board/`, register in `src/scenes/index.ts`, name it in `visual.component`.
4. **Look at it:** render, tile every 8–10th frame with ffmpeg, Read the sheet; then look at the landing frames full size.
5. Check with the voice, then send Mahmoud a short MP4. He judges motion, not stills.

## Never
- A sentence that pops up all at once (only `VerseCard` and the subtitles are exempt).
- The same word twice on a card: `TitleCard` boxes `highlight` inside the line when the line contains it.
- **Quran:** no morph, ink, grain, music, shaking or word-by-word. Copy the text from a checked mushaf source, compare every letter, show surah and ayah number, list the beat in `music.json` `silence`. The AI voice says the meaning only, never recites.
- Changing the look of an episode that is already rendered: new looks are switched on per manifest (`"kinetic": true`).
- Real actors' likeness in drawings or 3D: invented characters only.
