# ToyGenie paint-by-numbers: scheduled run playbook

Runs Mon / Wed / Fri. Each run does two jobs, **polish first, then create**. A separate **daily** run works through the owner's prompt list: see part D.

- **A. Polish:** turn any new PrintKK-published Shopify drafts into the house standard. Leave them as drafts.
- **B. Create:** make one new design in PrintKK, as a framed design and a kit-only design.

The owner then (1) combines the two new designs in the PrintKK dashboard, (2) presses Publish (which pushes a Shopify draft), and (3) reviews each polished draft and sets it Active. Never set a product Active or publish anything yourself.

## Environment requirements

- Cloud environment **Default**. It has the `api-key` network secret for `*.printkk.com`, the env var `PRINTKK_SECRET_KEY`, and the allowed host `d8j0ntlcm91z4.cloudfront.net` (Higgsfield result CDN).
- Connectors: **Higgsfield** (generate) and **Shopify**; the daily run also needs **Google Drive** for the part E inbox (if it is missing, skip part E, carry on with part D and say so in the email).
- Client: `pbn/pk.py` (`call`, `upload_image`, `create_design`). Run Python from the repo root with `sys.path.insert(0, "pbn")`.
- If the ping `python3 pbn/pk.py GET /api/v1/general/ping` fails, stop. Notify the owner with the error and do no other work.

## Fixed PrintKK facts

| Kit | productCode | isWhole | Print areas |
|---|---|---|---|
| Framed, 16"x20" (sold as 50x40 cm) | `BRRKR` | 1 | Surface `1812673652333338626` |
| Frameless horizontal, 16"x20" | `WJMTR` | 0 | A (canvas) `1812673652333338627`, B (packaging box) `1812780548839034882` |

- **Landscape only, always one framed BRRKR + one kit-only WJMTR** (owner, 2026-12-11). No portrait products and no easel kits (`N9Y1D`). BRRKR is landscape only: a portrait image loses about 20% top and bottom (grid test nLKSgJvlkGD). If a theme or prompt is naturally tall, recompose it as a wide 5:4 scene; never change the product. `pbn/make_kit.py` refuses portrait images.

- Framed kit (BRRKR): upload the **mirror-wrapped** image (see `pbn/wrap.py`) with `imageFillingMode: "contain"`. Frameless kit (WJMTR): upload the plain upscaled image with `imageFillingMode: "fill"`. Put the painting on both A and B (owner's choice, 2026-12-07).
- The API cannot combine, publish or delete designs. `PUT /api/v1/design/{code}` can set designName, designTags and designKeywords.
- **The framed canvas wraps round the wooden frame.** With "contain", the front loses about 10% left, 12.5% top, 12% right and 9% bottom of the uploaded image (measured 2026-12-07). `pbn/wrap.py` pads the artwork with mirrored edges sized to exactly that band, so the **whole original painting shows on the front** and only the mirrored padding wraps round the sides (verified on test design nLiZoGjnybj). Never use "fill" or "cover" for the framed kit: they lost about a third of the picture. Keep key details out of the outer 5% only, as a safety margin.

## B. Create: one new design

### 1. Pick the category, then the theme
Theme strategy, approved by the owner on 2026-12-07. It's based on market signals: florals, landscapes and calm scenes, animals and pets, coastal scenes, masterpiece styles and cityscapes lead adult paint-by-numbers sales, and December is the peak.

**Category by run day** (use the run's date in Australia/Brisbane):

| Day | Category |
|---|---|
| Monday | **Florals / botanical still life** |
| Wednesday | **Landscape, coastal or travel** (landmarks included) |
| Friday | Rotates in this order: **Animals → Masterpiece-style → Whimsical**, then back to Animals. Find the last Friday category from the most recent PrintKK design and its tags, and take the next one. |

**The seasonal override** replaces the Friday slot, and also the Wednesday slot in the final 2 weeks before a date. Make seasonal designs 4–6 weeks ahead:

| Occasion (Australia) | Date | Seasonal window |
|---|---|---|
| Valentine's Day | 14 February | from early January |
| Easter | varies | from about 5 weeks before |
| Mother's Day | 2nd Sunday of May | from early April |
| Father's Day | 1st Sunday of September | from early August |
| Halloween | 31 October | from mid-September |
| Christmas | December | November to early December |

Make at most one seasonal design per week.

**Choosing the theme:**
- List existing themes from two sources:
  - Shopify products with tag `Standard Paint-by-Numbers`, plus drafts whose title contains "Paint by Numbers";
  - PrintKK designs (`GET /api/v1/design/page?size=50`, all pages).
- Never repeat an existing subject.
- In landscape/travel, about **1 in 3 should be Australian**. Good examples: Twelve Apostles, Bondi-style beach café, Blue Mountains, Whitsundays, Tasmanian lavender fields, outback sunset with gum trees.
- In florals and animals, mix in Australian natives: waratah, banksia, wattle and grevillea flowers; koala, kangaroo, kookaburra, wombat and rainbow lorikeet.
- Tag every design with its category as one of its designTags: `Floral`, `Landscape`, `Animals`, `Masterpiece`, `Whimsical` or `Seasonal`. The rotation reads these tags.

**Rules for every theme:**
- **Nothing trademarked or copyrighted:** no characters, brands or logos, and no copies of named artworks. Masterpiece-style means an *original* composition in a historic style, such as "in the style of French Impressionism". Never write "by Van Gogh" or "Starry Night".
- **Avoid images with restricted commercial use:** Uluru / Kata Tjuta (Anangu / Parks Australia), the Sydney Opera House (Opera House Trust), and the Eiffel Tower lit at night.
- **No real or recognisable people.** Figures only small, from behind or distant.
- **Paintable:** big readable shapes, no tiny fiddly detail, strong contrast, and a palette that fits in 48 colours.

### 2. Generate the painting with Higgsfield
- Call `generate_image` with model `gpt_image_2_6`, `aspect_ratio: "5:4"`, `resolution: "2k"`, `quality: "high"` and `use_unlim: false`. The cost is about 2 credits.
- Always landscape orientation (5:4): portrait was tested and rejected on 2026-12-11.
- Every prompt is the **category opener** followed by the **common ending**, then the **PBN style note** from `.claude/skills/pbn-design-optimisation/SKILL.md` (owner, 2026-12-23). Read that skill in full before generating. It adds design rules and checks only: it does not change the openers, the common ending, the dimensions or the products.

**Category openers.** Fill in `<...>`:

- **Landscape / coastal / travel:**
  > A vintage travel-poster style painting of `<SCENE with its signature landmark and 1–3 small charming details>` at `<golden hour / soft morning light>`, seen as a wide, zoomed-out view. Bold gouache painting style with clean, clearly separated areas of flat colour and crisp edges, warm harmonious palette.

- **Florals / botanical:**
  > A bold impressionist still-life painting of `<FLOWERS>` in a simple `<VASE / JUG>` on a `<TABLE / SILL>` by a sunny window, seen as a wide, zoomed-out view, with a compact, modest-sized arrangement and generous empty wall and tabletop all around it (the whole vase including its base, and every flower tip, clear of the edges). Large, clearly separated petals and leaves, bold flat areas of colour with crisp edges, warm harmonious palette with strong contrast.

- **Animals:**
  > A charming painting of `<ANIMAL(S) doing something gentle>` in `<HABITAT>`, `<soft morning / golden>` light, seen as a wide, zoomed-out view. Bold gouache paint-by-numbers style with big readable shapes, clearly separated areas of flat colour and crisp edges, expressive friendly eyes as the focal point, warm harmonious palette.

- **Masterpiece-style:**
  > An original painting in the style of `<French Impressionism / Post-Impressionism / Dutch Golden Age landscape / Japanese ukiyo-e woodblock>`: `<ORIGINAL SCENE>`, seen as a wide, zoomed-out view. Large, simplified brushstroke shapes (not lots of small dabs) forming clearly separated areas of colour with crisp edges, harmonious period palette. Original composition, not a copy of any existing artwork.

- **Whimsical:**
  > A cosy storybook painting of `<SCENE such as a hillside cottage, lantern-lit café street or treehouse>` at `<dusk / golden hour>`, seen as a wide, zoomed-out view. Bold gouache style with clean, clearly separated areas of warm, saturated flat colour and crisp edges.

- **Seasonal:** use whichever opener fits, with the occasion's motifs: hearts and roses, Easter eggs and bunnies, mother and baby animals, pumpkins, an Australian summer Christmas.

**Common ending.** Always append it:

> Ideal for a paint-by-numbers canvas. **All the main subjects (`<list them>`) must sit fully inside the picture, clear of the outer 5% on every side.** Keep the edges as calm background: `<sky / wall / canopy>` across the top, `<hills / foliage / wall>` on the left and right, `<grass / water / tabletop>` along the bottom. One single continuous painting, full bleed, no inset, no picture-in-picture, no frame, no border, no duplicated subjects, no tiny fiddly details, no text, no lettering, no signature, no watermark.

- **Don't** use Higgsfield `outpaint_image`, and don't paste a smaller image onto a padded canvas. Both were tried. Outpaint barely zooms out, and padding produced a visible picture-in-picture seam with a duplicate mountain.

### 3. Check the result at full resolution before going on
- Download the `result_url` (the CDN host is allowed).
- Draw the safety window as a rectangle: left `0.05W`, top `0.05H`, right `0.95W`, bottom `0.95H`.
- Inspect it at about 1200 px wide. Also crop and inspect the top 45% and the bottom 45% at about 1200 px wide.
- Reject the image if any of these is true:
  - a main subject crosses or lies outside the window;
  - there is a hard straight seam or an inset rectangle;
  - there are duplicated landmarks or animals;
  - there is text, a border or a signature;
  - there is a large, muddy area that would be hard to number.
- Then run the **PBN design check** from `.claude/skills/pbn-design-optimisation/SKILL.md` (`python3 pbn/pbn_check.py`, plus the visual score). Accept only a quality score of 90 or more with every check passed.
- After a rejection, regenerate with one short sentence that fixes what failed. Up to **3 paintings per run** in all (owner, 2026-12-23); if none passes, stop and notify the owner with the scores, reasons and links. Never upload a rejected image.

### 4. Upscale
- Call `upscale_image` with the job id, width 2240, height 1792 and `resolution: "4k"`. The cost is 2 credits and the result is about 4096×3291.
- Download the result.

### 5. Upload to PrintKK and create both designs
- File name: `<Design> - PBN 50x40.png` (upload file names must be 50 characters or fewer).
- Call `upload_image(path, file_name)` to get the image id.
- Design tags: up to 4 short tags (each 20 characters or fewer). The **first tag is always the category** (`Floral`, `Landscape`, `Animals`, `Masterpiece`, `Whimsical` or `Seasonal`); the rest are subject tags, such as place, country or flower.
- Framed: run `python3 pbn/wrap.py <upscaled.png> <wrapped.png>`, convert the result to JPEG at quality 92 (the PNG is about 19 MB), upload it as `<Design> - PBN 50x40 (Framed).jpg` (PrintKK rejects upload file names over 50 characters; the design name is set separately), then call `create_design` for `BRRKR`, isWhole 1, Surface, **contain**, with that image id. Name it `<Design> - Paint by Numbers Kit - 50x40 cm (Framed)`.
- Call `create_design` for the kit only, `WJMTR`, isWhole 0, with A and B both set to the plain (unwrapped) upscaled image, fill. Name it `<Design> - Paint by Numbers Kit - 50x40 cm (Kit only)`.
- Fetch each design's mockups (`GET /api/v1/design/{code}` → `designImageUrls`). Look at the framed main mockup and the frameless canvas mockup and confirm the main subjects are fully visible.

### 6. Save the artwork to Shopify Files (for the polish step's first image)
- PrintKK only returns a 200 px thumbnail later. The 4K file (about 21 MB) is also over Shopify's 20 MB image limit. So save the **2K generation** now: the `result_url` of the `generate_image` job, not the upscale. It is about 2240×1792.
- Call `fileCreate` with:
  - `originalSource`: that `result_url`;
  - `filename`: `<design-slug>-pbn-artwork.png` (for example `machu-picchu-pbn-artwork.png`);
  - `alt`: `<Design> paint by numbers kit, 50x40 cm – artwork`;
  - `contentType: IMAGE`;
  - `duplicateResolutionMode: RAISE_ERROR`.
- Check with `files(query: "filename:<design-slug>-pbn-artwork*")` that it reaches `READY`.

### 7. Notify the owner
Send a short notification (the run summary) that includes:
- the theme;
- both design codes;
- "combine these two in PrintKK → Publish";
- the drafts polished in part A;
- credits used.

## A. Polish: new PrintKK drafts in Shopify

### Find candidates
Candidates are Shopify products with status `DRAFT` whose title contains "Paint by Numbers" and that are **not yet polished**: their product type isn't `Paint-by-Numbers Kit`, **or** they have no option named `Style`, **or** their category isn't `Paint-By-Number Kits`. Don't use the `Standard Paint-by-Numbers` tag to decide: PrintKK drafts can arrive with it already (Twelve Apostles, 2026-12-09). Ignore products with "Custom" in the title. If there are none, skip this part.

### Apply the house standard to each candidate
Use "Santa at Work - Paint by Numbers Kit - 50x40 cm" as the reference product. Read it live and copy its structure.

- **Title:** `<Design> - Paint by Numbers Kit - 50x40 cm`. `<Design>` is the PrintKK design's base name, without "(Framed)" or "(Kit only)".
- **Handle:** `<design-slug>-paint-by-numbers-kit-50x40-cm`.
- **Vendor:** `ToyGenie`.
- **Product type:** `Paint-by-Numbers Kit`.
- **Category** (Shopify product taxonomy, owner's requirement 2026-12-11): `Toys & Games > Toys > Art & Drawing Toys > Paint-By-Number Kits`. Set it in `productUpdate` as `category: "gid://shopify/TaxonomyCategory/tg-5-2-5"` and read it back.
- **Google custom product flag** (owner, 2026-12-12): set the product metafield `mm-google-shopping.custom_product` (type `boolean`) to `true` with `metafieldsSet`. These print-on-demand kits have no barcode (GTIN), and this flag lets Google list them without one.
- **Variant order:** `Framed kit` first, then `Kit only` (the framed kit is the default variant). If PrintKK sends them the other way round, fix it with `productOptionsReorder`.
- **Tags** (exactly these 7): `Curated Art Prints`, `DIY Kits`, `DIY painting`, `Paint By Numbers`, `Painting`, `relaxing activity`, `Standard Paint-by-Numbers`. The last one drives the collections.
- **Options:**
  - `Style`, with values `Framed kit` and `Kit only`;
  - `Size`, with value `16"x20"`.
- **Prices:** Framed kit $69.99 and Kit only $39.99.
- **Mapping variants:** work out which variant is framed from PrintKK's variant title, option values or SKU. Don't touch SKUs or fulfilment settings. If you can't tell which variant is framed, don't guess: leave the variants alone and mention it in the notification.
- **Description:** use `pbn/description_template.html`. Replace `{{INTRO}}` with a one-sentence bold hook about this design, in the style of "Paint Santa at work and bring some Christmas cheer to your walls." Keep the rest word for word. It says "up to 48 colours".
- **SEO title:** `<Design> Paint by Numbers Kit 50x40 cm | ToyGenie`.
- **SEO description** (about 150 characters, same pattern as the reference): `Paint <subject>, one number at a time. 50x40 cm canvas, matched paints, kit only or framed. Relaxing art for beginners.`
- **First image = the actual painting** (owner's requirement, 2026-12-07). The PrintKK mockups come after it, in PrintKK's order.
  1. Find the artwork file with `files(query: "filename:<design-slug>-pbn-artwork*")` and check it is `READY`.
  2. If it isn't attached yet, attach it with `fileUpdate(files: [{ id: "<file gid>", referencesToAdd: ["<product gid>"] }])`. Write both IDs into the mutation text. Don't use `productCreateMedia` or an `originalSource`, which would make a copy.
  3. Move it to the front with `productReorderMedia(id: "<product gid>", moves: [{ id: "<media gid>", newPosition: "0" }])`, selecting `mediaUserErrors`. It runs as a job, so read the product's media afterwards and confirm the painting is first.
  4. If no artwork file exists (for example, for designs made before this step), use the original PrintKK upload instead. Look it up in the image library (`GET /api/v1/image/page`) by its name, `<Design> - Paint by Numbers Kit - 50x40 cm.png`. If you can't get a full-size version, don't use a thumbnail: report it in the email so the owner can add the image.
- **Image alt text:** follow the existing pattern, `<Design> paint by numbers kit, 50x40 cm – image N of M`, numbered in the final order with the painting as image 1. Set it with `fileUpdate` (`id`, `alt`) on each media image.
- **Sales channels** (owner, 2026-12-27): publish the product to **every sales channel except Point of Sale** with `publishablePublish`. List the channels with `publications { nodes { id catalog { title } } }` and use every publication whose catalog title doesn't end in "for Point of Sale" (on 2026-12-27: Online Store, Shop, Google & YouTube, Facebook & Instagram). Never add it to Point of Sale. This doesn't make it visible: a DRAFT product stays hidden on every channel until the owner sets it Active. Check with `resourcePublicationsV2(onlyPublished: false)` that all of them are listed (for a draft, `isPublished` reads false, which is expected).
- **Status:** leave it `DRAFT`.
- After saving, read the product back and check every field above.

## C. Monthly category review (first run of each month)
- On the first run in a calendar month, add a short **category report** to the email covering the last 90 days:
  - units sold and revenue per category for `Paint-by-Numbers Kit` products. Read the orders and map each product to its category from its PrintKK design tag or its subject;
  - the best and worst sellers.
- If one category clearly outsells the others (at least 2× and at least 5 orders), suggest a change to the rotation in the email. **Don't change the rotation yourself.** The owner decides, and the playbook is updated on main.

## D. Daily prompt-list run (owner's list, from 2026-12-11)

The owner supplied 55 prompts, saved in order in `pbn/prompt_list.json`. A separate scheduled task runs **every day** and makes **one design per day, in list order** (Christmas prompts included, in their place). It runs alongside the Mon/Wed/Fri themed run, so some days produce two designs.

1. **Polish** (part A) any unpolished drafts first, exactly as in part A.
   Then check the **Google Drive inbox** (part E). If it holds a file that has no design yet, make that kit (part E) instead of the next prompt, and skip steps 2-7 below unless part E fell back.
2. **Find the next prompt:** the lowest `day` whose `<design>` has no PrintKK design yet. List designs with `GET /api/v1/design/page` (page through all) and match on the **base name** `<design> - Paint by Numbers Kit - 50x40 cm`, ignoring any "(Framed)" or "(Kit only)" ending and case. A design counts as existing if any design has that base name. When the owner combines a pair in PrintKK, they rename the combined design to the base name (no "(Framed)"), because it covers both; the Framed kit / Kit only difference stays in the variants (owner, 2026-12-13). So the uncombined pair looks like `... (Framed)` + `... (Kit only)` and the combined one has the plain base name. Ignore designs named "DELETE ME". If all 55 exist, make nothing, and tell the owner the list is finished.
3. **Generate** with `generate_image`: model `gpt_image_2_6`, `aspect_ratio: "5:4"`, `resolution: "2k"`, `quality: "high"`, `use_unlim: false`. Use the item's `prompt` **word for word**, then append the **PBN style note** from `.claude/skills/pbn-design-optimisation/SKILL.md` (owner, 2026-12-23; read that skill in full first). It is already adapted to a wide 5:4 composition, keeps details away from the edges and names no artists. (`original_prompt` is the owner's text, for reference only.)
4. **Check** the image as in B step 3 (full resolution, safety window, no text, no seams) **and** with the PBN design check in the skill (`pbn/pbn_check.py` plus the visual score; quality score 90 or more). Up to **3 paintings** are allowed; if none passes, skip that day and tell the owner with the scores, reasons and links. Spend no more than 10 credits in this run.
5. **Upscale** with `upscale_image` at 4k, width 2240, height 1792. If the 2K image is not landscape, regenerate it instead.
6. **Create both designs:** `python3 pbn/make_kit.py "<design>" <4k result_url> '<tags JSON>' <scratch dir>`. Tags: up to 4, each 20 characters or fewer. The first tag is the category (`Floral`, `Landscape`, `Animals`, `Masterpiece`, `Whimsical`, `Seasonal` or `People`), then subjects. It creates the framed BRRKR and kit-only WJMTR designs. Look at the framed and kit mockups it saves and confirm the main subjects are fully visible.
7. **Save the 2K artwork** to Shopify Files as in B step 6 (`<design-slug>-pbn-artwork.png`).
8. **Email** the summary as in B step 7: the day number and design, both codes, "combine these two in PrintKK → Publish", drafts polished, and credits used.

## E. Owner-supplied artwork (Google Drive inbox, from 2026-12-30)

The owner makes some paintings themselves in **Midjourney** (their own generations under their paid plan, not images taken from the Midjourney gallery) and drops them in the Google Drive folder **"ToyGenie PBN inbox"** (folder id `1TbM17idN2UpmZQj1lHS82rNzIBTinltQ`, account marketing.toygenie@gmail.com). The **daily run checks this inbox first**: if a file is waiting, that run makes ONE kit from it **instead of** the next prompt-list item. Only one design per run either way.

1. **Find the next file:** `search_files` with `parentId = '1TbM17idN2UpmZQj1lHS82rNzIBTinltQ' and mimeType contains 'image/'`, oldest first by `createdTime`. The **file name, without its extension, is the design name** (for example `Sunflower Barn at Dusk.png` → design "Sunflower Barn at Dusk"); tidy only its capitals and spacing. Skip a file if a PrintKK design already has that base name (same matching as part D step 2): it has been done. Skip files whose name starts with `REJECTED` or `x ` (owner's way of parking one). Never move, rename, trash or edit the owner's files (the Drive connector can't change files it didn't create anyway).
2. **Download** it with `download_file_content`; the tool saves the bytes to a local file and gives its path. Copy it into the scratch dir.
3. **Shape:** it must be landscape. Aspect ratio 1.20 to 1.30 (5:4 is 1.25) is fine as it is. Anything else: if a centre crop to 5:4 removes no more than 4% of the width or height, crop it with PIL; otherwise don't use it and report "not 5:4 landscape, please regenerate with --ar 5:4". Shorter side must be at least 1400 px; if smaller, report it and stop.
4. **Check** exactly as for a generated painting: the safety window (B step 3) **and** the PBN design check in `.claude/skills/pbn-design-optimisation/SKILL.md` (`python3 pbn/pbn_check.py` plus the visual score; quality score 90 or more, every check passed). There is **no regenerate**: if it fails, don't use it. Report the scores, the reasons and what to change in Midjourney (for example "simplify the foliage", "move the subject in from the left edge", "less fine texture"), then fall back to the normal part D prompt-list design in the same run.
5. **Upload to Higgsfield** for the upscale: `media_upload` (filename `<design-slug>.png`, or `.jpg` to match), `curl -X PUT -H "Content-Type: <type>" --data-binary @<file> '<upload_url>'` (expect HTTP 200), then `media_confirm` with type `image`. Keep the returned `url` (a CloudFront link to the uploaded original).
6. **Upscale** with `upscale_image`: `image_id` = the media id, the image's own width and height, `resolution: "4k"` (2 credits; this is the only Higgsfield cost for an inbox kit).
7. **Create both designs** with `make_kit.py` and the 4k result URL, as in part D step 6. Tags: pick the category from the picture (`Floral`, `Landscape`, `Animals`, `Masterpiece`, `Whimsical`, `Seasonal` or `People`), then subjects. Look at the mockups.
8. **Save the artwork** to Shopify Files as in B step 6, with `originalSource` = the step 5 `url` (the owner's original; if over 20 MB, upload a JPEG at quality 92 the same way and use that) and filename `<design-slug>-pbn-artwork.png` (or `.jpg`).
9. **Email** as in part D, saying "Inbox (Midjourney): <file name>" in place of the day number, with the quality scores. Also list any inbox files that were skipped or failed, and why.

## Never
- Never set a product Active, delete products, or change products already tagged `Standard Paint-by-Numbers`.
- Never spend more than 10 Higgsfield credits in one run.
- Never upload an image that failed the full-resolution check or the PBN design check.
