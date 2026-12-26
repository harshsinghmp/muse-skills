# graphics — Graphic assets: web banners, OG/share images, hero art, print-adjacent collateral.

## Critical rules

Fixed-dimension graphics/export assets are non-web artifacts: mark page-viewport matrix and web Core Web Vitals `N/A` with the export dimensions/ratio, and apply only relevant WCAG 2.2 AA contrast/legibility, alt-text, safe-zone, and file-weight checks. If a graphic is a responsive web component/embed (hero art, OG preview page), apply the 2027 web standard (required views 1440/390/320/768/1280/1920, responsive `srcset`/`sizes`, `aspect-ratio`, explicit dimensions) and record evidence honestly. Use `PASS / FAIL / NOT RUN / N/A` plus evidence labels. For AI-generated or edited images/video, load `templates/media-generation.md` and validate the brief with `scripts/media-brief.ts check`: relevance gate, prompt anatomy, provenance/asset log, rights/consent, disclosure, artefacts/continuity, and explicit `NOT RUN` inspection boundaries. Generation never proves likeness, ownership, or visual quality, and never clears rights.

## Intake

- Exact purpose and placement (where it will be seen)
- Dimensions, format, bleed/export spec
- Brand tokens and any copy to place
- Success measure (CTR? visibility?)

## Deliverable

Production-ready asset or generation spec: correct dimensions and format, token-grounded colors/type, alt text for web assets, and export variants (1x/2x, formats) where relevant.

## Procedure

1. State the purpose in one line — a banner without a job is wallpaper.
2. For original/generative art: write the movement/philosophy statement and relevance verdict first, then express it — seeded/parametric variation over template defaults. Follow `templates/media-generation.md` for image/video briefs, prompt anatomy, provenance, and review checks; no living-artist styles, third-party brands/characters, or unlicensed likeness/voice. If no image strengthens the claim, use typography and colour only.
3. Confirm exact specs: dimensions, format, safe zones, file size limits, bleed for print.
4. Compose: hierarchy of one message (graphics carry ONE idea, not three).
5. Apply brand tokens; contrast-check any text over imagery.
6. Produce or spec the asset (image-generation tool for raster art; vector spec for logo-grade work).
7. Export the variant set; provide alt text for every web asset.
8. Start from a seed template, never a blank file; theme via a root switch, hold density high on tall canvases (content must fill most of the height, no spacer-centering), and climb the overflow ladder by measured bands (nudge → local compact → recipe change).
9. Template-recommender mechanism only: manifest-first browse with `rg` (fallback: grep), never full-load; at most 3 candidate templates with one sample each; remix only after user picks; keep attribution metadata only when the source license requires it; re-sync on staleness (~24h).
10. Scene-driven assets (article thumbnails, covers, hero scenes): write a BRAND BLOCK first (character refs + style anchor paths, canvas dims, composition policies), then a SCENE PLAN (core finding / composition / prop / action-state / why it fits); confirm with the user before any paid generation call; iterate by editing, never by regenerating. The prop must ENACT the finding (one coherent scene; two-element comparison = one slot). Pitfalls: environment leak, text bleed, character drift, ignored aspect ratio. Use only the project-approved tooling and billed-service permissions.

## Mode-specific checks

- [ ] Exact dimensions/format per placement spec — verify current platform dims before export:
  display set 300×250 / 728×90 / 160×600 / 300×600 / 336×280 / 320×50 / 970×250;
  social cover/hero per platform (e.g. X header 1500×500, LinkedIn personal 1584×396,
  YT channel 2560×1440 with 1546×423 safe area); email header 600×200; blog header 1200×628.
- [ ] Safe zones respected — text/logo clear of platform UI overlays and print bleed.
- [ ] Text over imagery passes AA (or sits on a scrim).
- [ ] Brand tokens applied — no off-palette colors.
- [ ] Alt text provided for every web asset.
- [ ] One message per asset — no clutter.
- [ ] Generative-asset prompts use the brief skeleton GOAL/FORMAT/LAYOUT/TYPE/COLOR/IMAGERY/COPY/CONSTRAINTS/NEGATIVE; render copy exactly, change 1–2 things per iteration; brief validated by `scripts/media-brief.ts check` with asset log, references rights, disclosure, and human review recorded; image/video checks honest (`NOT RUN` where uninspected).
- [ ] Stock/human imagery honest: real licensed photos for people (never initials or illustrations as endorsers), provenance kept; avatars 1:1 faces-centered, heroes 16:9 with 30–50% negative space for text.
- [ ] Resolution ladder delivered (avatars 256/512/1024, headshots up to 1600×2000); prefer higher-res variants, avoid paywalled-plus assets unless requested.

## Routing

- Multi-format campaign kits or recurring post templates -> `socials`.
- Page layout or interface hero composition -> `ui`; vector brand marks -> `logo`.
- Photo/illustration editing inside an existing product UI -> `ui` or `muse-webdev:frontend` when code changes are requested.


## Support refs

Load only the linked sections:

- `visual-foundations.md` §2 Colour, §3 Typography, §5 Layout, §7 Copy-first, §8 Imagery
- `interface-patterns.md` §8 Charts, §9 Measurements
- `evidence-protocol.md` §1 Status vocabulary, §2 Baseline/receipts
- `web-standards-2027.md` §1 Applicability/N/A, §6 Media, §8 Accessibility, §9 Performance/CWV, §10 QA/evidence
- `design-critic-2027.md` §5 Findings, §6 Labels
