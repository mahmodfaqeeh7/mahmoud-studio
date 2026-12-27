# Word-by-word text (`src/motion/Kinetic.tsx`)

**Switch:** `"kinetic": true` in the episode manifest. `npm run new-episode` sets it; a storyboard builder that rewrites the manifest must keep it (`m['kinetic'] = True`). Off = the scene behaves as in Ep1–6.

Already wired: TitleCard, MoodScene, SplitVerdict, DocumentCard, Checklist, StatCounter, Character. Titles beside photos and clips (VoxScene, FilmClip) use the board's `Write`, which has its own fixed word stagger.

## Add it to a new scene
```tsx
const kin = useKinetic([title, ...items], 8);        // all texts of the scene, in the order they are READ
<div style={{opacity: kin ? 1 : oldFade}}><Kinetic text={title} at={kin?.[0]} /></div>
const rowAt = kin ? kin[i + 1][0] - 5 : oldStagger;  // panels, rows, boxes arrive just before their first word
```
- `useKinetic(texts, from, wait)` returns one frame per word, or `null` when the episode isn't kinetic. Always keep the old path for `null`.
- Words found in the narration land on it; the others fill the gaps. The screen never waits more than `wait` frames (42) for the next word, and everything is in ~1 s before the beat ends.
- Turn off the parent's own fade/slide in kinetic mode, otherwise the words move twice.
- `hi` + `box`: the orange box draws itself from the right, then the key words land in it.

## Writing for it
- On-screen text should reuse the **same words the voice says, in the same order**. That is what makes the sync work.
- ≤ 7 words per card. One orange key word or phrase, best at the end.
- Without a voice yet it falls back to a steady stagger. For a preview, fake `words` in a copy of the manifest and render `E00N-Beat`.

## Feel
11 frames per word: rises 0.62 em, blur 9 px -> 0, 35 % stretch, small squash on landing. Slower feels sleepy, faster becomes a typewriter.
