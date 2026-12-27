---
name: mahmoud-board
description: The "endless board" animation style for Mahmoud.exe episodes — one huge board, a camera smaller than it that shifts 25–50% of a screen to free space, and board-native content that draws itself in place while earlier content stays visible. Use when planning, storyboarding, building or reviewing board segments of an episode (Remotion), or when Mahmoud asks for "the board" / "director way".
---

# The endless board ("director way") — Mahmoud's accepted style, Dec 2026

Prototype: `src/board/BoardDemo.tsx` (composition **BoardDemo**, rendered as `board_E_director_way.mp4`, accepted by Mahmoud).
Older experiments kept for reference: `src/BoardTest.tsx` — `cork-beat` (Mahmoud liked it: "save for later", good for scam/investigation episodes), grid and full-screen canvas variants (rejected: they move from frame to frame).

## When to use it
- **3–4 minutes per episode in total**, split over the video (not the whole episode). Mahmoud: "3–4 min split over the video is more than ok".
- Best for **explaining / building an argument**: a claim → evidence → twist → number → conclusion. Ideas that connect to each other with arrows.
- Typical placement: one board run of 40–90 s per chapter that explains something; cold open and story/emotional beats stay cinematic (Veo, character, full-screen scenes).
- A board run **ends with a zoom-out** showing everything written on it — a natural recap before the next chapter.

## The rules (what makes it work)
1. **One endless surface, no frames.** Night background `#070F26` with the faint cobalt dot grid (22 px). Never draw a border, card frame or screen-shaped box around a moment. Scene components that paint their own full-screen background do NOT belong on the board (full-screen scenes stay outside board runs).
2. **The camera is smaller than the board and moves only 25–50% of a screen** (≈500–950 px at 1920 wide) per moment, to the free space next to what's already there. The previous content must stay partly visible at the edge — that is how the viewer feels the board.
3. **Content is made for the board**, placed in board coordinates next to earlier content, never a full-screen layout.
4. **Nothing is ready when the camera arrives.** Each moment builds itself after the move: words write in one by one, numbers count up, cards pop in, arrows draw themselves, stamps slam.
5. **Arrows connect ideas** (old → new) and lead the eye in the direction of the next move.
6. **Step back occasionally** (zoom 0.8–0.85) to frame two ideas together, e.g. to slam a «مش صحيح» stamp across both.
7. **Move direction**: mostly forward along a loose path (right/down/left), never a straight conveyor. Vary 25 / 35 / 45 %.
8. **Brand**: Cairo 900 Arabic text, Inter 800 for numbers; Paper `#F4EFE6`, Mist `#8A97B8` for secondary lines; **Orange `#FF7A00` = the one key thing on screen** (the number, the stamp, the key word). Host poses from `public/brand/poses/` can appear on the board with a speech bubble.
9. **Ambient cobalt glow stays on the screen** (not on the board), so the light doesn't jump during moves.
10. **Subtitles and voice live on the screen**, not on the board.

## Timing
- Camera move: **20 frames (0.67 s)**, ease-in-out `bezier(0.65, 0, 0.35, 1)`. Content of the new moment starts right as the move lands (+0.2–0.4 s).
- A moment = one spoken line or two (≈3–6 s). Elements inside a moment are staggered 0.5–0.8 s apart, in the order the voice says them.
- In episodes, moment start times come from the voice word timings (manifest `lines[].words`): an element appears when its key word is spoken.
- Zoom-out recap at the end of a run: ≈1.6 s move + 1–2 s hold.

## Building blocks (in `BoardDemo.tsx`)
| Block | Use |
|---|---|
| `Write` | text that writes in word by word; `hi` = the one orange word |
| `Pop` | anything that pops/slides in at a board position (`from="scale"` for slams) |
| `Arrow` | curved arrow that draws itself from → to (`bend`, `color`) |
| counter | big Inter number counting up (moment 1) |
| document card | Paper card with a source line and a highlighted quote |
| stamp | thick orange outline word, rotated −8…−14°, slammed with `Pop from="scale"` |
| `Phone` | phone mock with an endless scrolling feed |
| `Bars` | bar chart that grows, last/key bar orange |
| host + bubble | pose PNG + Paper speech bubble |
| `Fish` | example of a simple custom SVG drawn for one idea — make new ones per topic (no copyrighted characters) |

**Real media = "Vox style"** (`src/board/vox.tsx`, demo `VoxDemo`): photos/screenshots as paper cut-outs (white border, tilt, hard shadow, grain, B&W for old/official photos), marker `Highlight` on the key words of a screenshot, hand-drawn `Circle` on the key detail, logos on Paper `LogoTile`s (black logos stay readable). Credit line small under the photo when needed.

**Pacing (Mahmoud, Dec 2026):** something new on screen every 2–4 s in the cold open and news moments (logos pop 0.2 s apart), every 4–6 s in explanations; one held "breath" moment (2–3 s, no new element) after each big reveal. Calm voice + fast visuals.

**Prices / money over time → always draw a chart** (Mahmoud, Dec 2026): `PriceChart` scene (`src/scenes/PriceChart.tsx`) with real, sourced points in `episodes/<id>/data/*.json`; red line when falling, orange = the key point, notes under dates (e.g. «تحذير NSA»).

New blocks are welcome (map pin, timeline, quote card, logo tile, photo with tape for Veo stills…) as long as they follow the rules.

## How to plan a board run (storyboard step)
1. In the approved script, mark explaining passages `[BOARD]` … `[/BOARD]` (aim 3–4 min total per episode).
2. For each line in the run, write one **moment**: what appears (blocks + text, ≤ 2 text items), where it goes relative to the previous moment (direction + 25/35/45 %), what arrow links it, and the key word that triggers it.
3. Keep on-screen text short: ≤ 7 words per line; numbers as digits.
4. Veo clips inside a run: show them as a smaller "photo/window" on the board, or cut out of the board to full screen and come back (don't stretch them over the board).
5. End every run with the zoom-out recap.

## Status / next step
- The demo is hand-placed (fixed frames, silent). **Next (episode 4):** turn it into a data-driven engine — a `board` visual type in the manifest (moments + items, positions relative to the previous moment, triggers from word timings) rendered by a `BoardRun` component, so Claude writes JSON per run instead of code.
- Keep improving: Mahmoud wants it "better and better" — review each episode's board runs with him and update this skill with what he liked/disliked.

## Mixed with morphs (Mahmoud, Dec 27 2026)
Morphing is fast but forgets what came before; the board remembers but is slower. Together: **one shape travels across the board, changes on the way to each station, and leaves its drawing behind.** End with the pull-back that shows the whole path.
- The travelling shape is an `Act` from `src/motion/Actor.tsx`, placed in board coordinates; at each landing, draw a still copy (`Ink`) that stays.
- The camera move and the morph are the same movement: start both together, land the shape 2–4 frames after the camera.
- Example plan (Ep7 ch.4): ice cube -> pot on wheels -> aid box -> people passing by -> a wall -> pull back on «وهو طفل، وصار أب».
- Text on the board also arrives word by word. Full rules: skill `mahmoud-motion`.

## Bubble reveal + pop SFX (Mahmoud, Dec 2026)
`src/board/bubble.tsx`: `<Bubble at x y w sfx out>` / `<BubbleImg src card|round>` — the thing appears suddenly with an elastic overshoot (0→1.22→.92→1), a ring burst and flying dots, synced to a sound; `out` pops it away (pop_low). Works inside a board run (logos, photos, a stamp-like label) or alone on the cinematic background (cut-out object in the centre, small cards popping around it). Sounds (free, generated locally): `public/sfx/pop, pop_hi, pop_low, bubble, whoosh_soft, click`.
Rules: one pop per item, items 4–6 frames apart in a series (alternate pop / pop_hi), the hero item gets `bubble`; numbers use `click` and no ring; keep SFX volume ≈ 0.5–0.8 under the voice; don't bubble everything — use it for lists of things, real media and reveals, while explanations keep the board's draw-in. Demo: composition `BubbleDemo`.

## The house media reveals (Mahmoud, Dec 2026) — APPROVED: Bubble, PaperTear, TapeSlap → use in every video. ScanReveal is ON HOLD (saved for later, don't use unless Mahmoud asks)
`src/board/reveals.tsx` (+ Bubble in `bubble.tsx`). Demo: `RevealsDemo`, `BubbleDemo`. Each has its own free SFX in `public/sfx`.
| Reveal | Look | Use for | SFX |
|---|---|---|---|
| **Bubble** | elastic pop + ring + dots | logos, lists, a surprising number, stickers | pop / pop_hi / bubble |
| **PaperTear** (Vox) | torn paper scrap rips in, B&W photo, 12 fps "boil" | historic / documentary photos, places, buildings | paper_rip |
| **TapeSlap** (scrapbook / Johnny Harris) | photo slapped down by hand (stepped 12 fps), tape on corners, small shake | evidence: tweets, screenshots, headlines, people's photos | paper_slap + tape |
| ~~ScanReveal~~ (ours, on hold) | orange viewfinder corners, scan line draws the image with RGB split, file-name label types | tech objects, AI, data, anything "digital" | scan |
Rules: one reveal style per beat (don't mix two on the same item); ~4–5 reveals per minute max; voice stays on top (SFX 0.5–0.7).

## Pixel FX (PixelFX, MIT — github.com/patch-gg/pixelfx)
`<PixelSprite name at x y scale loop />` (`src/board/pixel.tsx`) plays a PixelFX sprite sheet crisp (nearest-neighbour). Sheets in `public/pixelfx/` (glitch-act, coin-collect, time-stop, ice-shatter (brand blue), emp-blast (brand orange), cartoon-pow). New ones: in a pixelfx checkout `node tools/render.mjs <id> --sheet [--opts '{"palette":[…]}']` (or `node tools/act.mjs <id> --sheet` for effects with the stock character), copy the .png + .json here. 244 effects: `node tools/list.mjs <words>`. Use as small accents (a glitch on a screen, coins for money, time stopping, a lock shattering), integer scales 4–9, not as the main look of the channel. Demo: `PixelDemo`.
