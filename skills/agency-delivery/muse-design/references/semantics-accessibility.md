# semantics-accessibility — Shared semantic HTML, keyboard, and WCAG 2.2 AA contract

Non-routed support reference. Load only the linked section(s) a mode names in
its own `## Support refs` line; never load the whole file by default.

## 1. Semantic HTML contract

Use native elements according to their meaning, not as decoration:

- `header`, `nav`, `main`, `section`, `article`, `aside`, `footer` for page and
  content structure where they accurately describe regions.
- `figure` + `figcaption` for meaningful media; `form`, `fieldset`, `legend`
  for grouped controls; `button` for actions; `a` with `href` for navigation;
  `details` + `summary` for native disclosure.
- Use one `main` landmark per view; label repeated nav landmarks; keep `nav`
  for navigation, not every group of links.
- Maintain a logical heading hierarchy. Do not choose heading levels for size;
  style with CSS, not by skipping from `h1` to `h4`.
- Use tables for tabular data with headers and captions; use lists for repeated
  items; use `button` for actions and links for destinations.
- Prefer native controls before custom widgets; build custom widgets with
  correct role, state, name, and keyboard behavior only when native semantics
  are insufficient. Use the `popover` API and `inert` for non-modal overlays or
  background isolation where supported rather than hand-rolled focus traps.
- Never ship clickable generic containers when a semantic interactive element
  is appropriate. Do not use semantic HTML merely as decoration.

## 2. Landmarks, names, and ARIA

- Every interactive element needs an accessible name: visible label, or
  `aria-label`/`aria-labelledby` for icon-only controls.
- Associate form controls with persistent visible labels; do not use placeholder
  text as the only label.
- Use ARIA only to fill a real semantic gap; do not add redundant roles, invalid
  nesting, or ARIA that contradicts native behavior.
- Expose state and relationships: `aria-expanded`, `aria-pressed`,
  `aria-current`, `aria-selected`, `aria-invalid`, `aria-describedby`, and
  `aria-live` where appropriate.
- Provide a skip link to main content when repeated navigation precedes it.
- Use meaningful alt text for informative images; `alt=""` for decorative images
  that should be ignored; never repeat the caption verbatim.

## 3. Keyboard, focus, and interaction

- Every action must be usable by keyboard: logical tab order, visible
  `:focus-visible`, Enter/Space activation, Escape dismissal, arrow-key behavior
  for composite widgets, and no keyboard trap.
- Restore focus after dialogs/drawers; place initial focus deliberately; keep
  focus inside modal surfaces while open. Use native `<dialog>` where viable.
- Do not suppress focus outlines without an equivalent high-contrast indicator.
  The ring must remain visible against adjacent surfaces, including inside
  overflow-clipped or rounded components.
- Gate hover-only affordances to hover-capable pointers; touch and keyboard must
  expose the same actions. Menus, row actions, and tooltips cannot be the only
  route to critical information.
- Touch targets are at least 44×44 CSS px on touch surfaces where practical;
  WCAG 2.2 AA minimum target size is 24×24 CSS px with spacing exceptions. Use
  at least 40px in dense desktop controls and document any deliberate
  exception.
- Support zoom and text scaling: reflow at 320 CSS px without loss of content,
  check 200% zoom and enlarged text, and avoid fixed-height text containers.

## 4. Forms, feedback, images, and media

- Use persistent labels, helper text, and fieldset/legend for related controls.
  Add appropriate `autocomplete` tokens, `inputmode`, and `enterkeyhint` for
  mobile/data entry.
- Validate inline on blur where appropriate; explain what failed, why if known,
  and how to fix it. Preserve user input. Prefer `:user-invalid`/`:user-valid`
  for post-interaction styling rather than punishing untouched fields.
- Provide an error summary linked to affected fields; connect errors with
  `aria-describedby` and set `aria-invalid` on invalid controls.
- Success, loading, warning, and error states must be announced when they
  materially change the experience; never rely on colour alone.
- Use `role="alert"` sparingly; prefer polite live regions for non-urgent status.
- Provide captions/transcripts for meaningful audio/video and text alternatives
  for charts and complex visuals (summary plus data table where decisions need
  precision).
- Respect `prefers-reduced-motion`, `prefers-contrast`, forced-colors mode, and
  user font-size settings; ensure focus indicators remain visible in high
  contrast modes.

## 5. Verification and receipts

- Target WCAG 2.2 AA: 4.5:1 normal text, 3:1 large text, 3:1 non-text
  controls/focus boundaries; no colour-only meaning.
- Test keyboard path, focus order/return, zoom/reflow, text spacing, reduced
  motion, form errors, and accessible names. Automated checks supplement, never
  replace, manual/tool-based observation.
- Every check uses `PASS / FAIL / NOT RUN / N/A` with a receipt (command,
  measured value, screenshot path, or named manual verification).
- Mark browser or assistive-technology probes `NOT RUN` with the reason when
  tooling is unavailable; never claim an accessibility pass from a screenshot
  alone or from an unrun check.
