# ToyGenie paint-by-numbers: scheduled run playbook

Runs Mon / Wed / Fri. Each run does two jobs, **polish first, then create**:

- **A. Polish:** turn any new PrintKK-published Shopify drafts into the house standard. Leave them as drafts.
- **B. Create:** make one new design in PrintKK, as a framed design and a kit-only design.

The owner then (1) combines the two new designs in the PrintKK dashboard, (2) presses Publish (which pushes a Shopify draft), and (3) reviews each polished draft and sets it Active. Never set a product Active or publish anything yourself.

## Environment requirements

- Cloud environment **Default**. It has the `api-key` network secret for `*.printkk.com`, the env var `PRINTKK_SECRET_KEY`, and the allowed host `d8j0ntlcm91z4.cloudfront.net` (Higgsfield result CDN).
- Connectors: **Higgsfield** (generate) and **Shopify**.
- Client: `pbn/pk.py` (`call`, `upload_image`, `create_design`). Run Python from the repo root with `sys.path.insert(0, "pbn")`.
- If the ping `python3 pbn/pk.py GET /api/v1/general/ping` fails, stop. Notify the owner with the error and do no other work.

## Fixed PrintKK facts

| Kit | productCode | isWhole | Print areas |
|---|---|---|---|
| Framed, 16"x20" (sold as 50x40 cm) | `BRRKR` | 1 | Surface `1812673652333338626` |
| Frameless horizontal, 16"x20" | `WJMTR` | 0 | A (canvas) `1812673652333338627`, B (packaging box) `1812780548839034882` |

- Use `imageFillingMode: "fill"` for every area. Put the painting on both A and B (owner's choice, 2026-12-07).
- The API cannot combine, publish or delete designs. `PUT /api/v1/design/{code}` can set designName, designTags and designKeywords.
- **The framed canvas wraps round the wooden frame.** Its visible front is only about the middle 64% of the image: roughly 16% is lost on the left, 20% on the right, 20% at the top and 16% at the bottom. Every major detail must sit inside the central 60%.

## B. Create: one new design

### 1. Pick a theme
- List existing themes from two sources:
  - Shopify products with tag `Standard Paint-by-Numbers`, plus drafts whose title contains "Paint by Numbers".
  - PrintKK designs (`GET /api/v1/design/page?size=50`, all pages).
- Pick a famous landmark or scenic travel destination that isn't in either list. The current set is Santorini, Paris, Venice, Taj Mahal, Great Wall, Mt Fuji, Liberty, Machu Picchu, Santa at Work and Eternal Promenade.
- Prefer variety across continents. Seasonal themes are fine near holidays.
- Avoid anything trademarked, copyrighted characters, and real people.

### 2. Generate the painting with Higgsfield
- Call `generate_image` with model `gpt_image_2_6`, `aspect_ratio: "5:4"`, `resolution: "2k"`, `quality: "high"` and `use_unlim: false`. The cost is about 2 credits.
- Prompt template. Fill in `<...>`:

  > A vintage travel-poster style painting of `<SCENE, with its signature landmark and 1–3 small charming details such as animals, boats or lanterns>` at `<golden hour / soft morning light / ...>`, seen as a wide, zoomed-out view. Bold gouache painting style with clean, clearly separated areas of flat colour and crisp edges, ideal for a paint-by-numbers canvas, warm harmonious palette. **All the main subjects (`<landmark>`, `<details>`) must be smaller and sit entirely within the central 60% of the picture.** Fill the outer 20% on every side with calm background only: open sky with soft clouds across the top, `<hills / sea / trees>` on the left and right, `<grass / water / path>` with a few small flowers or rocks along the bottom. One single continuous painting, full bleed, no inset, no picture-in-picture, no frame, no border, no duplicated landmarks, no text, no lettering, no signature, no watermark.

- **Don't** use Higgsfield `outpaint_image`, and don't paste a smaller image onto a padded canvas. Both were tried. Outpaint barely zooms out, and padding produced a visible picture-in-picture seam with a duplicate mountain.

### 3. Check the result at full resolution before going on
- Download the `result_url` (the CDN host is allowed).
- Draw the visible window as a rectangle: left `0.156W`, top `0.195H`, right `0.795W`, bottom `0.837H`.
- Inspect it at about 1200 px wide. Also crop and inspect the top 45% and the bottom 45% at about 1200 px wide.
- Reject the image if any of these is true:
  - a main subject crosses or lies outside the window;
  - there is a hard straight seam or an inset rectangle;
  - there are duplicated landmarks or animals;
  - there is text, a border or a signature;
  - there is a large, muddy area that would be hard to number.
- After a rejection, regenerate once with a sharpened prompt. If the second try also fails, stop and notify the owner with the reason. Never upload a rejected image.

### 4. Upscale
- Call `upscale_image` with the job id, width 2240, height 1792 and `resolution: "4k"`. The cost is 2 credits and the result is about 4096×3291.
- Download the result.

### 5. Upload to PrintKK and create both designs
- File name: `<Design> - Paint by Numbers Kit - 50x40 cm.png`.
- Call `upload_image(path, file_name)` to get the image id.
- Design tags: up to 4 short tags (each 20 characters or fewer), such as place, country, `Travel`, `Landmark`.
- Call `create_design` for the framed kit, `BRRKR`, isWhole 1, Surface, fill. Name it `<Design> - Paint by Numbers Kit - 50x40 cm (Framed)`.
- Call `create_design` for the kit only, `WJMTR`, isWhole 0, with A and B both set to the same image, fill. Name it `<Design> - Paint by Numbers Kit - 50x40 cm (Kit only)`.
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
Candidates are Shopify products with status `DRAFT` whose title contains "Paint by Numbers" and that **don't** have the tag `Standard Paint-by-Numbers`. Ignore products with "Custom" in the title. If there are none, skip this part.

### Apply the house standard to each candidate
Use "Santa at Work - Paint by Numbers Kit - 50x40 cm" as the reference product. Read it live and copy its structure.

- **Title:** `<Design> - Paint by Numbers Kit - 50x40 cm`. `<Design>` is the PrintKK design's base name, without "(Framed)" or "(Kit only)".
- **Handle:** `<design-slug>-paint-by-numbers-kit-50x40-cm`.
- **Vendor:** `ToyGenie`.
- **Product type:** `Paint-by-Numbers Kit`.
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
- **Status:** leave it `DRAFT`.
- After saving, read the product back and check every field above.

## Never
- Never set a product Active, delete products, or change products already tagged `Standard Paint-by-Numbers`.
- Never spend more than 10 Higgsfield credits in one run.
- Never upload an image that failed the full-resolution check.
