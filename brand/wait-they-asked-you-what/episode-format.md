# Wait, They Asked You What? — episode format

**Promise:** Big kid questions. Short answers you can actually use.
**Who it's for:** curious grown-ups, parents first, who want the real answer to a question a kid would ask. Every video must also work for an adult without children.

**Story rules (adopted for all videos 2026-12-24):** every video follows the `wait-what-shorts-builder` skill. Load it before planning, scripting, titling or publishing anything. It decides the topic score, the story shape, the opening, the ending, titles and the pre-publish check. Where anything below disagrees with the skill, the skill wins, with one exception: the closing line below. This replaces the earlier two-cut format (a 25–35 s Reel opening "Your kid asked…" plus a 90–120 s explainer), and the growth brief's hook bank and spoken "Now YOU know. Go tell them." ending.

**One story per topic, one video.**
- **Build chain, 60–180 s:** try, fail, fix, new failure. For how things work or are made.
- **Mini mystery, 40–65 s:** an odd event, 3–4 clues, a late reveal. For simple why questions.
- Length follows the story. The same 9:16 file goes to Instagram Reels, YouTube Shorts and Facebook Reels. A 16:9 version for the YouTube main feed or a 4:5 Facebook feed version is optional: the same story, re-rendered (see "Other formats" below).

**What carries over from the skill (summary, not a substitute for reading it):**
- Put BUT or SO between every pair of beats; never AND THEN.
- The first 3 s show someone or something already in trouble, plus 2–4 words on screen. No greeting, no channel name, no "Your kid just asked".
- One turn every 6–12 s. Name a part only after the viewer has seen why it's needed.
- Hold one piece of information back for a late reveal. Surprise or change of scale around halfway.
- The story ends on the reveal, a funny last problem, or a line that leads back to the start, followed by the closing line. No recap of the steps and no spoken follow, like or send request: those go in the pinned comment or caption.

**The closing line (creator's decision, 2026-12-24; overrides the skill's "no spoken outro"):** every video's last spoken line hands the answer to the viewer, which ties the story back to the channel's name: "Now you can explain how a typewriter works." Fit it to the question ("Now you can explain why popcorn pops."). One sentence, under about 3 seconds, straight after the ending, with no summary of the answer. The mascot is in the picture. In the skill's final check, the "no recap or spoken outro" line passes with this sentence in place.
- One hook only: pick the best before upload. No re-uploads with a new hook, and no Trial Reel hook variants.

**The mascot:** the Question Creature (`characters/mascot.png`), a round tomato-red cut-paper creature with a question-mark tail. It never speaks; Benji stays the only voice. It **does things**: tests, pushes, gets soaked, gets blown over. It doesn't only stand, point and react.
**The answer sound:** `sounds/answer-C-bloop-bell.wav`, an upward bloop and a bell, played just before the reveal line.
**Voice:** one narrator (Higgsfield preset "Benji") speaking straight to "you", in the present tense, with short sentences and dry humour. Simple enough for a child, never babyish for an adult. No characters, no speaker names, no acting out a stumped parent.

## Rules for every script
- **Correct and current.** Check each fact and number against at least one reliable source (museums, manufacturers, universities, encyclopaedias, peer-reviewed papers). List sources at the bottom of the script. Never present a legend as fact, and never invent a failure or a clue to fit the story shape.
- **Kid-sized words, adult-worthy story.** Short sentences. No jargon without a picture. Compare big numbers to things people know.
- **One idea per line**, so it can be animated beat by beat.
- **Visual style:** original cut-paper illustration and everyday objects. No live action. One continuous object or place that changes at every turn; cutaways, moving arrows and gauges to show the inside. Something meaningful changes on screen every 2–3 s. Watch it once muted: if the story isn't clear, redo the pictures.
- **The mascot in pictures:** pass its job (`cb41b751-0aa0-4338-a3e8-ecd1cfa5edec`, the empty-handed reference) as an image reference with the A1 logo, and start the prompt with "The exact same round tomato-red paper creature with a question-mark tail as the reference…". Describe what it is doing in the scene. It's the only character: no people as main characters, and it never has a speech bubble with words. Say in every prompt that its hands are empty unless the scene gives it something to hold. Never use the first concept (`61acd637…`) as the reference: it holds a blank card, and every picture copied the card.

## On-screen labels
- 1–4 words naming the part or idea at that turn ("Tough shell", "Steam trapped", "Pop!"), on the mustard scrap. No "Step 1–4" or "Fun fact #" lists.
- Don't use "Clue #…", "Today's case" or "Case solved", spoken or written.
- Captions carry no speaker name.

## Voice generation
- Don't put quotation marks in the text sent to the voice model; they caused garbled audio.
- After generating, check each clip ends in silence. Audio that runs right up to the end of the clip usually means the model kept talking past the text.
- **Transcribe every clip before rendering, and fix what it finds** (creator's standing instruction, 2026-12-21). The voice can stumble, repeat or drop a word even when length and pace look fine: episode 001's opener went out as "Wait… they— they asked you what?" and was only caught later by transcript. Any line that doesn't match the script is regenerated before rendering, without waiting to be asked: two takes at once (about 1 credit each), keep the one that transcribes cleanly and reads tighter. Say which lines were redone and why.

## Production standard (every video)
Set by the approved episode 001 (v2), updated for the story format on 2026-12-24. Change it only when the creator asks.

| Area | Standard |
|---|---|
| Format | 1080×1920 (9:16), 30 fps, H.264 + AAC, 40–180 s depending on the story shape. One file serves Instagram Reels, YouTube Shorts and Facebook Reels. Build it from `episodes/NNN-slug.json`. |
| Other formats | Same voice, music, timing and captions. **YouTube** 1920×1080 (16:9): redraw each still at 16:9 with gpt_image_2_6 (1 credit each, about 16 an episode) into `NNN-assets-16x9/`, set as `assets_dir_16x9` in the episode JSON. Pass the 9:16 still's job and the A1 logo as references, and add to the scene prompt: "Recreate the scene in the first reference image as a wide 16:9 landscape … no border, no picture frame, no extra people. Bottom fifth plain cream paper. No words…". Draw the title card fresh at 16:9 with its left half plain for the logo. Outpainting (`outpaint_image`, 2 credits) is the fallback: in episode 002 it added words, frames or extra people to 12 of 15 stills. Check every 16:9 still for stray words before rendering. **Facebook feed** 1080×1350 (4:5): crops the 9:16 stills, no credits; a scene whose subject sits high can take `"crop_y": {"facebook": 0.0}`. |
| Look | Direction A, cut-paper case file: hand-cut paper collage, paper grain, soft layered shadows. Palette ink navy #1F2A44, tomato #E5533D, mustard #F2B33D, paper #F6EBD9. Original artwork only. |
| Scenes | One still per beat, generated with Higgsfield (model `auto`, 9:16), each using the A1 logo (job `476af51c-ce09-48e9-9595-d4fd0000ede5`) as a style reference. Prompts ask for the **bottom quarter plain paper** and **no words**. Numerals (1–4) and a legend stamp are allowed; never "SOLVED", "CASE" or other stamps. Scene 1 shows the trouble (no title card). The last scene carries the closing line, with the mascot, and leads back to the first where it can; no recap card. |
| Voice | One narrator: Higgsfield `seed_audio`, preset **Benji** (`e6f9b893-51b1-51d3-afe9-9e0482cb7ac1`). One clip per line, **no quotation marks** in the text. Benji speaks at about 3.2 words a second, so plan about 190 words a minute. `"voice_tempo": 1.12` (pitch kept), gaps of 0.15–0.35 s and `"tail": 1.0` keep the pace brisk; run the transcript check again after speeding up. |
| Captions | Every spoken phrase, no speaker names, Nunito ExtraBold on a torn-paper card that ends at y = 1520, so the bottom ~400 px (under the app's buttons and description text) holds only plain paper. The reveal line (`answer_from`) is shown in larger tomato-red text. |
| First-frame text | The first scene sets `"headline"` to 2–4 words naming the trouble ("WHY WON'T IT POP?"): big navy capitals on a cream paper card near the top, visible from the very first frame. Ask for the top third of that picture to be plain paper. |
| Labels | Mustard paper scrap, top-left below the app header, 1–4 words (see On-screen labels). |
| Motion | Slow push-in and push-out on each still. Each new scene slides up like a sheet of paper (0.32 s) with a soft swish. No logo intro. A silent end card with the logo is optional, but nothing spoken after the closing line. |
| Answer sound | `sounds/answer-C-bloop-bell.wav` at 0.35 volume, starting 0.35 s before the answer caption. Set `"answer_sound": null` in an episode JSON to leave it out. |
| Music | A quiet instrumental bed (ElevenLabs Music v2.5 through Higgsfield, about 17 credits): playful detective underscore, under the voice at 0.13 volume. Reusing the episode 001 bed is fine. |
| Loudness | The final file is normalised to about −14 LUFS. |
| Budget | Mini mystery: about 15–25 credits (7–10 images, 8–12 voice lines, reused music). Build chain: about 25–45 credits (10–18 images, 12–25 voice lines). A 16:9 version adds about 1 credit per image. |

## How to build an episode
1. **Story, then script.** Load the `wait-what-shorts-builder` skill and do its steps 1–2 (topic score, story shape, trouble line, chain table or mystery outline). Then copy `episodes/004-why-do-fingers-wrinkle-reel.json` to `episodes/NNN-slug.json` and delete its `hooks` list. Fill in `lines` (the `tts` text without quotation marks, plus caption chunks of one phrase each; mark the reveal line's start with `answer_from`) and `scenes` (image file, the line it starts on, label, image prompt). Write the readable script in `episodes/NNN-slug.md` with the skill's deliverables (score, outline, timed script, shot list, five titles, sources, final check). Show it to the creator before generating anything.
2. **Generate.** Scene images go in `episodes/NNN-assets/`, saved as JPEG. Voice clips go in a work folder outside the repo, at `<work>/vo/<line id>.wav`. The music goes at `<work>/music.wav`.
3. **Check the voice:** run `python3 tools/wtayw/check_voice.py episodes/NNN-slug.json --work <work>`. Regenerate any line it flags (TAIL means the voice ran past the script; PACE means words were probably added or dropped).
   Then **check the words by transcript:** run `python3 tools/wtayw/transcript_check.py episodes/NNN-slug.json --work <work>`. Regenerate every MISMATCH line (two takes, keep the clean one) and run both checks again until both are clear. This step is required. It needs VoiceStudio's backend with Whisper small on port 3900. If it isn't running, start it (`cd /root/VoiceStudio && bun scripts/dev-backend.mjs`), or reinstall it after a container reset: clone github.com/debpalash/VoiceStudio to /root/VoiceStudio, run `OMNIVOICE_TORCH_VARIANT=cpu node scripts/setup-api.mjs`, start it, then `POST /models/install {"repo_id": "Systran/faster-whisper-small"}` (0.5 GB, MIT). If it truly can't be run, tell the creator before delivering that the words weren't checked.
   Then **even the voice** (free, 2026-12-27, after the creator heard speed and pitch jump between lines): `python3 tools/wtayw/even_voice.py episodes/NNN-slug.json '<work>/vo/%s.wav' --out <work>/even`, copy the results over `<work>/vo/`, set `"voice_tempo": 1`, and run both checks above again. It pulls every line towards the episode's own speed and volume; a line it marks RECORD AGAIN can't be fixed by stretching. It never changes pitch: on 005 that made Benji sound like a different person, and the creator rejected the result. Needs `pip install praat-parselmouth`.
   Then **check it sounds like one person:** `tools/wtayw/same_voice.py` (usage in the file) scores each line against the rest. Use it to compare recordings; it can't judge feeling. Separate clips and one long take on Seed Audio 1.0 both failed the creator's ear on 005 (mean 0.88 to 0.92), so neither is a proven method yet.
   **Emotional lines:** an exclamation such as "Ghost cookie!" needs acting direction (what he feels, not only a "!"). Seed Audio 1.0 has no style setting; `seed_audio_1_5` (`voice_style`) and `elevenlabs_v4` (`stability`) on Higgsfield are the candidates, not yet tested.
   Then, as a third opinion, **listen by Gemini:** `python3 tools/wtayw/listen_check.py <clip or film>` (set up 2026-12-26 at the creator's request; for a puppet film add `--episode` and `--timeline`). It sends only the sound to Google and lists possible faults with times. Treat it as a hint, never as a pass: on faults we planted or already knew about, it caught babble but missed a noise as loud as the voice. A clean answer doesn't replace the creator's own listen. Google's free tier allows 20 requests a day per model, and failed tries may count, so run it once, on the finished film (about 9 requests). If it prints NOT CHECKED, tell the creator.
   For puppet films, `tools/wtayw/puppet/sound.py mix` also measures the voice against effects and music, turns them down while Benji talks, and prints any stretch where they still compete. That one is a measurement, so fix whatever it prints.
4. **Preview:** run `python3 tools/wtayw/render_episode.py episodes/NNN-slug.json --work <work> --preview`. Look at the contact sheet: labels, captions, and that no text in the artwork clashes with the rules.
5. **Render:** the same command without `--preview` writes `episodes/NNN-slug.mp4`. Add `--format youtube` or `--format facebook` (preview first) for `NNN-slug-youtube.mp4` and `NNN-slug-facebook.mp4`. Grab a few frames to check, then commit the video, JSON, script and assets, and send the video to the creator.
6. **Tell the creator what wasn't checked.** A transcript only shows which words are there, not pronunciation, pace or tone, so ask them to listen through once. If no transcript was run, say so.
7. **Posting copy** (`episodes/NNN-social-copy.md`): captions for Instagram, Facebook and YouTube, the chosen title, alt text, a pinned first comment carrying the follow or send request, and posting times. No hook table. Before calling it ready, run the skill's final check and record pass or fix for each line. From episode 005 on, its checklist always includes this line (adopted 2026-12-22):
   - [ ] **AI disclosure on every platform:** YouTube, answer "yes" to the AI use / altered content question at upload; Instagram and Facebook, turn on the "AI label" in advanced settings. The pictures are cartoons and need no label, but Benji's voice is realistic-sounding AI audio. Since December 2026, Instagram stops recommending unlabelled posts that needed a label to non-followers, while labelling itself doesn't cut reach. Check the upload screens, as these rules change often.
