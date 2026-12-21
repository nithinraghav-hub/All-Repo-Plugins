# Episode 001: production notes

**Video:** `001-how-is-glass-made.mp4`, 1080×1920 (9:16), 30 fps, about 113 s, loudness normalised to about −14 LUFS. It works for Instagram Reels, YouTube Shorts and Facebook Reels.

**Other formats (same audio and timing):**
- `001-how-is-glass-made-youtube.mp4`, 1920×1080 (16:9), for YouTube. Stills outpainted to 16:9 in Higgsfield (`001-assets-16x9/`, sources in its `SOURCES.txt`); the title card was redrawn because the outpaint added words. 32 credits, including two test images.
- `001-how-is-glass-made-facebook.mp4`, 1080×1350 (4:5), for the Facebook feed. Crops the 9:16 stills. No credits.

## Look: Direction A, the cut-paper case file
- 14 cut-paper scenes made with Higgsfield (gpt_image_2_6), each using the A1 logo as a style reference.
- Captions sit on a torn paper card that ends at y = 1520, so the bottom ~400 px (under the Reels/Shorts buttons and description) holds only plain paper.
- Each scene gets a mustard evidence-tag label: Today's case, Clue #1, The olden days, Step 1–4, Fun fact #1–3, Case solved.
- Paper-slide transitions with a soft swish. Slow push-in and push-out on each still.

## Voice
One narrator, Higgsfield seed_audio preset **Benji**, speaking to the parent as a monologue (v2). Long pauses inside each line are trimmed to about 0.4 s; the speed is left as generated.

**v1 → v2 changes (from the creator's review):** the two-character Pip/Dot dialogue became one narrator; speaker tags, "Um", "No way" and the spoken "first clue" were removed; the "Clue #1", "Today's case" and "Case solved" labels were removed (the stamp is gone from the final kitchen scene too); "How hot do you think it is?" is now asked and answered by the narrator; the garbled audio after "plus a lot of heat" and after "your little scientist" was regenerated. The cause was the voice model running past the end of the text (and quotation marks in the prompt).

## Music
ElevenLabs Music v2.5 through Higgsfield: a playful detective underscore (pizzicato, walking bass, glockenspiel), instrumental, mixed low under the voices.

## Credits used (approximate)
- Voice lines: 14 (v1) + 16 (v2)
- Scene images: about 30
- Music: about 17

## Rebuild
Everything that defines this episode is in `001-how-is-glass-made.json`: voice text, captions, scenes, labels and image prompts. Put the voice clips in `<work>/vo/` and the music in `<work>/music.wav`, then run `tools/wtayw/render_episode.py` (see "How to build an episode" in `episode-format.md`).

## Transcript check (2026-12-21)
Every voice clip, and the finished Reels film, was transcribed with Whisper small (VoiceStudio) and compared with the script by `tools/wtayw/transcript_check.py`. Lines 02 to 16 match the script.

**Line 01 (the opener) has an extra sound.** It runs "Wait… they— they asked you what?". There is a short extra syllable at about 1.2–1.6 s, between "Wait" and "they asked you what". All three transcriptions (the clip, that half-second on its own, and the finished film) heard it, and the waveform shows a separate burst there. It's in all three cuts (Reels, YouTube, Facebook), since they share the same audio. Listen at 0:01; if it sounds like a stumble, regenerate line 01 (about 1 credit) and re-render.

## Before publishing
- Re-check the three fun facts (fulgurites, obsidian, recycling) against a source, as the script notes.
