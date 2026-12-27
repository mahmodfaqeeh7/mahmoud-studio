# Three.js shots (for clips that need more than 2D)

Best reference: `src/three/StreetHero.tsx` (Ep7 traffic light, 390 frames). Older: `StreetLight.tsx` (the 7 techniques one by one), `ICU2.tsx` (interior).

## The look, in order of impact
1. A **real modelled subject**. Primitive shapes always look like toys.
2. Wet or reflective ground + an environment built from `Lightformer`s, so paint, chrome and glass have something to reflect.
3. Lens stack: render -> GTAO -> depth of field -> bloom -> ACES -> grain, vignette, slight fringe (`Lens`).
4. Shadows from the light in the story (headlights throw the boy's shadow towards us).
5. Normal and roughness maps, light beams, rain that is bright only where light hits it.
6. **A small story in the shot.** StreetHero: he waits -> looks at the driver -> green -> the cars leave -> alone -> red again.

## Models: Blender shapes, Three.js renders
- `pip install bpy`. People: `tools/blender/build_boy.py` (MakeHuman body targets for age and weight, clothes, hair, pose; morphs `turn`, `breathe`, `shift`). Cars: `build_sedan.py` (materials by name, wheels as separate objects `WheelF_*` / `WheelR_*` so they spin).
- Output goes to `public/models3d/*.glb` with a line in `CREDITS.md`. Load with `useGLTF(staticFile(...))`.
- Invented people only. Show them from behind or from the side; a close-up face still looks like a game.
- A child must read as a child: body target ~7 years old, camera at 0.95–1.0 m, feet in frame, an adult-size object beside him.

## Traps we hit
- `@react-three/postprocessing` is blank on the cloud renderer (swangle). three's own `EffectComposer` in `useFrame(…, 1)` works on cloud and on his GPU.
- `pow()` on a value outside 0–1 gives NaN, and bloom turns the whole frame black: clamp first.
- Beams, rain and glass need `userData.noAO = true`, otherwise they write depth and break AO and blur.
- Burnt road under headlights: lower the spot intensity and aim the beam up, not at the asphalt.
- Everything is driven by `useCurrentFrame()`; no clocks, no `Math.random()`.

## Rendering
Cloud: `--gl=swangle --concurrency=2`, about 5 s per 1080p frame; check 4 stills first. His PC: `--gl=angle`. `--scale` must give even pixel sizes (0.75 works, 0.6667 fails).
