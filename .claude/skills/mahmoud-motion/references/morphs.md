# Morphs: shape -> shape, text <-> shape

| File | What it gives |
|---|---|
| `src/motion/morph.ts` | `shape(svgPath)`, easings `out` `outBack` `fall`, `squash(f, hit, k)`, `chain`/`draw` for one solid that keeps changing (hooks) |
| `src/motion/textMorph.ts` | `word('كلمة', size)`, `solid(points)`, `pair(a, b)` |
| `src/motion/Actor.tsx` | `actor([stops])`, `<Act a sq>`, `rr(w, h, r)`: the easy way, letters leave one after another |
| `src/motion/Material.tsx` | `InkDefs`, `Ink`, `Grain`: the texture |

## A new text morph
1. Letter outlines: `python3 tools/word_outlines.py "كلمة" "؟"` -> `src/motion/words.json` (needs `pip install uharfbuzz fonttools brotli skia-pathops`). HarfBuzz joins the Arabic letters; pathops merges the overlapping parts of Cairo. Without that merge the letters get small cuts.
2. Give an actor its stops:
```tsx
const A = actor([
  {at: 0,  len: 1,  body: solid(rr(760, 250, 26)), x: 960, y: 665, fill: C.orange},
  {at: 24, len: 15, body: word('ورقة', 430),       x: 960, y: 650, fill: C.orange, spread: 9},
  {at: 76, len: 17, body: solid(rr(560, 720, 12)), x: 960, y: 900, rot: -2, fill: C.paper, spread: 6},
]);
<svg width={1920} height={1080}><InkDefs /><Act a={A} sq={squash(f, 11, 0.12)} /></svg>
```
3. Bodies stand on y = 0 and are centred on x. `word -> word` must pass through a solid. `spread` = frames between the first and the last letter.
4. Use a second actor for the small thing (a «؟», a line, a stamp), overlapping the first by 2–6 frames.

## Hook recipe (`HookMorph.tsx`)
Dot falls -> stretches -> lands with a squash -> becomes the character -> object -> object -> the answer -> a circle fills the screen -> the title. Two chains: the hero shape, and a background shape that also never disappears (floor line -> judge's bench -> line on the paper -> sound block -> underline). One camera that never stops (zoom 1.00–1.12).
Timing: a morph takes 14–18 frames, a fall 7–11; then hold long enough to read.

## Frame setup
```tsx
<AbsoluteFill style={{background: gradient}}>
  <CameraMotionBlur shutterAngle={200} samples={10}><Stage /></CameraMotionBlur>
  <Grain />            {/* and <Audio>: outside the blur */}
</AbsoluteFill>
```
A gradient inside the blur gives visible rings; audio inside it plays many times.

## The texture (why it doesn't look like cheap vector)
1. **Worn ink** inside letters and shapes (`public/textures/ink.png`). It stays still: moving blotches flicker on big shapes.
2. **Cut-paper shadow** that grows in flight and shrinks on landing (`lift`).
3. **Fine grain** over the frame, changing about 12 times a second.
Regenerate with `python3 tools/make_textures.py`; if the ink looks dirty on cream paper, lower `blot`.

## Sounds (free, `public/sfx/`)
land `pop_low` · letters `pop` / `pop_hi` · word -> paper `paper_rip` · stamp or gavel `paper_slap` · travel `whoosh_soft` · circle or answer `bubble`. Under the voice: 0.4–0.6.
