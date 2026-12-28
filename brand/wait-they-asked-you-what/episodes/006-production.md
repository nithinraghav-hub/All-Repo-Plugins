# 006 production notes

**Film:** `006-why-toast-lands-butter-side-down.mp4`, 9:16, 55 s, 1080×1920, 30 fps. One file for all three platforms.
**Credits used:** 4.14, for one Eleven v4 take of Benji. Pictures, movement, effects and cover are drawn in code; the music is the 005 bed (`005-audio/music.mp3`).

## Files
| File | What it is |
|---|---|
| `006-why-toast-lands-butter-side-down.json` | Lines, captions, effect cues, and the slowing of lines 02 (to 88%) and 09 (to 95%) |
| `006-why-toast-lands-butter-side-down.anim.js` | The scenes, plus a slice of toast that turns in the air |
| `006-cover.js` | The cover, `006-cover.jpg` (append to the scenes and draw with `--at 0`) |
| `006-audio/` | Benji's full take, the ten cut lines and the timeline |

New this episode, for every puppet film:
- `tools/wtayw/cut_take.py` cuts one long take into lines in the quietest part of each gap and prints each line's pace.
- `puppet/sound.py` matches heard words to the script letter by letter, so "butterside" no longer shifts the captions. New effects: slip, splat, slap, ratchet, trombone.

To make it again: `cut_take.py`, `sound.py timeline`, `sound.py mix`, then `render.js` (see `005-production.md`).

## Checks
- `check_voice.py`: all clear. No line was recorded twice.
- `transcript_check.py`: three spelling differences only ("butterside", "around"). Benji says "all the way around", so the caption does too. He also adds a groan, "Ugh", before "Again!", from the acting direction.
- Transcript of the full mix: matches the script.
- Mix: Benji sits a median 12 dB over the effects and music while he talks, with no stretch of 0.2 s or more where they compete.
- Final file: 54.8 s, 32 MB, −14.2 LUFS, no black or frozen stretches. Frames checked across the whole film.
- **Gemini listening check: NOT CHECKED** on 2026-12-28. Google's service timed out or answered 503 on every try so far.
- **Not checked by ear:** pronunciation, tone, and how the effects feel. The creator's listen is needed.
- **Fair, not firm, facts:** see the table in `006-why-toast-lands-butter-side-down.md`.
