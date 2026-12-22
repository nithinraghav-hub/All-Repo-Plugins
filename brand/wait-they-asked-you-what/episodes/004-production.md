# 004 — Why do fingers wrinkle? (short Reel) — production notes

**File:** `004-why-do-fingers-wrinkle-reel.mp4`, 31.2 s, 1080×1920, −14.1 LUFS, no black frames. Made 2026-12-22. The first Reel with a **head fake** (line 2) and a **rehook** (line 6).
**Built from:** `004-why-do-fingers-wrinkle-reel.json`, pictures in `004-assets/`, music reused from episode 001, answer sound `sounds/answer-C-bloop-bell.wav`.

## Pictures (gpt_image_2_6, 9:16, A1 logo as style reference; clean mascot cb41b751… where the mascot appears)
| File | Job |
|---|---|
| 01-question.jpg (also the loop frame) | 9e6cd899-a1ed-4129-842a-1e96cfc44fbb |
| 02-sponge.jpg (head fake) | b9e4cba2-35b9-46f8-8c6b-a866ef42273a |
| 03-nerves.jpg | aee47cdc-9129-4b82-b9a5-e10b6a368fff |
| 04-squeeze.jpg | 45776791-a54b-4ee7-ae77-41022d654ed8 |
| 05-crinkle.jpg | 2f81849c-150c-4819-82af-c1880c2db9cc |
| 06-grip.jpg | e27c18a2-a833-43e5-b4b1-7904876fb298 |
| 07-answer.jpg | 0bccd82b-4418-4878-b675-47f9dd723b91 (redraw: the first draw, fe98d38b…, faded to black at the bottom and its fingers weren't wrinkly) |

Steps 1–3 came out on dark navy backgrounds, a "look inside your finger" moment; kept. The mascot matches the reference in all four of its pictures, hands empty except for the soap.

**Headline:** shortened to "Why do fingers wrinkle?" on screen (the spoken line keeps "in the bath"). The full question wrapped to four lines and covered the mascot's face. Caption line 1 and the social copy carry the full question for search.

## Voice
Benji, 8 lines, `voice_tempo` 1.12. Line 6 ("But here's the weird part…") came back with garbled extra speech after the real words: `check_voice.py` flagged no silence at the end and `transcript_check.py` heard the babble. Regenerated automatically, two takes (6a4d1394-3757-40db-aab5-59e8778f651c, b353a4e5-1c70-4fce-a293-0c855edc3b43); both passed and take 6a4d1394 was used. All other lines passed first time. The whole finished film transcribes to the script word for word.

| Line | Job |
|---|---|
| 01 | 9ba23122-247f-4705-a198-f7907a628cf9 |
| 02 | 764ef31a-fc57-4a48-b475-7ea49839adb4 |
| 03 | 2820bd4a-7773-4b35-8c6d-f1820b95137e |
| 04 | 5889f3aa-cddc-45e9-af40-0a1d73c34371 |
| 05 | 4f2fa2a8-4e99-4da5-b11c-52a4e0bf0ea0 |
| 06 | 6a4d1394-3757-40db-aab5-59e8778f651c (first take 98752576… garbled) |
| 07 | 67945ec1-bd78-4cec-9470-e7216d37da84 |
| 08 | 4abb29b1-f60b-4ad3-92e0-4085f05cda1e |

## Credits
About 21: 8 pictures (7 plus the answer redraw), 11 voice lines for the main Reel (8 plus the garbled take and two re-takes), and 2 for hooks B and C. The covers cost nothing.

## Not checked
Pronunciation, pace and tone: a transcript only shows the words are there. Listen once before posting, especially the "Nope!" in line 2, which carries the head fake.

## Trial Reels
Hooks B and C are voiced and rendered. Each copies the main Reel and replaces only line 01; both first lines passed `check_voice.py` and `transcript_check.py` first time, and every line of both films transcribes to the script.

| Hook | File | Voice job | Length |
|---|---|---|---|
| B | `004-why-do-fingers-wrinkle-reel-hookB.mp4` (`-hookB.json`) | 717da2be-dc29-45f6-bed6-35c8c68712d2 | 32.0 s, −14.4 LUFS |
| C | `004-why-do-fingers-wrinkle-reel-hookC.mp4` (`-hookC.json`) | 05929af9-b2ee-4ce9-8144-f6607643c9ea | 32.2 s, −14.1 LUFS |

Covers for all three hooks are in `004-thumbnails/`; captions and posting copy in `004-social-copy.md`.
