# UI cleanup workflow

Use this walkthrough when an existing interface needs visual cleanup: inconsistent spacing, token drift, border clutter, weak hierarchy, clashing states, or unresolved design-audit findings. This is a **visual-only refactor** in `muse-refactor` `ui` mode. It consumes `muse-design` evidence and never adds features, rewrites behavior, or invents a new design direction.

## 1. Route and boundary

- Trigger phrases: "clean up this UI", "UI cleanup", "apply this design audit", "tidy this interface without redesigning", "fix spacing and tokens".
- In scope: token/spacing/type/color/border/elevation cleanup, 5-state visual parity, responsive polish that preserves behavior.
- Out of scope: new features, copy rewrites, brand direction changes, navigation changes, motion redesign, or data-flow changes — route those to `muse-design`, `muse-webdev`, or a feature PR.
- Design decisions and fresh audits stay with `muse-design` (`ui`, `audit`); post-cleanup visual re-test routes back to `audit` with the kept report updated append-only.

## 2. Inputs and authority

1. Read the project's design contract at `.agents/brand/design-contract.json` when present and validate it with `bun skills/agency-delivery/muse-design/scripts/design-contract.ts validate <contract>`.
2. Read the latest kept audit report at `.agents/audits/<artifact>-audit.md`; copy finding IDs and severities, never overwrite the report. Where no report exists, list the cleanup target and mark the `audit-findings` check `N/A` with a reason.
3. Read the project's taste controls (`Bans`, `Keep`, `Off`). Every `Keep` item is protected: record its evidence and keep it intact. Accessibility and safety outrank `Keep`; `Keep` outranks project tokens and generic house style.
4. If the contract is missing or fails validation, stop and route to `branding`/`scope`; do not clean up against guessed tokens.

## 3. Baseline before touching code

Capture before evidence at the required views — `1440`, `390`, and `320` mandatory, plus `768`, `1280`, and `1920` when the page is claimed responsive. Record a receipt for each view:

- screenshot or recording path and the exact route/state shown;
- tell-scan result: `bun skills/agency-delivery/muse-design/scripts/tell-scan.ts check <file-or-dir>`;
- contrast readings for any color change: `bun skills/design-interface/muse-refactor/scripts/check-contrast.ts "<fg>" "<bg>"`;
- scroll/motion receipt when the page uses reveals, sticky elements, or scroll-driven motion (`muse-design/scripts/rendered-motion.ts check`);
- if a view or check was not captured, record `NOT RUN` with a reason instead of implying a pass.

## 4. Cleanup order

Work in small, revertable steps; never mix a behavior change into a cleanup diff:

1. **Contract validation** — confirm the contract passes before edits and record the receipt.
2. **Map findings to steps** — every step names its audit finding ID (or `manual` with a reason) and the visual change it makes.
3. **Strip color to grayscale** — confirm hierarchy, spacing, and contrast survive without hue.
4. **Align spacing and tokens** — replace ad-hoc margins, paddings, radii, and shadows with named contract tokens; introduce no inline literals.
5. **Remove border and box clutter** — delete redundant dividers and containers; rely on space and surface contrast.
6. **Tighten type hierarchy** — enforce the contract's typography roles and scale; do not invent a new typeface direction.
7. **Enforce the 5-state gate** — default, hover, focus-visible, active/pressed, disabled; loading/empty/error/success where the component already declares them.
8. **Responsive pass** — keep container-first layouts, 320 reflow, 200% zoom, safe areas, and logical properties; preserve `Keep` items at every view.
9. **Re-run evidence** — capture after evidence at the same views; run `design-contract.ts diff <before> <after>` when contract/token files changed and block on any regression.

## 5. Contract diff, tell-scan, and rendered checks

- **Token/contract diff**: `bun skills/agency-delivery/muse-design/scripts/design-contract.ts diff <before.json> <after.json>`; any new validation error, token/section removal, or contrast drop is `FAIL`.
- **Tell-scan after**: rerun `tell-scan.ts check <file-or-dir>`; keep the output as a receipt. Text tells are heuristic `Inferred` signals for human confirmation, never visual proof.
- **Rendered motion**: any scroll, sticky, reveal, or motion touch uses `muse-design/templates/scroll-motion.md` and `rendered-motion.ts check`; motion-gated content or scroll-jacking is blocking.
- **Honest labels**: every check uses `PASS / FAIL / NOT RUN / N/A` and `Verified / Not tested / Inferred / Blocked`; browser rendering, screen readers, real-device CWV, and visual judgment stay `NOT RUN` unless a named human records receipts.
- **Findings**: report regressions in six fields — ID, severity, location/selector, evidence/impact, fix, and re-test route.

## 6. Cleanup plan JSON and validator

Write a cleanup plan (keep it with the working notes or in `.agents/artifacts/`) and validate it offline:

```bash
bun skills/design-interface/muse-refactor/scripts/cleanup-plan.ts check cleanup-plan.json [--json] [--strict] [--out <file>]
```

```json
{
  "title": "Account settings cleanup",
  "artifact": "src/pages/account.astro",
  "scope": "visual-cleanup",
  "verifier": "Name or role",
  "baseline": {
    "views": ["1440", "390", "320", "768", "1280", "1920"],
    "evidence": ["before/account-1440.png", "before/account-390.png"],
    "testDate": "2026-12-26"
  },
  "contract": {
    "path": ".agents/brand/design-contract.json",
    "validation": "PASS",
    "receipt": "design-contract.ts validate: PASS (6/6 contrast pairs)"
  },
  "audit": {
    "report": ".agents/audits/account-settings-audit.md",
    "findingIds": ["VIS-02", "A11Y-01"]
  },
  "keep": [{ "item": "Dense data table", "evidence": "component:AccountTable", "preserved": true }],
  "steps": [
    {
      "id": "S1",
      "finding": "VIS-02",
      "change": "Replace ad-hoc card radii with token radius",
      "behaviorChange": false,
      "contractDiff": "PASS",
      "evidence": "after/account-1440.png"
    }
  ],
  "after": {
    "views": ["1440", "390", "320", "768", "1280", "1920"],
    "evidence": ["after/account-1440.png", "after/account-390.png"],
    "testDate": "2026-12-26"
  },
  "tellScan": { "before": "REVIEW", "after": "PASS", "receipt": "tell-scan: SLOP-05 cleared" }
}
```

Required checks: baseline evidence, required views, contract validation, audit findings, `Keep` protection, visual-only scope, contract diff, tell-scan receipt, after evidence, and the tool boundary. The validator always reports the tool boundary `NOT RUN` and exits 1 on `FAIL` (and on `NOT RUN` with `--strict`).

## 7. Quality gate

- [ ] Contract validated before edits; diff shows no regression after.
- [ ] Baseline and after evidence exist at 1440, 390, and 320 (plus any other claimed views).
- [ ] Every step maps to an audit finding or justified `manual` step and changes no behavior.
- [ ] `Keep` items are intact with evidence; taste controls honored.
- [ ] Tell-scan and contrast receipts recorded; unrun rendered/a11y/CWV checks labeled `NOT RUN` with reasons.
- [ ] `cleanup-plan.ts check` verdict is `PASS` (or `NOT RUN` items explicitly accepted by a named human).

## 8. Handoff

- Route behavior/code fixes to `muse-webdev` or a separate feature PR.
- Route fresh visual audit or design decisions to `muse-design` `audit`/`ui`.
- Hand the validated plan, contract diff, and after evidence to `muse-qa-launch` for release-gate acceptance.
