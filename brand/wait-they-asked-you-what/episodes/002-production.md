# Episode 002: production notes

**Video:** `002-how-is-chocolate-made.mp4`, 1080×1920 (9:16), 30 fps, 131.5 s, about −14.4 LUFS, no black frames. For Instagram Reels, YouTube Shorts and Facebook Reels.

**Other formats (same audio and timing):**
- `002-how-is-chocolate-made-facebook.mp4`, 1080×1350 (4:5), for the Facebook feed. Crops the 9:16 stills. No credits.
- A 16:9 YouTube version is not made yet: it needs the 16 stills outpainted into `002-assets-16x9/` (about 32 credits), then `render_episode.py --format youtube`.

**Length:** 131.5 s is over the format's 90–120 s target. The script is 310 words, and Benji reads it at about 3.5 words a second. To get under 120 s, about 35–40 words would need to come out and the changed lines re-voiced.

## Look
Direction A, the cut-paper case file, as in 001. 16 scenes made with Higgsfield gpt_image_2_6, each using the A1 logo as a style reference (job ids in `002-assets/SOURCES.txt`). All 16 were kept from the first try; none had stray words.

## Voice
One narrator, Higgsfield seed_audio preset **Benji**, one clip per line (16 lines). `check_voice.py` caught two clips where speech ran to the very end of the file:
- Line 11 ("Four. Mix in sugar…"): regenerated once, new take passed.
- Line 15 (the answer line): the first take was slow to finish, so a second was ordered; the second was cut off, and the first, once it finished, passed and is the one used. A third take was ordered and not used.

## Music
Same playful detective underscore as 001 (ElevenLabs Music v2.5 through Higgsfield), reused, no new credits.

## Credits used
About 31 credits in all (748.8 → 717.6): 16 voice lines plus 3 retakes, and 16 scene images.

## Not checked
The audio was not listened to or transcribed here (no speech recognition is reachable from this environment). `check_voice.py` only checks length, pace and cut-off endings, so a mispronounced or garbled word would not be caught. Please listen through before posting.

## Rebuild
Everything that defines this episode is in `002-how-is-chocolate-made.json`. Put the voice clips in `<work>/vo/` and the music in `<work>/music.wav`, then run `tools/wtayw/render_episode.py` (see "How to build an episode" in `episode-format.md`).
