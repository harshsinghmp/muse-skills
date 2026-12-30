# 🛡️ muse-qa-launch — Pre-Launch Quality Gate

The pre-launch quality gate: one skill, ten modes — matrix, functional, performance, gate, regression, e2e, vitals, evals, chaos, audit. Plan the coverage, verify the candidate, measure performance, audit Core Web Vitals, evaluate AI agent pipelines, test synthetic chaos faults and resilience, verdict the release, re-verify the fixes, and run Playwright synthetic smoke journeys. Finds defects; routes them — never fixes inline.

## Install

```bash
npx skills add harshsinghmp/muse-skills --skill muse-qa-launch
```

## Use

Describe the task in plain language; the frontmatter triggers discovery:

```text
Plan browser and device coverage for our launch next month.
```

```text
QA the release candidate and give me a Block-or-Ship verdict.
```

## Modes

| Mode | Request it with | Deliverable |
|:---|:---|:---|
| **matrix** | browser / device coverage | Matrix: prioritized browser × device × viewport plan from audience data. |
| **functional** | QA the site / release candidate | Functional: critical-path walkthrough with pass/fail evidence. |
| **performance** | front-end performance checklist / perf budget | Performance: six-category (HTML/CSS/fonts/images/JS/Server) checklist with severity-ranked findings and budget readings. |
| **gate** | release gate / Block-or-Ship / acceptance bundle | Gate: checklist with an explicit Ship or Block verdict, acceptance bundle, and scroll checkpoints. |
| **regression** | re-verify after fixes | Regression: fixed issues plus adjacent blast radius, re-verified. |
| **e2e** | e2e tests / playwright smoke suite | E2E: Playwright synthetic user journeys, accessible role locators, and headless smoke runner. |
| **vitals** | core web vitals / inp audit / cls check | Vitals: Core Web Vitals audit (sub-200ms INP, zero-CLS fences, sub-2.5s LCP, font budgets) and Block-or-Ship production gate. |
| **evals** | ai agent evals / synthetic edge testing / repro pack | Evals: AI agent evaluation engine, synthetic edge battery generation, dual-model consensus scoring, repro packs, and regression scorecards. |
| **chaos** | chaos test / fault injection / resilience testing | Chaos: Synthetic fault injection testing (latency jitter, 502/504 drop simulation, database pool throttling, and zero data loss audit). |
| **audit** | audit the quality gate / launch audit | Audit: functional + regression + UAT sign-off, then a launch-gate audit (rollback plan, perf budget, docs). |

## Launch Acceptance Bundle & Scroll Checkpoints

`gate` and `audit` validate the web acceptance bundle offline before Ship:

```bash
bun skills/agency/muse-qa-launch/scripts/acceptance-bundle.ts check bundle.json [--json] [--strict] [--out <file>]
```

- Checks design-audit, contract-usage, responsive views (1440/390/320 + 768/1280/1920, prefixed viewport labels such as `desktop-1440` accepted), nine scroll checkpoints (top/middle/bottom × 1440/390/320) plus five scroll behavior checks, rendered-motion, tell-scan, CWV p75 budgets, and six-field findings.
- Verdict is `Ship` only when every check is `PASS` or justified `N/A`; any `FAIL` or `NOT RUN` yields `Block` with the narrowest unblock condition. Walkthrough and JSON template: `templates/acceptance-bundle.md`.

**Local models**: `scripts/eval-provider.ts` runs the evals judges against Ollama or vLLM through the OpenAI-compatible API, with deterministic seeds and token telemetry — no cloud credential or external network required.

## How it works

1. **Intake** — the department gate in SKILL.md Quick Reference.
2. **Mode resolution** — ten mode per run; only its reference loads (token-efficient).
3. **Execute** — the mode playbook in `references/`.
4. **Gate** — verification checklist before delivery.

## License

[Apache-2.0](../../../LICENSE) ([NOTICE](../../../NOTICE))
