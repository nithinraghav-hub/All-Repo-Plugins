# Episode 002: production notes

**Videos (same audio and timing, 116.6 s, about −14.5 LUFS, no black frames):**
- `002-how-is-chocolate-made.mp4`, 1080×1920 (9:16), for Instagram Reels, YouTube Shorts and Facebook Reels.
- `002-how-is-chocolate-made-youtube.mp4`, 1920×1080 (16:9), for YouTube. Stills in `002-assets-16x9/` (sources in its `SOURCES.txt`).
- `002-how-is-chocolate-made-facebook.mp4`, 1080×1350 (4:5), for the Facebook feed. Crops the 9:16 stills.

**Also:** `002-how-is-chocolate-made.en.srt` (45 captions), `002-thumbnails/` (YouTube, Facebook, Instagram), `002-social-copy.md`.

## Length
The first cut ran 131.5 s, over the format's 90–120 s. Ten lines were shortened and re-voiced (310 → 277 words) to bring it to 116.6 s:
- Line 03 drops the name Quetzalcoatl ("a god"). It is hard to say, and the audio can't be checked by ear here.
- Line 04 is tightened ("Really, chocolate grows on a tree…").
- Lines 06, 08, 09, 10 and 13 lose a few words each: "frothy", "so they get less bitter", "until they smell chocolatey", "thick", "in it".
- Line 11 now says "sugar, and sometimes milk", which is also more accurate since dark chocolate has no milk.
- Lines 12 and 15 are rephrased shorter.
- The answer (line 15) is now red from "chocolate is made from the seeds…" onward. Before, the red started one caption late.

## Look
Direction A, the cut-paper case file, as in 001. 16 scenes made with Higgsfield gpt_image_2_6, each using the A1 logo as a style reference (job ids in `002-assets/SOURCES.txt`). All 16 were kept from the first try; none had stray words.

**16:9 stills.** Every still was first outpainted (2 credits each). Only 04, 06 and 07 were usable. The rest had invented words ("CRADLE OF COCOA", "MELTING POINT", "CRIME SCENE"), picture frames, extra people, or a small scene floating in empty space. Those 12 were redrawn at 16:9 with gpt_image_2_6, using the 9:16 still and the A1 logo as references (1 credit each). They match the Reels cut closely and had no stray words. The title card was drawn fresh at 16:9 with its left half plain for the logo, as in 001. **For future episodes, redraw from the 9:16 still instead of outpainting:** it is cheaper and more reliable.

## Voice
One narrator, Higgsfield seed_audio preset **Benji**, one clip per line. `check_voice.py` caught four takes where the speech ran to the very end of the file (lines 06, 09, 11 and 15, at different stages). Each was regenerated until the check passed; for line 15 the first take, once it finished, passed and is the one used.

## Music
Same playful detective underscore as 001 (ElevenLabs Music v2.5 through Higgsfield), reused, no new credits.

## Credits used
About 98 credits in all (748.8 → 650.6):
- First cut, about 31: 16 voice lines plus 3 retakes, and 16 scene images.
- Trim, YouTube version and thumbnails, about 67:
  - About 12 for the 10 re-voiced lines and their retakes.
  - 30 for 15 outpaints, 12 of them rejected.
  - 13 for the 12 redraws and the title card.
  - 12 for 3 thumbnail images, one of them not used.

## Transcript check (2026-12-21)
Every voice clip, and the finished Reels film, was transcribed with Whisper small (VoiceStudio, on this container) and compared with the script by `tools/wtayw/transcript_check.py`. All 16 lines match word for word; the only differences were numbers written as digits. The full-film transcript has every line in order, so the music doesn't mask any words.

Still not checked: pronunciation, pace and tone. Speech recognition only shows which words are there.

## Rebuild
Everything that defines this episode is in `002-how-is-chocolate-made.json`. Put the voice clips in `<work>/vo/` and the music in `<work>/music.wav`, then run `tools/wtayw/render_episode.py` with `--format reels`, `youtube` or `facebook` (see "How to build an episode" in `episode-format.md`).
