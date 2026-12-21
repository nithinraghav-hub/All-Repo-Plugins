# Wait, They Asked You What? — episode format

**Promise:** Big kid questions. Short answers you can actually use.
**Who it's for:** the grown-up who just got asked something by a curious kid (roughly 5–10) and wants an answer they can repeat, simply and correctly.
**Length:** 90–120 seconds (about 240–300 spoken words), so one cut works as an Instagram Reel and a YouTube Short.
**Voice:** one narrator (Higgsfield preset "Benji"), speaking straight to the viewer as a monologue. The viewer is the parent who got the big question today and couldn't answer it; we're the ones learning. No characters, no speaker names, no acting out a stumped parent ("Um", "No way"). Rhetorical questions are fine when the narrator answers them ("Is that true? Probably just a legend." / "How hot do you think it is?").

## The beats (every episode, in this order)

| # | Beat | Time | What happens |
|---|---|---|---|
| 1 | **Hook** | 0–3s | Title sting, spoken: "Wait… they asked you WHAT?!" |
| 2 | **The question** | 3–10s | "So today your little one asked you, *[question]?* And you didn't quite know the answer. Don't worry, let's find out together." Show the everyday object. |
| 3 | **The accident** | 10–30s | How people first stumbled on it. If the story is a legend, say so. Don't say "first clue" aloud. |
| 4 | **The olden days** | 20–35s | How it was made or worked long ago. |
| 5 | **Today** | 35–60s | How it's done now, in 3–4 simple steps a kid can picture. |
| 6 | **Fun facts** | 60–75s | Two or three facts, each starting "Fun fact!" |
| 7 | **The answer you can repeat** | 75–85s | "So now you know how to tell your little scientist…" plus a one-sentence answer, also shown on screen. |
| 8 | **Follow** | 85–90s | Ask to follow / like / subscribe for the next big kid question. |

## Rules for every script
- **Correct and current.** Check each fact against at least one reliable source (museums, manufacturers, universities, encyclopaedias). List sources at the bottom of the script. Never present a legend as fact.
- **Kid-sized.** Short sentences. No jargon without a picture ("silica: that's the stuff sand is made of"). Compare big numbers to things kids know.
- **One idea per line**, so it can be animated beat by beat.
- **The repeatable answer** (beat 7) must stand on its own in one or two sentences. That's what the parent actually takes away.
- **Visual style:** original cartoon illustration and everyday objects, following whichever identity direction is chosen. No live action.

## On-screen labels
- Use: "The olden days", "Step 1–4", "Fun fact #1–3".
- Don't use: "Clue #…", "Today's case", "Case solved" (spoken or written).
- Captions carry no speaker name.

## Voice generation
- Don't put quotation marks in the text sent to the voice model; they caused garbled audio.
- After generating, check each clip ends in silence. Audio that runs right up to the end of the clip usually means the model kept talking past the text.
- **Transcribe every clip before rendering, and fix what it finds** (creator's standing instruction, 2026-12-21). The voice can stumble, repeat or drop a word even when length and pace look fine: episode 001's opener went out as "Wait… they— they asked you what?" and was only caught later by transcript. Any line that doesn't match the script is regenerated before rendering, without waiting to be asked: two takes at once (about 1 credit each), keep the one that transcribes cleanly and reads tighter. Say which lines were redone and why.

## Production standard (every video)
Set by the approved episode 001 (v2). Change it only when the creator asks.

| Area | Standard |
|---|---|
| Format | 1080×1920 (9:16), 30 fps, H.264 + AAC, about 90–120 s. One cut serves Instagram Reels, YouTube Shorts and Facebook Reels. |
| Other formats | Same voice, music, timing and captions. **YouTube** 1920×1080 (16:9): redraw each still at 16:9 with gpt_image_2_6 (1 credit each, about 16 an episode) into `NNN-assets-16x9/`, set as `assets_dir_16x9` in the episode JSON. Pass the 9:16 still's job and the A1 logo as references, and add to the scene prompt: "Recreate the scene in the first reference image as a wide 16:9 landscape … no border, no picture frame, no extra people. Bottom fifth plain cream paper. No words…". Draw the title card fresh at 16:9 with its left half plain for the logo. Outpainting (`outpaint_image`, 2 credits) is the fallback: in episode 002 it added words, frames or extra people to 12 of 15 stills. Check every 16:9 still for stray words before rendering. **Facebook feed** 1080×1350 (4:5): crops the 9:16 stills, no credits; a scene whose subject sits high can take `"crop_y": {"facebook": 0.0}`. |
| Look | Direction A, cut-paper case file: hand-cut paper collage, paper grain, soft layered shadows. Palette ink navy #1F2A44, tomato #E5533D, mustard #F2B33D, paper #F6EBD9. Original artwork only. |
| Scenes | One still per beat, generated with Higgsfield (model `auto`, 9:16), each using the A1 logo (job `476af51c-ce09-48e9-9595-d4fd0000ede5`) as a style reference. Prompts ask for the **bottom quarter plain paper** and **no words**. Numerals (1–4) and a legend stamp are allowed; never "SOLVED", "CASE" or other stamps. Scene 1 is the title card and the last scene is the navy end card. |
| Voice | One narrator: Higgsfield `seed_audio`, preset **Benji** (`e6f9b893-51b1-51d3-afe9-9e0482cb7ac1`). One clip per line, **no quotation marks** in the text. Leave the speed as generated; long pauses are trimmed to about 0.4 s. |
| Captions | Every spoken phrase, no speaker names, Nunito ExtraBold on a torn-paper card that ends at y = 1520, so the bottom ~400 px (under the app's buttons and description text) holds only plain paper. The repeatable answer (beat 7) is shown in larger tomato-red text. |
| Labels | Mustard paper scrap, top-left below the app header: "The olden days", "Step 1–4", "Fun fact #1–3". Nothing else. |
| Motion | Slow push-in and push-out on each still. Each new scene slides up like a sheet of paper (0.32 s) with a soft swish. Logo pops in on the title card. The end card shows the logo, a Follow • Like • Subscribe button and the brand promise. |
| Music | A quiet instrumental bed (ElevenLabs Music v2.5 through Higgsfield, about 17 credits): playful detective underscore, under the voice at 0.13 volume. Reusing the episode 001 bed is fine. |
| Loudness | The final file is normalised to about −14 LUFS. |
| Budget | About 60 credits an episode: about 16 voice lines, about 15 images, music. |

## How to build an episode
1. **Script.** Copy `episodes/001-how-is-glass-made.json` to `episodes/NNN-slug.json`. Fill in `lines` (the `tts` text without quotation marks, plus caption chunks of one phrase each; mark the answer line's start with `answer_from`) and `scenes` (image file, the line it starts on, label, image prompt). Write the readable script in `episodes/NNN-slug.md` with fact-check sources. Show the script to the creator before generating anything.
2. **Generate.** Scene images go in `episodes/NNN-assets/`, saved as JPEG. Voice clips go in a work folder outside the repo, at `<work>/vo/<line id>.wav`. The music goes at `<work>/music.wav`.
3. **Check the voice:** run `python3 tools/wtayw/check_voice.py episodes/NNN-slug.json --work <work>`. Regenerate any line it flags (TAIL means the voice ran past the script; PACE means words were probably added or dropped).
   Then **check the words by transcript:** run `python3 tools/wtayw/transcript_check.py episodes/NNN-slug.json --work <work>`. Regenerate every MISMATCH line (two takes, keep the clean one) and run both checks again until both are clear. This step is required. It needs VoiceStudio's backend with Whisper small on port 3900. If it isn't running, start it (`cd /root/VoiceStudio && bun scripts/dev-backend.mjs`), or reinstall it after a container reset: clone github.com/debpalash/VoiceStudio to /root/VoiceStudio, run `OMNIVOICE_TORCH_VARIANT=cpu node scripts/setup-api.mjs`, start it, then `POST /models/install {"repo_id": "Systran/faster-whisper-small"}` (0.5 GB, MIT). If it truly can't be run, tell the creator before delivering that the words weren't checked.
4. **Preview:** run `python3 tools/wtayw/render_episode.py episodes/NNN-slug.json --work <work> --preview`. Look at the contact sheet: labels, captions, and that no text in the artwork clashes with the rules.
5. **Render:** the same command without `--preview` writes `episodes/NNN-slug.mp4`. Add `--format youtube` or `--format facebook` (preview first) for `NNN-slug-youtube.mp4` and `NNN-slug-facebook.mp4`. Grab a few frames to check, then commit the video, JSON, script and assets, and send the video to the creator.
6. **Tell the creator what wasn't checked.** A transcript only shows which words are there, not pronunciation, pace or tone, so ask them to listen through once. If no transcript was run, say so.
