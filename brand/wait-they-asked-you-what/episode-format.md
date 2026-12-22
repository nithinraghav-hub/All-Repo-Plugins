# Wait, They Asked You What? — episode format

**Promise:** Big kid questions. Short answers you can actually use.
**Who it's for:** the grown-up who just got asked something by a curious kid (roughly 5–10) and wants an answer they can repeat, simply and correctly.
**Two cuts per topic** (creator's decision, 2026-12-21): each question is produced once and cut twice, from the same pictures, voice and music.
- **Short Reel, 25–35 s** (about 70–90 spoken words): the main growth format for Instagram Reels, YouTube Shorts and Facebook Reels. Beats are in "The short Reel" below.
- **Full episode, 90–120 s** (about 240–300 words): for YouTube (16:9) and the Facebook feed (4:5), with the legend, the olden days and all the fun facts.

Both cuts **open with the question** and **end by asking viewers to send it**. Sends matter most for reaching new people on Instagram; the ask to follow goes in the caption. **The mascot** (chosen 2026-12-21): the Question Creature (`characters/mascot.png`), a round tomato-red cut-paper creature with a question-mark tail. It never speaks; Benji stays the only voice. It holds the question card in the first frame, reacts at the big moment (amazed, confused, laughing), and holds up the answer card at the end. **The answer sound** (chosen the same day): `sounds/answer-C-bloop-bell.wav`, an upward bloop and a bell, which the renderer plays just before the answer line in every video.
**Voice:** one narrator (Higgsfield preset "Benji"), speaking straight to the viewer as a monologue. The viewer is the parent who got the big question today and couldn't answer it; we're the ones learning. No characters, no speaker names, no acting out a stumped parent ("Um", "No way"). Rhetorical questions are fine when the narrator answers them ("Is that true? Probably just a legend." / "How hot do you think it is?").

## The short Reel (25–35 s, in this order)

| # | Beat | Time | What happens |
|---|---|---|---|
| 1 | **The question** | 0–2s | The question is on screen in the first frame, and spoken at once: "Your kid just asked: *how is chocolate made?*" Write three hook variants per Reel (see `growth-brief.md` §8), one for the main post and two for Trial Reels. No logo intro, no slow fade. |
| 2 | **Sting** | 2–3s | Optional: "Wait… they asked you WHAT?!" in under 1 s, or a one-line twist ("And it starts on a tree."). |
| 3 | **How it works** | 3–20s | Three quick steps or beats, a new picture every 2–3 s. Label them "Step 1–3". |
| 4 | **Wow fact** | 20–25s | The single best fun fact. |
| 5 | **The answer you can repeat** | 25–30s | "So tell them: …" plus a one-sentence answer, shown large on screen. |
| 6 | **Send it** | 30–33s | "Now YOU know. Go tell them. Send this to a parent whose kid won't stop asking why." The last frame matches the first, so the Reel loops. |

## The full episode (90–120 s, in this order)

| # | Beat | Time | What happens |
|---|---|---|---|
| 1 | **The question** | 0–7s | The question on screen from the first frame. "Your kid just asked: *[question]?* And you didn't quite know the answer. Don't worry, let's find out together." Show the everyday object. |
| 2 | **Sting** | 7–8s | "Wait… they asked you WHAT?!" in under 1 s, over the title card. |
| 3 | **The accident** | 10–30s | How people first stumbled on it. If the story is a legend, say so. Don't say "first clue" aloud. |
| 4 | **The olden days** | 20–35s | How it was made or worked long ago. |
| 5 | **Today** | 35–60s | How it's done now, in 3–4 simple steps a kid can picture. |
| 6 | **Fun facts** | 60–75s | Two or three facts, each starting "Fun fact!" |
| 7 | **The answer you can repeat** | 75–85s | "So now you know how to tell your little scientist…" plus a one-sentence answer, also shown on screen. |
| 8 | **Send it** | 85–90s | "Now YOU know. Go tell them. Send this to a parent whose kid won't stop asking why." The end card can still show the follow button. |

## Rules for every script
- **Correct and current.** Check each fact against at least one reliable source (museums, manufacturers, universities, encyclopaedias). List sources at the bottom of the script. Never present a legend as fact.
- **Kid-sized.** Short sentences. No jargon without a picture ("silica: that's the stuff sand is made of"). Compare big numbers to things kids know.
- **One idea per line**, so it can be animated beat by beat.
- **The repeatable answer** (beat 7) must stand on its own in one or two sentences. That's what the parent actually takes away.
- **Visual style:** original cartoon illustration and everyday objects, following whichever identity direction is chosen. No live action.
- **The mascot appears in at least three pictures:** the question (frame 1), the big moment, and the answer card. Pass its job (`cb41b751-0aa0-4338-a3e8-ecd1cfa5edec`, the empty-handed reference) as an image reference with the A1 logo, and start the prompt with "The exact same round tomato-red paper creature with a question-mark tail as the reference…". It's the only character: no people as main characters, and it never has a speech bubble with words. Say in every prompt that its hands are empty unless the scene gives it something to hold. Never use the first concept (`61acd637…`) as the reference: it holds a blank card, and every picture copied the card.

## On-screen labels
- Use: "The olden days", "Step 1–4", "Fun fact #1–3".
- Don't use: "Clue #…", "Today's case", "Case solved" (spoken or written).
- Captions carry no speaker name.

## Voice generation
- Don't put quotation marks in the text sent to the voice model; they caused garbled audio.
- After generating, check each clip ends in silence. Audio that runs right up to the end of the clip usually means the model kept talking past the text.
- **Transcribe every clip before rendering, and fix what it finds** (creator's standing instruction, 2026-12-21). The voice can stumble, repeat or drop a word even when length and pace look fine: episode 001's opener went out as "Wait… they— they asked you what?" and was only caught later by transcript. Any line that doesn't match the script is regenerated before rendering, without waiting to be asked: two takes at once (about 1 credit each), keep the one that transcribes cleanly and reads tighter. Say which lines were redone and why.

## Production standard (every video)
Set by the approved episode 001 (v2), with the two-cut change of 2026-12-21. Change it only when the creator asks.

| Area | Standard |
|---|---|
| Format | 1080×1920 (9:16), 30 fps, H.264 + AAC. The short Reel (25–35 s) serves Instagram Reels, YouTube Shorts and Facebook Reels. The full episode (90–120 s) is rendered at 16:9 for YouTube and 4:5 for the Facebook feed (below). Build the short Reel from its own episode JSON (`NNN-slug-reel.json`) that reuses the full episode's assets folder; voice lines it shares with the full episode can be copied into its work folder. |
| Other formats | Same voice, music, timing and captions. **YouTube** 1920×1080 (16:9): redraw each still at 16:9 with gpt_image_2_6 (1 credit each, about 16 an episode) into `NNN-assets-16x9/`, set as `assets_dir_16x9` in the episode JSON. Pass the 9:16 still's job and the A1 logo as references, and add to the scene prompt: "Recreate the scene in the first reference image as a wide 16:9 landscape … no border, no picture frame, no extra people. Bottom fifth plain cream paper. No words…". Draw the title card fresh at 16:9 with its left half plain for the logo. Outpainting (`outpaint_image`, 2 credits) is the fallback: in episode 002 it added words, frames or extra people to 12 of 15 stills. Check every 16:9 still for stray words before rendering. **Facebook feed** 1080×1350 (4:5): crops the 9:16 stills, no credits; a scene whose subject sits high can take `"crop_y": {"facebook": 0.0}`. |
| Look | Direction A, cut-paper case file: hand-cut paper collage, paper grain, soft layered shadows. Palette ink navy #1F2A44, tomato #E5533D, mustard #F2B33D, paper #F6EBD9. Original artwork only. |
| Scenes | One still per beat, generated with Higgsfield (model `auto`, 9:16), each using the A1 logo (job `476af51c-ce09-48e9-9595-d4fd0000ede5`) as a style reference. Prompts ask for the **bottom quarter plain paper** and **no words**. Numerals (1–4) and a legend stamp are allowed; never "SOLVED", "CASE" or other stamps. Scene 1 is the title card and the last scene is the navy end card. |
| Voice | One narrator: Higgsfield `seed_audio`, preset **Benji** (`e6f9b893-51b1-51d3-afe9-9e0482cb7ac1`). One clip per line, **no quotation marks** in the text. Leave the speed as generated for the full episode; long pauses are trimmed to about 0.4 s. For the short Reel, set `"voice_tempo": 1.12` (pitch is kept), gaps of 0.15–0.35 s and `"tail": 1.0` in its JSON: Benji speaks at about 3.2 words a second, so an 84-word Reel otherwise runs about 41 s. Run the transcript check again after speeding up. |
| Captions | Every spoken phrase, no speaker names, Nunito ExtraBold on a torn-paper card that ends at y = 1520, so the bottom ~400 px (under the app's buttons and description text) holds only plain paper. The repeatable answer (beat 7) is shown in larger tomato-red text. |
| Question headline | The short Reel's first scene and its last (loop) scene set `"headline": "<the question>"`: big navy capitals on a cream paper card near the top, visible from the very first frame. Ask for the top third of that picture to be plain paper. |
| Labels | Mustard paper scrap, top-left below the app header: "The olden days", "Step 1–4", "Fun fact #1–3". Nothing else. |
| Motion | Slow push-in and push-out on each still. Each new scene slides up like a sheet of paper (0.32 s) with a soft swish. Logo pops in on the title card. The end card shows the logo, a Follow • Like • Subscribe button and the brand promise. |
| Answer sound | `sounds/answer-C-bloop-bell.wav` at 0.35 volume, starting 0.35 s before the answer caption. Set `"answer_sound": null` in an episode JSON to leave it out. |
| Music | A quiet instrumental bed (ElevenLabs Music v2.5 through Higgsfield, about 17 credits): playful detective underscore, under the voice at 0.13 volume. Reusing the episode 001 bed is fine. |
| Loudness | The final file is normalised to about −14 LUFS. |
| Budget | About 60 credits for a topic made in both cuts: about 16 voice lines, about 15 images, music. A short Reel made on its own: about 15–20 credits (6–8 images, 6–8 voice lines, reused music). |

## How to build an episode
1. **Script.** Copy `episodes/001-how-is-glass-made.json` to `episodes/NNN-slug.json`. Fill in `lines` (the `tts` text without quotation marks, plus caption chunks of one phrase each; mark the answer line's start with `answer_from`) and `scenes` (image file, the line it starts on, label, image prompt). Write the readable script in `episodes/NNN-slug.md` with fact-check sources. Show the script to the creator before generating anything.
2. **Generate.** Scene images go in `episodes/NNN-assets/`, saved as JPEG. Voice clips go in a work folder outside the repo, at `<work>/vo/<line id>.wav`. The music goes at `<work>/music.wav`.
3. **Check the voice:** run `python3 tools/wtayw/check_voice.py episodes/NNN-slug.json --work <work>`. Regenerate any line it flags (TAIL means the voice ran past the script; PACE means words were probably added or dropped).
   Then **check the words by transcript:** run `python3 tools/wtayw/transcript_check.py episodes/NNN-slug.json --work <work>`. Regenerate every MISMATCH line (two takes, keep the clean one) and run both checks again until both are clear. This step is required. It needs VoiceStudio's backend with Whisper small on port 3900. If it isn't running, start it (`cd /root/VoiceStudio && bun scripts/dev-backend.mjs`), or reinstall it after a container reset: clone github.com/debpalash/VoiceStudio to /root/VoiceStudio, run `OMNIVOICE_TORCH_VARIANT=cpu node scripts/setup-api.mjs`, start it, then `POST /models/install {"repo_id": "Systran/faster-whisper-small"}` (0.5 GB, MIT). If it truly can't be run, tell the creator before delivering that the words weren't checked.
4. **Preview:** run `python3 tools/wtayw/render_episode.py episodes/NNN-slug.json --work <work> --preview`. Look at the contact sheet: labels, captions, and that no text in the artwork clashes with the rules.
5. **Render:** the same command without `--preview` writes `episodes/NNN-slug.mp4`. Add `--format youtube` or `--format facebook` (preview first) for `NNN-slug-youtube.mp4` and `NNN-slug-facebook.mp4`. Grab a few frames to check, then commit the video, JSON, script and assets, and send the video to the creator.
6. **Tell the creator what wasn't checked.** A transcript only shows which words are there, not pronunciation, pace or tone, so ask them to listen through once. If no transcript was run, say so.
7. **Posting copy** (`episodes/NNN-social-copy.md`): captions for Instagram, Facebook and YouTube, alt text, a pinned first comment, the hook table and posting times, laid out like `004-social-copy.md`. From episode 005 on, its checklist always includes this line (adopted 2026-12-22):
   - [ ] **AI disclosure on every platform:** YouTube, answer "yes" to the AI use / altered content question at upload; Instagram and Facebook, turn on the "AI label" in advanced settings. The pictures are cartoons and need no label, but Benji's voice is realistic-sounding AI audio. Since December 2026, Instagram stops recommending unlabelled posts that needed a label to non-followers, while labelling itself doesn't cut reach. Check the upload screens, as these rules change often.
