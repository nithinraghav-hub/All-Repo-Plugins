# Episode 001: production notes

**Video:** `001-how-is-glass-made.mp4`, 1080×1920 (9:16), 30 fps, 113.5 s, loudness normalised to about −14 LUFS. It works for Instagram Reels, YouTube Shorts and Facebook Reels.

## Look: Direction A, the cut-paper case file
- 14 cut-paper scenes made with Higgsfield (gpt_image_2_6), each using the A1 logo as a style reference.
- Captions sit on a torn paper card that ends at y = 1520, so the bottom ~400 px (under the Reels/Shorts buttons and description) holds only plain paper.
- Each scene gets a mustard evidence-tag label: Today's case, Clue #1, The olden days, Step 1–4, Fun fact #1–3, Case solved.
- Paper-slide transitions with a soft swish. Slow push-in and push-out on each still.

## Voices (Higgsfield seed_audio presets)
| Character | Role | Voice |
|---|---|---|
| Pip | got asked; stumped | Benji (male) |
| Dot | finds the clues; explains | Juno (female) |

Pauses inside each line are trimmed to about 0.28 s, then everything is sped up 1.07×.

## Music
ElevenLabs Music v2.5 through Higgsfield: a playful detective underscore (pizzicato, walking bass, glockenspiel), instrumental, mixed low under the voices.

## Credits used (approximate)
- Voice lines: 14
- Scene images: about 28
- Music: about 17

## Rebuild
`tools/render_episode_001.py` rebuilds the cut from the downloaded voice lines, images and music. Paths at the top of the script point at a scratch folder, so change `D` before rerunning.

## Before publishing
- Re-check the three fun facts (fulgurites, obsidian, recycling) against a source, as the script notes.
- The hook in the script is Pip and Dot together; this cut uses Pip alone because the two takes have different rhythms.
