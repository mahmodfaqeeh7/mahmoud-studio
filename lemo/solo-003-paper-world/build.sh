#!/bin/sh
# One command: timeline → picture → score/foley/voice mix → master (−14 LUFS) → .srt.
# Needs the Lemo-Opuscar library (LIB, default ~/lemo-opuscar) with `setup.sh deps music`, ffmpeg 7+, Node 20+.
# Run from Git Bash on Windows:   sh lemo/solo-003-paper-world/build.sh
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$HOME/lemo-opuscar}
STUDIO=$(cd "$HERE/../.." && pwd)
export LIB STUDIO
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
PY="$LIB/.venv/bin/python"; [ -x "$PY" ] || PY="$LIB/.venv/Scripts/python.exe"
"$PY" "$HERE/tools/timeline.py"
"$PY" "$LIB/core/audio/sampler.py" --need "$HERE/mix.py"
cd "$LIB"
node core/render/video.mjs "$HERE" --fps 30 --size 1080x1920 --out "$HERE/out/video.mp4"
"$PY" "$HERE/mix.py"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/out/solo-003-paper-world.mp4" 30 1
"$PY" core/render/srt.py "$HERE/cues.json" "$HERE/out/subtitles_ar.srt"
node core/render/still.mjs "$HERE" 26.8 --size 1080x1920 --q nosub=1 --out "$HERE/out" && mv "$HERE/out/t_26.8.jpg" "$HERE/out/poster.jpg"
echo "→ $HERE/out/solo-003-paper-world.mp4"
