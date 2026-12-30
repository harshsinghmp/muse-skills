# dashboard — Data-dense product UI: roles, KPIs, tables, filters, charts, operational states.

## Critical rules

- Design **product/operational surfaces** (admin panels, analytics consoles,
  back-office tools, KPI screens), not marketing landing pages. Do not reuse
  hero, testimonial, or three-card marketing patterns for dense data UI.
- Start from roles and jobs: who looks at this screen, what decision/action
  they take, and what must be visible without scrolling. Define a role/screen
  matrix before layout.
- Separate monitoring from action: KPI summary, filter/control zone, data
  region, and bulk/row action zone must be visually and structurally distinct.
- Every data region names its source/contract and states: empty, loading,
  partial/stale, error, filtered-zero, selected, and success where relevant.
- Do not invent metrics, totals, or real-time behavior. Label mock data and
  assumptions; define refresh/partial-data cues and timezone/date formats.
- Dense does not mean cramped: preserve typographic hierarchy, row rhythm,
  hover/focus/selected cues, keyboard operation, labels/errors, and pointer
  targets ≥24×24 CSS px where exceptions do not apply (~44–48px touch /
  comfortable dense controls).
- Adaptation at 390px and 320px reflow is intentionally designed (columns/
  priorities transform into rows, stacked cards, or scrollable table with pinned
  identity column), never a squeezed desktop table or accidental page overflow.
  Use the 2027 standard: mobile-first, 1440×900 desktop reference, required QA
  views 1440/390/320/768/1280/1920, full matrix where density changes, fluid
  `clamp()` type/spacing, `minmax()`/`auto-fit`/container queries, dynamic
  viewport units/safe areas, and WCAG 2.2 AA.
- Measurement/reporting strategy belongs to `muse-analytics:dashboards`;
  component library/system construction belongs to `uikit`.

## Intake

Minimum inputs: role(s), screen job, key questions/decisions, data entities and
available fields, actions (view/filter/export/edit/bulk), freshness/refresh
needs, current tokens/system, target devices, and constraints/regulations.

Defaults if missing: mobile-first dense layout with 1440×900 desktop reference,
390 mobile and 320 reflow adaptation; neutral data palette; standard table +
filters + saved views. Mark non-web artifacts `N/A` with reason. Ask at most one
question if the primary role or core decision is ambiguous enough to change the
whole structure.

## Deliverable

1. Design Read: screen kind, role, context, direction, assumptions.
2. Role/screen matrix and information hierarchy (what is primary vs detail).
3. Layout spec by zones: navigation, KPI/alert summary, filters/saved views,
   data table/chart area, row/detail drawer, bulk actions.
4. Component and state matrix: table, filters, charts, cards, trays/dialogs,
   with empty/loading/partial/error/selected states at 1440/390/320/768/1280/1920
   (plus full matrix where density/media changes).
5. Fluid/intrinsic tokens/roles, density spec (row heights, spacing, type
   scale), accessible labels/landmarks, keyboard path, dialog/navigation
   semantics, and responsive transformation/container-query rules.
6. Copy for labels, empty/error/loading states and confirmations.
7. Performance/media plan for large datasets: LCP/INP/CLS p75 targets
   (≤2.5s/≤200ms/≤0.1), responsive images/charts, font/JS/render/DOM budget,
   lazy/priority loading, stable dimensions.
8. Checks table with `PASS / FAIL / NOT RUN / N/A`, evidence labels
   (`Verified / Not tested / Inferred / Blocked`), and real browser/device notes.

## Procedure

1. Write the Design Read and the role/screen matrix; identify the one decision
   the screen supports and the primary action.
2. Map data entities to screen regions; choose display type by task (table for
   comparison/action, chart for trend/relationship, KPI tiles for headline
   values) and define column priorities.
3. Specify filters, search, saved views, sorting, pagination/load-more, and
   bulk/row actions; include selection and permission states.
4. Design the data table: column alignment by data type, readable row height,
   sticky header, truncation/tooltips, sort/filter affordances, and intentional
   390/320 behavior using intrinsic/scrollable patterns with pinned identity.
5. Specify charts by intent (bar comparison, line trend, etc.) with zero
   baselines, direct labels, accessible summaries, and colour-blind-safe
   redundant encoding; reserve dimensions/aspect ratios to avoid layout shift.
6. Define states for each region and data state: empty (first use), filtered
   zero, loading skeleton, partial/stale, error/retry, success toast.
7. Apply WCAG 2.2 AA focus-visible, keyboard order, contrast, labels/errors,
   zoom/reflow, and pointer target rules; use fluid `clamp()` type/spacing,
   Grid/Flexbox/intrinsic layouts, `@container` where components adapt
   independently, `dvh`/`svh` and safe-area insets where relevant. Record any
   fixed-px exceptions with reasons; no viewport-only text sizing.
8. Verify with `interface-patterns.md`, `visual-foundations.md`, and the 2027
   web standard; run actual browser/device checks where available, mark unrun
   checks `NOT RUN` / `Not tested`, and never pass simulation as real testing.
   Use `templates/responsive-qa-checklist.md` and `templates/design-critique.md`.

## Mode-specific checks

- [ ] Role/screen matrix names each role's goal, primary action, and visible
      data; no marketing hero layout on an operational screen.
- [ ] KPI, filter, table/chart, and action zones are distinct and scannable;
      one primary action per view.
- [ ] Every table/filter/chart defines empty, loading, partial/stale, error,
      and filtered-zero behavior where relevant.
- [ ] Bulk actions show selection count, confirmation/undo, and permission
      handling; destructive actions are separate.
- [ ] Charts have one takeaway, truthful axes, direct labels, and accessible
      text/data alternatives; no colour-only meaning; media has explicit size.
- [ ] 1440/390/320/768/1280/1920 layouts specified (plus full matrix where
      appropriate); mobile-first, intentional 390/320 transformation, no
      unintended horizontal scroll, fluid type/spacing/intrinsic layout, and
      fixed-px exceptions documented.
- [ ] Keyboard navigation/focus-visible, labels/errors, accessible navigation/
      dialogs, contrast, 200% zoom, reduced motion, and targets ≥24×24 CSS px
      (prefer ~44–48px touch) verified or marked `NOT RUN`.
- [ ] Performance targets and budget checked or `NOT RUN`: p75 LCP ≤2.5s,
      INP ≤200ms, CLS ≤0.1, images/fonts/JS/DOM/stable layout.
- [ ] Mock/invented values are labelled; refresh/timestamp/partial cues stated.
- [ ] Checks table includes receipts and evidence labels; no unverified "ready"
      claim or self-certification.

## Routing

- Analytics strategy, metric definitions, tracking, attribution, and reporting
  design -> `muse-analytics:dashboards` or `muse-analytics:tracking`.
- Component kit / design-system docs and drift checks -> `uikit`.
- General marketing/site screen design -> `ui`; structure-only planning ->
  `wireframe`.
- Flow/IA research before the screen -> `ux`; clickable validation ->
  `prototype`; measured heuristic/accessibility audit -> `audit`.
- Product labels/errors/empty-state copy -> `ux-writing`; campaign/launch
  narrative -> `muse-content` (frameworks as needed/suggested/asked).
- Interaction/micro-motion choreography -> `muse-animate` (co-design when motion
  carries feedback/state change; no animation is valid).
- Narrative data storytelling for presentations -> `story`; code
  implementation/refactor -> `muse-webdev` / `muse-refactor`.

Anti-triggers: landing-page hero design, slide decks, logo/brand identity.

## Support refs

Load only the linked sections:

- `web-standards-2027.md` §1 Applicability/N/A, §2 Viewports, §3 Layout, §4 Fluid sizing, §5 Viewport/safe areas, §6 Media, §7 Fixed-value flags, §8 Accessibility, §9 Performance/CWV, §10 QA/evidence
- `design-critic-2027.md` §2 Scorecard, §5 Findings, §7 Responsive checks, §8 Process
- `visual-foundations.md` §2 (colour/hierarchy), §4 (spacing/grid), §5 (layout/scanning)
- `interface-patterns.md` §1 (states), §2 (controls/forms), §4 (cards/lists/tables), §8 (charts/data display), §9 (measurements)
- `evidence-protocol.md` §1 (status vocabulary), §2 (baseline/evidence), §3 (read-only boundaries)
- `templates/responsive-qa-checklist.md` and `templates/design-critique.md` for browser QA and critic receipts
