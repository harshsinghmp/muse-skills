# Design contract usage workbook

Use this walkthrough in `frontend`, `implement`, `accessibility`, and `audit` when a project ships a `muse-design` contract (`.agents/brand/design-contract.json`). The contract is the authority for tokens, typography, components, accessibility, and governance; this workflow proves the build consumed it instead of inventing parallel values.

## 1. Route and boundary

- Trigger phrases: "build this from the design contract", "use our design tokens", "implement this design system", "wire the contract into the app".
- In scope: validate and export the contract, bind components to named tokens, record view evidence, and diff the contract before shipping.
- Out of scope: changing the design direction, approving contract revisions, or running visual judgment. Route design decisions to `muse-design`; route visual-only cleanup to `muse-refactor` (`templates/ui-cleanup.md`).
- If the project has no contract, do not invent one in `webdev`: route to `muse-design` (`ui` or `brand`) and resume once the contract validates.

## 2. Inputs and authority

1. Read `.agents/brand/design-contract.json` and any `Keep`/`Bans` controls from project notes. Accessibility and safety outrank `Keep`, `Keep` outranks tokens, tokens outrank house defaults.
2. Read the latest kept audit report at `.agents/audits/<artifact>-audit.md` when present; copy finding IDs and do not overwrite it.
3. Detect the stack first (manifest, router, styling system, two or three representative components). Existing repo patterns and installed packages win.
4. Stop if the contract is missing or fails validation; do not build against guessed values.

## 3. Validate and export tokens before styling

Run these from the repo root and record receipts verbatim:

```bash
# 1. Validate the contract (schema, sections, tokens, contrast pairs)
bun skills/agency-delivery/muse-design/scripts/design-contract.ts validate .agents/brand/design-contract.json

# 2. Export tokens in the project's styling shape (tailwind or dtcg)
bun skills/agency-delivery/muse-design/scripts/design-contract.ts export .agents/brand/design-contract.json --format tailwind --out src/styles/tokens.css

# 3. When the contract itself changed, diff approved vs proposed and block regressions
bun skills/agency-delivery/muse-design/scripts/design-contract.ts diff before-contract.json .agents/brand/design-contract.json
```

- A `FAIL` validation blocks all styling work. A contrast-pair `FAIL`, removed token/section, or new validation error in `diff` is a `FAIL` and routes to `muse-design`.
- Do not edit the contract inside a feature PR unless the design decision is approved; if it changes, keep the before copy for the diff receipt.
- Reuse the project's token pipeline (Tailwind theme, CSS custom properties, DTCG JSON). Never add a dependency just to carry tokens.

## 4. Bind components to named tokens

- Every visual value references a named contract token (`color.primary`, `space.md`, `radius.md`, `typography.size.body`, `shadow.sm`, `motion.duration-fast`) through the token layer. No raw hex, px radius, spacing literal, or ad-hoc font stack in components.
- A value outside the contract scale needs a declared escape hatch with `role` and `reason`, approved as a named token rather than inlined. Record it in the usage receipt as `escapeHatch: { role, reason }`; unapproved literals are `FAIL`.
- Honor `Keep` items with evidence; route any conflict with accessibility or the contract to `muse-design`.
- Build in the existing component registry/patterns; no parallel button/card/input implementations. States (loading, empty, error, success, disabled, focus-visible) use contract tokens too.
- Follow the frontend rules while building: static first frame, container-first responsive layouts, logical properties for RTL, safe-area insets, 24x24 minimum (44–48 preferred) targets, and 5-state coverage.

## 5. Contract diff and change control

- If the contract did not change this build, record `diff.status = "UNCHANGED"` with a receipt (`design-contract.ts diff` output or "contract files unchanged in diff").
- If the contract changed, run `design-contract.ts diff <before> <after>` after the change and record `PASS` with the receipt. Any `FAIL` (contrast drop, removed token/section, new error) blocks the build and routes to `muse-design`; do not ship a silent contract change.
- Contract changes are branched from the approved version with governance noted by `muse-design`; webdev implements, it does not ratify.

## 6. Usage receipt JSON and validator

Write a build receipt (working notes or `.agents/artifacts/`) and validate it offline:

```bash
bun skills/agency-delivery/muse-webdev/scripts/contract-usage.ts check usage.json [--json] [--strict] [--out <file>]
```

```json
{
  "title": "Pricing page build",
  "artifact": "src/pages/pricing.astro",
  "scope": "web-build",
  "verifier": "Frontend engineer",
  "testDate": "2026-12-26",
  "contract": {
    "path": ".agents/brand/design-contract.json",
    "schema": "muse-design-contract/1",
    "validation": "PASS",
    "receipt": "design-contract.ts validate: PASS (0 errors, 0 warnings; 6/6 contrast pairs)",
    "export": {
      "format": "tailwind",
      "status": "PASS",
      "receipt": "design-contract.ts export --format tailwind -> src/styles/tokens.css"
    },
    "diff": {
      "status": "UNCHANGED",
      "receipt": "design-contract.ts diff: contract files unchanged in this diff"
    },
    "keep": [{ "item": "Dense pricing comparison table", "evidence": "component:PlanTable", "preserved": true }]
  },
  "bindings": [
    { "selector": ".plan-card", "property": "border-radius", "token": "radius.md", "value": "0.5rem" },
    { "selector": ".plan-card", "property": "padding-inline", "token": "space.lg" },
    { "selector": ".plan-ribbon", "property": "background", "escapeHatch": { "role": "campaign-ribbon", "reason": "Seasonal promo color approved in review" } }
  ],
  "views": {
    "recorded": ["1440", "390", "320", "768", "1280", "1920"],
    "evidence": ["after/pricing-1440.png", "after/pricing-390.png", "after/pricing-320.png"]
  }
}
```

The validator checks metadata, contract schema/validation/export/diff receipts, `Keep` protection, token-only bindings (raw literals require a named `escapeHatch` with `role` and `reason`), token resolution and value equality against the contract file when it is readable, required views (`1440`, `390`, `320` plus any recorded extras), and reported `PASS / FAIL / NOT RUN / N/A` statuses with reasons. A readable contract with an unknown token or a value that differs from the contract token is `FAIL`. The validator uses only Node built-ins and always reports the tool boundary `NOT RUN`; exits 1 on `FAIL` and on `NOT RUN` with `--strict`.

## 7. Quality gate

- [ ] Contract validated (`PASS`) and tokens exported (or explicit `NOT RUN`/`N/A` with reason); receipts recorded.
- [ ] All component values bind to named contract tokens; any literal has an approved `escapeHatch` with role and reason.
- [ ] Contract `diff` is `PASS`/`UNCHANGED` with receipt; no contrast drop, removed token/section, or new error.
- [ ] `Keep` items preserved with evidence or explicit `N/A` reason.
- [ ] Evidence recorded at 1440, 390, and 320 (plus claimed views); layout reflows at 320 and 200% zoom; states covered.
- [ ] Project verification gate (install/type/lint/build/test) green.
- [ ] `contract-usage.ts check` verdict is `PASS`; unrun browser, contrast, assistive-tech, and CWV checks labeled `NOT RUN` with reasons.

## 8. Handoff

- Route design decisions, contract revisions, fresh visual audits, and motion rules to `muse-design`.
- Route visual-only polish to `muse-refactor` (`templates/ui-cleanup.md`); route launch acceptance to `muse-qa-launch`.
- Deliver the validated usage receipt with the build so release QA can verify contract compliance.
