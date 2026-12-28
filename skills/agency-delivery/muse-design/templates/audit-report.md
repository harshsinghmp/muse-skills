# Audit report — evidence-first critique, tell scan, and kept receipts

Use for `audit` reviews and any strict design QA report. Keep the report at
`.agents/audits/<artifact>-audit.md`; never overwrite or delete an earlier
report — append a dated section and reference the previous report so before/
after evidence stays traceable. Writing this report is the only write: the
audit remains read-only on source, tokens, baselines, and project config.
Pair with `templates/design-critique.md`,
`templates/responsive-qa-checklist.md`, `evidence-protocol.md` §6,
`templates/scroll-motion.md` + `scripts/rendered-motion.ts`,
`templates/media-generation.md` + `scripts/media-brief.ts`, and the offline
`scripts/tell-scan.ts` heuristic. Tell-scan results never replace human
confirmation, rendered checks, or the weighted critique.

## 1. Report header and scope

- Report path / date / previous report:
- Artifact / mode / commit or path:
- Reviewer role / independence from producer:
- Browser / device / widths / states tested:
- Applicability: web/interface or non-web (`N/A` checks need a reason):
- Scope and out of scope:
- Declared design authority (primary + at most one secondary), design contract
  path/version, taste files (`Bans` / `Keep` / `Off`):
- Validated thesis + `Allowed patterns` (quote the approval sentence when an
  explicit pattern is reviewed):
- Evidence labels: `Verified / Not tested / Inferred / Blocked`
- Check statuses: `PASS / FAIL / NOT RUN / N/A`

## 2. First-line answer and ship verdict

- **Ready to ship: yes/no — band — top evidence:**
- Numeric total and band: `90–100 Approved` / `80–89 Conditional approval +
  remediation required` / `<80 Rejected` / `Automatic rejection`
- Automatic rejection triggered? Yes/No — reason and location:
  - Any Critical accessibility failure?
  - Any Critical responsive failure?
  - Any Critical functional failure?
  - Any required check unrun or missing while presented as `PASS`?
- Blocking findings and owners:
- Conditions / remediation / re-test method / due date:
- Verdict rationale (never average away a Critical failure):

## 3. Baseline and probe receipts

Record the lint/check command and exit code, baseline captures, and one row per
probe. Prefer an exact command, measured value, file/line, or screenshot path;
never paste unrun checks as `PASS`.

| Check | Method / command | Result | Evidence label | Receipt / exact value |
|:---|:---|:---|:---|:---|
| Lint / project checks | | PASS / FAIL / NOT RUN / N/A | Verified / Not tested / Inferred / Blocked | command + exit code |
| 1440 / 390 / 320 mandatory views | browser captures | | | paths / widths |
| 768 / 1280 / 1920 QA views | browser captures | | | paths / widths |
| Full matrix where layout/content/media change | browser sweep | | | widths / reason if not run |
| Keyboard path / focus order / focus return | manual tab pass | | | named observation |
| Contrast pairs | measured ratios | | | body ≥4.5:1, large ≥3:1, focus ≥3:1 |
| States (default/hover/focus/active/disabled/loading/empty/error/success) | state matrix | | | receipt per state |
| Forms / errors / recovery | functional path | | | specific inline error check |
| Motion / scroll checks (`scroll-motion.md`) | `scripts/rendered-motion.ts check` | | | report path + metrics |
| Generated media review (`media-generation.md`) | `scripts/media-brief.ts check` | | | brief path + `NOT RUN` boundary |
| Performance p75 (LCP ≤2.5s / INP ≤200ms / CLS ≤0.1) | source + date | | | measured values |
| Token / source extraction evidence | `scripts/source-extract.ts` (if used) | | | gaps / not actionable if applicable |
| AI-output curation (if AI-assisted) | `scripts/prompt-craft.ts review` | | | heuristic only, not proof |

- Unavailable tooling, blocked checks, and the owner of each `NOT RUN`:
- Simulated previews or generated HTML are **not** real-device evidence; mark
  browser-dependent probes `NOT RUN` / `Not tested` or `Blocked`.

## 4. Tell-scan receipt

- Command: `bun skills/agency-delivery/muse-design/scripts/tell-scan.ts check <file-or-dir> --out <receipt.md>`
- Tell-scan verdict (`PASS` / `REVIEW` / `FAIL`) and report path:
- Findings confirmed or waived (quote the approval sentence for deliberate
  patterns; accessibility and safety are never waived):
- Tell scan is a heuristic text scan only; visual, contrast, accessibility,
  performance, and human review stay `NOT RUN` until separately recorded.

## 5. Weighted scorecard

| Category | Weight | Score awarded | Sub-criteria evidence / notes |
|---|---:|---:|---|
| Visual | 25 | | hierarchy, type, colour/contrast, spacing, layout, imagery, states, copy-visual clarity, originality/tells, tokens, data/charts, motion |
| Responsive | 20 | | fluid/intrinsic layout, breakpoints/container queries, fluid type/spacing, viewport/safe areas, media, overflow, mobile evidence |
| Accessibility | 20 | | WCAG 2.2 AA, keyboard/focus, labels/errors, contrast, reduced motion, 200% zoom, 320 reflow, targets, dialogs |
| Performance | 15 | | p75 LCP/INP/CLS, responsive media, fonts, JS/render cost, loading, CLS stability, DOM discipline |
| Interaction | 10 | | states, pointer/touch/keyboard, feedback, navigation, dialogs, loading/empty/error/recovery |
| QA | 10 | | required views + matrix, functional/a11y/perf checks, real evidence, honest labels, receipts |
| **Total** | **100** | | |

## 6. Findings (six required fields each)

Every finding uses all six fields; tell-scan findings are converted into this
table and keep their evidence label (`Verified / Not tested / Inferred /
Blocked`) and `PASS / FAIL / NOT RUN / N/A` status.

| ID | Mode/component/viewport | Observed issue | Supporting evidence | User impact | Recommended correction | Verification method | Severity | Status / label | Rule / source |
|---|---|---|---|---|---|---|---|---|---|
| F-01 | | | | | | | Critical / High / Medium / Low | PASS / FAIL / NOT RUN / N/A · Verified / Not tested / Inferred / Blocked | |

## 7. Dismissed items, arguments, and `Keep` protection

- Dismissed taste-only items and reasons (no user impact):
- Deliberate patterns: quote the approval sentence from the validated thesis;
  an unvalidated thesis allows nothing and no effective approval sentence means
  the item is not waived.
- Project `Keep` items protected (name each, evidence it remains untouched, or
  `NOT RUN` with reason): accessibility and safety outrank `Keep`; `Keep`
  outranks project tokens/components, `Bans`, and generic house style.
- `Bans` / `Off` compliance and any named-token escape hatch (role + reason):
- Edge cases not shown, `ASSUMED` items, and open questions:

## 8. Next actions and routing

- Top remediation steps and re-test methods:
- Routing: `ui` / `wireframe` / `prototype` / `muse-webdev` for fixes;
  `scope` for token extraction; `brand-immersion` for brand assets; never
  start migration or code edits from a vague audit ask.
- Unresolved `NOT RUN` / `Blocked` checks and next owner:
- Report kept at: `.agents/audits/<artifact>-audit.md` (local, uncommitted;
  never `.memory/**`). Previous report link/path and what changed since:
