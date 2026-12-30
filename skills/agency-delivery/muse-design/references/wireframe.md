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
- Web/interface wireframes use the 2027 standard from the start: mobile-first,
  1440×900 desktop reference, mandatory 390 mobile and 320 reflow, required QA
  views 1440/390/320/768/1280/1920, content-driven breakpoints/container
  queries, intrinsic Grid/Flexbox layout, and intentional mobile structure
  (not a shrunken desktop).
- AI-assisted structure/copy uses `templates/prompt-library.md` (§3.2
  flow/prototype, §8 design-request compiler) and `scripts/prompt-craft.ts
  compile`/`edit`: one-line purpose, REQUIRED DESIGN SYSTEM block from the
  validated contract, numbered structure; targeted edits state location, style,
  behaviour, and `Only this change, preserve everything else.`; apply the
  real-state rule (real conditions/values stay, honest placeholders over
  invented data, one deliberate direction and focal moment) and brand-system
  guidance (anchor idea at variable intensity, utility restraint, reserved
  platform palette, per-sub-brand dominant hue and silhouette, wordmark fixed).
  Review
  generated flows and copy with the human curator before layout; never accept
  unedited output or placeholder copy. Default to WCAG 2.2 AA semantic
  structure, contrast, keyboard/focus, and target/zoom rules. For non-web
  artifacts (logo, deck slide, social export), mark the page matrix `N/A` with
  reason and apply only relevant rules.

## Intake

- Approved UX flow / page inventory; page purpose and success action.
- Content/copy inventory (what exists vs TBD); business goal and audience.
- Device/viewport targets (default 1440×900 desktop reference, mandatory 390
  mobile, 320 reflow, 1280 compact-laptop test, optional 1024 tablet; test
  widths 320/360/390/430/480/640/768/900/1024/1280/1440/1920/2560/3440 are not
  forced breakpoints); constraints and applicability (`N/A` reason if non-web).
- If the brief lacks a subject, propose one and state the assumption in the
  Design Read; ask at most one question if flow/page intent is ambiguous.

## Deliverable

- Flow/page map and purpose statement.
- Wireframes for required views (desktop reference, mobile 390, 320 reflow,
  plus 768/1280/1920) in the chosen variant, with intentional mobile layout.
- Copy blocks (real or clearly marked TBD), component inventory, annotations for
  states/data/interactions, responsive collapse/container behavior, fixed-px
  exceptions with reasons, and approval gate note.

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
   image aspect ratios and `srcset`/`sizes` intent where web, and data source
   (static/CMS/API).
6. Cover data-driven blocks in four states (empty, loading, populated, error)
   and specify mobile-first responsive collapse order; annotate content-driven
   `@media`/`@container` changes and where 320 reflow changes order/meaning.
7. Flag TBD content explicitly and record open questions; get stakeholder
   approval before routing to `ui`. Record checks as `PASS / FAIL / NOT RUN / N/A`
   with evidence labels and mark non-web matrix checks `N/A` with reason.

## Mode-specific checks

- [ ] Chosen variant stated (typographic or grayscale); no detailed imagery,
      final colour, or hi-fi styling.
- [ ] Every block carries content plan, priority, and its screen's one primary
      action; no two competing primary CTAs.
- [ ] Recognizable components, realistic proportions, no random placeholder
      boxes; 8px spacing rhythm at block level; no colour-only hierarchy.
- [ ] Data blocks show empty/loading/populated/error; annotations cover behavior,
      interactions, and data sources.
- [ ] Responsive collapse/container order at 1440/390/320/768/1280/1920 noted
      (full matrix where appropriate); mobile structure is intentional, with
      no accidental horizontal scroll and no fixed-px exception gap.
- [ ] Vertical skeleton match/adaptation recorded; template mismatch avoided.
- [ ] TBD content flagged (never lorem); approval gate recorded.
- [ ] Results recorded with `PASS / FAIL / NOT RUN / N/A` and evidence labels;
      no `PASS` without a receipt; non-web `N/A` includes reason.
- [ ] AI-assisted flow/copy reviewed by a named human curator; prompt formula,
      template, and `PASS / REVISE / REJECT` curation verdict recorded when used.

## Routing

- Approved structure → `ui` for visual design; in-product copy only → `ux-writing`; campaign narrative/offer → `muse-content` (`copy`, `launch`; frameworks as needed/suggested/asked).
- Motion/scroll behavior exploration → `muse-animate` (`find`/audit early); no animation is valid.
- Dense data/operations screens → `dashboard`; flow/IA rework → `ux`.
- Data-shape or analytics questions → `analytics` (reporting mode).
- Clickable validation after structure → `prototype`.

Anti-triggers: logo, final illustration, hi-fi styling, implementation code.

## Support refs

Load only the linked sections:

- `web-standards-2027.md` §1 Applicability/N/A, §2 Viewports, §3 Layout, §4 Fluid sizing, §5 Safe areas, §6 Media, §7 Fixed-value flags, §8 Accessibility, §10 QA/evidence
- `design-critic-2027.md` §5 Findings, §7 Responsive checks
- `visual-foundations.md` §4 Spacing, §5 Layout, §7 Copy-first, §8 Imagery
- `interface-patterns.md` §1 States, §3 Navigation, §4 Cards/tables, §6 Mobile
- `evidence-protocol.md` §1 Status vocabulary, §2 Baseline/receipts
- `templates/prompt-library.md` + `scripts/prompt-craft.ts` for AI-assisted flow/copy prompts and curation receipts
