# Handoff packet — design to engineering boundary

Use when extraction, audit, or system work must move into code changes. Fill
only what applies; mark missing items `NOT RUN` or `N/A` with a reason.

## 1. Scope and boundary

- Request / outcome:
- Source of truth (files, tokens, URL, screenshot, design file):
- Approved mutation scope:
- Explicit non-goals / read-only boundaries:
- Writer / verifier roles:

## 2. Deliverables inventory

| Artefact | Path / link | Status (`PASS / FAIL / NOT RUN / N/A`) | Notes |
|---|---|---|---|
| Design read / brief | | | |
| Tokens (`design-tokens.json`) | | | |
| Layout tree / component inventory | | | |
| Token-map report | | | |
| Screens / prototypes | | | |
| Checks / receipts | | | |

## 3. Token-map coverage

- Token source (project files/theme/custom properties):
- Mapping method (role-based, normalised px/OKLCH):
- Classification counts: exact / semantic / ambiguous / gap:
- Coverage summary:
- Actionability: `Status: actionable` or `Status: not actionable`
  (not actionable when gaps >= 30% and >= 12 rows).
- Gaps to resolve before build:

## 4. Baseline capture

| Width | Path | State(s) captured | Captured before change? |
|---|---|---|---|
| 1440×900 reference (DPR 1) | | | yes / no |
| 390 mobile | | | yes / no |
| 320 reflow | | | yes / no |
| 768 | | | yes / no |
| 1280 compact-laptop | | | yes / no |
| 1920 | | | yes / no |
| other / full matrix (320–3440 where relevant) | | | |
| 4K/5K (emulated layout; physical/HDR `NOT RUN` unless tested) | | | |

Record the commands/tools, browser/device, test date, and any states that could
not be captured (`NOT RUN` / `Not tested` / `Blocked` with reason). Attach the
2027 QA checklist/receipts and mark non-web matrix checks `N/A` with reason.

## 5. System readiness gate

| Gate | Result | Evidence / blocker |
|---|---|---|
| Token coverage adequate (actionable) | | |
| Required primitives/components exist | | |
| Component docs + source trace | | |
| State coverage / accessibility checks (WCAG 2.2 AA, 200% zoom, 320 reflow) | | |
| Responsive QA at required views + full matrix where relevant | | |
| Core Web Vitals p75 targets (LCP ≤2.5s, INP ≤200ms, CLS ≤0.1) evidenced or NOT RUN | | |
| Drift check fails on planted violation | | |
| Pilot flow implemented and diffed | | |

No migration fan-out while a blocking gate is open. Use `PASS / FAIL / NOT RUN /
N/A` plus evidence labels `Verified / Not tested / Inferred / Blocked`; preview
simulation is not real-device QA.

## 6. Blocking gaps and open questions

List each gap with impact, owner, and decision needed. Separate "not yet
verified" from "known failure".

## 7. Next handoff

- Next skill/mode: `muse-refactor` / `muse-webdev` / `uikit` / `audit` / other
- Required approval before mutation:
- Rollback or snapshot plan:
- Files not mutated in this packet:
