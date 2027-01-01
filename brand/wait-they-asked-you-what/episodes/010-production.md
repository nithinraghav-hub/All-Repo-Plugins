# 010 production notes

**Film:** `010-where-does-swallowed-gum-go.mp4`, 9:16, 49 s, 1080×1920, 30 fps. One file for all three platforms.
**Credits used:** 4.37, for one Eleven v4 take of Benji. Pictures, movement, effects and cover are drawn in code; the music is the 005 bed.

## Files
| File | What it is |
|---|---|
| `010-where-does-swallowed-gum-go.json` | Lines, short captions, effect cues, and the slowing of lines 03, 04, 06, 07, 08 and 09 (to 88–94%, pitch untouched) |
| `010-where-does-swallowed-gum-go.anim.js` | 35 short shots, plus reusable gum character, goggles, beard, stomach, food tube, calendar page, scissors, pizza, carrot, deckchair, toilet and a map of the way out |
| `010-cover.js` | The cover, `010-cover.jpg` (append to the scenes, rename the film's `frame`, and draw with `--at 0`) |
| `010-audio/` | Benji's full take, the nine cut lines and the timeline |

New effects in `tools/wtayw/puppet/sound.py`: gulp, rumble, snip, fizz, plop.

## Checks
- `check_voice.py`: all clear.
- `transcript_check.py`: all nine lines matched on the first cut. On later runs two were marked: **02** "nevermind" for "never mind" (the same sound) and **09** "swallow gum" for "swallowed gum". Line 09 was also marked at its original speed, the audio that had passed earlier, so the transcriber is wavering where "-ed" runs into "gum". Not recorded again; the creator should listen to it.
- Mix: Benji sits a median 11 dB over the effects and music while he talks, with no stretch of 0.2 s or more where they compete.
- Final file: 48.7 s, 45 MB, −14.3 LUFS, no black or frozen stretches. One frame from every second looked at.
- **Gemini listening check on the finished film: NOT done.** It timed out on both tries.
- **Not checked by ear:** pronunciation, tone, and how the effects feel. The creator's listen is needed.
