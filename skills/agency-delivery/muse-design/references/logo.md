# logo — Logo design: brief → concept territories → refinement → variants and usage rules.

## Critical rules

Logo/identity assets are non-web artifacts: mark the page-viewport matrix and web Core Web Vitals `N/A` with the reason, and apply relevant WCAG 2.2 AA contrast and legibility at small sizes, alt-text/aria guidance, and export-safe-area checks. When the mark is delivered as a responsive web asset (favicon/manifest/header logo), apply the relevant 2027 web rules (explicit dimensions or `aspect-ratio`, responsive sources, contrast, reduced-motion-safe variants) and record checks as `PASS / FAIL / NOT RUN / N/A` with evidence labels.

## Intake

- Brand personality (3–5 adjectives) and positioning
- Competitors' marks (to be distinct from)
- Applications (favicon 16px, app icon, print, merch)
- Color constraints; lifespan (avoid trends if the brand must last)

## Deliverable

2–3 concept territories with rationale, a refined direction, the full variant set (primary, stacked/lockup, icon/monogram, mono, reversed), clear-space + minimum-size rules, and a usage sheet. Vector spec + raster previews.

## Procedure

1. Write the brief: personality, positioning, audience, applications, taboos.
2. Scan competitor marks; name what to avoid (shape, color, cliché).
3. Explore 2–3 concept territories; state the story of each in one line.
4. Refine the chosen direction: geometry, optical balance (not mathematical center), spacing rhythm.
5. Build the variant set: primary, lockup, icon, mono, reversed.
6. Define clear space (x-height rule), min sizes, and misuse list (stretch, recolor, drop shadow).
7. Deliver vector spec (construction notes) + previews at 16/32/128px.

## Mode-specific checks

- [ ] Legible and distinct at 16px in mono.
- [ ] Clearly distinct from every competitor mark shown at intake.
- [ ] Full variant set present, not just the hero lockup.
- [ ] At most 2 colors + mono; works on light and dark.
- [ ] Usage sheet covers clear space, min size, and misuse.

## Routing

- Existing product UI or marketing page needing layout/polish -> `ui`; design-system tokens -> `branding`.
- Full identity system beyond the mark (voice, tokens, style guide) -> `branding`; icon-only UI glyphs -> `uikit`.
- Trademark clearance/legal opinion -> `muse-ops:legal`; never call a logo legally cleared here.
- Do not accept a logo brief as 'make it like <named brand>'; ask for traits and measured references instead.

## Support refs

Load only the linked sections:

- `visual-foundations.md` §2 Colour, §3 Typography, §5 Layout, §9 Styleguide checklist
- `interface-patterns.md` §7 Icons/affordances, §9 Measurements
- `evidence-protocol.md` §1 Status vocabulary, §2 Baseline/receipts
- `web-standards-2027.md` §1 Applicability/N/A, §8 Accessibility, §10 QA/evidence
- `design-critic-2027.md` §5 Findings, §6 Labels
