# How is glass made? Hybrid build

Higgsfield draws the paper-craft cut-outs and voices Benji; Lemo-Opuscar builds the pop-up book, animates it and plays the score.

| Folder / file | What it is |
|---|---|
| `vo_benji/clips.json` | the script split into 28 clips, each with its delivery direction, speed and pitch |
| `vo_benji/assemble.py` | picks the livelier of two takes per clip, trims long pauses, joins clips → `vo/<line>.wav`, `vo/sub.json` |
| `vo_benji/picks.json` | your take choices: `{"03b": 1}` uses the second take of clip 03b. Listen in `compare.wav` (take A, take B, beep) |
| `art_hf/pieces.json` | the 33 pieces and the shared style prompt |
| `art_hf/prep.py` | Higgsfield images → `art_hf/cut/*.webp` (background removed, cropped) |
| `art.js` | the bottom block maps each piece to its cut-out |
| `timeline.py` | line, caption and picture timing from the measured clip starts |
| `build.sh` | one command for the whole film → `glass-hybrid.mp4` |

Credits spent on this episode: 66 (35 images, 58 voice takes). The parent and child are saved in `brand/wait-they-asked-you-what/characters/` for later episodes.
