# Where these skills came from (all MIT unless noted)
- find-skills — vercel-labs/skills
- remotion-* (14) — remotion-dev/skills (official), installed with `npx remotion skills add`
- elevenlabs-text-to-speech, -speech-to-text, -voice-isolator, -sound-effects, -music — github.com/elevenlabs/skills (official, MIT)
- claude-youtube (14 sub-skills: audit, SEO, hooks, scripts, thumbnails, shorts, analytics…) — github.com/agricidaniel/claude-youtube (MIT). Its python scripts call only Google's YouTube APIs and yt-dlp.
- ffmpeg — github.com/digitalsamba/claude-code-video-toolkit (MIT)
Reviewed before adding: instructions + reference docs; no install scripts were run.
- mahmoud-script — ours (written from episodes 1–2; Jordanian notes partly informed by Arabic Content Creator, sanada123/openclaw-skills, MIT)
- mahmoud-short-standalone — ours (rules adapted from hassancs91/claude-faceless-shorts-creator, MIT, learnwithhasan.com guide)
- mahmoud-motion — ours (text, morph, texture and 3D style, accepted Dec 27 2026; Amiri Quran font OFL, MakeHuman assets CC0)
- mahmoud-board — ours (endless board animation style, accepted Dec 2026; prototype src/board/BoardDemo.tsx)
- mahmoud-thumbnail — ours (style learned from top Arabic essay channels' thumbnails; Lalezar font OFL)

## Added Dec 2026 (from MAVEN's "7 free tools" video, reviewed)
- `lemo-opuscar` — github.com/lemomo-ai/lemo-opuscar · code MIT, docs CC BY-NC 4.0 with a film-making exception ("films you make with the library are yours, commercial films included, and need no credit"). Installed per machine (user-level plugin), not committed: the repo is public.
- `video-shotcraft` — github.com/Vincentwei1021/video-shotcraft · Apache-2.0 · Remotion shot cards. Installed per machine (100 MB).
- librosa (ISC) — `tools/beats.py` beat maps.
- pixelfx (MIT) — sprite sheets in public/pixelfx, player src/board/pixel.tsx. Also for the Humhum channel.
- Kept for the Humhum channel: Blender MCP (MIT, needs Blender), React Three Rapier (MIT, 3D physics), Manim (MIT, math/science animation).

## Added Dec 20, 2026
| Skill | Source | License | Notes |
|---|---|---|---|
| gsap-core, gsap-timeline, gsap-plugins, gsap-react, gsap-utils, gsap-performance, gsap-frameworks, gsap-scrolltrigger | github.com/greensock/gsap-skills (official GreenSock) | MIT (skills) · GSAP lib: free "Standard no charge" license | In Remotion: one paused timeline, seek with `tl.time(frame / fps)` (see `src/board/GsapDemo.tsx`). Never let GSAP play on its own clock. |
| watch | github.com/bradautomates/claude-video | MIT | Use **local** engine only (frames + captions/whisperx, no key). Gemini/Groq/OpenAI backends send video out and need keys: not used. |
| impeccable | github.com/pbakaus/impeccable | Apache-2.0 | For HTML pages / artifacts / Lemo films. `scripts/impeccable detect <file>`; telemetry turned off (`impeccable telemetry off`). |
Not installed: claude-mem (background worker + own AI calls; we already have memory), Motion/Framer-Motion skills (time-based React UI animation, not frame-seekable; Remotion springs + GSAP cover it), claude-video-vision (MCP, duplicate of watch).
