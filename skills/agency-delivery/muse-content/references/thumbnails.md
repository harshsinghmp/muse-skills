# 🖼️ content:thumbnails — High-CTR YouTube Thumbnail Generation & Prompt Engineering

Engineering guidelines, media-generation rules, and prompt frameworks for crafting high-click-through-rate (CTR) video thumbnails with image-generation tools.

---

## 1. High-CTR Thumbnail Principles

1. **The 3-Element Rule**: A high-CTR thumbnail contains at most three visual elements:
   - Element 1: **The Subject** (Expressive human face, character, or hero object).
   - Element 2: **The Action / Contrast** (The focal point of curiosity, danger, or mystery).
   - Element 3: **The Minimal Text Anchor** (At most 2–4 punchy words that *complement*, not repeat, the title).
2. **Extreme Contrast**: The thumbnail must be legible when scaled down to a tiny 120px mobile preview.
3. **Complementary Title-Thumbnail Dynamic**: Never repeat the exact video title on the thumbnail. The thumbnail creates the curiosity gap; the title promises the answer.

---

## 2. Brief and relevance gate before generation

Record the brief at `.agents/media/<name>-brief.json` and validate it with
the offline `muse-design` validator `bun skills/agency-delivery/muse-design/scripts/media-brief.ts check` before spending credits (rules: `skills/agency-delivery/muse-design/templates/media-generation.md`).

- **Use and placement**: where the thumbnail appears (YouTube search, suggested, mobile feed), target size, and the one action it earns (click to watch).
- **One claim / curiosity gap**: the single idea or contrast the thumbnail carries, tied to the actual video payoff. No bait-and-switch or misleading claim.
- **Format**: exact aspect (typically 16:9, 1280×720 minimum), file-weight limit, safe zones, and mobile-legibility target.
- **Real copy**: the 2–4 word text anchor or `N/A — no on-image copy`; prefer overlaying real type in an editor where possible.
- **Must-show / must-avoid**: product, subject, props, brand tokens; explicit exclusions.
- **Licence and disclosure**: tool terms reviewed for commercial use, likeness consent for any real person, synthetic-media disclosure line where relevant.
- **Relevance verdict**: one thumbnail, one message. If the concept does not strengthen the video promise, redesign it before generating.

Emotional payoff imagery needs a real subject test/shoot with consent rather than
generic generated emotion; never depict a real person doing something they did
not do, fake endorsements, or misleading before/after outcomes.

---

## 3. Generative AI Prompt Architecture for Thumbnails

Use this provider-neutral formula, describing observable traits rather than vague
quality adjectives:

```text
[Subject & Action], [Composition & Framing], [Lighting & Material], [Color Roles], [Background Context], [Negative Constraints]
```

Required prompt guardrails:

- **No living-artist styles** or imitation wording ("in the style of..."); describe the visual language instead.
- **No third-party brands, logos, characters, or recognisable trade dress**; no real person's likeness or voice without documented consent.
- **Explicit negatives**: no extra limbs/fingers, warped faces, gibberish or duplicated text, watermarks, invented logos, generic glowing blobs, fake interface chrome, or clutter beyond the 3-Element Rule.
- **Consistency**: lock seed/style reference and character/product descriptions across variants; change 1–2 variables per iteration and log what changed.
- **Text and logos**: overlay real copy and approved brand lockups in the editor; if a tool renders text, verify spelling, glyphs, kerning, legibility at 120px, and exact lockup pixel-by-pixel.

### Example prompt patterns

#### A. Tech / Code Breakdown:
> *"Close-up portrait of a developer reacting with focused surprise toward a terminal glow, three-quarter framing, cool cyan key light with one warm rim accent, dark studio background, clean high-contrast composition with clear space for a text anchor; no text, no logos, no extra fingers, no watermark."*

#### B. Dramatic Business / Market Teardown:
> *"Split composition: a restrained monochrome business object on the left, a simple rising chart shape on the right, volumetric directional light, deep neutral background, two-colour palette plus one accent, clean space for a text anchor; no text, no logos, no floating UI panels, no generic glowing blobs, no watermark."*

Rewrite these patterns with the project's real subject, palette, and claim; never
copy a sample verbatim into production.

---

## 4. Provenance, rights, and review

- **Asset log**: record asset name, tool/model/version, prompt reference, seed or non-deterministic note, date, licence/terms reviewed, and output path beside the export.
- **References**: every supplied reference names its source and owned/licensed/commissioned/public-domain rights; unlicensed references fail.
- **Consent and disclosure**: document likeness permission for real people, keep releases on file, and record the disclosure line where the thumbnail ships. This workflow flags rights but never claims legal clearance.
- **Human review**: inspect every export at full size and 120px mobile preview for relevance, spelling, artefacts, face/hand integrity, logo accuracy, contrast, safe zones, and resolution/file weight. Record `PASS / FAIL / NOT RUN / N/A` with receipts and evidence labels (`Verified / Not tested / Inferred / Blocked`); findings use six fields (location, observed issue, evidence, user impact, correction, verification method). Unrun checks stay `NOT RUN`.
- **Boundary**: the offline validator checks the written brief, prompt fields, asset log, and reported checks only; it never generates media, inspects pixels, or clears rights.

---

## 5. Quality gate

- [ ] 3-Element Rule, Extreme Contrast at 120px, and complementary title-thumbnail dynamic satisfied.
- [ ] Brief names use, audience, one claim, real copy, format/safe zones, must-show/avoid, brand tokens, licence, and disclosure; relevance verdict recorded.
- [ ] Prompt uses observable traits and explicit negatives; no living-artist styles, third-party brands/characters/logos, or unlicensed likeness/voice.
- [ ] Text/brand lockups overlaid in the editor where possible; spelling and 120px legibility verified; contrast and safe zones checked.
- [ ] Asset log (tool/model/prompt ref/seed/date/licence/output), reference rights, consent/release, and disclosure recorded; no misleading claim or fake outcome.
- [ ] Human review recorded with receipts and honest `NOT RUN` boundaries; media brief validated with `scripts/media-brief.ts check`.
