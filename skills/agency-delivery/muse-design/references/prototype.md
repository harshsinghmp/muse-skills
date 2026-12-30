# prototype — Riskiest-visual-unknown-first clickable mock: fast test, locked/iterate/kill verdict.

Disposable by design. Answers one visual question ("does this flow read?") before hi-fi investment. Mock never becomes production markup.

## Critical rules

- Test exactly one riskiest visual unknown; the mock stays disposable, time-boxed, and never production markup.
- Real copy on the tested path; fake data is flagged; simulation is never real-device evidence (`PASS / FAIL / NOT RUN / N/A`).
- Build only on approved structure/direction; do not invent tokens or visual system inside a prototype.
- AI-assisted flow/prototype work uses `templates/prompt-library.md` (§3.2 flow/prototype, §8 design-request compiler) and `scripts/prompt-craft.ts compile`/`edit`: one-line purpose, REQUIRED DESIGN SYSTEM from the validated contract, numbered structure; targeted edits state location, style, behaviour, and `Only this change, preserve everything else.`; apply real-state and brand-system rules (real conditions/values stay, honest placeholders over invented data, anchor idea at variable intensity, utility restraint, reserved platform palette, per-sub-brand dominant hue and silhouette, wordmark fixed). Draft the editable flow first, keep every node under human review, trace node sources across tools, and never accept unedited output or skip flow review.

## Intake

- The single riskiest visual unknown, stated as one user question (e.g. "can first-time buyers find checkout in this layout?")
- Separate decider question: what must the decider approve or fund next, and what proof do they need?
- Approved structure (`wireframe`) and direction inputs (tokens, brand doc, or style tile) — prototype tests, never invents
- Real copy for the tested path; fake data flagged as fake
- Time-box in hours, agreed before building
- Applicability: web/interface prototype vs non-web mock; if non-web, record page-matrix `N/A` with reason. Web prototypes name required views (1440 reference, 390 mobile, 320 reflow, 768/1280/1920), mobile-first behavior, and available browser/device test tooling before building.

## Deliverable

Clickable mock of the tested path only (real copy, fake data; motion only if the question is motion), built with the 2027 web standard where web-rendered (intrinsic/fluid layout, responsive media, WCAG 2.2 AA states, no simulated preview passed off as real-device evidence), plus a verdict: **locked** (log tokens/patterns to the design system) → **iterate** (named changes, new time-box) → **kill** (discard, learnings captured), each with an adoption gate: who must fund or approve the next step and what proof they need (`N/A` with reason if no gate). Learnings captured before delete.

## Procedure

1. Name the one user question. Riskiest visual unknown first — everything else stays out of scope. Record the separate decider question and adoption signal if approval or funding is a gate.
2. Build the thinnest clickable mock that can answer it: real copy on the tested path, fake data clearly flagged, grayscale-or-tokens (no new visual invention). Motion only if the question is motion (choreography itself routes to `muse-animate`). Use fluid/intrinsic layout, `clamp()` type/spacing, `@media`/`@container` only where justified, responsive images with dimensions, and real keyboard/focus/error states.
3. Fast test with fresh eyes: 3-second gut check (what do you see? what is this for? where next?) + one task attempt on the tested path. Check at least 390, 320 reflow, 768, 1280, 1440, 1920 where tooling allows; record browser/device and mark unrun dynamic checks `NOT RUN` / `Not tested`, never pass simulation as real device. Note what happened, not what was said.
4. Verdict (each records who must fund or approve and what proof they need, or `N/A` with reason):
   - **Locked** → log surviving tokens/patterns to the design system, confirm decider/funding owner and required proof, hand the locked direction to engineering (`muse-webdev` prototype/spec/implement rebuilds from it — the mock is never production markup).
   - **Iterate** → name the changes, set a new time-box, name the decider and proof needed to re-test.
   - **Kill** → capture learnings, log whether any follow-up is funded, delete the mock.
5. Disposable rules (every run): `prototype-` naming for all mock files, time-boxed in hours, learnings captured before delete, mock never merges to production.

## Mode-specific checks

- [ ] Exactly one user/test question stated (separate from the decider question); riskiest visual unknown tested first.
- [ ] Real copy on the tested path; fake data flagged, never presented as real.
- [ ] Tested with fresh eyes: 3-second gut check + one task attempt recorded.
- [ ] User question and decider question are separate; adoption gate names who must fund/approve and what proof they need, or `N/A` with reason.
- [ ] Verdict issued: locked (tokens/patterns logged) / iterate (named changes + new time-box) / kill (learnings captured, mock deleted).
- [ ] No `prototype-` artifacts in production paths; production built from the locked direction, not the mock.
- [ ] Web prototype checks/claims use `PASS / FAIL / NOT RUN / N/A` plus evidence labels; real browser evidence or explicit `NOT RUN`; 2027 layout/accessibility/performance rules applied where applicable, non-web `N/A` with reason.
- [ ] AI-assisted flow/mock outputs record prompt formula, template/compile-or-edit receipt, REQUIRED DESIGN SYSTEM block, real-state/brand-system checks, named human reviewer, source-trace notes, and curation verdict (`PASS / REVISE / REJECT`); generated drafts are never treated as tested evidence.

## Routing

- Locked direction → `muse-webdev` (prototype/spec/implement modes) rebuilds from the locked direction.
- Tokens must be extracted from a live reference first → `muse-design` `scope` mode, then return here (never re-extract here).
- Structure questions → `wireframe`/`ux`; visual polish of approved UI → `ui`.
- Campaign copy/narrative → `muse-content` (`copy`/`launch`; frameworks as needed/suggested/asked); motion question tested here, production choreography built with `muse-animate`.

## Support refs

Load only the linked sections:

- `web-standards-2027.md` §1 Applicability/N/A, §2 Viewports, §3 Layout, §4 Fluid sizing, §6 Media, §7 Fixed-value flags, §8 Accessibility, §9 Performance, §10 QA/evidence
- `design-critic-2027.md` §5 Findings, §6 Labels, §7 Responsive checks
- `interface-patterns.md` §1 States, §2 Controls/forms, §5 Feedback, §6 Mobile, §7 Icons/affordances
- `visual-foundations.md` §5 Layout, §6 Elevation/effects/motion, §7 Copy-first
- `evidence-protocol.md` §1 Status vocabulary, §2 Baseline/receipts, §3 Read-only boundaries
- `decision-adoption.md` §1 Decision and stakeholder map, §4 Objection and evidence pack, §6 Adoption and follow-through
- `templates/state-matrix.md` for tested states and widths; `templates/decision-brief.md` when the test unlocks a funded decision; `templates/handoff-packet.md` for learnings and next-mode handoff; `templates/responsive-qa-checklist.md` for browser evidence; `templates/prompt-library.md` + `scripts/prompt-craft.ts` for AI-assisted flow/mock prompts and curation receipts
