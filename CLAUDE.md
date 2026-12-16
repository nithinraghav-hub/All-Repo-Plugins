# Repository notes for Claude

## "Wait, They Asked You What?" videos
Any video for this channel follows `brand/wait-they-asked-you-what/episode-format.md`: the episode beats, the single-narrator monologue rules, the label rules, the production standard and the build steps. Read it before writing a script or generating anything.

- One narrator (Higgsfield `seed_audio` preset Benji) speaks to the parent watching. No characters, no speaker names, no acting out a stumped parent.
- Build with `tools/wtayw/render_episode.py` from an episode JSON (copy `episodes/001-how-is-glass-made.json`), and run `tools/wtayw/check_voice.py` before rendering.
- Show the script to the creator before spending credits. Say plainly what you couldn't check (for example, the audio isn't transcribed here).
