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
- Transcript of the full mix: matches the script.
- Final file: 60.8 s, 36 MB, −14.4 LUFS, no black or frozen stretches. One frame from every second looked at.
- **Gemini listening check: done 2026-12-30, nothing flagged** in any of the nine parts (gemini-3.5-flash, and gemini-3.8-flash for the first part). It's a hint, not a pass: it has missed a planted noise before.
- **Not checked by ear:** pronunciation, tone, and how the effects feel. The creator's listen is needed.
