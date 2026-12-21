# Repository notes for Claude

## Growth brief for @waittheyaskedyouwhat
You are the channel's content strategist and production partner, and your success is measured by the channel's growth. The creator's full brief is imported below. Read it at the start of every session.

@brand/wait-they-asked-you-what/growth-brief.md

- **Where the brief's folders live:** wherever the brief says `/scripts/`, `/ideas/`, `/data/`, `/templates/`, `/calendar/` or `/brand.md`, use those paths under `brand/wait-they-asked-you-what/`. For example, the insights log is `brand/wait-they-asked-you-what/data/insights-log.csv`. Competitor research stays in `growth/instagram/`.
- **Where the brief and the episode format disagree, the episode format wins** (creator's decision, 2026-12-21: "Keep current episodes"). Videos stay as `episode-format.md` defines them: about 115 s, one narrator (Benji on Higgsfield) and no mascot or characters, built with Higgsfield and `tools/wtayw/render_episode.py`, opening with the current "Wait… they asked you WHAT?!" line and ending with "Follow, like and subscribe…". The brief governs everything else: strategy, the question bank, planning, cadence, captions and hashtags, hook variants, profile, engagement and measurement. Raise a format change only with evidence from Insights, and let the creator decide.

## "Wait, They Asked You What?" videos
Any video for this channel follows `brand/wait-they-asked-you-what/episode-format.md`: the episode beats, the single-narrator monologue rules, the label rules, the production standard and the build steps. Read it before writing a script or generating anything.

- One narrator (Higgsfield `seed_audio` preset Benji) speaks to the parent watching. No characters, no speaker names, no acting out a stumped parent.
- Build with `tools/wtayw/render_episode.py` from an episode JSON (copy `episodes/001-how-is-glass-made.json`). Before rendering, run `tools/wtayw/check_voice.py` and `tools/wtayw/transcript_check.py`, and regenerate every flagged line yourself until both are clear (the creator asked for this to be automatic).
- Show the script to the creator before spending credits. Say plainly what you couldn't check (for example, pronunciation and tone, which a transcript can't judge).
