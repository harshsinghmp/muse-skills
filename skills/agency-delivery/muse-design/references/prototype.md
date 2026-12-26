# prototype — Riskiest-visual-unknown-first clickable mock: fast test, locked/iterate/kill verdict.

Disposable by design. Answers one visual question ("does this flow read?") before hi-fi investment. Mock never becomes production markup.

## Intake

- The single riskiest visual unknown, stated as one user question (e.g. "can first-time buyers find checkout in this layout?")
- Separate decider question: what must the decider approve or fund next, and what proof do they need?
- Approved structure (`wireframe`) and direction inputs (tokens, brand doc, or style tile) — prototype tests, never invents
- Real copy for the tested path; fake data flagged as fake
- Time-box in hours, agreed before building

## Deliverable

Clickable mock of the tested path only (real copy, fake data; motion only if the question is motion), plus a verdict: **locked** (log tokens/patterns to the design system) → **iterate** (named changes, new time-box) → **kill** (discard, learnings captured), each with an adoption gate: who must fund or approve the next step and what proof they need (`N/A` with reason if no gate). Learnings captured before delete.

## Procedure

1. Name the one user question. Riskiest visual unknown first — everything else stays out of scope. Record the separate decider question and adoption signal if approval or funding is a gate.
2. Build the thinnest clickable mock that can answer it: real copy on the tested path, fake data clearly flagged, grayscale-or-tokens (no new visual invention). Motion only if the question is motion (choreography itself routes to `animate`).
3. Fast test with fresh eyes: 3-second gut check (what do you see? what is this for? where next?) + one task attempt on the tested path. Note what happened, not what was said.
4. Verdict (each records who must fund or approve and what proof they need, or `N/A` with reason):
   - **Locked** → log surviving tokens/patterns to the design system, confirm decider/funding owner and required proof, hand the locked direction to engineering (`webdev` prototype/spec/implement rebuilds from it — the mock is never production markup).
   - **Iterate** → name the changes, set a new time-box, name the decider and proof needed to re-test.
   - **Kill** → capture learnings, log whether any follow-up is funded, delete the mock.
5. Disposable rules (every run): `prototype-` naming for all mock files, time-boxed in hours, learnings captured before delete, mock never merges to production.

## Quality gate

- [ ] Exactly one user/test question stated (separate from the decider question); riskiest visual unknown tested first.
- [ ] Real copy on the tested path; fake data flagged, never presented as real.
- [ ] Tested with fresh eyes: 3-second gut check + one task attempt recorded.
- [ ] User question and decider question are separate; adoption gate names who must fund/approve and what proof they need, or `N/A` with reason.
- [ ] Verdict issued: locked (tokens/patterns logged) / iterate (named changes + new time-box) / kill (learnings captured, mock deleted).
- [ ] No `prototype-` artifacts in production paths; production built from the locked direction, not the mock.

## Routing

- Locked direction → `webdev` (prototype/spec/implement modes) rebuilds from the locked direction.
- Tokens must be extracted from a live reference first → `design`, then return here (never re-extract here).
- Structure questions → `wireframe`/`ux`; visual polish of approved UI → `ui`; motion choreography → `animate`.

## Support refs

Load only the linked sections:

- `interface-patterns.md` §1 States, §2 Controls/forms, §5 Feedback, §6 Mobile, §7 Icons/affordances
- `visual-foundations.md` §5 Layout, §6 Elevation/effects/motion, §7 Copy-first
- `evidence-protocol.md` §1 Status vocabulary, §2 Baseline/receipts, §3 Read-only boundaries
- `decision-adoption.md` §1 Decision and stakeholder map, §4 Objection and evidence pack, §6 Adoption and follow-through
- `templates/state-matrix.md` for tested states and widths; `templates/decision-brief.md` when the test unlocks a funded decision; `templates/handoff-packet.md` for learnings and next-mode handoff

## Sources

pocock prototype-UI branch (to-spec/prototype/incremental program: disposable mock before build); hallmark study-verb/direction-lock patterns (enrich, not duplicate); deepen (design-quality bar for the locked direction); design (token-extraction DNA — referenced, never duplicated here). When a cited source conflicts with a default above, the source wins — record the override and why.
