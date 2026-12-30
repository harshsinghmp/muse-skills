# evidence-protocol — Shared verification, evidence, and read-only boundary reference

Non-routed support reference. Load only the linked section(s) a mode names in
its own `## Support refs` line; never load the whole file by default.

## 1. Status vocabulary and honest claims

Use this section whenever a deliverable reports checks or verification.

- Every check uses exactly one status: `PASS`, `FAIL`, `NOT RUN`, or `N/A`.
- `PASS` requires evidence: a command and exit code, measured value, file/line
  observation, or a named manual verification. No evidence, no PASS.
- `NOT RUN` is a valid, explicit outcome when tooling, access, or environment
  is unavailable. Never treat "not run" as passed.
- `N/A` must include the reason the check does not apply.
- Do not use "verified", "tested", "accessible", or "responsive" without a
  receipt. If a claim cannot be measured, say what remains unverified.
- Distinguish observed facts from assumptions (`ASSUMED`) and speculative
  recommendations. Never present an assumption as a measurement. Use the
  evidence labels `Verified / Not tested / Inferred / Blocked` alongside the
  four check statuses; never report simulated preview HTML as real-device QA.
- No self-certification: the producer of a change is not the sole verifier when
  an independent reviewer, strict critic, or automated check is available.
- Approval and adoption claims need receipts too: named approval, budget line,
  or usage signal tied to the goal. Without them, report `NOT RUN`.

## 2. Baseline and evidence receipts

Use this section before changing or auditing UI, layouts, or assets.

- Capture the baseline before the first edit: **1440×900 CSS px at DPR 1**
  desktop reference, **390** mandatory mobile, **320** mandatory reflow,
  **1280** compact-laptop test, plus any states/routes in scope. Required QA
  views: **1440/390/320/768/1280/1920**; run the full matrix
  320/360/390/430/480/640/768/900/1024/1280/1440/1920/2560/3440 where layout,
  content, media, or interactions change. Record commands/paths used.
- Record write-blocked conditions before read-only work: no file edits, no
  token writes, no shared-data writes, no migration.
- Name each receipt: check, method/command, result, and exact value where
  measured (contrast ratio, dimensions, timing, exit code).
- For dynamic checks that need a browser, state the browser/tool and width; if
  absent, mark `NOT RUN` with the reason.
- For large screens without hardware, use CSS viewport emulation
  (`3840×2160`, `5120×2880`, DSF 1) and label `PASS — emulated layout`; physical
  display/HDR/device performance stays `NOT RUN — physical display/HDR`. Refresh
  baselines with approval only after reviewing the diff (`--update-baseline`).
- Measured outputs (typography, colour, favicon, motion, canvas, 3D) report
  numeric evidence rather than subjective claims.

## 3. Read-only versus write boundaries

Use this section when a task touches extraction, audit, or iteration.

- Extraction, token mapping, audits, and reviews are **read-only**: never edit
  source files, baselines, tokens, or project config.
- Mutation work requires explicit scope and approval; keep writes confined to
  the approved target and verify afterward.
- Preview/prototype surfaces must not write to shared production data or
  external systems. Use labelled mock/local data only.
- Never edit a baseline to make a diff or test pass. Unexplained differences
  between before and after are defects until explained.
- When hygiene requires a temporary artefact, place it outside the tracked tree
  or clean it up explicitly; report the path.

## 4. Negative tests and role separation

Use this section when adding or claiming a check/rule.

- A rule counts only after it has been seen failing on a planted violation (or
  has a documented manual negative test when tooling cannot plant one).
- After confirming failure, remove the planted violation and re-run to confirm
  the pass. Record both receipts.
- Positive-only evidence is insufficient for gates and lint-style checks.
- Where a workflow supports it, separate writer and verifier roles. Self-review
  is a pre-check, not independent verification.
- A rollback or revert claim needs a verification that the reverted state is
  actually restored.

## 5. Before/after diffs and handoff gates

Use this section when a change crosses from design analysis into engineering.

- Move one representative pilot flow first; recapture at both widths; diff the
  before/after. Explain every visual or structural difference or treat it as a
  defect.
- Record readiness in explicit gates: token coverage, component/state coverage,
  accessibility checks, docs/source trace, and baseline capture.
- For extraction/token mapping: report coverage, exact/semantic/ambiguous/gap
  classification, and whether the result is actionable. If gaps are >= 30% and
  at least 12 rows, lead with `Status: not actionable`.
- Handoff packages must state what was not changed, what remains blocked, and
  which next mode or skill owns the mutation.
- Never start migration, refactoring, or code edits from a vague "fix our
  design system" ask; choose read-only analysis or ask one clarifying question.

## 6. Receipt block format

Use this section as the default output shape for the checks table.

```markdown
| Check | Method / command | Result | Evidence / note |
|---|---|---|---|
| Contrast pairs | measured token pairs | PASS / FAIL | 5.1:1 body, 3.4:1 large |
| Keyboard path | manual tab pass | NOT RUN | no browser session |
| 1440/390/320/768/1280/1920 layout | browser screenshots | PASS | baseline captured before edit |
| Full matrix (320–3440) | browser sweep | NOT RUN | list forbidden if no browser |
| 4K/5K layout | emulated CSS viewports 3840×2160 / 5120×2880 | PASS / NOT RUN | label emulated layout; physical/HDR `NOT RUN` |
```

- Keep receipts concise. Prefer one row per check with an exact number or
  command result; link paths instead of pasting logs.
- Use the same table for decision gates: named approver, budget line, or
  adoption/usage signal, with `NOT RUN` when absent.
- End unresolved gates with the next owner/mode and the decision needed. Never
  label work "ready to ship" while a blocking check is `FAIL` or `NOT RUN`.
