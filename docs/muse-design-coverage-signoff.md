# muse-design upgrade — coverage reviewer sign-off

- **Register:** `.agents/artifacts/muse-design-upgrade/plan.md` §5 coverage register (local plan source of truth)
- **Acceptance base:** `da1f375` (`dev`), fixed on `fix/muse-design-acceptance`
- **Matrix:** `tests/fixtures/muse-design-coverage-matrix.json`
- **Audit command:** `bun scripts/audit-design-coverage.ts`

## Counts

- P0 rows: **123**
- P1 rows: **252**
- Total mapped P0/P1 IDs: **375 / 375**
- P2 rows (114) remain P2 polish and are not part of the AC4 P0/P1 gate.

Each matrix entry names the register ID, priority, shipped file, and an exact
section anchor that must exist in that file. The audit fails on missing,
duplicate, invalid, out-of-skill, or anchorless rows.

## AC1 deviation: six non-routed support refs

The plan's target-key legend assumed seven support refs (`BS`, `UXM`, `AI`,
`PC` included). The user constraint for this fix keeps **six non-routed support
refs** and the **18 routed modes** unchanged. Practice/career guidance is not a
seventh reference; it is consolidated into shipped files:

| Plan key | Shipped home |
|---|---|
| `BS` (brand strategy) | `branding.md` — `### Strategy research protocol` plus critical rules and procedure |
| `UXM` (UX research) | `ux.md` — `## Research protocol essentials`, research method matrix, and pillars |
| `AI` (AI collaboration) | `ux.md` `## Research protocol essentials` (prompt formula, divergence/convergence, AI-curation guardrails), `ux.md` `## Practice and portfolio sub-workflow`, `SKILL.md` `### Prompt craft and generated-output curation`, `templates/prompt-library.md`, and `scripts/prompt-craft.ts` |
| `PC` (practice/career) | `ux.md` `## Practice and portfolio sub-workflow` |

This is the accepted AC1 deviation and is recorded here instead of adding a
seventh support reference.

## Previously unmapped P0/P1 rows

All 27 rows that previously cited only absent keys now resolve to shipped
anchors:

- **5 P0:** `E17`, `H07`, `T059`, `U040`, `U059`
- **22 P1:** `E11`, `E15`, `E16`, `E19`, `E21`, `E25`, `E29`, `T008`, `T017`,
  `T018`, `T021`, `T031`, `T032`, `T079`, `U039`, `U055`, `U060`, `U062`,
  `U063`, `U064`, `H04`, `H24`
- **Visual/career P1 rows consolidated to `ux.md` practice:** `H22`, `T006`,
  `T010`, `T033`, `T095`, `U071`, `U099` (plus `H04`/`U062` already above).

## Reviewer checks

- [x] Every P0/P1 register ID maps to a concrete shipped file and anchor.
- [x] Anchors resolve to exact headings in the shipped files.
- [x] Consolidated keys are documented; no seventh support ref or routed mode was added.
- [x] Q04 strategy chain (business model, interviews, insights, hypotheses, segments, market scan, positioning) is present in `branding.md`.
- [x] Q14 portfolio/practice guidance lives in `ux.md` without forcing a UI audit or design-system workflow.
- [x] Evidence claims use `PASS / FAIL / NOT RUN / N/A` with evidence labels; no claim is recorded without a run.
- [x] Prompt craft is wired as a cross-mode sub-workflow with a template and offline CLI; the six support refs and eighteen routed modes are unchanged.
- [x] Logo geometry is wired as a `logo` workflow (measured references, six directions, distance/preview checks, logo book and trademark worksheet, not-legally-cleared boundary) with a template and offline CLI; the six support refs and eighteen routed modes are unchanged.
- [x] Slide plans and motion timing are wired as `slides`/`story` planning templates plus an offline timing/motion/audio-level gate (15–25s cap, presentation preflight/failure handling, not-by-ear boundary); the six support refs and eighteen routed modes are unchanged.
- [x] Image and video generation rules are wired through `templates/media-generation.md` and offline `scripts/media-brief.ts` (brief, relevance, prompt guardrails, provenance log, rights/consent/disclosure, video cap, human-review and tool-boundary checks); the six support refs and eighteen routed modes are unchanged.
- [x] Scroll motion rules and rendered-motion checks are wired through `templates/scroll-motion.md`, offline `scripts/rendered-motion.ts`, `ui`/`audit`/`visual-foundations`, and the responsive QA checklist (no scroll-jacking or motion-gated content, bounded sticky/pins, reduced-motion fallback, flash/pause/duration/stability rules, twelve rendered checks with receipts/reasons, explicit `NOT RUN` tool boundary); the six support refs and eighteen routed modes are unchanged.
- [x] Audit evidence, tell-scan, and kept reports are wired through `templates/audit-report.md` and offline `scripts/tell-scan.ts` (append-only `.agents/audits/` report history, six-field findings, status/evidence labels, `Keep` protection, explicit `NOT RUN` boundaries); the six support refs and eighteen routed modes are unchanged.

Signed: acceptance-fix reviewer, 2026-12-26.
