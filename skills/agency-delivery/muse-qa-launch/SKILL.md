---
name: muse-qa-launch
aliases: ["launch-qa", "pre-launch-qa", "release-qa", "qa-gate", "browser-matrix", "regression-check", "vitals-guard", "web-vitals", "agent-evals", "eval-runner", "qa-launch"]
description: "Pre-launch quality gate: cross-browser and device matrix planning, critical-path functional verification, front-end performance checklist (budgets), Core Web Vitals audit and production gate (INP/CLS/LCP/fonts), AI agent evaluation and synthetic edge testing (dual-model consensus, repro packs, regression scorecards, local Ollama/vLLM adapters), chaos fault injection and resilience testing (latency jitter, 502/504 drops, DB throttling, zero data loss), release-gate checklist with Block-or-Ship verdict, launch acceptance bundle with scroll checkpoints, post-fix regression, and Playwright smoke suites — routed through ten modes. Use when asked to QA a site before launch, verify a release candidate, audit Core Web Vitals, evaluate AI agent pipelines, run synthetic edge tests, scaffold repro packs, test chaos/resilience, plan browser/device coverage, run Playwright smoke tests, or re-verify fixes. Not for fixing code (muse-webdev), auditing UI visuals (muse-design / muse-refactor), or deploying (muse-devops)."
argument-hint: "[matrix|functional|performance|gate|regression|e2e|vitals|evals|chaos|audit]"
user-invocable: true
version: 2.1.0
author: Harsh Singh
license: Apache-2.0
platforms: [macos, linux, windows]
category: agency-delivery
metadata:
  category: agency-delivery
  priority: 35
  aliases: ["launch-qa", "pre-launch-qa", "release-qa", "qa-gate", "browser-matrix", "regression-check", "vitals-guard", "web-vitals", "agent-evals", "eval-runner", "qa-launch"]
  suggested_skills: ["muse-webdev", "muse-mobile", "refactor-ui", "muse-devops", "muse-code-review"]
  hermes:
    tags: ["qa", "launch-qa", "quality-gate", "cross-browser", "device-matrix", "functional-testing", "release-gate", "regression", "verification", "block-or-ship", "core-web-vitals", "inp", "cls", "lcp", "vitals-guard", "agent-evals", "eval-runner", "acceptance-bundle", "scroll-checkpoints"]
    related_skills: ["muse-webdev", "muse-mobile", "refactor-ui", "muse-devops", "muse-code-review"]
    suggested_skills: ["muse-webdev", "muse-mobile", "refactor-ui", "muse-devops", "muse-code-review"]
    requires_tools: ["bash", "view_file", "write_to_file", "replace_file_content", "run_command", "grep_search"]
  openclaw:
    category: agency-delivery
    suggested_skills: ["muse-webdev", "muse-mobile", "refactor-ui", "muse-devops", "muse-code-review"]
    primary_triggers: ["QA a site before launch", "verify a release candidate", "browser and device coverage", "release gate checklist", "Block-or-Ship verdict", "core web vitals", "inp audit", "cls layout shift", "vitals guard", "re-verify after fixes", "regression check", "pre-launch quality gate", "ai agent evals", "eval runner", "synthetic edge testing", "dual model consensus", "acceptance bundle", "scroll checkpoints"]
    requires_tools: ["bash", "view_file", "write_to_file", "replace_file_content", "run_command", "grep_search"]
  compatibility: [hermes, openclaw, claude-code, codex, cursor, gemini-cli, opencode]
---

# 🛡️ qa-launch — Pre-Launch Quality Gate

One head skill for launch QA. Verify before you ship: plan the coverage, walk the critical paths, gate the release with a verdict, then re-verify after fixes. This skill finds and reports defects — it never fixes them; fixes route to the owning skill.

---

## Modes

Every invocation resolves to exactly **one** mode. Match the request, then load only the matched reference:

| Mode | Trigger phrases | Behavior | Reference |
|:---|:---|:---|:---|
| **matrix** | "browser coverage", "device matrix", "what should we test on" | Cross-browser and device matrix plan from audience and analytics | [references/matrix.md](references/matrix.md) |
| **functional** | "QA this site", "verify the release candidate", "walk the critical paths" | Critical-path functional verification with pass/fail evidence | [references/functional.md](references/functional.md) |
| **performance** | "front-end performance checklist", "is it fast enough", "perf budget before launch", "Lighthouse before ship" | Front-end performance checklist across HTML/CSS/fonts/images/JS/Server with severity-ranked findings and budget readings | [references/performance.md](references/performance.md) |
| **gate** | "ready to ship?", "release gate", "block or ship", "launch checklist", "acceptance bundle", "scroll checkpoints" | Release-gate checklist ending in a Block-or-Ship verdict, with an acceptance bundle and scroll checkpoints | [references/gate.md](references/gate.md) |
| **regression** | "re-verify after fixes", "regression check", "did the fix break anything" | Post-fix regression: fixed issues plus adjacent blast radius | [references/regression.md](references/regression.md) |
| **e2e** | "e2e tests", "playwright smoke suite", "synthetic user journey", "headless checkout test", "audit test locators" | Playwright synthetic journey test suite, accessible role locators, and headless smoke runner | [references/e2e.md](references/e2e.md) |
| **vitals** | "core web vitals", "inp audit", "cls layout shift", "lcp optimization", "web font founc", "vitals guard", "sub-200ms inp" | Core Web Vitals audit (sub-200ms INP, zero-CLS fences, sub-2.5s LCP, font budgets) and Block-or-Ship production gate | [references/vitals.md](references/vitals.md) |
| **evals** | "ai agent evals", "eval runner", "synthetic edge testing", "evaluator-optimizer loop", "dual model consensus", "repro pack", "agent regression test" | AI agent evaluation engine, synthetic edge battery generation, dual-model blind consensus scoring, minimal failing repro pack scaffolding, and regression scorecards | [references/evals.md](references/evals.md) |
| **chaos** | "chaos test", "fault injection", "resilience testing", "latency jitter", "upstream drop", "database throttling", "zero data loss audit" | Synthetic fault injection testing: latency jitter (500-3000ms), upstream 502/504 drop simulation, database pool throttling, and zero data loss audit | [references/chaos.md](references/chaos.md) |
| **audit** | "audit qa", "quality gate audit", "launch audit", "pre-launch check" | Quality-gate audit (functional + regression + UAT sign-off) + launch-gate audit (rollback plan, perf budget, docs) | [references/audit.md](references/audit.md) |

Only the resolved mode's reference is loaded — the rest stay on disk, saving tokens on every run.

---

## When to Use

- Planning browser and device coverage before a launch.
- Verifying a release candidate against its critical paths.
- Running a release-gate checklist with a ship/no-ship verdict.
- Re-verifying after fixes with a regression pass.

### Anti-Triggers

- Fixing the defects found → `webdev` (code), `mobile` (apps).
- Auditing UI visuals, spacing, or polish → `refactor-ui`.
- Deploying or rolling back the release → `devops`.
- Measuring launch results after ship → `analytics`.

---

## Quick Reference

### Routing ladder (decide before any mode)

| Question | Mode |
|:---|:---|
| 'What should we test on?' | matrix |
| 'Does the release candidate work?' | functional |
| 'Is it fast enough / under the perf budget?' | performance |
| 'Do Core Web Vitals meet sub-200ms INP and zero-CLS budgets?' | vitals |
| 'Are we cleared to ship?' | gate |
| 'Collect design evidence and verify scroll checkpoints before ship' | gate / audit |
| 'Do critical user journeys pass headless smoke?' | e2e |
| 'Did the fixes hold without breaking anything?' | regression |

Order: matrix → functional → e2e → performance → gate → regression. Plan coverage, verify, measure perf, verdict, then re-verify.

### Verification gate (every mode)

- The scope names exact browsers, devices, and critical paths covered.
- Every failure has reproduction steps and environment evidence.
- The verdict is explicit: Ship or Block, with blocking issues listed.
- Fixes are routed, never applied — this skill changes no product code.

### Launch acceptance bundle & scroll checkpoints (`templates/acceptance-bundle.md`, `scripts/acceptance-bundle.ts`)

For a web release candidate, `gate`/`audit` assemble the `muse-design` acceptance evidence and verify scroll checkpoints before a Ship verdict:

- **Bundle inputs**: kept design audit report (`.agents/audits/<artifact>-audit.md`), contract usage receipt, responsive evidence at 1440/390/320 plus 768/1280/1920 (prefixed viewport labels such as `desktop-1440` accepted), rendered-motion receipt, tell-scan receipt, and Core Web Vitals p75 (`LCP <= 2500ms`, `INP <= 200ms`, `CLS <= 0.1`).
- **Scroll checkpoints**: capture `top`, `middle`, and `bottom` for each required view (1440, 390, 320) with receipts; confirm `focusVisible`, `noShift`, `readable`; pass `keyboard-scroll`, `scroll-restoration`, `reduced-motion`, `content-without-motion`, and `no-scroll-jacking`.
- **Findings and verdict**: six-field findings; open HIGH blocks Ship; open MEDIUM needs owner + ticket; waivers need `waivedBy` + reason; `NOT RUN` mandatory evidence blocks Ship, and Block names the narrowest unblock condition.
- **Validator**: write the bundle from `templates/acceptance-bundle.md` and run `bun skills/agency-delivery/muse-qa-launch/scripts/acceptance-bundle.ts check <bundle.json> [--json] [--strict] [--out <file>]`; it emits `Ship` or `Block`, uses only Node built-ins, never launches a browser or fixes code, always reports the tool boundary `NOT RUN`, and exits 1 on `Block` (and on any `NOT RUN` under `--strict`).

### Suite contracts

- Fixing defects → `webdev` / `mobile`.
- Visual defects → `refactor-ui`.
- Deploying the gated release → `devops`.
- Rigorous diff review of fixes → `code-review`.

---

## Operational Safety

Before any write, delete, remote, or history-rewriting action, follow the shared
contract in [secure operations](../../references/secure-operations.md)
(`skills/references/secure-operations.md`): state the blast radius, dry-run when
possible, snapshot, get explicit approval, verify, and keep the rollback ready.
Never echo a credential, even partially: print `[REDACTED] <sha256:8>`. Never hide
a mutation failure with `|| true` or `2>/dev/null`.

---

## Procedure

1. **Intake.** establish the release candidate, the scope, and the ship date before verifying anything — QA without a frozen candidate tests a moving target.
2. **Resolve the mode.** Match the request against the mode table; exactly one mode. Ambiguous → ask one question, then proceed.
3. **Execute the mode playbook.** Load `references/<mode>.md` and follow its Intake → Deliverable → Procedure → Quality gate in order.
4. **Gate and deliver.** Pass this file's Verification checklist plus the mode's quality gate, then deliver the artifact where the client expects it.

---

## Pitfalls

- Testing a moving candidate — freeze the build before functional and gate.
- Boiling the ocean — critical paths first; exhaustive coverage is a matrix output, not a first pass.
- Verdict with no blocking-issue list — a Block nobody can act on.
- Fixing defects inline instead of routing them — scope creep and unverified fixes.
- Skipping regression after fixes — the fix works and two neighbors break.
- Environment-vague failures — no browser, version, viewport, or steps means no fix.
- Shipping without scroll checkpoints or with `NOT RUN` design evidence — scroll-jacking, hidden focus, shifted content, or missing receipts are Blocks with a named unblock condition.

---

## Verification

- [ ] Exactly one mode resolved and its reference playbook followed end to end.
- [ ] Coverage scope names browsers, devices, and critical paths explicitly.
- [ ] Every failure ships with steps, expected-vs-actual, and environment.
- [ ] The deliverable ends in an explicit Ship or Block verdict.
- [ ] For web launches: acceptance bundle includes design audit, contract usage, responsive views, nine scroll checkpoints plus five scroll behavior checks, rendered motion, tell-scan, and CWV p75 budgets; `acceptance-bundle.ts check` verdict is `Ship` with unrun browser/assistive checks marked `NOT RUN`.
- [ ] No product code changed — all fixes routed to the owning skill.
- [ ] Post-fix work closed with a regression pass, not a spot check.
