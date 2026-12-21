# Recurring characters: the parent and the child

Paper-craft cut-outs for every "Wait, They Asked You What?" episode built the hybrid way: Higgsfield draws, Lemo-Opuscar animates.
Made 2026-12-16 with Higgsfield GPT Image 2.6 (1 credit each).

| File | Pose | Used for |
|---|---|---|
| `parent_stand.webp` | standing, hands in pockets | the question being asked |
| `parent_shrug.webp` | shrugging, palms up | "you didn't quite know the answer" |
| `parent_explain.webp` | finger up, explaining | the answer |
| `child_ask.webp` | hand raised, asking | the question |
| `child_happy.webp` | hands clasped, delighted | the answer |

- `*.webp`: background removed and cropped to the paper edge, ready for the pop-up book (`art_hf/prep.py` makes them).
- `*-source.png`: the image as Higgsfield made it. `parent_stand` and `child_ask` are on flat grey; the poses are transparent.

**New poses or props:** pass the Higgsfield job of `parent_stand` (754c0f49-fce2-4e39-8f38-583d98d19dc0) or `child_ask` (ae7e4e2b-cdb4-44be-be36-bca0a81bc964) as an `image_references` media, ask for `background: transparent`, and start the prompt with "The exact same paper-craft parent/girl character as the reference…". The prompts that made this set are in `episodes/lemo-test/glass-hybrid/art_hf/pieces.json`.

Look: layered textured card, visible paper fibres, a thin white die-cut border, brand palette (ink navy #1F2A44, tomato #E5533D, mustard #F2B33D, cream #F6EBD9).

# The mascot: the Question Creature (chosen 2026-12-21)

`mascot.png`: a round tomato-red cut-paper creature with a question-mark tail, mustard feet and cheek dots, waving with empty hands. Higgsfield gpt_image_2_6, job `cb41b751-0aa0-4338-a3e8-ecd1cfa5edec`, redrawn from the chosen concept (`mascot-concepts/2-question-creature.png`, job `61acd637…`) without the blank card the concept held, because every scene copied that card. It never speaks. The girl and parent above are from the earlier hybrid test and are no longer used in episodes.

**New poses:** pass job `cb41b751-…` and the A1 logo (`476af51c-ce09-48e9-9595-d4fd0000ede5`) as image references, and start the prompt with "The exact same round tomato-red paper creature with a question-mark tail as the reference…". The other concepts are in `mascot-concepts/`.
