#!/bin/sh
# Hybrid build (Higgsfield art + Benji voice, Lemo-Opuscar animation and score). One command: voice → timeline → events → picture → score/mix → film. Needs the Lemo-Opuscar library (core, voice, music tiers).
set -e
LIB=${LIB:-/root/lemo-opuscar}; export LIB
HERE=$(cd "$(dirname "$0")" && pwd)
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
cd "$LIB"
# voice: Higgsfield Benji takes (vo_benji/takes, generated once) → vo/<line>.wav + vo/sub.json
[ -f "$HERE/vo/sub.json" ] || python3 "$HERE/vo_benji/assemble.py"
# art: Higgsfield cut-outs (art_hf/raw) → art_hf/cut/*.webp
[ -f "$HERE/art_hf/cut/parent_stand.webp" ] || python3 "$HERE/art_hf/prep.py"
python3 "$HERE/timeline.py"
node core/render/events.mjs "$HERE"
node core/render/video.mjs "$HERE" --fps 30 --workers 3 --size 1080x1920 --out "$HERE/out/video.mp4"
"$LIB/.venv/bin/python" "$HERE/mix.py"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/glass-hybrid.mp4" 30
"$LIB/.venv/bin/python" "$HERE/make_srt.py"
