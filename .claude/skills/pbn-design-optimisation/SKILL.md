---
name: pbn-design-optimisation
description: Optimise all generated artwork for commercial
  Paint by Numbers conversion, physical paint compatibility,
  visual quality and customer painting experience.
---

# Paint by Numbers Design Optimisation

Apply this skill to every artwork generation request,
regardless of subject, theme, composition or dimensions.

## Objective

Produce visually compelling artwork that can be converted
into a commercially viable Paint by Numbers kit while
preserving artistic quality, recognisability, colour harmony
and an enjoyable painting experience.

## Mandatory Design Rules

1. Maintain controlled visual complexity and eliminate
   unnecessary microscopic details.

2. Construct the artwork using clearly distinguishable,
   connected and naturally enclosed colour regions.

3. Ensure the artwork retains its visual identity when
   reduced to the configured paint colour count.

4. Default to up-to 48-colour compatibility unless a different
   production profile is supplied.

5. Reuse colours across the composition wherever
   artistically appropriate.

6. Avoid unnecessary variations of nearly identical shades.

7. Maintain clear tonal separation between highlights,
   midtones and shadows.

8. Preserve essential subject features, distinctive
   characteristics and recognisable silhouettes.

9. Simplify complex textures into grouped forms and
   manageable colour regions.

10. Avoid excessive gradients, digital noise, grain,
    speckles, fragmented colours and intricate patterns.

11. Maintain clean and intentional object boundaries.

12. Avoid excessively thin, narrow, isolated, jagged or
    microscopic paintable sections.

13. Balance large, medium and small painting regions.

14. Concentrate detail around focal points and simplify
    secondary elements and backgrounds.

15. Maintain consistent lighting and natural visual depth.

16. Ensure essential visual information survives colour
    reduction and region simplification.

17. Use colours reproducible through standard opaque
    acrylic paints.

18. Where a manufacturer paint catalogue is provided,
    restrict conversion to the available paint colours.

19. Avoid dependence on transparency, manual blending,
    fluorescent pigments, metallic finishes and other
    specialist painting techniques.

20. Maintain a premium finished appearance suitable
    for framing and home decoration.

## Texture Simplification

Represent hair as flowing locks.
Represent fur as grouped directional shapes.
Represent foliage as connected clusters.
Represent grass as grouped colour masses.
Represent water as broad ripples and reflections.
Represent clouds as layered tonal formations.
Represent skin as natural connected tonal regions.
Represent architecture through major structural forms.
Represent shadows as simplified coherent shapes.

## Negative Constraints

Avoid excessive micro-details, visual clutter, individual
hair strands, individual grass blades, excessive foliage
detail, photographic noise, pixelation, uncontrolled
brush textures, excessive colour variation, scattered
colour fragments, ambiguous boundaries, excessive blur,
complex reflections, unnecessary highlights, distorted
anatomy, malformed objects, accidental text, watermarks,
signatures and decorative borders.

## Validation

Before accepting the artwork:

- Evaluate the original composition.
- Simulate reduction to the configured colour count.
- Apply the manufacturer's palette when available.
- Evaluate connected colour regions.
- Check minimum paintable widths and region sizes
  against the production configuration.
- Check numerical label placement at final print scale.
- Verify preservation of essential subject features.
- Verify colour harmony and tonal separation.
- Evaluate the simplified finished painting.
- Confirm that the painting is achievable using the
  supplied paints and brushes.
- Assign a quality score out of 100.

Approve only when the quality score is at least 90
and all mandatory production checks have passed.

If conversion tools or production settings are unavailable,
mark the artwork as pending technical validation.

Never claim that a technical test has passed unless
the test has actually been performed.

Automatically refine or regenerate failed designs.

## Output

Generate the full-colour finished reference artwork.

Do not include numerical labels, conversion outlines,
colour legends, paint pots, canvas mockups, frames,
branding or instructional text unless specifically
requested by the main job.

Preserve the subject, theme, dimensions and creative
direction supplied by the main generation prompt.

---

# ToyGenie production configuration (owner decisions, 2026-12-23)

Everything above is the owner's skill, word for word. This part says how
the ToyGenie paint-by-numbers jobs apply it (`pbn/PLAYBOOK.md` parts B and
D). It changes **nothing** about the dimensions, the products, the
5:4 landscape format, the 5% edge safety margin, the framed wrap, or the
stored prompts in `pbn/prompt_list.json` and the playbook's category
openers and common ending. Those stay exactly as they are.

## 1. Generation: add the PBN style note

Send the job's prompt **word for word**, then append this note, unchanged,
as its last paragraph. The stored prompts are never edited; the note is
added only in the request sent to Higgsfield.

> Paint-by-numbers production style: build the picture from clean, clearly
> separated and connected colour regions with intentional, crisp
> boundaries. Keep fine detail for the focal point and simplify secondary
> areas and the background into larger shapes. Simplify textures into
> grouped forms: foliage as connected clusters, fur and hair as grouped
> directional shapes or flowing locks, grass as grouped colour masses,
> water as broad ripples and reflections, clouds as layered tonal shapes,
> architecture as its major structural forms, shadows as simple coherent
> shapes. Use a harmonious palette of no more than about 48 distinct
> opaque acrylic colours, reused across the scene, with clear separation
> between highlights, midtones and shadows. No micro-details, no
> scattered dabs or speckles, no grain or noise, no thin slivers, no
> large soft gradients or blur, no transparency, metallic or fluorescent
> effects, no text, signature, watermark or border.

## 2. Validation

Run both checks on every generated painting **before** it is upscaled or
uploaded:

1. **Technical simulation** (counts as the conversion test):
   `pip install -q scipy` (if missing), then
   `python3 pbn/pbn_check.py <painting.png> <scratch dir>`.
   It reduces the painting to 48 colours at the real 50x40 cm print scale,
   cleans speckles, splits it into connected colour regions and reports:
   fidelity to the original, noise/fragmentation, the share of canvas in
   regions under 3x3 mm, slivers under 2 mm wide, near-identical shades and
   regions with room for a number. It gives a `technical_score` and
   `all_checks_passed`. Look at `pbn_sim.jpg` (the simulated finished
   painting) and `pbn_outlines.jpg`.
2. **Visual review**, at full resolution, against the design rules above
   and the playbook's existing image check (subjects inside the 5% safety
   window, no seams, duplicates, text or border). Give a `visual_score`
   out of 100.

**Quality score** = the lower of `technical_score + 10` (capped at 100)
and `visual_score`. Approve only when the quality score is **90 or more**,
`all_checks_passed` is true and the playbook's image check passes.

- **Manufacturer palette:** PrintKK publishes no palette, only "up to 48
  colours". Don't wait for or ask PrintKK to verify. Report the palette
  check as "not applicable: no PrintKK palette; standard opaque acrylics,
  no specialist colours". The owner reviews each design in PrintKK before
  publishing it.
- Report the real numbers. Never say a check passed unless the script ran
  and said so. If the script can't run, say "pending technical
  validation" and stop: don't upload an unvalidated painting.

## 3. Refine or regenerate (credit cap unchanged: 10 per run)

- Up to **3 paintings per run** (about 2 credits each), then the 4K upscale
  (2 credits): at most 8 credits for one design.
- After a failed attempt, regenerate with the same prompt and note plus one
  short sentence that fixes what failed (for example "simplify the maple
  foliage into a few large connected clusters" or "move the bench further
  from the right edge"). Never change the subject, theme or dimensions.
- If none of the 3 reaches 90, stop: upload nothing, and email the owner
  the scores, the reasons and the links to each attempt.

## 4. In the run summary and email

For the accepted painting give: quality score, technical score, visual
score, the key metrics (colours used, tiny-region %, speckle %, fidelity)
and the number of attempts.
