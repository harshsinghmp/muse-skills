# Launch acceptance bundle

Use this walkthrough in `gate`, `audit`, and `regression` when a web release candidate must prove it carries the `muse-design` acceptance evidence and scroll checkpoints before a **Ship** verdict. QA verifies and routes defects; it never fixes product code.

## 1. Route and boundary

- Trigger phrases: "acceptance bundle", "launch acceptance", "collect design evidence for the gate", "verify scroll checkpoints", "final QA bundle".
- In scope: assemble and validate the release acceptance bundle from existing receipts; check scroll positions, scroll behavior, motion, accessibility, and Core Web Vitals thresholds; emit `Ship` or `Block`.
- Out of scope: fixing defects, design changes, or re-running the design audit. Route code fixes to `muse-webdev`, visual cleanup to `muse-refactor`, design decisions/audits to `muse-design`, and deployment/rollback to `muse-devops`.
- Freeze the release candidate (commit + URL) before collecting receipts; QA on a moving target is void.

## 2. Inputs and authority

Collect receipts from the owning work; do not restate untested work as passed:

- Kept design audit report at `.agents/audits/<artifact>-audit.md` (first-line ship verdict, weighted scorecard, automatic-rejection gate, six-field findings).
- Contract usage receipt validated by `muse-webdev/scripts/contract-usage.ts check` (or an explicit `NOT RUN`/`N/A` reason).
- Responsive QA evidence at `1440`, `390`, and `320` mandatory plus `768`, `1280`, and `1920` when the page is claimed responsive.
- Rendered-motion receipt from `muse-design/scripts/rendered-motion.ts check` when the page uses reveals, sticky elements, or scroll-driven motion.
- Tell-scan receipt from `muse-design/scripts/tell-scan.ts check`; text tells are heuristic (`Inferred`) and need human confirmation.
- Core Web Vitals p75 readings (`LCP <= 2500ms`, `INP <= 200ms`, `CLS <= 0.1`) with a field/lab receipt.

Missing receipts are `NOT RUN` with a reason, never implied as passed. Every check uses `PASS / FAIL / NOT RUN / N/A` and `Verified / Not tested / Inferred / Blocked`.

## 3. Scroll checkpoints

Capture and inspect three vertical checkpoints for each required view (`1440`, `390`, `320`):

| Position | What must hold |
|:---|:---|
| **top** | First frame reads complete with JS/media disabled; hero content, hierarchy, and primary CTA visible; no layout shift after fonts/media settle. |
| **middle** | Sticky headers do not cover focused content; reveal/sticky/scroll-driven motion holds layout (no jump or overlap); touch targets stay 24x24 min (44–48 preferred); focus ring visible. |
| **bottom** | Footer/CTA reachable; lazy content warmed; scroll restoration returns to the same offset; sticky/pin elements release; safe-area insets honored. |

Record a receipt for each checkpoint (`top`, `middle`, `bottom` × each required view) and confirm `focusVisible`, `noShift`, and `readable` are `true`. Also confirm these behavior checks are `PASS`: `keyboard-scroll`, `scroll-restoration`, `reduced-motion`, `content-without-motion`, `no-scroll-jacking`. Scroll-jacking, motion-gated content, hidden focus, or shifted content at any checkpoint is a blocking `FAIL`.

## 4. Findings and verdict

- Every finding uses six fields: ID, severity (`HIGH`/`MEDIUM`/`LOW`), status (`open`/`fixed`/`verified`/`waived`), location/selector, evidence/impact, fix, and re-test route.
- Any open `HIGH` finding blocks Ship. Open `MEDIUM` ships only with a named owner and dated ticket; `waived` requires `waivedBy` and a reason.
- `NOT RUN` mandatory evidence blocks Ship. A `Block` verdict must state the narrowest unblock condition; `Ship` requires every acceptance check `PASS` (or `N/A` with a reason) and a confirmed `rollbackOwner`.
- No Block on unproven findings: each blocking item restates claim, trigger, impact, and evidence.

## 5. Acceptance bundle JSON

```json
{
  "title": "Pricing page launch acceptance",
  "artifact": "Release candidate pricing page",
  "candidate": "commit 9ec0bf5 / preview URL",
  "owner": "Release owner name",
  "rollbackOwner": "Rollback owner name",
  "testDate": "2026-12-26",
  "checks": {
    "design-audit": {
      "status": "PASS",
      "report": ".agents/audits/pricing-audit.md",
      "evidence": "First-line Ship verdict; 0 blocking findings"
    },
    "contract-usage": {
      "status": "PASS",
      "receipt": "contract-usage.ts check: PASS (usage.json)"
    },
    "responsive-views": {
      "status": "PASS",
      "views": ["1440", "390", "320", "768", "1280", "1920"],
      "evidence": ["qa/pricing-1440.png", "qa/pricing-390.png", "qa/pricing-320.png"]
    },
    "scroll-checkpoints": {
      "status": "PASS",
      "views": ["1440", "390", "320"],
      "checkpoints": [
        {
          "view": "1440",
          "position": "top",
          "receipt": "qa/pricing-1440-top.png",
          "focusVisible": true,
          "noShift": true,
          "readable": true
        }
      ],
      "checks": {
        "keyboard-scroll": "PASS",
        "scroll-restoration": "PASS",
        "reduced-motion": "PASS",
        "content-without-motion": "PASS",
        "no-scroll-jacking": "PASS"
      }
    },
    "rendered-motion": {
      "status": "PASS",
      "receipt": "rendered-motion.ts check: PASS (8/8 motion entries)"
    },
    "tell-scan": {
      "status": "PASS",
      "receipt": "tell-scan: PASS (SLOP-05 cleared after human confirmation)"
    },
    "cwv": {
      "status": "PASS",
      "lcpMs": 2100,
      "inpMs": 140,
      "cls": 0.04,
      "receipt": "Field p75 mobile, 28 days, 18k sessions"
    }
  },
  "findings": [
    {
      "id": "A11Y-01",
      "severity": "MEDIUM",
      "status": "fixed",
      "location": ".plan-card button",
      "evidence": "Tap target measured 40x40",
      "fix": "Raised to 44x44 with token size.target-preferred",
      "retest": "regression visual audit PASS"
    }
  ]
}
```

The example shows one checkpoint; a passing bundle records all nine (`top`/`middle`/`bottom` for `1440`, `390`, `320`). Give each reason via `reason` on the check object that is `NOT RUN` or `N/A`.

## 6. Validator

```bash
bun skills/agency-delivery/muse-qa-launch/scripts/acceptance-bundle.ts check bundle.json [--json] [--strict] [--out <file>]
```

The offline validator checks metadata and rollback owner, design-audit/contract-usage/responsive/rendered-motion/tell-scan/CWV receipts and thresholds, all nine scroll checkpoints plus five scroll behavior checks, six-field findings and open-HIGH/MEDIUM/waiver rules, and explicit statuses. Verdict is `Ship` only when every acceptance check is `PASS` or justified `N/A`; any `FAIL` or `NOT RUN` yields `Block` with the narrowest unblock condition. It uses only Node built-ins, never launches a browser or fixes code, always reports the tool boundary `NOT RUN`, and exits 1 on `Block` (and on any `NOT RUN`, including the boundary, under `--strict`).

## 7. Quality gate

- [ ] Candidate frozen (commit + URL) and `rollbackOwner` confirmed before Ship.
- [ ] Design audit, contract usage, responsive views, rendered motion, tell-scan, and CWV receipts recorded (or `N/A` with reason; `NOT RUN` blocks Ship).
- [ ] All nine scroll checkpoints (`top`/`middle`/`bottom` × `1440`/`390`/`320`) pass with receipts and `focusVisible`/`noShift`/`readable` true; five scroll behavior checks `PASS`.
- [ ] CWV p75 within `LCP <= 2500ms`, `INP <= 200ms`, `CLS <= 0.1`.
- [ ] Findings use six fields; no open `HIGH`; open `MEDIUM` has owner + ticket; waivers name `waivedBy` + reason.
- [ ] Verdict is one line (`Ship` or `Block`), never hedged, filed in `.agents/artifacts/qa-gate-<ts>.md` with `acceptance-bundle.ts check` output attached.

## 8. Handoff

- `Block`: route code fixes to `muse-webdev`, visual cleanup to `muse-refactor`, design decisions/audits to `muse-design`, then re-verify through `regression` and rebuild the bundle.
- `Ship`: hand the validated bundle, gate report, and rollback owner to `muse-devops` for deployment; post-ship monitoring follows the gate's error-budget rollback thresholds.
