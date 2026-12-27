# 005 production notes

**Film:** `005-why-one-cookie-became-two.mp4`, 9:16, 52 s, 1080×1920, 30 fps. Characters move at 15 poses a second for a stop-motion feel.
**Credits used:** 24.77 on voice: 3.91 for the take in the film (Eleven v4), and 20.86 on rejected voices (11 line by line, 5.5 and 4.36 on tests). An AI video clip was quoted at 35 credits for 5 s, so about 385 for this length.

## How it's made
The mascot is a jointed paper puppet drawn in code: eyes, lids, brows, mouth, cheeks, arms, hands and tail all move. The paper grain comes from `characters/mascot.png`.

| File | What it does |
|---|---|
| `tools/wtayw/puppet/rig.js` | The puppet, props, labels, captions and scene changes. Reusable in any episode |
| `tools/wtayw/puppet/render.js` | Draws the frames and makes the MP4 |
| `tools/wtayw/puppet/sound.py` | Times each caption and movement to the voice, makes the effects, mixes the sound |
| `episodes/005-why-one-cookie-became-two.anim.js` | This episode's scenes |
| `episodes/005-cover.js` | The cover, `005-cover.jpg` (append it to the scenes file and draw with `--at 0`) |
| `episodes/005-why-one-cookie-became-two.json` | Lines, captions and effect cues |

To make it again, turn `005-audio/*.flac` into `<work>/vo/NN.wav` and `music.mp3` into `<work>/music.wav`, then from `tools/wtayw/puppet/`:

1. `python3 sound.py timeline EPISODE.json --work WORK` (needs VoiceStudio), then `python3 sound.py mix EPISODE.json --work WORK`
2. `node render.js EPISODE.anim.js --work WORK --at 0,5,10` for a contact sheet
3. `node render.js EPISODE.anim.js --work WORK --out OUT.mp4` (about 10 minutes); `--redo 28-34` redraws only those seconds

## New voice, 2026-12-27
The creator heard speed and pitch jumps, "a different person at different places", and a flat "Ghost cookie!". The film now uses one Eleven v4 take of Benji (`005-audio/benji-full-take.mp3`), cut into lines in its pauses. The lines "So you grab… straight through it", 7, 10 and 11 are slowed 7 to 12%; pitch is untouched. The line is now "Whoa! Ghost cookie!", and the frightened pose lasts until the whisper ends. Captions and movement follow measured word times.

- `check_voice.py`: all clear, after adding silence to the end of each clip (they are cut from one take, so its "ran past the script" test doesn't apply).
- `transcript_check.py`: two lines flagged on single clips ("tool again", "1i"); the full mix transcribes both correctly, so they are mishearings and nothing was recorded again.

- Final file: 52.4 s, 31 MB, −13.7 LUFS, no black or frozen stretches; full-film transcript matches the script.
- Gemini (gemini-3.5-flash) on the full mix: one narrator throughout, "Ghost cookie!" 8/10 for spooked or amazed, nothing robotic, no effect covering the voice. The creator's own listen is still needed.

## Checks on the first version, 2026-12-23 to 27
- `check_voice.py`: all 11 lines clear. `transcript_check.py`: all 11 match the script. No regenerations.
- The first drawing of the "off target" scene had the fist landing on the eyeball. Redrawn so it pushes the cheek. No finger or fist touches an eye in any scene.
- **Not checked by ear:** pronunciation, tone, and how loud the effects feel under the voice.
- **Reasoned fact:** no single source says that pressing an eye causes double vision. It follows from the sources in the script notes.
- Final file: 55.2 s, 31 MB, −14.3 LUFS, no black or frozen stretches. The full-film transcript matches the script.
- **Sound rebuilt 2026-12-26:** measuring the separate tracks showed several effects as loud as Benji or louder while he spoke (worst: the ghost sound over "Ghost cookie!"). Effects and music now duck to about 8 dB under him while he talks. Pictures unchanged; loudness −14.4 LUFS; full-film transcript still matches.
- **Gemini listening check: done 2026-12-27, nothing flagged** in any of the nine parts (gemini-3.5-flash; the last part, 48.1-54.3 s, needed a second try because Google was busy). It's a hint, not a pass: this model missed a planted noise as loud as the voice, and hasn't been tested on mispronunciation or tone. The creator's own listen is still needed.
