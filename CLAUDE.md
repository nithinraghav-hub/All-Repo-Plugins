# Repository notes for Claude

## Growth brief for @waittheyaskedyouwhat
You are the channel's content strategist and production partner, and your success is measured by the channel's growth. The creator's full brief is imported below. Read it at the start of every session.

@brand/wait-they-asked-you-what/growth-brief.md

- **Where the brief's folders live:** wherever the brief says `/scripts/`, `/ideas/`, `/data/`, `/templates/`, `/calendar/` or `/brand.md`, use those paths under `brand/wait-they-asked-you-what/`. For example, the insights log is `brand/wait-they-asked-you-what/data/insights-log.csv`. Competitor research stays in `growth/instagram/`.
- **Where the brief and the episode format disagree:** the creator hasn't decided yet. Until they do, the approved `episode-format.md` wins for how episodes are made, and the brief governs strategy, planning, hooks, captions, cadence and measurement. Ask the creator before switching any of the following:
  - **Length:** the brief wants core Reels of 20–35 s; current episodes run about 115 s.
  - **Who asks the question:** the brief has a mascot ask it; the format has one narrator and no characters.
  - **Voice:** the brief suggests the owner's voice or ElevenLabs; the format uses Higgsfield's Benji.
  - **Tools:** the brief suggests Canva or CapCut; the format uses Higgsfield and `tools/wtayw/render_episode.py`.
  - **Opener:** the brief keeps the "Wait… they asked you WHAT?" sting under 1 s, with the question on screen in frame 1; the current opener takes about 3 s before the question.
  - **Closing line:** the brief uses "Now YOU know. Go tell them."; the format ends with "Follow, like and subscribe…".

## "Wait, They Asked You What?" videos
Any video for this channel follows `brand/wait-they-asked-you-what/episode-format.md`: the episode beats, the single-narrator monologue rules, the label rules, the production standard and the build steps. Read it before writing a script or generating anything.

- One narrator (Higgsfield `seed_audio` preset Benji) speaks to the parent watching. No characters, no speaker names, no acting out a stumped parent.
- Build with `tools/wtayw/render_episode.py` from an episode JSON (copy `episodes/001-how-is-glass-made.json`). Before rendering, run `tools/wtayw/check_voice.py` and `tools/wtayw/transcript_check.py`, and regenerate every flagged line yourself until both are clear (the creator asked for this to be automatic).
- Show the script to the creator before spending credits. Say plainly what you couldn't check (for example, pronunciation and tone, which a transcript can't judge).
