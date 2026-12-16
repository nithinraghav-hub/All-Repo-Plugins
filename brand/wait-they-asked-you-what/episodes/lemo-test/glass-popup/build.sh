#!/bin/sh
# One command: voice → timeline → events → picture → score/mix → film. Needs the Lemo-Opuscar library (core, voice, music tiers).
set -e
LIB=${LIB:-/root/lemo-opuscar}; export LIB
HERE=$(cd "$(dirname "$0")" && pwd)
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
cd "$LIB"
[ -f "$HERE/vo/dur.json" ] || "$LIB/.venv/bin/python" core/tts/tts.py "$HERE/vo/lines.json" "$HERE/vo"
python3 "$HERE/timeline.py"
node core/render/events.mjs "$HERE"
node core/render/video.mjs "$HERE" --fps 30 --workers 3 --size 1080x1920 --out "$HERE/out/video.mp4"
"$LIB/.venv/bin/python" "$HERE/mix.py"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/glass-popup.mp4" 30
"$LIB/.venv/bin/python" "$HERE/make_srt.py"
