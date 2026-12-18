# wireframe — Low-fidelity structure: copy-first typographic or grayscale blocks, states, annotations.

## Critical rules

- Choose one explicit output variant: **typographic wireframe** (real copy at
  true scale/proportion, no decoration, no final styling) or **structural
  grayscale wireframe** (grayscale + one primary accent only, proportional
  components, no detailed imagery, no final copy).
- Never drift into visual polish, detailed illustration, or final colour work;
  that is `ui`'s job after structure/copy approval.
- Every block names its job, content plan, priority, and next action. Every
  screen states its single goal and one primary CTA.
- Flag TBD content explicitly with an owner; never fill client work with lorem
  or invented proof.
- Annotate dynamic behavior, states, interactions, data sources, and responsive
  changes. Data regions cover empty, loading, populated, and error states.

## Intake

- Approved UX flow / page inventory; page purpose and success action.
- Content/copy inventory (what exists vs TBD); business goal and audience.
- Device targets (default 390px and 1280px); constraints.
- If the brief lacks a subject, propose one and state the assumption in the
  Design Read; ask at most one question if flow/page intent is ambiguous.

## Deliverable

- Flow/page map and purpose statement.
- Wireframes for desktop and mobile (390/1280) in the chosen variant.
- Copy blocks (real or clearly marked TBD), component inventory, annotations for
  states/data/interactions, and approval gate note.

## Procedure

1. One page at a time; restate its single goal and primary action.
2. Map the section sequence and page-flow connections before drawing blocks.
3. **Vertical Layout Gate:** treat layout skeletons as starting hypotheses, not
   mandatory formulas; match to client vertical/content:
   - Developer & technical tools: candidate 7-block structure in
     [../templates/developer.md](../templates/developer.md).
   - B2B SaaS: candidate 9-section structure in
     [../templates/saas.md](../templates/saas.md).
   - Retail/e-commerce: product hero, grid, cart drawer (never developer
     terminal blocks).
   - Services: problem, scope, case studies, consultation booking.
   - Local business/healthcare: location/hours, service menu, booking CTA.
4. Place blocks in the chosen variant:
   - **Typographic:** set real H1/subhead/proof/CTA and section copy at true
     relative size; show hierarchy with weight/space only.
   - **Grayscale:** boxes and labels with one primary + one accent; recognizable
     components (nav, hero, cards, table, form, modal) in realistic proportion.
   Follow the message path: user problem → credible mechanism → clear benefit →
   low-friction incentive → proof → action. Cut redundant kickers; test hero
   copy anti-patterns (vague slogans, "Get started" burden, filler vocabulary).
5. Annotate each block: purpose, content plan, priority (P0/P1/P2), behavior
   (click/hover/expand), heading hierarchy with approximate character counts,
   image aspect ratios, and data source (static/CMS/API).
6. Cover data-driven blocks in four states (empty, loading, populated, error)
   and specify responsive collapse order for mobile; show breakpoint variants
   where order changes meaning.
7. Flag TBD content explicitly and record open questions; get stakeholder
   approval before routing to `ui`.

## Mode-specific checks

- [ ] Chosen variant stated (typographic or grayscale); no detailed imagery,
      final colour, or hi-fi styling.
- [ ] Every block carries content plan, priority, and its screen's one primary
      action; no two competing primary CTAs.
- [ ] Recognizable components, realistic proportions, no random placeholder
      boxes; 8px spacing rhythm at block level; no colour-only hierarchy.
- [ ] Data blocks show empty/loading/populated/error; annotations cover behavior,
      interactions, and data sources.
- [ ] Responsive collapse order at 390/1280 noted; no accidental horizontal
      scroll in the mobile structure.
- [ ] Vertical skeleton match/adaptation recorded; template mismatch avoided.
- [ ] TBD content flagged (never lorem); approval gate recorded.
- [ ] Results recorded with `PASS / FAIL / NOT RUN / N/A`; no `PASS` without
      a receipt.

## Routing

- Approved structure → `ui` for visual design; copy only → `ux-writing`.
- Dense data/operations screens → `dashboard`; flow/IA rework → `ux`.
- Data-shape or analytics questions → `analytics` (reporting mode).
- Clickable validation after structure → `prototype`.

Anti-triggers: logo, final illustration, hi-fi styling, implementation code.

## Support refs

Load only the linked sections:

- `visual-foundations.md` §4 Spacing, §5 Layout, §7 Copy-first, §8 Imagery
- `interface-patterns.md` §1 States, §3 Navigation, §4 Cards/tables, §6 Mobile
- `evidence-protocol.md` §1 Status vocabulary
