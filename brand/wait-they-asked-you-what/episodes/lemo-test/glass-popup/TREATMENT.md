# How is glass made? — Paper Pop-up Book test (no Higgsfield)

Test film for "Wait, They Asked You What?" episode 001: the finalised v2 monologue, re-made entirely in code with Lemo-Opuscar (style: Paper Pop-up Book), its offline Kokoro voice (`am_liam`) and its sampled-instrument score. Vertical 1080×1920, 30 fps, about 95 s. Everything on screen from v2 stays: title, captions, "The olden days", Step 1–4, Fun fact #1–3, ~1,500°C, follow end card.

## 1. Three candidate structures

1. **One book, one spread per beat** (a chapter book: kitchen → beach → olden days → factory → facts → kitchen). Clear, matches the script 1:1, but 14 page turns in 95 s is a flip-book, not a film.
2. **Two books facing each other** — "then" on the left desk, "now" on the right; the camera pans between them. Strong for olden-days-vs-today, weak for the hook and the fun facts.
3. **One case-file book, five spreads, the factory spread pulled again and again.** The book is the channel's case file (navy cloth, mustard foil title). Spread A: the kitchen question. Spread B: the beach legend, then its pieces fold flat ("Probably just a legend"). Spread C: the olden days, beads then the glassblower. Spread D: the factory, **one spread, four pull-tab steps** — each step is a tab pull that changes the same machine. Spread E: three fun facts as three quick pop-ups on one page, each flipping over the last. Back to spread A for the answer; the book stays open for the end card.

**Chosen: 3.** It keeps the beats readable (five places, not fourteen), the factory as one machine you watch change is the clearest way to teach "steps", and the kitchen bookends the film so the answer lands where the question was asked.

**Opening image:** not the book opening slowly — a hook in the first second: the closed case file slams onto the desk (cardboard thump) as "Wait… they asked you WHAT?!" lands, and it bursts open on the word "WHAT".

**Ending (as built):** the book stays open on the kitchen spread. The other pieces fold flat, and the paper glass from the answer stays standing next to a real drinking glass on the desk. A navy promise card and the FOLLOW • LIKE / SUBSCRIBE sign drop in on strings. (The first plan had the book closing; an open spread read better in the vertical frame.)

**Score shape:** a curious pizzicato/glockenspiel "detective" figure (same brief as v2's music), quiet under speech, a lift at the factory, a music-box sparkle for fun facts, a warm resolve for the answer.

## 2. Logline and arc

A parent who couldn't answer "How is glass made?" opens the case file and finds out, from a beach legend to a giant furnace, until a real glass on their own desk makes sense.

Setup (question, legend) → turn (sand + heat is the real secret; the factory does it at 1,500°C) → ending (the answer in one sentence; the paper glass beside a real one).

## 3. Benchmark

- **Sabuda / Reinhart pop-up books** — learn: pieces rising back to front, one mechanism per spread, the pull-tab as the event. Don't take: any specific design.
- **"Tiny world on a desk" macro food/craft videos** — learn: shallow focus, warm practical lamp, the real object as scale reference. Don't take: shots or music.

## 4. Shot list (vertical 1080×1920)

| # | Lines | Framing / angle | Camera | Why |
|---|---|---|---|---|
| 1 | 01 | Full: closed book on desk, 3/4 high | fast drop-in + settle, book slams on "WHAT" and bursts open | hook in the first second |
| 2 | 02 | Medium on spread A (kitchen: child with speech bubble "How is glass made?", parent shrugging card) | slow push-in to the bubble | the question is the subject |
| 3 | 03 | Wide on spread B (beach, sailors' fire, moon) | page turn, then lateral track left→right; fire flickers, morning sun card slides up on a tab | story time |
| 4 | 04 | Same spread, top-down | crane up; legend pieces fold flat; sand pile + flame card remain and rise | "legend" vs "real secret" |
| 5 | 05 | Close on spread C (beads on a string, label "The olden days / about 4,500 years ago") | page turn, push-in | tiny beads need a close shot |
| 6 | 06 | Medium: glassblower card blowing a growing bubble on a pipe | track right as the bubble grows into a cup | same spread, next time |
| 7 | 07 | Wide: spread D (factory) pops up back to front | pull up to 3/4 | "just bigger" = the scale jump |
| 8 | 08–11 | Locked medium on the factory, one tab pull per step (Step 1–4 label swaps) | small push to the active station each step | the trick is the event |
| 9 | 12–14 | Close on spread E: lightning/sand, volcano/obsidian, recycle loop flip over in turn | locked, a flip per fact | quick, rhythmic facts |
| 10 | 15 | Medium on spread A again; rack focus from paper glass to a real glass on the desk | rack focus | the answer touches the real world |
| 11 | 16 | Full: pieces fold, the paper glass stays up beside the real glass, promise card and follow sign drop on strings | rising crane | ending, call to action |

## 5. Beat sheet

Times come from the voice: each line starts after the previous one plus its gap (v2 gaps, +0.2 s for Kokoro's trimmed silences). `timeline.js` holds the exact numbers; shots are keyed to line starts, so a change in a voice clip moves the picture with it.

## 6. Cue map

- 96 bpm, 4/4 throughout (a bar = 2.5 s). Every page turn lands on a downbeat nearest its line start; the narration is not moved for the grid.
- A (lines 01–02): pizzicato + glockenspiel motif, upright bass.
- B–C (03–06): add clarinet melody, brushed snare off.
- D (07–11): brushed snare + walking bass, one glockenspiel "ding" per tab pull.
- E (12–14): music-box sparkle on each "Fun fact!".
- Answer (15): strings sustain, resolve to tonic on "letting it cool".
- End (16): motif returns, final harp chord as the follow sign lands.

## 7. Sound design

| Section | Ambience | Foley | Music |
|---|---|---|---|
| Hook | room tone | cardboard slam, cover creak | stinger |
| Kitchen | room tone | pop-up snaps | motif, quiet |
| Beach | soft surf bed (synth noise) | page swish, fire crackle, tab slide | clarinet |
| Olden days | room tone | snaps, tiny bead clicks, a puff for the bubble | clarinet |
| Factory | low furnace rumble | tab slides, snaps, glass clink on Step 4 | walking bass + snare |
| Fun facts | room tone | thunder-crack (small), rumble, recycle whoosh | music-box sparkles |
| Answer | room tone | glass clink when focus reaches the real glass | strings resolve |
| End | room tone | fold whisper, string-drop tinks | final chord |

Voice high-passed and compressed, about 10 dB over the music, music ducked under speech; master −14 LUFS.

## 8. Subtitle and title design

- **Captions** (same lines as v2): bottom centre but above the app UI zone (end at y ≈ 1520), Nunito ExtraBold ~54 px, cream with a thick ink-navy outline, the paper-world sign style of the pop-up book.
- **Labels** ("THE OLDEN DAYS / about 4,500 years ago", "STEP 2 / Melt ~1,500°C", "FUN FACT #1 / Lightning glass"): paper objects — a tomato cardboard tag with a mustard sub-slip, hanging on strings top-left, swinging in when they change.
- **Title** "Wait… they asked you WHAT?!": mustard foil on the navy cover (Alfa Slab One), then the same words as a sign card that pops up.
- **End card**: a cardboard sign dropping on strings, "Follow for the next big kid question!"
- Palette: ink navy #1F2A44, tomato #E5533D, mustard #F2B33D, paper #F6EBD9; per-spread families keep these as accents (beach: sand + sky; factory: tomato heat; facts: navy night).
