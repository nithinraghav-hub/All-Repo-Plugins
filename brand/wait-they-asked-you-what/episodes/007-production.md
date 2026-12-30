# 007 production notes

**Film:** `007-how-does-a-toilet-work.mp4`, 9:16, 61 s, 1080×1920, 30 fps. One file for all three platforms.
**Credits used:** 5.06, for one Eleven v4 take of Benji. Pictures, movement, effects and cover are drawn in code; the music is the 005 bed (`005-audio/music.mp3`).

## Files
| File | What it is |
|---|---|
| `007-how-does-a-toilet-work.json` | Lines, captions, effect cues, and the slowing of lines 02, 03, 04, 06, 08, 09 and 10 (to 88–95%, pitch untouched) |
| `007-how-does-a-toilet-work.anim.js` | The scenes, plus reusable pipes with water inside, the smell character, a bucket and a toilet cut open from the side |
| `007-cover.js` | The cover, `007-cover.jpg` (append to the scenes, rename the film's `frame`, and draw with `--at 0`) |
| `007-audio/` | Benji's full take, the eleven cut lines and the timeline |

New for every puppet film: water effects `flush`, `glug` and `trickle` in `puppet/sound.py`.

## Checks
- `check_voice.py`: line 02 was flagged as too fast (5.4 words a second). Fixed by slowing it, then all clear. No line was recorded twice.
- `transcript_check.py`: all eleven lines match the script.
- Mix: Benji sits a median 11 dB over the effects and music while he talks, with no stretch of 0.2 s or more where they compete.
- **Not checked by ear:** pronunciation, tone, and how the effects feel. The creator's listen is needed.
