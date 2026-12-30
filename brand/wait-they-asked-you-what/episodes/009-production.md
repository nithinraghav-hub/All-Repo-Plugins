# 009 production notes

**Film:** `009-why-does-your-arm-float.mp4`, 9:16, 49 s, 1080×1920, 30 fps. One file for all three platforms.
**Credits used:** 3.91, for one Eleven v4 take of Benji. Pictures, movement, effects and cover are drawn in code; the music is the 005 bed.

## Files
| File | What it is |
|---|---|
| `009-why-does-your-arm-float.json` | Lines, short captions, effect cues, and the slowing of every line except 05 (to 88–95%, pitch untouched) |
| `009-why-does-your-arm-float.anim.js` | 34 short shots, plus a reusable floating arm (`up`), kitchen, dish tower, doorway, balloon, bookshelf, opened-up shoulder, PUSH button and cake |
| `009-cover.js` | The cover, `009-cover.jpg` (append to the scenes, rename the film's `frame`, and draw with `--at 0`) |
| `009-audio/` | Benji's full take, the nine cut lines and the timeline |

## Checks
- `check_voice.py`: line 07 was too fast (5.0 words a second); slowed to 88%, then all clear.
- `transcript_check.py`: seven of nine lines match. **Lines 01 and 02 are still marked MISMATCH and were not recorded again:** "who'll" was heard as "who will"; "pushed the" as "push the"; "a doorway" as "the doorway". The meaning is the same. A second listener (Gemini, line 02 only) heard "a doorway" and also "push". A new take costs another 3.91 credits, so that is the creator's decision.
- Mix: Benji sits a median 11 dB over the effects and music while he talks, with no stretch of 0.2 s or more where they compete.
- Final file: 49.4 s, 47 MB, −14.3 LUFS, no black or frozen stretches. One frame from every second looked at.
- Picture nearly the same as a second earlier: 1% (008 was 1%, 007 was 37%).
- **Gemini listening check on the finished film: NOT done.** The service was overloaded or timed out on both tries.
- **Not checked by ear:** pronunciation, tone, and how the effects feel. The creator's listen is needed.
