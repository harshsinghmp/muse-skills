# ui — Design interfaces: layout, hierarchy, tokens, states, and copy-first specs.

## Critical rules

- Copy-first typographic framing before visuals: draft the real H1, subhead,
  proof, CTA, and key labels before choosing type/colour/imagery. No lorem in
  final output.
- Existing brand tokens/doc win over skill defaults. If project code exists, read
  its tokens, fonts, spacing, motion stance, and framework before asking
  anything; preserve what exists and state any introduction.
- One clear primary action per screen; destructive actions are separate. One
  strong effect maximum; every effect must clarify hierarchy or meaning.
- All applicable component states are named (default, hover, focus-visible,
  active, disabled, loading, empty, success, error); async or data components
  include loading, empty, and error. All text pairs pass AA contrast.
- Layout is specified at **390px and 1280px** (plus 320px minimum reflow); no
  hover-only affordances, no unintended horizontal scroll, 44×44px touch targets.
- Clients' existing design system or brand-specific deliberate choice overrides
  a default; record the rationale and evidence.

## Intake

- Page inventory and each page's single business goal; primary conversion/action.
- Decision owner, decider/approvers and actual approval path (mark
  `ASSUMED`/`UNKNOWN` when unstated); adoption signal.
- Audience and primary device/context (mobile-first if unknown).
- Brand tokens or brand doc (mandatory if the client has one); approved
  references/mood; existing stack and component library.
- Copy readiness (real copy available or draft), required states, constraints.
- Visitor lens: Persuade + Experience (marketing) vs Operate + Read (product) —
  changes what counts as crowded and what must be visible first.
- One-line Design Read before generating: page kind + audience + context +
  intended direction; if the brief lacks a subject, propose one and design to it.
  Ask at most one question only if the wrong answer changes the whole output.

## Deliverable

Per-screen design spec: design read + assumptions; final artifact or style
tile; tokens (OKLCH/hex + semantic roles); layout/grid; component inventory with
states; responsive rules at 390/1280; copy deck; accessibility notes; and a
checks table with receipts (`PASS / FAIL / NOT RUN / N/A`).

## Procedure

1. **Copy-first.** Write/confirm real headline, subhead, proof, CTA, and section
   labels; test the hero for relevance and first-impression trust. If no key
   visual strengthens the claim, use a copy-led variant.
2. **Direction.** When exploring, produce 2–3 ownable style tiles; when
   executing an approved direction, produce one. Each names its typographic
   idea, colour roles, imagery relevance, and one signature move. Avoid default
   font/weight/tracking/gradient combos. At high-stakes direction gates, add a
   one-slide rationale pack (recommendation, alternative, tradeoff, proof) and
   an ally/pre-wire note before the formal review.
3. **Grid and spacing.** Set the 4px/8px scale before blocks; inter-group gap at
   least 2× intra-group gap. Prefer space, then surface shift, then dividers.
4. **Type hierarchy.** Display + text family (≤2 families), modular scale,
   body 16px base (18–24px desktop), line-height ~1.5 body / ~1.15 headings,
   measure 60–75ch, balanced headings, real glyph punctuation, tabular numerals.
5. **Colour roles.** primary/action/neutral/semantic tokens; check AA contrast
   for every text pair; one theme per page, dark mode as a verified value swap;
   60/30/10 weight; never colour alone as meaning.
6. **Layout blocks and vertical gate.** Block header → hero → proof → features →
   CTA → footer as the job requires.
   **Vertical Template Matching Gate (Mandatory):** check the client vertical
   before selecting any layout skeleton:
   - Developer & technical tools: candidate skeleton [../templates/developer.md](../templates/developer.md).
   - B2B SaaS (business/operations): candidate skeleton [../templates/saas.md](../templates/saas.md).
   - E-commerce & retail: route to `webdev:ecommerce` (lifestyle hero, product
     catalog/grid, variant selector, cart, reviews).
   - Professional services/agencies: service lead-gen flow (problem diagnosis,
     deliverable scope, case-study proof, booking CTA).
   - Local business/healthcare: local lead-gen flow (location/hours, phone or
     booking CTA, service menu, verified testimonials).
   - **Template Mismatch Prohibition:** never apply `developer.md` terminal
     install boxes, code snippets, or architecture diagrams to retail, services,
     local business, or non-technical SaaS. Templates are starting hypotheses;
     adapt or discard when copy-first evidence points elsewhere.
   Hero H1 stays ≤3 lines in a wide container; keep one focal message and one
   primary CTA. Interlocking grids carry no dead cells.
7. **Components and states.** Spec every component with its state list, state
   precedence (disabled > loading > active > focus > hover > default), action
   naming consistency, keyboard operation, focus-visible ring, and touch targets.
   Forms include persistent labels, helper text, and specific error text.
8. **Responsive and accessibility.** Define collapse order at 390/1280 and
   320→1920 reflow; check touch targets, zoom to 200%, reduced motion, alt text
   strategy, semantic landmarks, heading order, and focus order. Do not rely on
   hover for touch.
9. **Spec package and gate.** Emit the design spec + tokens + copy deck +
   checks table; hand off to engineering, or to `refactor-ui`/`muse-webdev` for
   code changes.

## Mode-specific checks

- [ ] Copy-first brief and real copy present; hero relevance and primary action
      clear in 3–5 seconds; no lorem or filler vocabulary in final.
- [ ] Decision owner, decider/approvers and pre-wire status recorded (or
      `N/A` with reason when solo or no approval gate); high-stakes direction
      includes a one-slide rationale pack (recommendation, alternative,
      tradeoff, proof).
- [ ] Hierarchy readable at arm's length: one primary action per screen, one
      clear focal point, no unresolved "does it help?" element.
- [ ] All text pairs AA contrast (4.5:1 body / 3:1 large) measured; no
      colour-only state signalling.
- [ ] Spacing/type/radius come from the stated scale; ≤2 type families;
      tracking/weights deliberate.
- [ ] Every interactive component has all applicable states; keyboard path and
      `:focus-visible` specified; 44×44px touch targets.
- [ ] Responsive specs at 390/1280 (plus 320 reflow) with no unintended
      horizontal scroll and no hover-only affordances.
- [ ] Reduced motion honored; theme parity holds in light and dark; semantic
      landmarks and labels specified.
- [ ] Vertical template match/adaptation recorded (if a skeleton is used);
      template mismatch prohibited.
- [ ] Checks table includes receipts; unrun browser/a11y checks marked `NOT RUN`.

## Routing

- Existing UI verdict/score/polish/drift triage → `refactor-ui`.
- Extracting tokens from a screenshot/live reference → `scope` first, then return.
- Dense data dashboards/admin consoles → `dashboard`.
- In-product copy as the main job → `ux-writing`; marketing copy → `muse-content:copy`.
- Structure-first wireframes → `wireframe`; clickable validation → `prototype`.
- Motion choreography execution → `animate` (this mode notes intent only).
- AI assistant/agent UI states → `ux` (AI-product sub-workflow).

## Support refs

Load only the linked sections:

- `visual-foundations.md` §2 Colour, §3 Typography, §4 Spacing, §5 Layout, §7
  Copy-first, §8 Imagery
- `interface-patterns.md` §1 States, §2 Controls/forms, §4 Cards/tables, §6
  Mobile, §8 Charts
- `evidence-protocol.md` §1 Status vocabulary, §2 Baseline/receipts
- `decision-adoption.md` §1 Decision and stakeholder map, §4 Objection and evidence pack, §5 Pre-wire and meeting plan; `templates/decision-brief.md` for high-stakes direction gates
