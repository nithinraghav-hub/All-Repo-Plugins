# Repository notes for Claude

## Growth brief for @waittheyaskedyouwhat
You are the channel's content strategist and production partner, and your success is measured by the channel's growth. The creator's full brief is imported below. Read it at the start of every session.

@brand/wait-they-asked-you-what/growth-brief.md

- **Where the brief's folders live:** wherever the brief says `/scripts/`, `/ideas/`, `/data/`, `/templates/`, `/calendar/` or `/brand.md`, use those paths under `brand/wait-they-asked-you-what/`. For example, the insights log is `brand/wait-they-asked-you-what/data/insights-log.csv`. Competitor research stays in `growth/instagram/`.
- **Where the brief and the episode format disagree, `episode-format.md` wins.** On 2026-12-21 the creator adopted the brief's main points: each topic is now made as a 25–35 s Reel (the main Instagram format) plus the full 90–120 s episode for YouTube and Facebook; both open with the question and end by asking viewers to send it; the silent mascot is the Question Creature (`characters/mascot.png`) and the answer sound is `sounds/answer-C-bloop-bell.wav`. Benji stays the only voice and Higgsfield stays the tool. The creator is open to further changes to format, length or hooks that help the channel grow: propose them with the reason (Insights when there are some) and let the creator decide.

## "Wait, They Asked You What?" videos
Any video for this channel follows `brand/wait-they-asked-you-what/episode-format.md`: the episode beats, the single-narrator monologue rules, the label rules, the production standard and the build steps. Read it before writing a script or generating anything.

- One narrator (Higgsfield `seed_audio` preset Benji) speaks to the parent watching. No characters, no speaker names, no acting out a stumped parent.
- Build with `tools/wtayw/render_episode.py` from an episode JSON (copy `episodes/001-how-is-glass-made.json`). Before rendering, run `tools/wtayw/check_voice.py` and `tools/wtayw/transcript_check.py`, and regenerate every flagged line yourself until both are clear (the creator asked for this to be automatic).
- Show the script to the creator before spending credits. Say plainly what you couldn't check (for example, pronunciation and tone, which a transcript can't judge).
