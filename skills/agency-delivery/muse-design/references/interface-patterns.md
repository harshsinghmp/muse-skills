# interface-patterns — Shared UI state and interaction pattern support reference

Non-routed support reference. Load only the linked section(s) a mode names in
its own `## Support refs` line; never load the whole file by default.

## 1. States and feedback contract
Use this when specifying components, wireframes, audits, or prototypes.
- Every interactive component names applicable states: default, hover, focus-visible, active/pressed,
  disabled, loading, empty, error, success; precedence: disabled > loading > active > focus > hover > default.
- Loading feedback after ~300ms; micro-interactions ≤200ms; press feedback ≤160ms; page transitions ≤500ms with justification (muse-animate canonical duration scale).
  Never rely on hover alone for mobile; keep focus-visible for keyboard and gate hover to hover-capable pointers.
- Async/real-time surfaces show pending, partial, stale, retry, and failure states; never freeze UI behind a blocking modal for background work.
  Every error offers recovery: what happened, what to do next, preserve input.

## 2. Buttons, actions, forms, and selection
Use this when designing controls and input flows.
- One primary action per view; secondary recedes; destructive actions are separate with confirmation/undo.
  Button labels start with a specific verb; icon-only actions need an accessible name.
- Form anatomy: persistent visible labels (never placeholder-only), helper text,
  inline validation on blur, specific error text, linked error summary. Keep
  related input together; mark optional fields rather than most required.
- Use chips for multi/single choice where tiny checkboxes/radios hurt targets;
  selected state is unmistakable (checkmark multi, outline single).
- Pointer targets >= 24×24 CSS px where WCAG 2.2 exceptions do not apply; prefer ~44–48px touch targets and >= 16px inputs to avoid mobile auto-zoom.

## 3. Navigation, IA, and wayfinding
Use this when defining menus, sidebars, breadcrumbs, or search.
- Primary navigation reflects the user's mental model, not internal team
  structure. Reach primary destinations within <= 3 deliberate clicks and
  <= 3 nesting levels where feasible.
- Labels predict destination content; use familiar names and avoid cryptic
  icons or codenames. Keep primary navigation visible; move overflow to a clear
  "More" or searchable menu.
- Mega-menus reveal structure first, then drill in. Sidebar groups are labelled
  and collapsible when long, with one nav indicator style. Add breadcrumbs and
  command/search palettes for expert speed.

## 4. Cards, lists, settings, and tables
Use this when laying out repeated content or dense data.
- Cards keep distinct roles (eyebrow, heading, metadata, body, footer/actions)
  with clear weight hierarchy; avoid identical icon+heading+text grid anatomy.
- Lists/settings group items under labelled headings or dividers; explain
  consequences next to the control rather than relying on memory.
- Tables: numbers right, text left, ~48px rows, sticky headers, and sort/filter/
  empty/loading/error states.
- Provide search, faceted filters, pagination or load-more, and saved views for
  operational data lists; avoid infinite scroll where footer access matters.
- Card footers hold metadata/actions; compact interactive charts may replace
  long lists when comparison is primary. Keep row actions out of hover-only menus.

## 5. Feedback, toasts, errors, alerts, and dialogs
Use this when designing status communication or overlays.
- Toasts are small, unobtrusive, accessible (live region), auto-dismiss <= 5s,
  max two visible; include undo for reversible actions.
- Alert tones match severity with specific, actionable language. Confirmation
  dialogs state the consequence, keep destructive action distinct, and preserve
  keyboard escape/cancel.
- Long-running jobs show optimistic feedback plus a background status indicator
  and a completion toast/summary.
- Error messages say what failed, why if known, and how to fix it; no blame or
  jargon. Critical information never lives only in a hover tooltip.
- Contextual help stays short, keyboard accessible, and non-blocking.

## 6. Mobile, touch, overlays, and scrolling
Use this when adapting a flow to small screens and touch input.
- Mobile modals become full-width bottom sheets with a visible, adequately sized dismiss affordance, safe-area padding (`env(safe-area-inset-*)`), and focus return.
- Swipe affordances show the next item or edge bleed (~one finger width); dots
  alone are too weak as the only cue.
- Avoid nested/double scroll regions; keep one primary scroll container; keep
  sticky bars safe for notch/status/gesture areas.
- Targets stay >= 24×24 CSS px minimum (prefer ~44–48px touch), avoid crowding near edges, and reflow at 320 CSS px / portrait-landscape without clipping.
- Use slide-over drawers or compact sheets for contextual detail instead of
  losing parent position. Respect reduced motion.

## 7. Icons, affordances, drag, and help
Use this when choosing iconography or interaction cues.
- One icon family and consistent stroke weight; use outline icons where fast
  scanning matters and match icon weight to adjacent text.
- Common actions need recognisable icons plus a label or accessible name;
  ambiguous actions are never icon-only.
- Affordance cue matches action: buttons look pressable, links look navigable,
  drag handles look grabbable, toggles look like switches not buttons.
- Drag-and-drop shows a dedicated handle, visible drop target, keyboard
  alternative, and success/failure feedback.
- Progressive disclosure reveals only what is relevant now; prefer contextual
  help over mandatory tours. Inline editing uses clear save/cancel and optimistic
  local updates.

## 8. Charts and data display
Use this when designing analytics screens, reports, or data visuals.
- One clear takeaway per chart; plain form matches task (bar comparison, line
  trend, donut <= 6 parts, scatter relationship, histogram distribution). Bars
  start at zero; label key points directly; simplify axes/gridlines.
- Colour-blind-safe palette with redundant encoding (label, shape, pattern);
  limit series; remove decorative chartjunk.
- Provide exact values in tables/tooltips where decisions need precision; make
  charts accessible with text summaries and data tables.
- Dashboards prioritise KPIs and actions over decoration; separate monitoring,
  filtering, and bulk action zones.

## 9. Measurements and defaults table
Use this as a quick reference when specifying values.

| Element | Default / range |
|---|---|
| Spacing base | 4px or 8px scale (2/4/8/12/16/24/32/48/64) |
| Body size | 16px base; 18–24px desktop; line-height ~1.5 |
| Heading line-height | ~1.15 (<= 1.25) |
| Pointer target | >= 24×24 CSS px minimum where exceptions do not apply; prefer ~44–48px touch |
| Input text / height | >= 16px; 32 / 40 / 48px by density |
| Field gaps | label -> field 8px; field -> helper 4px |
| Button padding | ~1em vertical / 2em horizontal, font >= 14px |
| Toast | auto-dismiss <= 5s; max 2 visible |
| Tooltip / table row | ~208px max width; row ~48px, 14px text |
| Avatar / shadow | 24 / 40 / 56px; shadow opacity <= ~0.15 |
| Focus ring | 2px solid, 2px offset, inherits radius |
| Motion | press feedback ≤160ms; micro-interactions ≤200ms; page transitions ≤500ms |
