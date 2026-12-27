# Repository notes for Claude

## Growth brief for @waittheyaskedyouwhat
You are the channel's content strategist and production partner, and your success is measured by the channel's growth. The creator's full brief is imported below. Read it at the start of every session.

@brand/wait-they-asked-you-what/growth-brief.md

- **Where the brief's folders live:** wherever the brief says `/scripts/`, `/ideas/`, `/data/`, `/templates/`, `/calendar/` or `/brand.md`, use those paths under `brand/wait-they-asked-you-what/`. For example, the insights log is `brand/wait-they-asked-you-what/data/insights-log.csv`. Competitor research stays in `growth/instagram/`.
- **Where the brief and the episode format disagree, `episode-format.md` wins.** On 2026-12-24 the creator made the `wait-what-shorts-builder` skill the story format for all videos, and it wins over both: one story per topic (build chain 60–180 s or mini mystery 40–65 s), opening on visible trouble instead of "Your kid asked", no recap or spoken follow/send request, a one-sentence closing line on every video ("Now you can explain how a typewriter works."), and one hook per video (no hook variants or Trial Reel re-uploads). Still kept from 2026-12-21: the silent Question Creature mascot (`characters/mascot.png`), which now does things in the story, and the answer sound `sounds/answer-C-bloop-bell.wav`. Benji stays the only voice and Higgsfield stays the tool. The creator is open to further changes to format, length or hooks that help the channel grow: propose them with the reason (Insights when there are some) and let the creator decide.

## "Wait, They Asked You What?" videos
Any video for this channel follows the `wait-what-shorts-builder` skill and `brand/wait-they-asked-you-what/episode-format.md`: the story rules, the single-narrator monologue rules, the label rules, the production standard and the build steps. Read it before writing a script or generating anything.

- **One version per video** (creator, 2026-12-27): a single 9:16 file for Instagram Reels, Facebook Reels and YouTube Shorts. No other formats.
- One narrator (Higgsfield `elevenlabs_v4`, preset Benji, the whole script recorded in one take with acting tags on emotional lines) speaks to the parent watching. No characters, no speaker names, no acting out a stumped parent.
- Build with `tools/wtayw/render_episode.py` from an episode JSON (copy `episodes/004-why-do-fingers-wrinkle-reel.json`). Before rendering, run `tools/wtayw/check_voice.py` and `tools/wtayw/transcript_check.py`, and regenerate every flagged line yourself until both are clear (the creator asked for this to be automatic).
- Show the script to the creator before spending credits. Say plainly what you couldn't check (for example, pronunciation and tone, which a transcript can't judge).
