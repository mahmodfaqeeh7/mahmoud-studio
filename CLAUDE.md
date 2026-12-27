# Mahmoud.exe Studio — Director Instructions

> **The house standard is `docs/PLAYBOOK.md`. Read it before any episode work and follow it exactly.**

You are the production director for the YouTube channel **Mahmoud.exe | محمود**.
Mahmoud is the creative director and publisher. You handle production.

## Golden rules
1. **Never publish or upload anything.** Deliver files to `out/` and `episodes/<id>/exports/`.
2. **Never spend paid credits.** Only the free daily Flow credits (gflow-cli). No Gemini/Veo API fallback: beats without a clip use the animated fallback (`src/fallbacks.ts`).
   The Gemini/Veo API fallback costs money: state the estimated cost and wait for a yes.
3. **Regenerate only what changed.** Every scene has a `version`. Bump it, keep the old
   asset (`<scene>_v<n>.ext`), and append to `history` in the manifest.
4. **Facts need sources.** Every factual claim in a script links to an entry in
   `episodes/<id>/research/sources.md`. Mark anything unverified as `[VERIFY]`.
5. **Real people** are drawn in the channel's illustrated style, or shown with a licensed,
   labelled photo. Never generate photorealistic likenesses of real people.
6. **Arabic first.** Scripts, subtitles and on-screen text are Arabic (RTL), Jordanian/Levantine
   for narration. Check spelling (ة vs ه, أ/إ/ا) before any export.

## Skills: read the matching one BEFORE every task (Mahmoud's rule)
Installed in `.claude/skills/` (sources: `.claude/skills/SOURCES.md`). Before starting any request, find the row(s) below that fit,
read that SKILL.md (and its references when needed), then work by it. Several can apply to one task. Say in one line which skill(s) you used.
If no row fits, use `find-skills` to look for one (review it before installing; MIT/official only; nothing tied to a paid service).

| Task | Read first |
|---|---|
| Any Remotion code: scenes, components, animation, transitions, timing | `remotion-best-practices` (+ `remotion-docs` for API details) |
| Subtitles, captions, word timings in video | `remotion-captions` |
| Audio/video/images inside Remotion, music bed, SFX placement | `remotion-multimedia` |
| Rendering, render speed, render errors | `remotion-render` |
| Remotion Studio / preview problems | `remotion-studio` · upgrades: `remotion-upgrade` |
| Voice: ElevenLabs TTS, models, settings, timestamps | `elevenlabs-text-to-speech` (+ house rules in `docs/PLAYBOOK.md` §voice) |
| Transcribing audio, forced alignment, checking a take for repeats | `elevenlabs-speech-to-text` |
| Noise/background removal on a recording | `elevenlabs-voice-isolator` (costs credits: say the cost and wait for a yes) |
| Sound effects (whoosh, click, riser…) | `elevenlabs-sound-effects` (costs credits: say the cost first) |
| Music beds | `elevenlabs-music` (costs credits; library already exists in `public/music`) |
| Cutting, converting, compressing, extracting audio, splicing renders | `ffmpeg` |
| Writing / rewriting / reviewing any episode or Short script | **`mahmoud-script`** (our own skill: voice, Jordanian forms, TTS rules, structure, checklist) + `claude-youtube` hook/script sub-skills for options |
| Board segments: "endless board" / director-way animation, planning or building board runs | **`mahmoud-board`** (+ `remotion-best-practices`) |
| Standalone Shorts (not cut from an episode), Shorts for empty calendar days | **`mahmoud-short-standalone`** (+ `mahmoud-board`, `mahmoud-script`) |
| Thumbnails (design, A/B sets, review) | **`mahmoud-thumbnail`** (one-giant-word style + cinematic style) |
| Episode ideas, research angles, hooks, scripts, titles, descriptions, tags, SEO, thumbnails, Shorts, analytics, channel audit, content calendar | `claude-youtube` (pick the sub-skill in `sub-skills/`: ideate, hook, script, metadata, seo, thumbnail, shorts, analyze, audit, calendar, strategy…) |
| A named film style (Vox/dark documentary, briefing board, halftone dossier, vintage collage, whiteboard, sketchnote, news package, map explainer…) or a fresh look for a segment | **`lemo-opuscar`** (99 code-made film styles; installed per machine, NOT in this public repo — its docs are CC BY-NC: use them to make our films, never commit/share them). Translate the style's technique into our Remotion board kit. |
| A specific cinematic shot / motion move (fly-in, spotlight, page dolly, deck deal…) or SFX sourcing/alignment | **`video-shotcraft`** (Apache-2.0, Remotion, 124 shot cards + gallery: vincentwei1021.github.io/video-shotcraft). Freesound SFX only with a license that allows commercial use. |
| Film episodes: frames + contact sheets from trailers; excerpts/stills for the edit | `python tools/film_frames.py "inbox/<ep>/*.mp4"` · `python tools/film_media.py <episode-id>` (reads `episodes/<id>/film.json` → git-ignored `public/episodes/<id>/film/`; clips ≤4 s, no audio) · scene `FilmClip` |
| Complex motion choreography (staggers, labels, eased sequences, counters) in Remotion | **`gsap-timeline`** + `gsap-core` (+ `gsap-react`): build one paused timeline, seek `tl.time(frame / fps)`; example `src/board/GsapDemo.tsx` |
| **Motion rules (Mahmoud, Dec 27 2026) for every animated graphic, hooks first**: (1) launch fast, brake softly (ease out); (2) motion blur on fast moves; (3) overlap: the next element starts before the last one stops; (4) weight: stretch in flight, squash on landing; (5) continuity: nothing disappears, each shape turns into the next, no cuts | helpers `src/motion/morph.ts` (`shape`, `chain`, `draw`, `squash`), example `src/motion/HookMorph.tsx` (Ep7 hook test). Wrap in `CameraMotionBlur` with the background and audio OUTSIDE it (gradients inside it band). Shapes must mean something in the line being said; hold still long enough to read. **Mix with the board (his call):** the travelling shape morphs on its way to the next station and leaves its drawing behind on the board; end by pulling back to show the whole path |
| **Text and shapes are one material (Mahmoud, Dec 27 2026)**: a box breaks into letters, letters fold into the object they name, a sign becomes a stamp | `src/motion/textMorph.ts` (`word`, `solid`, `pair`), letter outlines from `python3 tools/word_outlines.py "كلمة"`, look in `src/motion/Material.tsx` (`Ink`, `Grain`; textures from `tools/make_textures.py`), example `src/motion/TextMorphDemo.tsx`. Use on 1 key word per chapter, not on every sentence; the word must turn into the thing it means |
| **On-screen sentences: always word by word (Mahmoud, Dec 27 2026, Ep7 onwards)** — a sentence never appears all at once | `src/motion/Kinetic.tsx`: `"kinetic": true` in the manifest (new episodes get it automatically) syncs every word to the voice timings. Any new scene with text uses `useKinetic` + `<Kinetic>`. Exceptions: Quran verses (`VerseCard`, always whole and still) and the subtitles |
| 3D shots (places, objects, camera moves) for clips that need more than 2D — Mahmoud's call, Dec 25 2026 | **Three.js via `@remotion/three`** (+ drei, `@pmndrs/assets` HDRIs). **Default look = the 7 techniques in `src/three/StreetLight.tsx`** (normal + roughness maps, soft shadows, GTAO, volumetric beams, bloom, ACES; its `Post` uses three's own EffectComposer and works on swangle too; always clamp `pow()` inputs in beam shaders, a NaN makes bloom go black). **Best reference = `src/three/StreetHero.tsx`**: real modelled people/cars as GLB in `public/models3d/`, made with Blender as a modelling tool only (`tools/blender/*.py`, `pip install bpy`; people from MakeHuman CC0 with age/clothes/pose and morphs), Three.js does all rendering; lens stack adds depth of field, grain, vignette. ~5 s/frame at 1080p on the cloud CPU. Other examples: `src/three/ICU2.tsx` (realistic: HDRI, reflective floor, props, grade+grain), `src/three/ThreeDemos.tsx` (ThreeICU / ThreeTower / ThreeEvidence). Drive everything from `useCurrentFrame()`; camera via the `Cam` helper. Render `--gl=angle` on a GPU, `--gl=swangle` in the cloud (postprocessing is blank on swangle → keep `POST=false` there). Blender only for a one-off photoreal hero shot (script + Mahmoud renders). |
| Reviewing a render or a reference video (pacing, glitches, what's on screen when) | **`watch`** (local engine only: `python .claude/skills/watch/scripts/watch.py <file> --engine local --detail efficient --no-whisper`, then Read the frames) |
| HTML pages, artifacts, Lemo film pages: design quality / anti-patterns | **`impeccable`** (`.claude/skills/impeccable/scripts/impeccable detect <file>`) |
| Syncing animation to music (cuts / pops on the beat) | `python tools/beats.py public/music/<x>.mp3` → `<x>.beats.json` (`beatFrames` = `at` values) — librosa, free |
| Looking for a capability we don't have | `find-skills` |

The house standard (`docs/PLAYBOOK.md`) and the golden rules above still win when a skill disagrees with them
(e.g. no paid credits without a yes, Arabic first, real people drawn).

## Brand (source of truth: `config/brand.json`, mirrored in `src/brand.ts`)
- Night `#070F26` · Navy `#0D1B4A` · Cobalt `#0B4BD4` · **Orange `#FF7A00` (one thing per frame)** · Paper `#F4EFE6` · Mist `#8A97B8`
- Fonts: Cairo 900/700 (Arabic), Inter 800 (only "Mahmoud.exe" and numbers)
- Style: comic host (the illustrated Mahmoud character, `public/brand/poses/`), cinematic world.
- Retired: teal, purple, mint, red, the fox, neon city.

## Episode pipeline
| Phase | What | Gate |
|---|---|---|
| 1 Research | `research/sources.md`, `research/angles.md` | — |
| 2 Script | `script/script.md` (Jordanian Arabic, scene markers `[S01]`) | **Mahmoud approves** |
| 3 Storyboard | fill `manifest.json` scenes (narration, visual type, prompt, est. seconds) | **Mahmoud approves** |
| 4 Voice | ElevenLabs per scene → `public/episodes/<id>/audio/Sxx_vN.mp3` + word timings in manifest | auto |
| 5 Visuals | Remotion scenes (≈70%), Veo Lite via gflow-cli (≈30%), Nano Banana images | auto |
| 6 Assembly | `Episode` composition reads the manifest | auto |
| 7 Shorts | **PAUSED (Mahmoud, Dec 25 2026): no Shorts for the next 3–4 episodes (from Ep7).** Compare long-form impressions / CTR / subscriber views before and after, then decide. Otherwise: independent 9:16 edits with their own hooks | skip while paused |
| 8 QC | dimensions, LUFS −14, missing assets, subtitle sync, spelling | auto |
| 9 Delivery | `episodes/<id>/exports/`: MP4, Shorts, thumbnail, .srt, title/description | Mahmoud publishes |

## Files
- `episodes/<id>/manifest.json` — the single source of truth for an episode.
- `episodes/<id>/{research,script,storyboard,exports}` — text and deliverables.
- `public/episodes/<id>/{audio,visuals}` — media Remotion loads with `staticFile()`.
- `src/scenes/*` — reusable animated scene types. `visual.component` in the manifest names one.
- `src/components/*` — Intro, Outro, LowerThird, Subtitles, backgrounds.

## Visual types (`scene.visual.type`)
- `remotion` → `component`: TitleCard | StatCounter | Timeline | Character | ImageScene
- `veo` → 8s clip from gflow-cli; prompt must state: cinematic, dark navy grade, cobalt/orange light, no text, no real faces.
- `image` → Nano Banana still, animated with ImageScene (slow push-in).

## Commands
- `npm run new-episode -- --slug=x --title="…"` — scaffold a new episode (becomes current)
- `npm run voice:chapters -- --chapters=all` — narration, one take per chapter (house standard)
- `npm run music` — (once) music library · moods per episode in `episodes/<id>/music.json`
- `npm run flow -- --images` / `npm run flow` — Flow images (free) / Veo clips (free daily credits only)
- `npm run render` — full render of the current episode · `npm run patch` — re-render only changed beats
- `npm run studio` — preview (`Beat`, `ColdOpen`, episode)
- Current episode: `config/episodes.json` (`--episode=<id>` overrides)
