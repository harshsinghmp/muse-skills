# Design critique — strict 2027 rubric and evidence gate

Use for an independent critique of a web/interface deliverable. Complete the
scorecard, apply automatic rejection before averaging, and attach receipts.
Mark non-applicable categories `N/A` with a reason. Never invent evidence.

## 1. Review scope and independence

- Artifact / mode / commit or path:
- Reviewer role / independence from producer:
- Review date / browser / device / viewport set:
- Required views checked: 1440 / 390 / 320 / 768 / 1280 / 1920 CSS px
- Full matrix widths checked:
- Evidence label legend: `Verified / Not tested / Inferred / Blocked`
- Check status legend: `PASS / FAIL / NOT RUN / N/A`
- Kept audit report path (append-only `.agents/audits/<artifact>-audit.md`, previous report link): use `templates/audit-report.md` for full audit history and tell-scan receipts.

## 2. Weighted scorecard

| Category | Weight | Score awarded | Sub-criteria evidence / notes |
|---|---:|---:|---|
| Visual | 25 | | 12 dimensions: hierarchy, typography, colour/contrast, spacing/rhythm, layout/composition, imagery/iconography, states/feedback, copy-visual clarity, originality/anti-slop, token consistency, data/charts, motion/effects |
| Responsive | 20 | | Grid/Flexbox/intrinsic layout, content-driven breakpoints, container queries, fluid type/spacing, viewport/safe-area, media srcset/sizes/aspect-ratio, no overflow/clipping, intentional mobile, viewport evidence |
| Accessibility | 20 | | WCAG 2.2 AA semantics/names, keyboard/focus-visible, labels/errors, contrast, reduced motion, 200% zoom, 320 reflow, targets, accessible navigation/dialogs, evidence |
| Performance | 15 | | p75 LCP/INP/CLS evidence, responsive images/formats, dimensions/aspect ratios, fonts, JS/render cost, lazy/priority loading, layout stability, DOM discipline |
| Interaction | 10 | | States, pointer/touch/keyboard behavior, feedback, navigation, dialog semantics, loading/empty/error/recovery |
| QA | 10 | | Six required views + applicable matrix, functional/a11y/performance checks, real browser/device evidence, honest labels, receipts |
| **Total** | **100** | | |

## 3. Automatic rejection gate

- [ ] Any Critical accessibility failure? (Yes = automatic rejection)
- [ ] Any Critical responsive failure? (Yes = automatic rejection)
- [ ] Any Critical functional failure? (Yes = automatic rejection)
- [ ] Any required check missing or unrun being presented as `PASS`? (Yes = block claim/re-check)
- Automatic rejection triggered? Yes/No. Reason and location:

## 4. Findings (six required fields each)

| ID | Mode/component/viewport | Observed issue | Supporting evidence | User impact | Recommended correction | Verification method | Severity | Status/label |
|---|---|---|---|---|---|---|---|---|
| F-01 | | | | | | | Critical / High / Medium / Low | Verified / Not tested / Inferred / Blocked |

- Dismissed taste-only items and reasons:
- Unresolved `NOT RUN` checks and owners:

## 5. Verdict and remediation

- Numeric total and band: `90–100 Approved` / `80–89 Conditional approval + remediation required` / `<80 Rejected` / `Automatic rejection`
- Verdict rationale (required evidence, no averaging away Critical):
- Required remediation, owner, due date, re-test method:
- Re-review outcome and updated evidence labels:
- Producer / verifier sign-off (not self-certification):
