# Media generation — image and video rules, provenance, rights, and receipts

Use when a design, social, story, slide, or graphic deliverable involves
AI-generated or edited imagery, video, or audio. Keep the brief at
`.agents/media/<name>-brief.json` and validate it with
`scripts/media-brief.ts check`; keep the written brief alongside the outputs.
Generated media is a junior draft: a named human curator inspects it, checks
rights, and owns final approval. Generation never proves likeness, ownership,
factual truth, accessibility, or visual quality.

## 1. Brief before generation

| Field | Record | Missing-data label |
|:---|:---|:---|
| Use and placement | Where the asset appears, what job it does, and the claim it supports | `ASSUMED` |
| Audience | Who sees it, at what size/device, and in what context | `ASSUMED` |
| One claim / message | The single idea the asset must carry; no decorative filler | `ASSUMED` |
| Real copy | Exact on-image text or `N/A — no on-image copy`; overlay real type in the editor when possible | `NOT SUPPLIED` |
| Format | Aspect ratio, pixel dimensions/duration, frame rate, export formats | `ASSUMED` |
| Placement constraints | Safe zones, crop, file-weight limit, background, dark/light variants | `ASSUMED` |
| Must-show / must-avoid | Required product, subject, scene, props, and explicit exclusions | `NONE` |
| Brand tokens and sources | Approved palette/type/logo assets and their licence | `NONE` |
| Licence and disclosure | Output ownership/usage terms, likeness consent status, synthetic-media disclosure line | `UNKNOWN` |

If the asset is emotional-payoff imagery (real people, testimonials, customer
stories), specify a real subject test/shoot with consent instead of generic
generated emotion. Label mock or placeholder assets and never present them as
real customers, real product screenshots, or real proof.

## 2. Relevance and concept gate

- Run the key-visual relevance test: literal and abstract are both allowed;
  irrelevant is not. Drop the image if the asset does not strengthen the claim.
- Reject generic blobs, lava-lamp gradients, journey landscapes, faux-effort
  isometric fields, random 3D balls, fake complexity, and stock/generated
  generic emotion without a brief reason.
- Copy-first: if typography and colour carry the message, do not add art.
- Ask what the asset proves and how it connects to the claim; record the
  relevance verdict (`PASS` / `FAIL`) before spending generation credits.
- Confirm paid generation calls with the user first and iterate by editing the
  brief/prompt, not by blind regeneration.

## 3. Image generation rules

- Prompt anatomy: subject and action → composition/framing → lighting/material
  → lens/depth cues → colour roles → negative constraints. State the goal,
  format, layout, colour, copy, and constraints; describe observable traits,
  not vague quality adjectives.
- Style guardrails: never request a living artist's style, a third-party brand,
  logo, character, or recognisable trade dress; no real person's likeness or
  voice without documented permission; no misleading news, medical, financial,
  or before/after claims.
- Text and logos: prefer overlaying real type in the editor; when a tool must
  render copy, verify spelling, glyphs, kerning, legibility, and exact brand
  lockup pixel-by-pixel; gibberish or invented logos fail.
- Consistency: keep a seed/style reference and locked character/product
  descriptions when a series shares a subject; change only 1–2 variables per
  iteration and log what changed.
- Export: deliver exact pixel dimensions and aspect, 1x/2x (and avatar ladder
  where relevant), correct colour profile, safe zones, compressed file size,
  and honest upscaling (no claiming generated detail as captured resolution).
- Every asset carries alt text for web use, contrast check where copy overlays
  imagery, and a provenance record (§5).

## 4. Video generation rules

- Start from the story beats and motion storyboard (`templates/motion-storyboard.md`);
  shots sit on the shared clock, default short motion 15–25s unless a
  `durationReason`/`shortFormReason` is recorded.
- Shot-by-shot prompt card: duration, framing, camera movement, subject action,
  lighting, transition, first/last-frame reference, and audio cue. Keep shots
  short enough for the tool to hold consistency; prefer cuts over long morphs.
- Continuity: lock characters, product geometry, wardrobe, palette, and
  environment across shots; verify no limb/finger warping, face drift, melting
  objects, morphing text, flicker, watermarks, or invented logos frame-by-frame.
- Text, captions, and UI: add real type, captions, and interface inserts in the
  edit, not baked into generated frames; keep safe zones clear; provide captions
  or a text alternative for speech and meaningful sound.
- Audio and voice: use licensed music/SFX or code-written music as in `story`;
  never clone a real person's voice or likeness without documented consent;
  record the loudness target, true peak, and whether audio was checked by ear
  (tool checks cannot listen).
- Human behaviour: do not generate real people doing things they did not do,
  fake endorsements, or deceptive synthetic scenes; disclose synthetic media
  where relevant and never use it to mislead.

## 5. Provenance, rights, and disclosure

Log every generated or edited asset in `assetLog`:

| Asset | Tool / model | Prompt reference | Seed / version | Date | Licence / terms | Output path |
|:---|:---|:---|:---|:---|:---|:---|

- Record the tool, model/version, prompt reference, seed or non-deterministic
  note, date, licence/terms reviewed, and output path. Keep the prompt source
  beside the export so changes are reproducible.
- Source references need recorded rights (owned, commissioned, licensed, or
  public-domain evidence); unlicensed references are `FAIL`.
- Likeness, voice, trademark, and copyright clearance remain human/legal work:
  this workflow flags them but never claims clearance. Unclear rights are
  `NOT RUN` or `FAIL`, not assumed approved.
- Store consent/release records and the disclosure line where the asset ships;
  preserve required attribution metadata only when a licence requires it.

## 6. Review, curation, and checks

Review each asset against the brief at final size and context; record
`PASS / FAIL / NOT RUN / N/A` with evidence labels
`Verified / Not tested / Inferred / Blocked`. Findings use six fields
(location, observed issue, supporting evidence, user impact, recommended
correction, verification method).

| Check | PASS means | Evidence |
|:---|:---|:---|
| Relevance | One asset, one message; supports the claim; passes the blocklist | Brief rationale and observed asset |
| Text overlay and contrast | Real copy spelled correctly, legible at target size, WCAG 2.2 AA over actual background | Measured pair and inspected asset |
| Safe zones and crop | Copy/logo clear of overlays; crop variants checked at target placements | Placement preview |
| Resolution and export | Exact dimensions/aspect/fps/duration, 1x/2x variants, file weight within limit | Export inspection |
| Artefacts and continuity | No warping, extra limbs, gibberish text, watermarks, flicker, or style drift; video frame-by-frame | Human frame review |
| Provenance | Asset log complete with tool/model/seed/licence/output | Log receipt |
| Likeness and references | Consent documented for real people; references licensed; no third-party brands/characters | Records or `N/A` with reason |
| Audio and captions | Licensed audio or code-written; captions/text alternative; levels measured; ear check explicit | Meter receipt and reviewer note |
| Disclosure and human review | Disclosure line recorded; named curator approved the final asset | Approval receipt |

State plainly what was not checked: the offline brief validator does not
generate media, inspect pixels, listen to audio, or clear rights.

## 7. Honesty checklist

- [ ] Brief names use, audience, one claim, real copy, format, safe zones, must-show/avoid, brand tokens, licence, and disclosure.
- [ ] Relevance gate passed; no generic blob/gradient/isometric/fake-emotion slop; no unrequested paid generation.
- [ ] Image/video prompts describe observable traits; no living-artist styles, third-party brands, characters, or unlicensed likeness/voice.
- [ ] Text/captions overlaid in the editor where possible; contrast, safe zones, resolution, and file weight checked.
- [ ] Human inspected every frame/asset for artefacts, continuity, gibberish, and misleading content; video audio checked by ear or marked `NOT RUN`.
- [ ] Asset log records tool/model/prompt ref/seed/date/licence/output; rights, consent, and disclosure recorded; never claims legal clearance.
- [ ] Findings use six fields and `PASS / FAIL / NOT RUN / N/A` with evidence labels; unrun checks marked `NOT RUN`.
