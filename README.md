# Mahmoud.exe Studio

AI-assisted production studio for the YouTube channel **Mahmoud.exe | محمود**
(Remotion · ElevenLabs · Google Flow via gflow-cli · FFmpeg). House standard: `docs/PLAYBOOK.md`.

## Set up on a new machine (Windows or Mac)
1. Install **Node 22+**, **Git**, **FFmpeg**, **Python 3** and **uv**
   - Windows: `winget install OpenJS.NodeJS.LTS Git.Git Gyan.FFmpeg Python.Python.3.13 astral-sh.uv`
   - Mac: `brew install node git ffmpeg uv`
2. `git clone https://github.com/mahmodfaqeeh7/mahmoud-studio.git && cd mahmoud-studio && npm install`
3. Copy `.env.example` → `.env` and add `ELEVENLABS_API_KEY` and `ELEVENLABS_VOICE_ID` (never commit `.env`).
4. Flow: `uv tool install gflow-cli`, `uv tool run --from gflow-cli playwright install chromium`, `gflow auth login --browser chrome`.
5. Check: `npm run studio` (preview) · `npm run render` (full episode 1).

Claude Code reads `CLAUDE.md` + `docs/PLAYBOOK.md` automatically when started in this folder.
