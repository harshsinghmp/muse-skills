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
  hover/focus/selected cues, keyboard operation, and >= 40–44px targets.
- Adaptation at 390px is designed (columns/priorities transform into rows,
  stacked cards, or scrollable table with pinned identity column), never a
  squeezed desktop table or accidental horizontal page scroll.
- Measurement/reporting strategy belongs to `muse-analytics:dashboards`;
  component library/system construction belongs to `uikit`.

## Intake

Minimum inputs: role(s), screen job, key questions/decisions, data entities and
available fields, actions (view/filter/export/edit/bulk), freshness/refresh
needs, current tokens/system, target devices, and constraints/regulations.

Defaults if missing: desktop-first dense layout with 390px responsive
adaptation; neutral data palette; standard table + filters + saved views. Ask
at most one question if the primary role or core decision is ambiguous enough
to change the whole structure.

## Deliverable

1. Design Read: screen kind, role, context, direction, assumptions.
2. Role/screen matrix and information hierarchy (what is primary vs detail).
3. Layout spec by zones: navigation, KPI/alert summary, filters/saved views,
   data table/chart area, row/detail drawer, bulk actions.
4. Component and state matrix: table, filters, charts, cards, trays/dialogs,
   with empty/loading/partial/error/selected states at 390 and 1280.
5. Tokens/roles, density spec (row heights, spacing, type scale), accessible
   labels/landmarks, keyboard path, and responsive transformation rules.
6. Copy for labels, empty/error/loading states and confirmations.
7. Checks table with `PASS / FAIL / NOT RUN / N/A` and evidence notes.

## Procedure

1. Write the Design Read and the role/screen matrix; identify the one decision
   the screen supports and the primary action.
2. Map data entities to screen regions; choose display type by task (table for
   comparison/action, chart for trend/relationship, KPI tiles for headline
   values) and define column priorities.
3. Specify filters, search, saved views, sorting, pagination/load-more, and
   bulk/row actions; include selection and permission states.
4. Design the data table: column alignment by data type, readable row height,
   sticky header, truncation/tooltips, sort/filter affordances, and 390px
   behavior.
5. Specify charts by intent (bar comparison, line trend, etc.) with zero
   baselines, direct labels, accessible summaries, and colour-blind-safe
   redundant encoding.
6. Define states for each region and data state: empty (first use), filtered
   zero, loading skeleton, partial/stale, error/retry, success toast.
7. Apply token roles, density scale, focus-visible, keyboard order, contrast,
   and touch/target rules; annotate responsive collapse.
8. Verify with `interface-patterns.md` and `visual-foundations.md`; record
   checks and explicit `NOT RUN` items.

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
      text/data alternatives; no colour-only meaning.
- [ ] 390px and 1280px layouts specified; no unintended horizontal scroll or
      cramped controls; targets >= 40–44px.
- [ ] Keyboard navigation, focus-visible, labels/landmarks, and contrast
      verified or marked `NOT RUN`.
- [ ] Mock/invented values are labelled; refresh/timestamp/partial cues stated.
- [ ] Checks table includes receipts; no unverified "ready" claim.

## Routing

- Analytics strategy, metric definitions, tracking, attribution, and reporting
  design -> `muse-analytics:dashboards` or `muse-analytics:tracking`.
- Component kit / design-system docs and drift checks -> `uikit`.
- General marketing/site screen design -> `ui`; structure-only planning ->
  `wireframe`.
- Flow/IA research before the screen -> `ux`; clickable validation ->
  `prototype`; measured heuristic/accessibility audit -> `audit`.
- Narrative data storytelling for presentations -> `story`; code
  implementation/refactor -> `muse-webdev` / `muse-refactor`.

Anti-triggers: landing-page hero design, slide decks, logo/brand identity.

## Support refs

Load only the linked sections:

- `visual-foundations.md` §2 (colour/hierarchy), §4 (spacing/grid), §5 (layout/
  scanning)
- `interface-patterns.md` §1 (states), §2 (controls/forms), §4 (cards/lists/
  tables), §8 (charts/data display), §9 (measurements)
- `evidence-protocol.md` §1 (status vocabulary), §2 (baseline/evidence),
  §3 (read-only boundaries)
