# 003 — Why does popcorn pop? (short Reel) — production notes

**File:** `003-why-does-popcorn-pop-reel.mp4`, 35.7 s, 1080×1920, −14.2 LUFS. Made 2026-12-21. The first Reel in the two-cut format, with the Question Creature mascot and the bloop-bell answer sound.
**Built from:** `003-why-does-popcorn-pop-reel.json`, pictures in `003-assets/`, music reused from episode 001.

## Pictures (gpt_image_2_6, 9:16, A1 logo as style reference; mascot job 61acd637… where the mascot appears)
| File | Job |
|---|---|
| 01-question.jpg (also the loop frame) | 26f6f3fc-2fd6-4bd6-9a8a-54f1489b097f (redraw; first draw 86492909… had the blank card) |
| 02-water-drop.jpg | c8ce5adb-1e1c-4e9b-9817-852e99e5dfaa |
| 03-heat.jpg | f9d05ee6-3e76-4792-a98a-c6ccc46e0fc1 |
| 04-pop.jpg | 58dcd5e9-895e-49ee-9309-1e5b21fb1f6c |
| 05-foam.jpg | 5a15c626-db1b-465e-bc6d-55e383de6312 |
| 06-sound.jpg | bd2300e4-8aff-42af-9228-0bd1678808c1 (redraw; first draw f756b102… had the blank card) |
| 07-answer.jpg | b8860cb0-20c0-48c4-9603-49447800b8a3 |

The mascot looks the same in all four of its pictures. **Blank-card fix:** the first draws of frames 1 and 6 showed the mascot holding a blank card, copied from the concept picture used as its reference. A clean, empty-handed reference was drawn (`characters/mascot.png`, job cb41b751-0aa0-4338-a3e8-ecd1cfa5edec) and both frames were redrawn from it; the Reel was re-rendered (still 35.7 s, −14.2 LUFS). Frames 4 and 7 hold the pan and the popcorn bowl, as the script intends.

## Voice
Benji, 8 lines (hook A), all usable on the first take: `check_voice.py` and `transcript_check.py` both clear. Sped up 12% in the render (`voice_tempo` 1.12) to bring 41.3 s down to 35.7 s, then transcript-checked again: clean. The whole finished film was also transcribed and matches the script.

## Credits
About 18: 7 pictures (1 each), 8 voice lines (about 1 each), and 3 for the blank-card fix (the clean mascot reference and two redraws). Two voice lines were resubmitted after Higgsfield's limit of 6 jobs at once; the refused submissions cost nothing.

## Not checked
Pronunciation, pace and tone after the speed-up: a transcript only shows the words are there. Listen once before posting.

## Trial Reels
Hooks B and C are written in the JSON (`hooks`) but not generated. Each needs one new voice line (about 1 credit) and a re-render.
