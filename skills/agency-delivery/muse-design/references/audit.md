# audit — Measured design QA: evidence probes, severity-routed findings, ship verdict.

## When to Use

- **Design QA / pre-handoff audit**: score a page, screen, component, or flow
  against layout, typography, contrast, states, interaction, copy, and
  responsive integrity before handoff.
- **Design-system adherence**: verify an implementation actually uses the
  declared tokens/scales and that design and code agree state by state.
- **Accessibility/responsive check**: probe keyboard, focus, contrast, zoom,
  targets, and reflow at 390px and 1280px.
- **Vague "fix our design system" ask**: start read-only audit or ask one
  clarifying question; never auto-start migration.

## Intake and scope

- Named screen/flow/prototype/build; otherwise changed screens, otherwise top
  5 routes. Record what is out of scope.
- Set baseline widths **390px and 1280px**; ignore stale baselines.
- Read-only mode: writes blocked; do not edit source, tokens, or baseline.
- Record the project lint/check command and exit code; capture fresh navigation
  per width and any available browser/observation tool. No browser → mark
  browser-dependent probes `NOT RUN` with the reason.

## Checklist and probes

Run these probes and mark each `PASS / FAIL / NOT RUN / N/A` with a receipt
(command, measured value, screenshot path, or manual observation):

- Layout/spacing rhythm: 4/8px scale, proximity, alignment, no clipped/overflowing
  content, one focal hierarchy.
- Typography/hierarchy: stepped scale, ≤2 families, deliberate weights/tracking,
  60–75ch measure, no orphan/clipped text.
- Colour/contrast: measured text pairs ≥4.5:1 body / ≥3:1 large; no colour-only
  state or meaning cues.
- Copy clarity: specific message/action, real copy, error cause+fix, empty-state
  guidance, consistent action naming, no filler vocabulary.
- State completeness: default, hover, focus-visible, active, disabled, loading,
  empty, success, error, plus partial/stale where async.
- Navigation/keyboard: logical focus order, visible focus ring, no trap,
  Enter/Space/Escape on custom controls, focus return after overlays.
- Forms: persistent labels, helper text, specific inline errors, autocomplete
  hints, error summary association.
- Accessibility: semantic landmarks/headings, accessible names, alt text,
  reduced-motion, zoom to 200%, targets ≥44px mobile / ≥40px dense desktop.
- Responsiveness: 390/1280 layouts, 320→1920 reflow, no unintended horizontal
  scroll, safe areas, no hover-only affordances.
- Performance signals: loading feedback after ~300ms, visible state changes,
  reduced-motion behavior; state which probes need a throttled tab or tool.
- Component consistency: state/action names, radius/elevation, icon family and
  stroke weight, token usage vs raw values.
- Imagery relevance: key visual connects to the claim/context; no irrelevant
  decorative filler or broken aspect ratio.
- Originality/slop check: default gradient-highlight second headline line,
  default font/weight/tracking stack, generic blobs/isometric fields, three
  equal icon+text cards, dark-mesh hero, fake-looking numbers, unconvincing
  stock/generated imagery. Do not ban a font by name; flag the pattern/rationale.

Also run the first-impression 3–5 second check (what is it / is it for me /
what is next), a heuristic pass before testing, and the quick pass:
goal → simplest flow → spacing/component system → states/cleanup → test with
someone else.

## Severity and verdict

| Severity | Meaning | Route to |
|:---|:---|:---|
| **blocking** | prevents task completion, fails accessibility/contrast, breaks at 390/1280, data loss risk | fix before ship; `ui`/`wireframe`/`prototype` or `muse-webdev` |
| **should-fix** | weak hierarchy, missing non-critical state, copy clarity, inconsistent tokens | next iteration; owning mode |
| **note** | minor polish/observation with low impact | backlog/optional |
| **dismissed** | taste-only or unsupported by evidence; record why | none |

- Start with a first-line answer and a ship verdict (`Ready to ship: yes/no`
  with the top evidence). No "ready to ship" while a blocking finding or a
  required unrun probe remains unresolved.
- Every finding cites a rule/check id or measured observation and a concrete
  location; drop taste-only findings (no "I don't like blue").
- Never claim responsiveness or screen-reader pass from a screenshot alone;
  mark unexecuted manual/tool probes `NOT RUN`.
- Distinguish quality defects from deliberate brand choices; a brand-approved
  deliberate choice is only a finding if it harms comprehension or access.

## Deliverable

First-line answer; ship verdict; scope; baseline/probe receipts; findings table
(severity, location, evidence/rule, route); dismissed items with reasons; edge
cases not shown; open questions; top next actions. Use
`templates/handoff-packet.md` for the deliverables/evidence boundary and the
checks/receipt table in `evidence-protocol.md` §6.

## Sources

Internal agency design standards and measured checks only; no external source
attribution is claimed. The canonical audit-mode spec is
`skills/references/audit-mode-guidance.md` (severity classes, remediation
actions, companion routing).

## Support refs

Load only the linked sections:

- `evidence-protocol.md` §1 Status vocabulary, §2 Baseline/receipts, §3
  Read-only boundaries, §4 Negative tests, §6 Receipt table
- `visual-foundations.md` §2 Colour, §3 Typography, §4 Spacing, §5 Layout, §6
  Elevation/effects, §8 Imagery
- `interface-patterns.md` §1 States, §2 Controls/forms, §4 Tables/lists, §5
  Feedback, §6 Mobile, §8 Charts
- `visual-foundations.md` §9 Styleguide checklist for system-adherence findings
