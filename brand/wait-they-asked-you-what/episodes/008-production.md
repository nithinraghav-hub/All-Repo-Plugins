# 008 production notes

**Film:** `008-why-cant-you-tickle-yourself.mp4`, 9:16, 44 s, 1080×1920, 30 fps. One file for all three platforms.
**Credits used:** 3.45, for one Eleven v4 take of Benji. Pictures, movement, effects and cover are drawn in code; the music is the 005 bed (`005-audio/music.mp3`).

## Files
| File | What it is |
|---|---|
| `008-why-cant-you-tickle-yourself.json` | Lines, short captions, effect cues, and the slowing of lines 01, 03, 05, 07, 08 and 09 (to 88–93%, pitch untouched) |
| `008-why-cant-you-tickle-yourself.anim.js` | 35 short shots, plus a reusable foot, feather, big paper hand, robot, lever, giant palm, inside-the-head room, dial and laughing face |
| `008-cover.js` | The cover, `008-cover.jpg` (append to the scenes, rename the film's `frame`, and draw with `--at 0`) |
| `008-audio/` | Benji's full take, the nine cut lines and the timeline |

New for every puppet film: effects `scritch`, `servo`, `slideup`, `slidedown`, `yawn`, `giggle` and `alarm` in `puppet/sound.py`, and `tools/wtayw/picture_change.py`, which measures how still a film is.

## What changed from 007, after the ten-video study
| | 007 | 008 |
|---|---|---|
| Time the picture is nearly the same as a second earlier | 37% | 1% |
| Picture change in the first 3 s | 6.5 | 50.6 |
| Longest view | over 4 s | about 2 s |
| First look inside | – | 2.4 s |
| Captions | full-width card, up to 2 lines | one short strip, 2–4 words |

These measure movement only. Whether people watch longer has to come from Insights.

## Checks
- `check_voice.py`: all clear. Nothing recorded twice.
- `transcript_check.py`: all nine lines match the script. The finished film's transcript matches too.
- Mix: Benji sits a median 10 dB over the effects and music while he talks, with no stretch of 0.2 s or more where they compete.
- Final file: 43.9 s, 44 MB, −14.3 LUFS, no black or frozen stretches. One frame from every second looked at.
- **Gemini listening check: partly done 2026-12-30.** Nothing flagged from 8.6 s to 42.9 s. **0–8.2 s was NOT checked**: Gemini didn't answer, twice. That part holds "Stop! Stop!" and the first giggle sound.
- **Not checked by ear:** pronunciation, tone, and how the effects feel, the drawn-in-code giggle and yawn above all. The creator's listen is needed.
