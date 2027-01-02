# socials — Social design system: profile kit, post templates per format, grid rhythm.

## Critical rules

Fixed-dimension social assets are non-web artifacts: mark page-viewport matrix and web Core Web Vitals `N/A` with a reason (export ratio/dimensions), and apply only relevant WCAG 2.2 AA contrast/legibility, alt-text, safe-zone, and motion-safety checks. If an asset is delivered as a responsive web embed/page, apply the 2027 web standard and required views; record `PASS / FAIL / NOT RUN / N/A` with evidence labels and never pass simulated previews as real-device QA.

## Intake

- Platforms and the formats used on each (feed, story, cover, video thumb)
- Brand tokens (from `branding` or client doc)
- Content pillars (what gets posted)
- Safe-zone specs per platform

## Deliverable

Profile kit (avatar, covers/banners per platform at exact dims), post templates per format (feed, story, carousel cover), series/grid rhythm rules, and export specs per platform.

## Procedure

1. Lock platforms and exact dimensions per asset type (they change — verify current specs).
2. Apply brand tokens: color, type, spacing; define the layout anatomy per template.
3. Design the profile kit first (avatar must survive circular crop).
4. Build one template per content pillar × format; keep a shared grid.
5. Define the grid rhythm: alternating emphasis so the profile reads as a system.
6. Export spec: format, dims, safe zones for UI overlays, file naming.
7. For regional platform pairs, compose covers as sets: tall-carousel cover + inner pages as one system; wide + square covers drawn and checked together, never solo.
8. For high-density authority decks (e.g. X 4:5 multi-image research briefs), use the **Print Monograph** template pattern rendered via HTML/CSS → Playwright JPG (never bake dense tables/copy into generative images): subtle graph-paper grid, monospace running header (`PAGE 01 / 08`), serif display title + italic subtitle, 2-column editorial grid, inline horizontal data bars, dark formula/callout block, one-page summary matrix on the penultimate slide, and cited primary sources on the final slide.

## Capability scoping

- Bucket each asset request before composing: strong end-to-end / text-only needing user images / outside-scope — push back honestly on the third.

## Mode-specific checks

- [ ] Exact dims per asset — IG post 1080×1080 / story-reel 1080×1920 / carousel 1080×1350;
  FB post 1200×630; X post 1200×675 (16:9) / X monograph carousel 1600×2000 (4:5, min 1080×1350); LinkedIn post 1200×627; Pinterest pin 1000×1500;
  YT thumbnail 1280×720; Threads post 1080×1080.
- [ ] Safe zones respected (text clear of platform UI overlays).
- [ ] Text at or above platform legibility minimums.
- [ ] Every template built from brand tokens — no one-offs.
- [ ] Grid preview (9-tile) reads coherent.
- [ ] Avatar legible at 24px and inside circular crop.

## Routing

- One-off banners, OG images, or hero art without a recurring system -> `graphics`.
- Brand token/voice definition before templates -> `branding`; responsive web embeds -> `ui`.
- Approval or scheduling of posts -> `muse-smm`; this mode designs the template system only.


## Support refs

Load only the linked sections:

- `visual-foundations.md` §2 Colour, §3 Typography, §5 Layout, §7 Copy-first, §8 Imagery
- `interface-patterns.md` §6 Mobile, §9 Measurements
- `evidence-protocol.md` §1 Status vocabulary, §2 Baseline/receipts
- `web-standards.md` §1 Applicability/N/A, §8 Accessibility, §10 QA/evidence
- `design-critic.md` §5 Findings, §6 Labels
