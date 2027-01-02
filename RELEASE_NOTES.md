# 🏛️ Muse Skills v11.2.0 — Dedicated GBP Mode, City-Pages Playbook, and X Monograph Starter

> **Minor release: separates Google Business Profile operations into `muse-seo:gbp` (15 modes, 472 slash commands, curated routing signals), upgrades local city-pages execution, aligns `muse-smm:x` with Dec 2026 `xai-org/x-algorithm` weights, and ships a Playwright `4:5` Editorial Monograph starter plus Temporal Data-Race short-form video guidance.** 1,325 automated tests across 112 files. 46 production-grade skills. 472 slash commands per harness. Zero failures. Zero credential leaks.

---

## ✨ Highlights

### 📍 Dedicated Google Business Profile mode & local city-pages playbook
- **`muse-seo:gbp` (15th mode)** extracts all Google Business Profile operations into `skills/agency/muse-seo/references/gbp.md`: Map Pack factors & SAB tradeoffs, primary/secondary category mirroring, starting prices & EXIF myth bust, 13-point GBP landing-page audit, Ask Maps readiness, policy-compliant review machine (staff-only incentives, Yelp split, 8h reply SLA, 3-week gap alert), business-name map embeds, multi-location chains, sparse-SERP guard, rank-grid SVG, and open-hours geo-grid hygiene.
- **`muse-seo:local`** keeps website, citations, Master NAP, Service × City matrix math, the 6-point doorway page test, Service × Area & Practitioner templates, hub-and-spoke linking, `LocalBusiness`/`Service`/optional `FAQPage` schema (with the 2026 FAQ rich-result retirement note), exact-match H1 and relevant-content updates, staged launch cadence, and anti-busywork filter.
- **`muse-secretary`** adds curated `INTENT_SIGNALS` for `muse-seo:gbp` (`205/416` curated coverage), and **`muse-smm:community`** cross-references `muse-seo:gbp`.

### 📣 Dec 2026 X algorithm weights, 4:5 Monograph starter & video retention archetype
- **`muse-smm`** updates `x.md` with published `xai-org/x-algorithm` Dec 2026 action weights, probability-not-count math, non-scored bookmark clarification, 48-hour cutoff, and dwell/video continuation mechanics; adds Track B `4:5` X Editorial Monograph carousels (`x-carousel` / `x-landscape` in `aspect-ratio-guard.ts`), HTML/Playwright starter `templates/x-monograph.html` + `scripts/render-monograph.ts`, shareability engineering (`content.md`), 48h cadence (`calendar.md`), and share/dwell metrics (`analytics.md`).
- **`muse-design`** adds `1600×2000` (`4:5`) X monograph specs and HTML/Playwright Print Monograph rendering rules to `socials.md`.
- **`muse-content`** adds the **Temporal Data-Race / Ranking Reveal** faceless short-form archetype to `video.md`.

---

## 🛠️ What Changed in v11.2.0

### ✨ Features and skill upgrades
- **`muse-smm`** — Dec 2026 X algorithm weights, Track B 4:5 monograph carousel, and Playwright starter (`skills/agency/muse-smm/`, `tests/{smm-x-upgrade,skills}.test.ts`) by @harshsinghmp in #758.
- **`muse-design`** — X 4:5 Print Monograph carousel archetype (`skills/design/muse-design/references/socials.md`, `tests/design-print-monograph.test.ts`) by @harshsinghmp in #759.
- **`muse-content`** — Temporal Data-Race short-form video archetype (`skills/agency/muse-content/references/video.md`, `tests/content-temporal-data-race.test.ts`) by @harshsinghmp in #760.
- **`muse-seo`** — `gbp` mode, local city-pages playbook, and cross-references across `local`/`aeo`/`audit` (`skills/agency/muse-seo/`, `tests/seo-local-city-pages.test.ts`) by @harshsinghmp in #761.
- **`muse-secretary`** — curated `INTENT_SIGNALS` for `muse-seo:gbp` (`skills/context/muse-secretary/scripts/secretary.ts`, `routing-coverage.json`, `README.md`) by @harshsinghmp in #763.

### 📚 Documentation & cross-references
- **`muse-smm:community`** — cross-reference to `muse-seo:gbp` (`skills/agency/muse-smm/references/community.md`, `mode-signals.json`) by @harshsinghmp in #762.
- **Docs ledger checkpoint** — materialized and marked `DP-0539`–`DP-0555` for `v11.2.0` (`.docs-ledger.json`, `llms.txt`, `CHANGELOG.md`).

---

## 📊 Verification

| Metric | v11.1.0 | v11.2.0 |
|:---|:---|:---|
| Automated Tests | 1,318 | **1,325** |
| Test Files | 109 | **112** |
| Slash Commands per Harness | 471 | **472** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v11.1.0...v11.2.0

# 🏛️ Muse Skills v11.1.0 — Copywriting Playbooks and Six Skill Upgrades

> **Minor release: six skills gain distilled conversion-copywriting, positioning, social-hook, buyer-critique, Socratic-prompt, and Meta ad-script playbooks, plus a prompt-craft scope clarification and docs-ledger checkpoint.** 1,318 automated tests across 109 files. 46 production-grade skills. 471 slash commands per harness. Zero failures. Zero credential leaks.

---

## ✨ Highlights

### ✍️ Conversion copywriting across content modes
- `muse-content` distills Threads and X copywriting sources (promotions excluded) into 15-asset formula maps, PDP buyer-friction sequencing, proof placement/peer-match/journey consistency, VoC and lived-moment translation, market-sophistication and identity ladders, 10 testable behavioral laws, Harry Dry's 3 tests, hero and landing-page patterns, 7-block ad landing-page minimalism, and hook diagnostics across nine content modes; fixed the `Agitation` typo and preserved `version: 2.1.0` and 14 modes.
- Regenerated `muse-secretary` mode signals so dispatch discovers the updated content modes.

### 📈 Positioning, social, and paid-ad playbooks
- `muse-growth` adds the market-sophistication ladder, trade-off removal, alternative framing, three-level identity ladder, hero quote/live recency proof patterns, and the 7-block high-intent ad landing-page minimalism checklist with fix-order triage.
- `muse-smm` adds MVV reach/connection framing, TOFU/BOFU scope split, 7 written formats, 8 hook levers, hook-last drafting, 6 CTA types, non-redundant image hooks, 70/20/10 format testing, and click-vs-hold diagnostics.
- `muse-paidads` adds the 6-part direct-response Meta ad script architecture: mute test, three-nods pacing, agree-then-missing-piece handling, honest Pratfall proof, real pricing reasons, tiny first-step CTAs, and beginner traps.
- `muse-automation` adds the `NEEDS INFO` anti-hallucination rule and XML-tagged Socratic discovery structure for coaching prompts.

### 🛡️ Quality gates and documentation
- `muse-gauntlet-loop` adds a blind skeptical `BUYER` critic variant with zero builder context, `STOPPED`/`SCROLLED` verdicts, the exact drop line, `NEEDS INFO` grounding, and a 3-round limit before rebuilding from a new angle.
- `muse-design` documentation clarifies prompt-craft authoring versus validation.
- The docs ledger is refreshed for the merged work: DP-0517 through DP-0535 materialized, agent coverage added to `llms.txt`, watermark advanced to DP-535, and a missing blank line restored before the v11.0.3 changelog heading.

---

## 🛠️ What Changed in v11.1.0

### ✨ Features and skill upgrades
- **`muse-content`** — conversion copywriting playbooks across nine modes (`skills/agency/muse-content/`, `tests/content-copy-upgrade.test.ts`) by @harshsinghmp in #749.
- **`muse-growth`** — market-sophistication framing and ad landing-page minimalism (`skills/agency/muse-growth/references/`, `tests/growth-copy-upgrade.test.ts`) by @harshsinghmp in #750.
- **`muse-smm`** — X growth hooks, formats, and diagnostics (`skills/agency/muse-smm/references/x.md`, `tests/smm-x-upgrade.test.ts`) by @harshsinghmp in #751.
- **`muse-gauntlet-loop`** — blind skeptical buyer critic variant (`skills/quality/muse-gauntlet-loop/references/bar-selection-and-blind-critique.md`, `tests/gauntlet-blind-buyer.test.ts`) by @harshsinghmp in #752.
- **`muse-automation`** — Socratic grounding and XML prompt structure (`skills/agency/muse-automation/references/prompt.md`, `tests/automation-prompt-upgrade.test.ts`) by @harshsinghmp in #753.
- **`muse-paidads`** — direct-response Meta ad script architecture (`skills/agency/muse-paidads/references/meta.md`, `tests/paidads-meta-upgrade.test.ts`) by @harshsinghmp in #754.

### 📚 Documentation
- **Docs ledger checkpoint** — DP-0517–DP-0535 materialized, agent coverage documented in `llms.txt`, watermark advanced to DP-535 (`.docs-ledger.json`, `llms.txt`, `CHANGELOG.md`) by @harshsinghmp in #755.
- **Prompt-craft scope** — README, SKILL.md, and prompt-library clarify authoring versus validation for `muse-design` (`skills/design/muse-design/`).

---

## 📊 Verification

| Metric | v11.0.3 | v11.1.0 |
|:---|:---|:---|
| Automated Tests | 1,306 | **1,318** |
| Test Files | 103 | **109** |
| Slash Commands per Harness | 471 | **471** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v11.0.3...v11.1.0

# 🏛️ Muse Skills v11.0.3 — Prompt-Craft Review Hardening

> **Patch release: hardens `muse-design`'s prompt-craft review gate against free-text injection, heading/format escapes, negation-scope bypasses, and unsafe goal metadata in Markdown reports.** 1,306 automated tests across 103 files. 46 production-grade skills. 471 slash commands per harness. Zero failures. Zero credential leaks.

---

## ✨ Highlights

### 🛡️ Prompt review and report escaping
- `reviewDesignPrompt` now requires the generated title and validates the `##`/`###` heading allowlist/order (`UNEXPECTED_PROMPT_HEADING` / `MISSING_PROMPT_HEADING`) while rejecting blockquoted, nested-blockquoted, setext, and raw-HTML headings.
- All free-text prompt sections are scanned for placeholders and unsafe/slop directives: preamble, purpose, approach direction/focal-moment/constraints, review-gate goal, brand-system rules, and unknown sections, including newline-split values.
- Negation-scope matching now splits on punctuation, subordinators, subjects, and hyphenated connectors; rejects hesitation-to, prohibition-negation, coordinated-object, and separator bypasses; and keeps protective, quoted, parenthetical, hyphenated, coordinated-object, and request guardrails valid.
- `renderReviewMarkdown` escapes goal metadata through `tableCell`, neutralizing raw HTML, images, Markdown links, bare URLs, `www.`, email autolinks, pipes, backslashes, and newlines.

### 🧪 Independent Security review
- Three independent Security review rounds were run on the PR; all High/Medium/Low findings were fixed, and the final review returned **PASS** at head `5fcb6fa`.

---

## 🛠️ What Changed in v11.0.3

### 🐛 Fixes
- **Prompt-craft review scanning, negation scope, and goal escaping** across `skills/design/muse-design/scripts/prompt-craft.ts`, focused regression tests in `tests/design-upgrade.test.ts`, and linked docs in `README.md`, `SKILL.md`, and `templates/prompt-library.md` by @harshsinghmp in #745 (closes #741).

### 📚 Documentation
- **Prompt-craft behavior documented:** muse-design README, SKILL.md, and prompt-library §8 describe heading validation, free-text scanning, negation hardening, and escaped goal metadata.

---

## 📊 Verification

| Metric | v11.0.2 | v11.0.3 |
|:---|:---|:---|
| Automated Tests | 1,303 | **1,306** |
| Test Files | 103 | **103** |
| Slash Commands per Harness | 471 | **471** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v11.0.2...v11.0.3

# 🏛️ Muse Skills v11.0.2 — Portable Doctor Foreign-Skill Fix and SEO Reference Refresh

> **Patch release: portable doctor now ignores unrelated skills sharing the skills root, the SEO/AEO upstream reference lock is refreshed, and the release workflow action is bumped to the current v3 patch.** 1,303 automated tests across 103 files. 46 production-grade skills. 471 slash commands per harness. Zero failures. Zero credential leaks.

---

## ✨ Highlights

### 🩺 Portable doctor ignores foreign skills
- Muse-owned skill names are derived from the installed dispatch directory (fallback `muse-*` prefix), so unrelated skills such as `find-skills` no longer cause false missing-command failures in harness surfaces or Claude/Amp mirrors.
- `skills-installed` reports how many unrelated skills were ignored.

### 🔗 Upstream reference lock refreshed
- Reviewed upstream drift for `every-app/open-seo`, `everyinfra/seo-skills`, and `coreyhaines31/marketingskills`; pinned the reviewed commits in `skills/agency/muse-seo/upstream-lock.json`.
- `seo-upstream-sync.ts --check-only` now reports 0 updates across 6 sources and 0 offline failures; tracking issue #667 is closed.

---

## 🛠️ What Changed in v11.0.2

### 🐛 Fixes
- **Portable doctor foreign-skill isolation:** exclude non-Muse skill directories from skill/mode counts, harness-surface expectations, and mirror checks, with regression coverage in `tests/portable-doctor.test.ts` by @harshsinghmp in #740.

### 🏗️ Infrastructure
- **SEO/AEO upstream reference lock:** refreshed `skills/agency/muse-seo/upstream-lock.json` after manual diff review; no remote prompt text auto-merged by @harshsinghmp in #742.
- **Release workflow action:** bumped `softprops/action-gh-release` from 3.0.6 to 3.1.1 by @dependabot[bot] in #733.

### 📚 Documentation
- **Post-release ledger and context:** advanced docs-ledger watermark to DP-0504, refreshed `.agents/context/current.md` with v11.0.1 shipped state and triage results by @harshsinghmp in #743.

---

## 📊 Verification

| Metric | v11.0.1 | v11.0.2 |
|:---|:---|:---|
| Automated Tests | 1,302 | **1,303** |
| Test Files | 103 | **103** |
| Slash Commands per Harness | 471 | **471** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v11.0.1...v11.0.2

# 🏛️ Muse Skills v11.0.1 — Installer Node Fallback Repair

> **Patch release: fixes the v11.0.0 remote installer crash under the Node/tsx fallback, makes setup and doctor runtime-neutral, and discovers Bun outside PATH when it is installed in common locations.** 1,302 automated tests across 103 files. 46 production-grade skills. 471 slash commands per harness. Zero failures. Zero credential leaks.

---

## ✨ Highlights

### 🛠️ Node fallback fixed
- **Root cause:** the v11.0.0 setup engine read Bun-only `import.meta.dir` / `__dirname` while running under Node + pinned `tsx`, throwing `TypeError: The "paths[0]" argument must be of type string. Received undefined`.
- **Fix:** replaced Bun-only module and global APIs in the installer fallback chain (`harness-registry.ts`, `export-commands.ts`, `doctor.ts`, `updateagents.ts`, `github-scaffold.ts`, `new-project.ts`) with Node-safe `fileURLToPath(import.meta.url)`, `process.argv`, and `node:child_process` `spawnSync`; entry-point detection now works under both Bun and Node/tsx.
- **Bun discovery:** `install.sh` now checks `~/.local/bin/bun`, `~/.bun/bin/bun`, `/usr/local/bin/bun`, and `/opt/homebrew/bin/bun` before falling back to Node + `tsx@4.19.2`.

### ✅ Regression coverage
- Added `tests/installer-node-fallback.test.ts` guarding against Bun-only APIs in fallback modules and ensuring common Bun path discovery before Node fallback.
- Verified the complete global installer flow with PATH stripped of Bun using only Node + pinned `tsx`: 46 skills installed, commands exported, portable doctor green.

---

## 🛠️ What Changed in v11.0.1

### 🐛 Fixed
- **Installer Node/tsx crash:** `scripts/harness-registry.ts` no longer uses `import.meta.dir`; `scripts/export-commands.ts` no longer uses `__dirname`.
- **Portable doctor under Node:** `skills/core/muse-updateagents/scripts/doctor.ts` now uses Node-compatible `process.argv` and `spawnSync`, with runtime-neutral entry-point detection and exporter repair fallback via pinned `tsx`.
- **Supporting setup scripts:** `updateagents.ts`, `github-scaffold.ts`, and `new-project.ts` now resolve their template/script directories with `fileURLToPath(import.meta.url)` and read arguments from `process.argv`.
- **Installer runtime detection:** `scripts/install.sh` discovers Bun outside PATH before selecting Node fallback; `run_ts` invokes the resolved Bun binary.
- **Documentation and tests:** CHANGELOG Fixed entry, release notes, and `tests/installer-node-fallback.test.ts`.

---

## 📊 Verification

| Metric | v11.0.0 | v11.0.1 |
|:---|:---|:---|
| Automated Tests | 1,300 | **1,302** |
| Test Files | 102 | **103** |
| Slash Commands per Harness | 471 | **471** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v11.0.0...v11.0.1

# 🏛️ Muse Skills v11.0.0 — Semantic Category Paths and Shorter Skill Names

> **Major release: shorter, clearer category directories and labels across the repository, `muse-design` moved into the Design category, every skill heading normalized to its registered `muse-*` name, dated reference filenames cleaned up, and obsolete historical snapshots removed.** 1,300 automated tests across 102 files. 46 production-grade skills. 471 slash commands per harness. Zero failures. Zero credential leaks.

---

## ✨ Highlights

### 📁 Short, semantic category paths
| Old category | New category |
|:---|:---|
| `agency-delivery` | `agency` |
| `core-engine` | `core` |
| `context-orchestration` | `context` |
| `quality-review` | `quality` |
| `design-interface` | `design` |
| `reflection-maintenance` | `reflection` |

- Every path reference across `skills.json`, `llms.txt`, scripts, hooks, workflows, tests, fixtures, docs, generated dispatch/routing surfaces, and the README catalog now uses the shortened paths.
- `muse-design` moved from the Agency category into `skills/design/muse-design`, beside `muse-animate` and `muse-refactor`.

### 🏷️ Consistent `muse-*` names
- All 46 `SKILL.md` H1 headings and skill README headings now use the registered `muse-*` name instead of bare display aliases (for example `# 🎨 muse-design — Evidence-Guided Design Department`).
- Dated support references were renamed to semantic names: `web-standards-2027.md` → `web-standards.md` and `design-critic-2027.md` → `design-critic.md`, with links and support registries updated.

### 🧹 Cleanup
- Removed obsolete frozen snapshots `docs/README-v5.0.0.md` and `docs/CHANGELOG.md`; root `README.md` and `CHANGELOG.md` remain canonical.
- Historical-snapshot link-lint exclusion guidance is now generic and no longer names removed files.

---

## 🛠️ What Changed in v11.0.0

### 💥 Breaking Changes
- **Category IDs, paths, and labels shortened** across the repository: `agency-delivery`→`agency`, `core-engine`→`core`, `context-orchestration`→`context`, `quality-review`→`quality`, `design-interface`→`design`, and `reflection-maintenance`→`reflection`; `muse-design` now lives under `skills/design/muse-design`.
- External consumers that link directly to `skills/<old-category>/...` paths must switch to the shortened paths. Global installs and `muse-*` skill names/slash commands remain unchanged.

### ✨ Changed
- **Skill display names normalized:** all 46 skill H1/README headings use their registered `muse-*` names.
- **Support references renamed:** `web-standards-2027.md` → `web-standards.md`; `design-critic-2027.md` → `design-critic.md`; support-reference registry, tests, and generated surfaces updated.
- **Generated surfaces refreshed:** `skills.json`, `llms.txt`, dispatch/routing signals and defaults, README catalog/category tables, and the docs ledger were regenerated for the new layout.
- **Historical snapshots removed:** `docs/README-v5.0.0.md` and `docs/CHANGELOG.md` deleted along with dead archive references; `muse-updatedocs` keeps a generic historical-snapshot link-lint exclusion.

---

## 📊 Verification

| Metric | v10.6.0 | v11.0.0 |
|:---|:---|:---|
| Automated Tests | 1,300 | **1,300** |
| Test Files | 102 | **102** |
| Slash Commands per Harness | 471 | **471** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v10.6.0...v11.0.0

# 🏛️ Muse Skills v10.6.0 — Modern Design Companions, Visual QA Runner, and Co-Design Routing

> **Minor release: extends `muse-design` with OKLCH token architecture, modern CSS and accessibility companions, 4K/5K emulation, a Playwright-based visual QA runner with pixel diffs and baseline approval, corrected contrast tooling, and explicit `muse-content` / `muse-animate` co-design routing.** 1,300 automated tests across 102 files. 46 production-grade skills. 471 slash commands per harness. Zero failures. Zero credential leaks.

---

## ✨ Highlights

### 🎨 Modern `muse-design` 2.13.0
- **Five section-addressed companions:** `color-tokens`, `responsive-css`, `semantics-accessibility`, `motion-performance`, and `visual-qa` — registered as non-routed support references and layered onto the canonical 2027 web standard.
- **Full responsive architecture:** 320px–5K guidance with 1440px as a reference canvas (never a ceiling), emulated 4K/5K CSS-viewport validation, fluid typography/spacing, container queries, modern CSS (`@layer`, `@scope`, `@property`, `@supports`), safe areas, and responsive media.
- **Modern platform guidance:** `light-dark()`, `popover`/`inert`, `:user-invalid`, `text-wrap`, variable-font fallback metrics, `content-visibility`, `fetchpriority`, and progressive enhancement rules.
- **Accessibility and colour:** semantic HTML/WCAG 2.2 AA, OKLCH-first token tiers, actual sRGB luminance/real-pair contrast, and optional informational APCA Lc that never replaces WCAG 2.2 AA.
- **Optional brand scrollbars:** native scrollbars are `N/A`; brand-tinted scrollbars remain optional expression only when their thumb remains usable (10–12px) and contrasting.

### 🧪 Visual QA runner
- **`scripts/visual-qa-runner.ts`:** Playwright/playwright-core multi-viewport captures, horizontal-overflow checks, built-in PNG pixel diff with `.diff.png` hotspots (including dimension-mismatch annotations) + hash fallback, and `--update-baseline` approval mode.
- **Lightweight browser resolution:** explicit `--channel`/`--executable-path` → system Chrome/Chromium/Edge scan → Playwright-managed browser → automatic full Playwright Chromium download when no local browser exists (`--no-install-browser` opts out).
- **Honest evidence:** emulated 4K/5K layout is labelled separately from physical display/HDR, which stays `NOT RUN` unless actually tested; unavailable tooling reports `NOT RUN`, never a false pass.

### 🤝 Co-design routing
- **`muse-content`:** campaign/landing/product copy and narrative modes (`copy`, `launch`, `case-study`, etc.) are brought in at intake; copywriting frameworks are used as needed, suggested, or asked — never forced.
- **`muse-animate`:** motion, scroll choreography, transitions, micro-interactions, and 3D/WebGL execution are co-designed early; design owns intent/tokens and `muse-animate` owns build, performance, and reduced-motion verification.

---

## 🛠️ What Changed in v10.6.0

### ✨ Features
- **Design engineering companions:** added `color-tokens.md`, `responsive-css.md`, `semantics-accessibility.md`, `motion-performance.md`, and `visual-qa.md`; registered them in support-reference surfaces and updated `SKILL.md` (2.13.0), README, templates, and docs.
- **Visual QA runner:** added `scripts/visual-qa-runner.ts` and tests for emulated profiles, PNG encode/decode, pixel diffs, dimension mismatches, baseline writing, and APCA output; added `playwright-core` as a dev dependency.
- **Contrast and drift tooling:** corrected `canvas-relay.ts` OKLCH contrast to actual sRGB relative luminance/real fg/bg pairs; added OKLCH + optional APCA Lc to `check_contrast.py`; added OKLCH drift normalization to `verify_design.py`.
- **Brand immersion:** `brand-assets.ts` now reports native scrollbars as `N/A` instead of failure and treats unusable custom scrollbars as a critical issue; scaffold uses `scrollbar-width: auto` and 10px thumbs.

### 🐛 Fixes
- **Canvas previews:** added 4K/5K preview profiles and removed the zero-pixel mandate; contrast reports now return `NOT RUN` when no measured pairs are supplied.
- **Token fence:** permits sub-2px hairline/optical values while still flagging arbitrary layout brackets.
- **Docs and tests:** synchronized support-ref registry, doctor non-routed references, ledger/checkpoint DP-0482–DP-0483, and updated all affected tests.

### 📚 Documentation
- Added `visual-qa.md` emulation and runner protocol, evidence receipt rows, template updates, and `CHANGELOG.md`/`RELEASE_NOTES.md` release detail.
- Documented co-design boundaries with `muse-content` and `muse-animate` across relevant modes and README.

---

## 📊 Verification

| Metric | v10.5.0 | v10.6.0 |
|:---|:---|:---|
| Automated Tests | 1,288 | **1,300** |
| Test Files | 101 | **102** |
| Slash Commands per Harness | 471 | **471** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v10.5.0...v10.6.0

# 🏛️ Muse Skills v10.5.0 — Design Contracts, Current Web Standards, and Stage 5 Hardening

> **Minor release: turns `muse-design` into a contract-first design system with offline validation, read-only source extraction, contract-grounded prompts, audit reports, and end-to-end contract receipts across webdev, refactor, QA, new-project, and content, then closes the Stage 5 design and animation hardening series.** 1,288 automated tests across 101 files. 46 production-grade skills. 471 slash commands per harness. Zero failures. Zero credential leaks.

---

## ✨ Highlights

### 🎨 Contract-first design workflow (`muse-design` 2.12.0)
- **Persistent design contract and validator:** versioned design-system contract with typed tokens, contrast pairs and named-token component bindings, plus `validate`, `diff` and Tailwind/DTCG `export` commands by @openbotgit[bot] in #672.
- **Source extraction and 2027 web standards:** extracts tokens, overrides, contrast pairs and gaps from local CSS, HTML snapshots, DTCG JSON and CSS-variable captures; adds the 2027 viewport, QA, WCAG 2.2 AA, Core Web Vitals and critic rules by @harshsinghmp in #676 and @openbotgit[bot] in #669.
- **Authority, decision and revision rules:** adds design-system authority and precedence, `replace`/`branch` revision semantics, and the decision brief/adoption workflow by @harshsinghmp in #670 and @openbotgit[bot] in #668.
- **Contract-grounded prompt compiler:** compiles required design-system blocks, structure and targeted edits from a validated contract, rejecting missing contracts, directionless slop removal and wordmark mutation by @harshsinghmp in #708.

### 🔗 Downstream contract chain
- **Webdev, refactor and QA receipts:** adds `muse-webdev` 2.1.0 contract usage, `muse-refactor` 2.1.0 audit-backed UI cleanup, and `muse-qa-launch` 2.1.0 Ship/Block acceptance bundles with nine scroll checkpoints plus preservation tests by @harshsinghmp in #694, #696, #698, #700.
- **New-project seed and content media rules:** scaffolds projects with a personalized `.agents/brand/design-contract.json` (`muse-new-project` 3.1.0) and carries media-generation rules into video, UGC and thumbnail prompts (`muse-content` 2.1.0) by @harshsinghmp in #689, #702.

### 🛠️ Design craft, safety and animation
- **Prompt craft, logos, slides, media, motion and audits:** adds prompt building/review, SVG logo geometry and preview sheets, deck plans and motion storyboards, image/video generation rules, scroll-motion reports, and audit report/tell-scan tooling by @harshsinghmp in #678, #681, #683, #685, #687, #691.
- **Stage 5 design and animation hardening:** fixes 26 findings and four hard requirements across `muse-design` 2.12.0 and `muse-animate` 2.1.0, covering logo preview sandboxing, canvas CSP audit, DTCG/OKLCH round-trips, Motion/Anime.js accuracy, reduced-motion and duration rules, accessibility and canonical routing by @harshsinghmp in #712, #713, #714, #715, #716, #717, #718, #719, #720, #721, #722, #723; docs, version metadata and ledger consolidated by @openbotgit[bot] in #725 and @harshsinghmp in #726.

---

## 🛠️ What's Changed

### ✨ Features
- **Design contract, source extraction and request compiler** (`muse-design`): persistent contract, offline validator, read-only extraction, 2027 web standards, decision/adoption, authority/precedence, acceptance fixes, prompt craft/compile, logo geometry, slide/motion timing, media briefs, scroll-motion reports and audit/tell-scan by @openbotgit[bot] in #668, #669, #672 and @harshsinghmp in #670, #674, #676, #678, #681, #683, #685, #687, #691, #708.
- **Downstream contract consumers:** `muse-webdev` contract usage, `muse-refactor` UI cleanup, `muse-qa-launch` acceptance bundle and preservation tests, `muse-new-project` design-contract seed, and `muse-content` media rules by @harshsinghmp in #689, #694, #696, #698, #700, #702.

### 🐛 Fixes
- **Prompt-craft safety:** accepts negated guardrail constraints, bounds negation to the current clause, and rejects comma/`but`/`then` bypasses while keeping honest drafts passing by @harshsinghmp in #680, #704.
- **Snapshot containment and review fixes:** blocks linked stylesheet escapes from HTML snapshots and resolves eight review findings across design, webdev and refactor tooling by @harshsinghmp in #706, #710.
- **Stage 5 accuracy and safety:** sandboxes logo previews, hardens the canvas CSP/markup audit, repairs DTCG/OKLCH round-trips, aligns CSS/contrast/type rules, corrects Motion/Anime.js/GSAP/CSS/diagram examples, 3D and native accessibility, cross-skill routing names and branding benchmark wording by @harshsinghmp in #712, #713, #714, #715, #716, #717, #718, #719, #720, #721, #722, #723.

### 📚 Documentation
- **Stage 5 docs and ledger:** consolidated `[Unreleased]` changelog and `llms.txt` for PRs #712-#723, recorded `HARD-05` and `POL-03` deferrals, marked parked draft PR #724 as excluded, advanced skill versions and checkpointed the docs ledger by @openbotgit[bot] in #725 and @harshsinghmp in #726.

### 🏗️ Infrastructure
- **Post-release ledgers and back-merge:** back-merged v10.4.2 into `dev` and advanced docs-ledger checkpoints after each merged change by @harshsinghmp in #665, #666, #671, #673, #675, #677, #679, #682, #684, #686, #688, #690, #692, #693, #695, #697, #699, #701, #703, #705, #707, #709, #711.

---

## 📊 Verification

| Metric | v10.4.2 | v10.5.0 |
|:---|:---|:---|
| Automated Tests | 1,082 | **1,288** |
| Test Files | 95 | **101** |
| Slash Commands per Harness | 471 | **471** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v10.4.2...v10.5.0

# 🏛️ Muse Skills v10.4.2 — Live Harness Health Guard & Updateagents Compiled-Destination Fix

> **Patch release: makes the weekly harness health scan run live against every registry entry with an official-host redirect allowlist before release, stops `updateagents` from treating compiled IDE files as hand-written instruction sources, and fixes worktree-safe release state plus truthful git preflight exit status.** 1,082 automated tests across 95 files. 46 production-grade skills. 471 slash commands per harness. Zero failures. Zero credential leaks.

---

## 🛠️ What Changed in v10.4.2

### Fixed
- **Live official-host harness health preflight** (`scripts/check-harness-health.ts`, `scripts/check-release-ready.ts`, `.github/workflows/harness-health.yml`, `tests/harness-health.test.ts`, `tests/release-ready.test.ts`, `tests/ci-hardening.test.ts`): the weekly Monday 07:00 UTC scan now runs `--all --strict` across active, skills-only, and legacy entries, fails when a page is retired/changed/lost a baseline signal or when any docs URL redirects outside that harness's `OFFICIAL_DOCS_HOSTS` allowlist (`redirected-unofficial`, reported through the workflow's tracked issue), and lets `check:release-ready` block moved/retired/changed/regressed/unsafe redirects while keeping unreachable pages non-fatal; baseline growth still opens a refresh PR and shrinkage is never auto-accepted.
- **Compiled IDE destinations in updateagents discovery** (`skills/core/muse-updateagents/scripts/instruction-migration.ts`, `tests/updateagents-instruction-migration.test.ts`, `AGENTS.md`): default `updateagents .` sync now skips `.github/copilot-instructions.md` and `--sync-ide`-generated `.cursor/rules/*.mdc` files carrying the compiled marker instead of rewriting them as adapters; hand-written `.cursor/rules/*.mdc` rules and `.github/instructions/*` still migrate. Sync also refreshed the generated router blocks in `AGENTS.md` and consumed `DP-0359`–`DP-0361` into local agent context.
- **Worktree release state and git preflight exit status** (`scripts/cut-release.ts`, `skills/core/muse-git/scripts/git-preflight.ts`, `tests/tooling-scripts.test.ts`, `tests/skills.test.ts`): `release:cut` now stores interrupted-release resume state under `git rev-parse --absolute-git-dir`, so linked worktrees no longer hit `ENOTDIR` on `.git/muse-release-cut.json`; `git-preflight --preflight-run` now exits 1 when a sync step fails while still refusing to stamp freshness receipts.

### Documentation
- **Docs ledger checkpoint** (`.docs-ledger.json`, `llms.txt`, `CHANGELOG.md`): checkpointed `DP-0362`–`DP-0364` with agent and developer coverage for the updateagents compiled-IDE fix, then stamped the ledger for `v10.4.2`.

## 📊 Verification

| Metric | v10.4.1 | v10.4.2 |
|:---|:---|:---|
| Automated Tests | 1,072 | **1,082** |
| Test Files | 95 | **95** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v10.4.1...v10.4.2

# 🏛️ Muse Skills v10.4.1 — Official Harness Docs Sources & Vendor-Domain Guard

> **Patch hotfix: replaces the two unofficial pages v10.4.0 mistakenly treated as canonical harness docs with vendor-owned documentation, and adds an allowlist guard so third-party blogs and SEO guides cannot enter the registry again.** 1,072 automated tests across 95 files. 46 production-grade skills. 471 slash commands per harness. Zero failures. Zero credential leaks.

---

## 🛠️ What Changed in v10.4.1

### Fixed
- **Official Anthropic and OpenAI documentation URLs** (`harness.json`): `claude-code` now points at `https://code.claude.com/docs/en/skills` (official Claude Code docs, confirming `.claude/commands/` files still work as custom commands merge into skills) and `codex` points at `https://learn.chatgpt.com/docs/build-skills` (official OpenAI docs, documenting `.agents/skills` and deprecating custom prompts), replacing `continuumcode.ai` and `codex.danielvaughan.com`. Recorded `reviewedAt: 2026-12-25` verdicts for `claude-code`, `codex`, `cursor` (now Grok Build at `docs.grok.com`), `roo` (vendor GitHub Pages `roocodeinc.github.io`), and `qwen` (`qwenlm.github.io`), and canonicalised the Antigravity trailing-slash URL.
- **Vendor-domain allowlist guard** (`scripts/harness-registry.ts`, `tests/harness-registry.test.ts`): `OFFICIAL_DOCS_HOSTS` maps every harness id to its vendor-owned documentation hosts; `validateHarnessRegistry` rejects any `docs` URL outside the allowlist (including unknown harness ids), so registry checks, tests, install checks, and `muse doctor` fail closed on third-party blogs and SEO guides. Added regression tests for both rejected hosts and unknown harness ids.
- **Codex health signal and baseline** (`harness.json`, `harness-health.baseline.json`): added `docsSignals: [".agents/skills"]` for Codex and pinned it in the baseline; `check-harness-health --all` now reports all active harnesses `ok` with no baseline growth.
- **Documentation corrections** (`README.md`, `CHANGELOG.md`, `RELEASE_NOTES.md`): documented the official-host allowlist in the harness registry section, added the v10.4.1 changelog entry, and removed the incorrect "canonical" description of the third-party Claude Code guide from the v10.4.0 notes.

## 📊 Verification

| Metric | v10.4.0 | v10.4.1 |
|:---|:---|:---|
| Automated Tests | 1,070 | **1,072** |
| Test Files | 95 | **95** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v10.4.0...v10.4.1

# 🏛️ Muse Skills v10.4.0 — Harness Surface Truth & Coverage: Official Docs, Verified Hermes/OpenClaw Skills, and Kilo Code + Factory Droid Commands

> **Minor release: makes every advertised harness surface match current vendor documentation — fixes moved Claude Code and Cursor docs URLs plus `<wbr>` path matching, reconciles Hermes and OpenClaw compatibility claims with verified `skills-only` registry entries and a drift guard, adds verified Kilo Code and Factory Droid active Markdown command surfaces with global/project clean-install coverage, and advances the docs-only `muse-seo` upstream lock.** 1,070 automated tests across 95 files. 46 production-grade skills. 471 slash commands per harness. Zero failures. Zero credential leaks.

---

## ✨ Highlights

### 🧭 Harness Docs & Health Matcher (`harness.json`, `scripts/check-harness-health.ts`, `harness-health.baseline.json`)
- Moved `claude-code` and `cursor` docs URLs after upstream redirects (the Claude Code URL was corrected to Anthropic's official docs in v10.4.1), and pointed `cursor` at `docs.grok.com/build/agents-window/customize-cursor` after `cursor.com/docs` began redirecting to Grok Build; the Cursor page documents `~/.cursor/commands/` and `.cursor/commands` is confirmed on the same docs site, so `docsSignals` tightened to `[".cursor/commands"]` by @harshsinghmp in #646.
- Fixed the health scanner to strip `<wbr>` word-break tags before tag stripping so vendor-wrapped paths such as `.cursor/commands` match again, and attached `matched` signals to `regressed` findings so `--update-baseline` can recover a harness instead of dropping its baseline entry; added a `<wbr>` regression test.

### 🤝 Hermes Agent & OpenClaw Compatibility Truth (`harness.json`, `README.md`, `scripts/sync-harness-docs.ts`, `tests/harness-registry.test.ts`)
- Verified both vendors' current docs and registered them as `skills-only` harnesses, backing the `hermes`/`openclaw` compatibility claims every `SKILL.md` already made: Hermes Agent reads standard `SKILL.md` from `~/.hermes/skills/` and optional `skills.external_dirs` including `~/.agents/skills`; OpenClaw reads `~/.agents/skills/` and `<workspace>/.agents/skills` directly. Both derive slash commands from each skill's `name`, so no separate command files are written by @harshsinghmp in #647.
- Added a compatibility drift-guard test that fails whenever a `SKILL.md` `compatibility` token has no matching `harness.json` entry (`gemini-cli` aliases registry `gemini`), refreshed the README matrix (`8 active · 5 skills-only · 1 legacy`), and clarified that declared skill roots are not all unconditional direct reads.

### 🧩 Kilo Code & Factory Droid Command Surfaces (`harness.json`, `scripts/clean-install-matrix.ts`, registry and setup E2E tests)
- Registered two verified active Markdown command harnesses: **Kilo Code** reads `.kilo/commands/` (project) and `~/.config/kilo/commands/` (global) with filename-derived commands; **Factory Droid** reads `.factory/commands` (workspace) and `~/.factory/commands` (personal) with recursively discovered `.md` commands and slugged filenames by @harshsinghmp in #648.
- Both also load compatibility skills from `~/.agents/skills/` and `.agents/skills/`; docs signals are pinned in `harness-health.baseline.json`, and the README matrix now reports `10 active · 5 skills-only · 1 legacy`.
- Extended the clean-install matrix, clean-install test, and setup end-to-end suite to seed and verify both harnesses in global and project scope; each scope now proves 4 persisted destinations, and `check:install` exports 471 commands across 19 destinations.

### 🔁 Upstream SEO Lock Refresh & Docs Ledger (`muse-seo/upstream-lock.json`, `.docs-ledger.json`, `llms.txt`)
- Advanced the reviewed `everyinfra/seo-skills` lock `21ade9ea → 238e7ea6` after confirming the two-commit range is `README.md` catalog counts only (156 → 171 platforms, 1,595 → 1,753 APIs); no upstream prompt text was adopted and `seo-upstream-sync --check-only` reports 0 updates across all six sources by @harshsinghmp in #645.
- Checkpointed the docs ledger through `DP-0346` (every tracked point complete), added Kilo Code and Factory Droid to the `llms.txt` compatibility line, and recorded `DP-0347` in the v10.4.0 release stamp by @harshsinghmp in #649.

---

## 🛠️ What's Changed

### ✨ Features
- Register verified Hermes Agent and OpenClaw skill surfaces with a SKILL.md compatibility drift guard by @harshsinghmp in #647
- Add verified Kilo Code and Factory Droid active Markdown command surfaces with clean-install and setup E2E coverage by @harshsinghmp in #648

### 🐛 Fixes
- Point Claude Code and Cursor docs at updated pages, ignore `<wbr>` path breaks, and record matched signals on regressed findings by @harshsinghmp in #646

### ♻️ Changed
- Advance the reviewed `everyinfra/seo-skills` lock after docs-only review by @harshsinghmp in #645

### 📚 Documentation
- Checkpoint ledger points DP-0340–DP-0346 and list Kilo Code/Factory Droid in `llms.txt` compatibility by @harshsinghmp in #649

---

## 📊 Verification

| Metric | v10.3.0 | v10.4.0 |
|:---|:---|:---|
| Automated Tests | 1,067 | **1,070** |
| Test Files | 95 | **95** |
| Slash Commands per Harness | 471 | **471** |
| Active Harnesses | 8 | **10** |
| Skills-Only Harnesses | 3 | **5** |
| Clean-Install Destinations per Scope | 2 | **4** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v10.3.0...v10.4.0

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

# 🏛️ Muse Skills v10.3.0 — Clean-Install & Upgrade Trust: Scoped Installs, Truthful Reporting, Copy Guards, and Release Matrix

> **Minor release: makes a green install/doctor result match what is actually on disk — project installs stay in the invoking workspace with no duplicate global copy, global logs count only persisted harness destinations, installer license and skill-count copy is drift-guarded, and release preflight now proves clean global and project installs.** 1,067 automated tests across 95 files. 46 production-grade skills. 471 slash commands per harness. Zero failures. Zero credential leaks.

---

## ✨ Highlights

### 📁 Project-Scope Install & Doctor Truth (`scripts/install.sh`, `scripts/export-commands.ts`, `scripts/harness-registry.ts`, `scripts/muse.ts`, `muse-updateagents`)
- `scripts/install.sh` now stays in the invoking directory instead of `cd`-ing into the ephemeral clone; it runs the cloned exporter and doctor by absolute path and forwards the explicit `--project` / `--global` target scope.
- Added `InstallScope` filtering to the harness registry, exporter, portable doctor, and `muse doctor`: project installs use `<workspace>/.agents/skills`, write Claude skill mirrors and native commands into the project, and leave global destinations untouched. `doctor --project` and `doctor --fix` verify the same root and no longer create a duplicate `~/.agents/skills` install by @harshsinghmp in #636.
- Added the end-to-end `tests/installer-project-scope.test.ts` regression using the real installer CLI, a local snapshot, and a clone shim: 46 project skills, 471 Claude commands, 471 Copilot prompts, 46 project Claude mirrors, no HOME install, and both installed and repository doctors green.

### 🔎 Truthful Global Harness Reporting (`scripts/export-commands.ts`)
- Global installs now explicitly skip project-scoped destinations (`Project harness destinations left untouched by this global install: claude-code (project), copilot (project)`) instead of exporting local-only Copilot prompts into the deleted temp clone and counting them in the success total by @harshsinghmp in #637.
- Project installs likewise note global destinations left untouched; only destinations that persist in the selected scope are counted and printed.
- Added the end-to-end `tests/installer-global-scope.test.ts` regression: only 2 global destinations persist under HOME, no phantom Copilot export is logged, project paths stay absent, and both installed and repository doctors verify the global root.

### 🛡️ Installer Copy Guards & Clean-Install Release Gate (`scripts/install.sh`, `scripts/clean-install-matrix.ts`, `scripts/release-smoke.ts`, `scripts/check-release-ready.ts`)
- Fixed installer copy drift: the banner now matches `package.json` (`Apache-2.0 License.`) and the help text advertises `46 skills` from `skills.json`; `tests/installer-copy.test.ts` fails on future drift by reading those manifests directly by @harshsinghmp in #638.
- Added `scripts/clean-install-matrix.ts` (`runCleanInstallMatrix`): runs the real installer from a network-free local snapshot in isolated fresh global and project sandboxes, verifies every reported destination persists with no cross-scope writes, checks explicit skip notices, and runs installed and repository doctors (`root`, `version`, `skills`, `harness-surfaces`, mirror) — wired into both `release:smoke` and `check:release-ready`, with `tests/clean-install-matrix.test.ts` and updated CI hardening assertions.
- Documented pinned installer scopes, truthful reporting, and copy guards in `README.md` and `llms.txt`; added CHANGELOG entries and checkpointed `.docs-ledger.json` through `DP-0332` by @harshsinghmp in #639.

---

## 🛠️ What's Changed

### 🐛 Fixes
- Scope project installs to the invoking workspace and make `doctor --project` verify the same root without duplicate global installs by @harshsinghmp in #636
- Report only persisted global harness destinations and explicitly skip other-scope surfaces by @harshsinghmp in #637
- Align installer license and 46-skill copy with manifest-keyed drift guards and gate clean global + project installs in release preflight by @harshsinghmp in #638

### 📚 Documentation
- Document pinned installer scopes, truthful reporting, and clean-install verification; sync CHANGELOG and checkpoint the docs ledger through `DP-0332` by @harshsinghmp in #639

---

## 📊 Verification

| Metric | v10.2.0 | v10.3.0 |
|:---|:---|:---|
| Automated Tests | 1,061 | **1,067** |
| Test Files | 91 | **95** |
| Slash Commands per Harness | 471 | **471** |
| Clean-Install Scopes Gated | global | **global + project** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v10.2.0...v10.3.0

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

# 🏛️ Muse Skills v10.2.0 — Focused GTM Tag Management, Unified Cold Outreach, and SEO Upstream Refresh

> **Minor release: consolidates cold outreach into `muse-growth:cold`, repurposes `muse-gtm` around Google Tag Manager and tag-level attribution, adds the DataForSEO competitor keyword-steal pipeline, adopts upstream SEO/AEO reporting and timing guidance while retiring issue #616, fixes JS/TS doc-snippet parsing, drops the macOS smoke job, and refreshes dependencies and the docs ledger.** 1,061 automated tests across 91 files. 46 production-grade skills. 471 slash commands per harness. Zero failures. Zero credential leaks.

---

## ✨ Highlights

### 🧊 Unified Cold Outreach & Repurposed `muse-gtm` (`muse-growth`, `muse-gtm`, `muse-paidads`)
- Consolidated cold email, prospecting/list building, lead scoring, follow-ups, multichannel cadence, reply handling, sales handover, and outreach experiments into one integrated **`muse-growth:cold`** playbook (`muse-growth` 14 → 15 modes) that references the owning `skill:mode` craft at each step by @harshsinghmp in #627.
- Repurposed **`muse-gtm`** as a focused **Google Tag Manager and tag-level attribution** department with seven modes (`setup`, `events`, `server`, `consent`, `conversions`, `debug`, `audit`), folding displaced outbound content into research, sales-enablement, launch, analytics, and cold playbooks, moving account-change safety guardrails into `muse-paidads`, and removing the retired third-party integration name from shipped content by @harshsinghmp in #627.
- Net command surface: **471 slash commands per harness** (`46` skills + `415` mode commands + `10` aliases), with README and release-script counts synced by @harshsinghmp in #632.

### 🔎 SEO Content Pipeline & Upstream #616 Triage (`muse-seo`)
- Extended the Competitor Gap Heist & SERP-Overlap Clustering playbook in `muse-seo:content` with **steps 5–8**: DataForSEO Labs `google/ranked_keywords` peer export (`keyword, URL, position, search volume`, BYO key, `maxCostUsd` cap quoted first), AI-agent weakness triage, positions `1–10` rank-window filter, and a brief-to-draft handoff through the onpage gate and 20-Point Editorial Unslop Filter by @harshsinghmp in #622.
- Adopted upstream report and algorithm-timing guidance across `muse-seo/references/{audit,aeo,drift}.md` and `data/algorithm-updates.json`: open-seo's two-sentence verdict, plain-language editing pass, cut-only-the-failing-part copy ladder, verify-before-saving check, and generated-prompt hypothesis guardrail; everyinfra's Dec 2–18 core update overlap/baseline timing and Dec 16 Jan 2027 preannouncement status by @harshsinghmp in #624.
- Follow-up review of the two remaining 2026-12-24 watcher heads (`claude-seo` `63e1a590`, `everyinfra` `21ade9ea`) skipped text adoption, advanced reviewed lock SHAs, confirmed `seo-upstream-sync.ts --check-only` reports **0 updates** across all six tracked sources, and retired issue #616 by @harshsinghmp in #629.

### 🛠️ Reliability, CI & Dependencies (`muse-updatedocs`, CI, `package.json`)
- Fixed `verifyCodeSnippets` to parse fenced JS/TS snippets with `Bun.Transpiler` before fallback brace/paren balancing, clearing the false positive on `internal-link-graph.mjs` regex literals in `muse-seo/references/onpage.md` (`97/97` valid blocks, `0` errors) by @harshsinghmp in #620.
- Removed the `macos-latest` cache-cleaner job from the CI `platform-smoke` matrix, kept the real Windows batch/PowerShell smoke intact, updated `CONTRIBUTING.md`, and added a CI hardening regression test by @harshsinghmp in #626.
- Refreshed dependencies: `@biomejs/biome` `2.6.11 → 2.6.12` with matching schema, `musememory` `3.6.0 → 3.7.1` (`@modelcontextprotocol/sdk` `1.32.3`), `softprops/action-gh-release` `3.0.5 → 3.0.6`, and `github/codeql-action/upload-sarif` `4.39.6 → 4.39.7` by @harshsinghmp in #617, #618, #630.
- Checkpointed the docs ledger through `DP-0321` (`321/321` complete, `0` pending) and advanced `agentWatermark` to `DP-0321` by @harshsinghmp in #628, #631.

---

## 🛠️ What's Changed

### ✨ Features
- Add DataForSEO Labs + AI competitor keyword-steal pipeline steps to `muse-seo:content` by @harshsinghmp in #622
- Adopt upstream SEO/AEO report and algorithm-timing guidance in `muse-seo` by @harshsinghmp in #624

### ♻️ Refactors
- Unify cold outreach into `muse-growth:cold` and repurpose `muse-gtm` for Google Tag Manager/tag-level attribution by @harshsinghmp in #627

### 🐛 Fixes
- Parse JS/TS documentation snippets with `Bun.Transpiler` before fallback balance check by @harshsinghmp in #620
- Remove macOS platform smoke job while keeping Windows-only CI coverage by @harshsinghmp in #626

### 📚 Documentation
- Refresh reviewed `muse-seo` upstream lock SHAs and retire issue #616 by @harshsinghmp in #629
- Checkpoint `.docs-ledger.json` through `DP-0321`, sync local agent context, and align command-surface counts to 471 by @harshsinghmp in #628, #631, #632

### 📦 Dependencies
- Bump GitHub Actions pins (`action-gh-release`, `codeql-action/upload-sarif`) by @harshsinghmp in #617, #618
- Refresh `@biomejs/biome`, `musememory`, and `bun.lock` by @harshsinghmp in #630

---

## 📊 Verification

| Metric | v10.1.0 | v10.2.0 |
|:---|:---|:---|
| Automated Tests | 1,055 | **1,061** |
| Test Files | 90 | **91** |
| Slash Commands per Harness | 472 | **471** |
| `muse-gtm` Modes | 9 | **7** |
| `muse-growth` Modes | 14 | **15** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v10.1.0...v10.2.0

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

---

# 🏛️ Muse Skills v10.1.0 — 14-Mode SEO Playbook, 4-Step Tool Ladder, and Clean Cross-Mode Delegation

> **Minor release: expands `muse-seo` from 11 to 14 modes with full white-hat Sections 1–17, replaces the 3-tier cost gate with the 4-Step Tool Selection Ladder, delegates PR/video/attribution/content crossovers to their owning modes, brings `muse-updateagents --audit` to `14/14` with `0` synthetic-wrapper hits, and fixes comma-separated `--audience` parsing in `muse-updatedocs`.** 1,055 automated tests across 90 files. 46 production-grade skills. 472 slash commands per harness. Zero failures. Zero credential leaks.

---

## ✨ Highlights

### 🔎 Complete 14-Mode SEO Department & 4-Step Tool Ladder (`muse-seo`)
- Expanded `muse-seo` from 11 to **14 modes** (`469 → 472` slash commands per harness, `196/416` curated routing coverage) with dedicated `gsc` (4 free GSC diagnostic workflows), `sprint` (30-day white-hat single-money-page Blitz), and `migration` (1-hop `301`/`308` mapping, aged-domain DD, penalty-transfer guard, and `verify-redirects.sh`) modes by @harshsinghmp in #604, #607.
- Adopted the **4-Step Tool Selection Ladder** across `README.md`, `upstream-lock.json`, and all 11 updated references: Step 0 (local inspection first) → Step 1 (free/open-source/free-tier incl. Google Looker Studio `$0`, optional self-hosted `open-seo`/`openserp`, and optional free-tier `SpeedyIndex`/`IndexChex` after crawlability basics) → Step 2 (existing BYO paid subscriptions incl. `looker.so`) → Step 3 (recommend purchase only with a 1-line gap and cost cap). Zero competitor done-for-you agency upsells by @harshsinghmp in #606, #607.
- Integrated clean, white-hat operator **Sections 1–17** (revenue-first `FATAL → REVENUE → COMPOUNDING → FLUFF` triage, 10-row scorecard, 7-check `curl` gate, `internal-link-graph.mjs`, 20-point unslop filter, Reddit 4-Gate JSON qualification, Local Maps/NAP/Service×City matrix, ecommerce Keyword-to-Page-Type tree, Merchant Center/JSON-LD parity, Amazon/Etsy SOP, `verify-redirects.sh`, recovery/isolation hygiene, 30/60/90 Tracks A/B/C, 2025–2026 recency overrides, harness-independent audit prompt, and Master Done Checklist) while excluding Section 18's promotional directory by @harshsinghmp in #602, #604, #606, #607.

### 🔀 Cross-Mode Delegation — Focused `aeo` Mode (`muse-seo`, `muse-growth`, `muse-content`, `muse-analytics`)
- Moved wire press-release privacy rules, the privacy-safe wire template, and LinkedIn Company-Page Pulse bullet formatting into existing `muse-growth:pr` by @harshsinghmp in #609, #610.
- Moved YouTube GEO packaging rules (manual captions, chapters, money-query embeds) into `muse-content:video` by @harshsinghmp in #612.
- Moved AI-search referral regex, `*-User` server-log fetcher attribution, self-reported dark-AI tracking, and AIO CTR realism (`~1.3%–2.4%`) into `muse-analytics:attribution` by @harshsinghmp in #613.
- Moved honest `/vs/` blueprints/template and micro-persona listicles to `muse-seo:content`, post-`num=100` GSC shift to `muse-seo:gsc`, and ChatGPT Business Hub profile/9-field feed prep to `muse-seo:ecommerce`, replacing duplicated crossovers in `muse-seo:aeo` with an **11-row Cross-Mode Fetch Table** by @harshsinghmp in #614.

### 🛠️ Core-Engine Reliability & Audit Hygiene (`muse-updateagents`, `muse-updatedocs`, `AGENTS.md`)
- Fixed `updateagents --audit` false positives on generated `commands/` directories and immutable `.agents/archive/` snapshots and eliminated the last 2 self-referential synthetic-wrapper hits (`14/14` AI-ready, `0` synthetic hits) by @harshsinghmp in #601, #603.
- Fixed the comma-separated `--audience` `TypeError` in `updatedocs.ts` via `parseMarkAudiences()` (supports `developer,user`, `all`; rejects empty/unknown tokens cleanly) with regression tests by @harshsinghmp in #608.
- Tightened root `AGENTS.md` to `63` lines / `6,789` bytes (`<90` lines, `<8 KB`) and synced `.docs-ledger.json` through `DP-0310` with `agentWatermark` advanced from `DP-0231` to `DP-0310` by @harshsinghmp in #599, #600, #605, #611, #615.

---

## 🛠️ What's Changed

### ✨ Features
- Expand `muse-seo` to 14 modes (`gsc`, `sprint`, `migration`) and integrate white-hat playbook Sections 1–17 with the 4-Step Tool Selection Ladder by @harshsinghmp in #602, #604, #606, #607
- Add wire privacy rule, privacy-safe template, and LinkedIn Pulse format to `muse-growth:pr` by @harshsinghmp in #609
- Add YouTube GEO packaging rules to `muse-content:video` by @harshsinghmp in #612
- Add AI-search referral and ROI attribution rules to `muse-analytics:attribution` by @harshsinghmp in #613

### ♻️ Refactors
- Separate press-release broadcasting out of `muse-seo:aeo` and route to `muse-growth:pr` by @harshsinghmp in #610
- Delegate crossover tactics from `muse-seo:aeo` to owning modes with an 11-row Cross-Mode Fetch Table by @harshsinghmp in #614

### 🐛 Fixes
- Fix `muse-updateagents --audit` false positives and eliminate self-referential synthetic-wrapper hits (`14/14` AI-ready, `0` hits) by @harshsinghmp in #601, #603
- Parse comma-separated `--audience` values and reject invalid names cleanly in `muse-updatedocs` by @harshsinghmp in #608

### 📚 Documentation
- Tighten root `AGENTS.md`, drain `docs-backlog`, and sync `CHANGELOG.md` + `.docs-ledger.json` through `DP-0310` by @harshsinghmp in #599, #600, #605, #611, #615

---

## 📊 Verification

| Metric | v10.0.0 | v10.1.0 |
|:---|:---|:---|
| Automated Tests | 1,053 | **1,055** |
| Test Files | 90 | **90** |
| Slash Commands per Harness | 469 | **472** |
| `muse-seo` Modes | 11 | **14** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v10.0.0...v10.1.0

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

---

# 🏛️ Muse Skills v10.0.0 — Apache-2.0 with NOTICE, 11-Mode SEO/AEO, and Clean Test Isolation

> **Major release: breaking license transition to verbatim Apache License 2.0 with root `NOTICE` attributing Muse Skills and MuseMemory, a whole-department Dec 2026 upgrade to `muse-seo` (8 → 11 stack-agnostic modes + zero-cost AEO workflow + upstream watch), docs-ledger resilience, unique priorities across all 46 skills, and parallel test-isolation hardening.** 1,053 automated tests across 90 files. 46 production-grade skills. 469 slash commands per harness. Zero failures. Zero credential leaks.

---

## ⚠️ Breaking Change — Licensing

- **Apache License 2.0 with `NOTICE`**: All repository code, skills, and documentation now ship under verbatim official [Apache License, Version 2.0](LICENSE) (`sha256: cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30`), accompanied by a root [`NOTICE`](NOTICE) file attributing both [Muse Skills](https://github.com/harshsinghmp/muse-skills) and [MuseMemory](https://github.com/harshsinghmp/musememory) with Apache-2.0 Section 4(d) retention guidance and a front/main-page link-back attribution request by @harshsinghmp in #596. *(Supersedes the pre-release interim `MITNC-1.0` migration in #591; prior releases up through `v9.2.0` remain historically under MIT.)*
- `package.json` declares `"license": "Apache-2.0"`, all 46 `SKILL.md` manifests declare `license: Apache-2.0`, `skills/design/muse-refactor/LICENSE` preserves its *Refactoring UI* attribution note, and `muse-updateagents/templates/` stays free of repo-owner slugs so generated client projects never leak upstream repository metadata.

---

## ✨ Highlights

### 🔎 Whole-department 2026 SEO/AEO (`muse-seo`)
- Expanded `muse-seo` from 8 to **11 stack-agnostic modes** (`ecommerce`, `international`, `drift` added), refreshed all 8 existing modes for December 2026 standards, and added a 3-tier cost gate (Tier 0 free local Bun tooling → Tier 1 optional BYO self-hosted `open-seo`/`openserp` → Tier 2 strictly gated DataForSEO) by @harshsinghmp in #578.
- Added harness-independent zero-cost `scripts/aeo-workflow.ts` (`openaeo` + calibrated `oneglanse` scoring), DNS-pinned SSRF-safe `--live` audits, Bun native `HTMLRewriter`, `scripts/seo-drift.ts`, offline HTML `scripts/seo-report.ts`, `upstream-lock.json`, and weekly `.github/workflows/seo-upstream-watch.yml` by @harshsinghmp in #576, #578.
- Fixed XML/CDATA decoding, INR/`₹`/`Rs.` pricing capture, `429` backoff, seven `detectStackSignals` false positives, unquoted `Link rel=ucp`, and MVC framework naming in advisory hints by @harshsinghmp in #577, #579, #580.

### 📚 Docs-ledger resilience & architecture alignment
- `updatedocs.ts` now preserves `.agents/context/*`-backed `agent` coverage when `.agents/context/` is absent (CI/clean worktrees) and requires at least one `.md`/`.mdx`/`.txt` file before treating a local directory as populated by @harshsinghmp in #582, #592.
- Audited and synced `docs/ARCHITECTURE.md`, `CONTRIBUTING.md`, `muse-seo/README.md`, `llms.txt`, `CHANGELOG.md`, and `.docs-ledger.json` through `DP-0296` by @harshsinghmp in #581, #583, #584, #586, #594, #597.

### 🧪 Test isolation, unique priorities & CI reliability
- Added a `beforeAll`/`afterAll` `REPO_ROOT/.agents/` clean-tree guard to `tests/skills.test.ts` and isolated all four tests that wrote inside `REPO_ROOT/.agents/` (`token-ledger`, `hardening`, `taste-engine`, `wave23-terrain-sovereignty`) into disposable `os.tmpdir()` sandboxes by @harshsinghmp in #593, #595.
- Resolved both duplicate `metadata.priority` collisions (`muse-telegram: 41 → 49`, `muse-obliterate: 21 → 48`; all 46 priorities unique), replaced the flaky `<500ms` SEO parser cap with a linear-scaling assertion, cleared the last Biome warning, updated `muse-new-project` `13-asset → 14-asset`, and added bounded retry/backoff for npm metadata-ahead-of-tarball delays in `check-deps.ts` by @harshsinghmp in #575, #585, #587, #588, #589, #590.

---

## 🛠️ What's Changed

### ⚠️ Breaking Changes
- Migrate repository license to verbatim Apache License 2.0 with root `NOTICE` attributing Muse Skills and MuseMemory (supersedes interim `MITNC-1.0` from #591) by @harshsinghmp in #596

### ✨ Features
- Expand `muse-seo` to 11 stack-agnostic modes with Dec 2026 standards, `HTMLRewriter`, drift/report CLIs, upstream watch, and 3-tier cost gate by @harshsinghmp in #578
- Add zero-cost harness-independent `aeo-workflow.ts` (`openaeo` + `oneglanse`) and SSRF-safe `--live` auditing by @harshsinghmp in #576

### 🐛 Fixes
- Preserve `.agents/context/*`-backed coverage in `updatedocs.ts` when absent or lacking doc files by @harshsinghmp in #582, #592
- Decode sitemap XML/CDATA, match INR/`₹`/`Rs.` pricing, add `429` backoff, tighten `detectStackSignals`, and name matched MVC frameworks in `muse-seo` by @harshsinghmp in #577, #579, #580
- Tolerate npm metadata-ahead-of-tarball propagation delays with retry/backoff in `check-deps.ts` by @harshsinghmp in #575
- Assign unique `metadata.priority` values to `muse-telegram` (49) and `muse-obliterate` (48) by @harshsinghmp in #588, #590
- Isolate `token-ledger`, `hardening`, `taste-engine`, and `wave23-terrain-sovereignty` tests in `os.tmpdir()` and enforce a `REPO_ROOT/.agents/` clean-tree guard by @harshsinghmp in #593, #595
- Replace brittle `<500ms` SEO parser test cap with linear-scaling check, clear Biome warning in `clean-system-cache.test.ts`, and fix `muse-new-project` `14-asset` label by @harshsinghmp in #585, #587, #589

### 📚 Documentation
- Sync `docs/ARCHITECTURE.md`, `CONTRIBUTING.md`, `muse-seo/README.md`, `llms.txt`, `CHANGELOG.md`, and `.docs-ledger.json` through `DP-0296` by @harshsinghmp in #581, #583, #584, #586, #594, #597

---

## 📊 Verification

| Metric | v9.2.0 | v10.0.0 |
|:---|:---|:---|
| Automated Tests | 1,026 | **1,053** |
| Test Files | 89 | **90** |
| Slash Commands per Harness | 466 | **469** |
| License | MIT | **Apache-2.0 + NOTICE** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v9.2.0...v10.0.0

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

---

# 🏛️ Muse Skills v9.2.0 — Evidence-First Design, Modern CLI Chains, and Hardened Cleanup

> **Minor release: Muse Design adds evidence-first contracts and two routed modes, the DOX templates and generated projects adopt rga/fd/eza-lsd CLI chains, and obliterate's removal playbooks get sharper.** 1,026 automated tests across 89 files. 46 production-grade skills. 466 slash commands per harness. Zero failures. Zero credential leaks.

---

## ✨ Highlights

### 🎨 Design that proves its claims
- Two routed modes join `muse-design` (`ux-writing` and `dashboard`), alongside shared support references (`visual-foundations`, `interface-patterns`, `evidence-protocol`) and three P0 output templates by @harshsinghmp in #571.
- `brand-assets.ts --audit --json` now reports per-check statuses, evidence, contrast measurements, not-run reasons, and critical-failure caps; generated files are never overwritten without `--force`, and `--dry-run` previews planned paths by @harshsinghmp in #571.

### 🧭 Modern CLI chains everywhere
- `muse-updateagents` prioritizes `rga` → `rg` → `grep`, `fd` → `find`, and `eza` → `lsd` → `ls` across its DOX templates, tool-audit inventory, discovery references, and routing-signal metadata by @harshsinghmp in #568.
- `muse-new-project` mirrors the same chains in generated terrain habits and the Vibeguard pre-commit hook, and fixes the invalid `rg` flag in generated `scripts/pre-commit.sh` by @harshsinghmp in #569.

### 🧹 Cleanup with evidence
- `muse-obliterate` adds `references/pacman-orphans.md` plus expanded removal, verification, and audit guidance covering exact package-name resolution, `pkexec` handling, residue and sysusers checks, AppImage twins, and legacy symlinks by @harshsinghmp in #572.

## 🛠️ What's Changed

### ✨ Features
- Add `ux-writing` and `dashboard` routed modes (18 total) and shared support-reference registration for non-routed references by @harshsinghmp in #571
- Add `--dry-run` and overwrite protection (`--force`) to `brand-assets.ts` by @harshsinghmp in #571
- Upgrade modern CLI priority chains across `muse-updateagents` templates and generated projects by @harshsinghmp in #568, #569
- Add pacman orphan and cleanup guidance to `muse-obliterate` by @harshsinghmp in #572

### 🐛 Fixes
- Fix generated `scripts/pre-commit.sh` passing an invalid `-E` flag to `rg` by @harshsinghmp in #569
- Keep non-routed support references out of mode counts and command surfaces by @harshsinghmp in #571, #572

### 🏗️ Infrastructure
- Dependency refresh: `typescript` 7.1.2, `musememory` 3.6.0, `github/codeql-action/upload-sarif` 4.39.6, `astral-sh/setup-uv` 10.4.2, and `softprops/action-gh-release` 3.0.5 by @dependabot[bot] in #573, #562, #570, #561, #560
- Refresh `bun-types` to 1.5.0 so the dependency gate stays current by @harshsinghmp in #574

### 📚 Documentation
- Remove vendor and product attributions from updated motion copy by @harshsinghmp in #571

## 📊 Verification

| Metric | v9.1.1 | v9.2.0 |
|:---|:---|:---|
| Automated Tests | 1,005 | **1,026** |
| Test Files | 88 | **89** |
| Slash Commands per Harness | 464 | **466** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v9.1.1...v9.2.0

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

---

# 🏛️ Muse Skills v9.1.1 — Safety Gates and Redacted Secret Scans

> **Patch release: audit-posture hardening plus post-merge cleanup guidance.** 1,005 automated tests. 88 test files. 46 production-grade skills. 464 slash commands per harness. Zero failures. Zero credential leaks.

---

## 🛠️ What Changed in v9.1.1

### 🔒 Audit-posture hardening
- **Clean-PR branch** (`muse-git`): requires a clean working tree and explicit approval, stops on a failed cherry-pick instead of falling back to `--skip`, and keeps the branch for recovery.
- **Exposure audit** (`muse-git`): the fail-closed secret scan runs first; manual diff/history commands mask token-shaped matches and print key markers without values.
- **Placeholder detection** (`muse-security`): a marker such as `EXAMPLE` only exempts low-entropy values, so a random-looking token is still reported.
- Token-shaped test fixtures are runtime-constructed, and `mode-signals.json` is regenerated.

### 🧹 Post-merge cleanup in the DOX templates
- Scaffolded projects inherit `workspace-cleanup.md` plus the `AGENTS.md` invariant, and `muse-git` Phase 11 sweeps regenerable leftovers after branch/worktree teardown.

## 📊 Verification

| Metric | v9.1.0 | v9.1.1 |
|:---|:---|:---|
| Automated Tests | 1,005 | **1,005** |
| Test Files | 88 | **88** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v9.1.0...v9.1.1

# 🏛️ Muse Skills v9.1.0 — Capability Ratings and a Safer Default Install

> **Minor release: every skill now declares a privilege level, the recommended `standard` selection skips first-class destructive skills, and the device doctor reports the posture.** 1,005 automated tests across 88 files. 46 production-grade skills. 464 slash commands per harness. Zero failures. Zero credential leaks.

---

## 🛠️ What Changed in v9.1.0

### 🛡️ Capability ratings for all 46 skills
- `skills.json` now maps every skill to `read-only`, `local-write`, `remote-write`, or `destructive` (1 / 28 / 14 / 3). The rubric and the Snyk/Socket finding mapping are published in `docs/SECURITY-POSTURE.md`. (#559)

### 📦 A safer default selection
- The new `standard` selection resolves `all-except:destructive` through `scripts/select-skills.ts`, so `muse-database`, `muse-clean-system-cache`, and `muse-obliterate` are opt-in. The resolver also supports direct `privilege:<level>` bundles. (#559)

### 🩺 Doctor reports the posture
- `muse doctor` prints the level counts and the standard bundle size, and fails when a skill has no valid privilege level. `scripts/skill-privileges.ts` is the shared reader. (#559)

### 🧰 Tooling
- `@biomejs/biome` 2.6.10 → 2.6.11 with the matching schema; the new formatter reflowed two union-type declarations. (#563)

## 📊 Verification

| Metric | v9.0.1 | v9.1.0 |
|:---|:---|:---|
| Automated Tests | 1,000 | **1,005** |
| Test Files | 87 | **88** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v9.0.1...v9.1.0

# 🏛️ Muse Skills v9.0.1 — Every Skill Carries the Safety Contract

> **Patch release: a shared safety contract, an automated audit-posture guardrail, and a suite-wide sweep.** 1,000 automated tests across 87 files. 46 production-grade skills. 464 slash commands per harness. Zero failures. Zero credential leaks.

---

## 🛠️ What Changed in v9.0.1

### 🛡️ One safety contract for every skill
- Added `skills/references/secure-operations.md`: an approval matrix (read-only → shared-history rewrite), the blast-radius → dry-run → snapshot → approval → verify → rollback protocol, secret-redaction rules, a third-party-input trust boundary, and the no-silent-failure rule. Every `SKILL.md` now links it from an `## Operational Safety` section. (#555, #556)

### 🤖 The gate that keeps it honest
- Added `check:audit-posture` (`scripts/check-audit-posture.ts`), wired into `bun run verify`. It fails on realistic token literals, unredacted or partially redacted secret output, destructive fenced commands without a nearby approval gate, and a missing Operational Safety section. (#555, #556)

### 🧹 Pilot sweep and hardening
- `muse-git`: destructive examples now carry approval, snapshot, and rollback lines; the secret scan fails closed instead of falling back to printing raw matches; branch and worktree cleanup no longer hides errors with `|| true` or `2>/dev/null`. (#555)
- `muse-security`: `mcp-sanitizer.ts` prints only redacted digests for credential evidence, and the MCP token example is inert. `muse-obliterate` removal examples gate `rm -rf` behind approval and report Python deletion failures instead of ignoring them. (#555, #556)
- Repointed 40 historical changelog links to their `muse-*` namespace paths; link integrity is now 100%. (#557)

## 📊 Verification

| Check | Result |
| :--- | :--- |
| Automated tests | 1,000 pass, 0 fail (87 files, 29,392 assertions) |
| Audit-posture gate | clean across all 46 skills |
| Link integrity | 845 links, 0 broken |
| Secret scan | 0 findings |
| Docs ledger | stamped for v9.0.1 |

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v9.0.0...v9.0.1

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

# 🏛️ Muse Skills v9.0.0 — Uniform `muse-*` Namespace

**Release date:** 2026-12-06 · **Channel:** stable · **Tag:** `v9.0.0`

Muse Skills v9.0.0 moves all 45 bare-name skills into the uniform `muse-*` namespace alongside `muse-security` (46 skills total). Prefixing skills eliminates `[SKILLS_CATEGORY_DIR_CONFLICT]` collisions in `npx skills` when a user's skills root contains generic category directories such as `devops/` or `research/`. Existing devices upgrade cleanly through `bun scripts/muse.ts update` or `npx skills add harshsinghmp/muse-skills`, with automatic backup-and-prune support for legacy bare-name directories and slash commands.

**Surface:** 46 skills · 408 modes · 464 commands per harness.

> [!IMPORTANT]
> Skill directory names and direct slash commands now use `muse-*` (for example `/muse-webdev`, `/muse-git`). Legacy bare names remain as routing aliases in `SKILL.md` and `skills.json` for `muse-secretary`, though `npx skills` ignores aliases during installation. See [`docs/MIGRATION-muse-namespace.md`](docs/MIGRATION-muse-namespace.md) before upgrading.

## ⚠️ Breaking Changes
| What changed | Who is affected | Action |
| :--- | :--- | :--- |
| 45 bare skill names renamed to `muse-*` (major version bump per renamed skill; `muse-security` unchanged at `1.1.0`) | All `npx skills`, `muse.ts`, and slash-command users | Upgrade via `bun scripts/muse.ts update` or `npx skills add harshsinghmp/muse-skills` |
| Installed skill paths and generated `/<skill>` / `/<skill>-<mode>` commands use `muse-*` | Users with pre-9.0.0 bare installs or scripts referencing `~/.agents/skills/<old>/` | Run `bun scripts/muse.ts doctor --fix` or `bun scripts/muse.ts prune` to back up legacy artifacts to `~/.agents/skill-backups/` |

## 🛠️ What's Changed
### ✨ Features
- Add uniform `muse-*` namespace migration tooling (`scripts/migrate-skill-names.ts`, `skills-migration.json`) and migrate all 45 non-prefixed skills, registries, routing surfaces, and live docs
- Add post-update legacy artifact backup/prune (`scripts/muse.ts update`, `scripts/muse.ts prune`, `scripts/export-commands.ts --prune-legacy`) and `doctor` `legacy-artifacts` drift detection with `--dry-run` and category-dir safety guards
- Add the migration and `[SKILLS_CATEGORY_DIR_CONFLICT]` troubleshooting guide (`docs/MIGRATION-muse-namespace.md`, `README.md`)

### 🏗️ Infrastructure
- Warn on `devDependencies`-only patch drift in PR `check:deps` runs while keeping `--strict` on release cuts and scheduled refreshes (#551)

## 📊 Verification
| Metric | v8.10.1 | v9.0.0 |
| :--- | :--- | :--- |
| Skills | 46 | **46** (`muse-*` namespace) |
| Routable Modes | 408 | **408** |
| Commands Per Harness | 464 | **464** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.10.1...v9.0.0

### 🚀 Install / Upgrade
```bash
npx skills add harshsinghmp/muse-skills
```

# 🏛️ Muse Skills v8.10.1 — Releases That Verify Themselves

**Release date:** 2026-12-05 · **Channel:** stable · **Tag:** `v8.10.1`

The release pipeline now publishes exactly the curated announcement and checks the live result. A workflow setting had appended GitHub's generated PR list and a duplicate compare link to v8.10.0; that is fixed on both branches, and `release:smoke` now fails on any body drift. No skill behavior changes.

## 🛠️ What's Changed
### 🐛 Fixes
- Publish only the curated release body by setting `generate_release_notes: false` alongside `body_path` by @harshsinghmp in #546, #548
- Verify the published body against the curated `RELEASE_NOTES.md` section, with 14 new tests by @harshsinghmp in #547

### 🏗️ Infrastructure
- Bump `github/codeql-action/upload-sarif` from 4.39.4 to 4.39.5 by @harshsinghmp via Dependabot in #535
- Align the Biome config schema with the installed 2.6.10 CLI by @harshsinghmp in #549

## 📊 Verification
| Check | Result |
| :--- | :--- |
| Automated tests | 965 pass, 0 fail (83 files) |
| Published-body parity | v8.10.0 body matches the curated section |
| Release repair dispatch | run 47490307005 succeeded |
| Secret scan | 0 findings |

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.10.0...v8.10.1

### 🚀 Install
```bash
npx skills add harshsinghmp/muse-skills
```

# 🏛️ Muse Skills v8.10.0 — Less Residue, More Proof

**Release date:** 2026-12-04 · **Channel:** stable · **Tag:** `v8.10.0`

The suite gains a complete application-removal skill and a production gate against temp-directory leaks, while the default test run becomes roughly twice as fast. The same cut removes eighteen dead scripts and closes the two leaks that had accumulated 2.1 GB on the development machine.

**Surface:** 46 skills · 408 modes · 464 commands per harness.

## ✨ Highlights
### 🧹 Removal with evidence
- The new `obliterate` skill removes an app across 13 package managers, inventories every copy first, and proves the result with command output by @harshsinghmp in #541
### 🧪 A faster, cleaner suite
- `bun run test` now matches CI and runs in 86s instead of 176s, backed by a shared temp-directory helper and a gate that fails on new production leaks by @harshsinghmp in #536, #539, #540
### 🏗️ Eighteen fewer scripts
- Ten redundant routing scripts and eight dead report generators (7,402 lines) are gone, with no loss of coverage by @harshsinghmp in #534, #537
### 🧠 Local evaluation federation
- Golden-set evaluation shards across local workers with deterministic dual-judge consensus and fail-closed merging by @harshsinghmp in #531

## 🛠️ What's Changed
### ✨ Features
- Add `obliterate` with `remove`, `audit`, and `verify` modes by @harshsinghmp in #541
- Add sharded local evaluation federation by @harshsinghmp in #531
### 🐛 Fixes
- Stop the Instatic staging leak and the swarm test's mid-flight sandbox deletion, reclaiming 2.1 GB by @harshsinghmp in #538
- Collapse `updateagents` rule pointers to single hops and enforce the 12KB router ceiling by @harshsinghmp in #532
### ⚡ Performance
- Make the default test script match CI's parallel run: 86s versus 176s serial by @harshsinghmp in #540
### 🧪 Tests
- Add the shared temp-directory helper and pin its throw and async-reject cleanup paths by @harshsinghmp in #536
### 🏗️ Infrastructure
- Add the `check:temp-dirs` gate for production `mkdtempSync` without matching cleanup by @harshsinghmp in #539
- Remove ten redundant per-version routing scripts and eight dead report generators by @harshsinghmp in #534, #537
- Cover the extracted tool-audit module with duplicate, pairing, and partition invariants by @harshsinghmp in #533
- Add the tiered release-notes template with major, minor, and hotfix worked examples by @harshsinghmp in #542, #543, #544
- Refresh Biome to 2.6.10 (af9e3c9) — @harshsinghmp

## 📊 Verification
| Metric | v8.9.0 | v8.10.0 |
| :--- | :--- | :--- |
| Automated tests | 924 | **950** |
| Test files | 78 | **82** |
| Test failures | 0 | **0** |
| Secret leaks | 0 | **0** |

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.9.0...v8.10.0

### 🚀 Install
```bash
npx skills add harshsinghmp/muse-skills
```

# 🏛️ Muse Skills v8.9.0 — Design Scope Consolidation

> **Minor release: `designscope` becomes one `design:scope` mode, the surface and artifact debt is cleared, and the bounded incident/evidence routing batch lands.** 924 automated tests. 78 test files. 45 production-grade skills. 460 slash commands per harness. Zero failures. Zero credential leaks.

---

## 🛠️ What Changed in v8.9.0

- **`designscope` merged into `design:scope` (breaking)** (`design`): the seven extraction workflows now live in one `design` mode with references in `design/references/scope.md` and scripts in `design/scripts/scope/`. The retired skill and its seven mode commands are gone. The suite is **45 skills, 405 modes, 460 commands per harness**.
- **Bounded routing batch** (`secretary`): incident-response and evidence cues take v15 to **9/40 exact · 16/40 department**; v5–v14, tuned (166/183), and regressions-v1 are unchanged. `regressions-v2` pins the fixed prompts.
- **Surface hygiene**: stale remote branches pruned to `dev`/`main`, old artifacts archived (17 MB → 216 KB active), 12 reference step sequences normalized, and CI action pins refreshed (setup-uv 10.4.0, codeql upload-sarif 4.39.4).
- **Documentation sync**: `updatedocs` 100/100 with zero broken links and zero pending ledger points; `updateagents` folded DP-0227–DP-0231 into agent context and refreshed its hash.

## 📊 Verification

| Metric | v8.8.5 | v8.9.0 |
|:---|:---|:---|
| Automated Tests | 927 | **924** |
| Test Files | 78 | **78** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.8.5...v8.9.0

# 🏛️ Muse Skills v8.8.5 — Routing Measured, Loop Closed

> **Patch release: ships the measured routing work through a frozen v15 set, moves `musememory` to the latest dist-tag, and closes the continuous routing-iteration loop.** 927 automated tests. 78 test files. 46 production-grade skills. 462 slash commands per harness. Zero failures. Zero credential leaks.

---

## 🛠️ What Changed in v8.8.5

- **Routing measured through v15** (`secretary`, routing fixtures): mode and department cues raised the measured sets to v10 **11/40**, v11 **18/26**, v12 **19/22**, v13 **28/29**, and v14 **27/29** exact/department. The tuned set is **166/182**, regressions-v1 is **12/12**, and a fresh v15 set is frozen at **6/40 exact · 14/40 department**.
- **The iteration loop is closed:** v15 is the current held-out baseline. Further routing quality work returns to the normal backlog instead of continuous set-by-set iteration.
- **`musememory` tracks latest** (`package.json`, `scripts/check-deps.ts`): the owned MCP runtime uses the `latest` dist-tag, so its patch cadence no longer fails unrelated PRs on an exact pin. The dependency gate still verifies it starts.

## 📊 Verification

| Metric | v8.8.4 | v8.8.5 |
|:---|:---|:---|
| Automated Tests | 927 | **927** |
| Test Files | 78 | **78** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.8.4...v8.8.5

# 🏛️ Muse Skills v8.8.4 — Routing Fixes, Release Automation

> **Patch release: fixes the press-release fast path and adds a measured humanize cue (v10 5/40 exact, 10/40 department), pins every P1 regression, drafts release notes from the ledger, and requires evidence for a docs mark.** 927 automated tests. 78 test files. 46 production-grade skills. 462 slash commands per harness. Zero failures. Zero credential leaks.

---

## 🛠️ What Changed in v8.8.4

- **Press-release fast path corrected** (`secretary`): the rule now needs an action verb (write/draft/prepare/issue/send/publish), so "reads like a press release" routes to `humanize:audit` instead of `growth:pr`.
- **Measured humanize cue** (`secretary`): phrase-level concept cues are matched against the normalized prompt; the `humanize:audit` cue lifts v10 to **5/40 exact, 10/40 department** (from 4/9) with the tuned set (162/178) and v7 (2/9) unchanged.
- **P1 regressions pinned** (`regressions-v1.json`): every mode-pair miss from the baseline and the press-release prompt now has a fixture that asserts its department and expected route.
- **Release notes and ledger evidence** (`release:cut`, `updatedocs --mark`): the cut materializes ledger points, then drafts note bullets; `--mark` requires `--docs` plus an `--evidence` phrase that actually appears in a named doc.
- **Held-out budget to 30 s** (`tests/routing-heldout.test.ts`): the cross-domain case ran 15.3 s under parallel `verify`; the measured cases now use the same 30 s budget as the other slow integration tests.

## 📊 Verification

| Metric | v8.8.3 | v8.8.4 |
|:---|:---|:---|
| Automated Tests | 924 | **927** |
| Test Files | 77 | **78** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.8.3...v8.8.4

# 🏛️ Muse Skills v8.8.3 — Reliability Release

> **Patch release: removes the remaining release-gate flakes — broader scaffold retries, a real budget for the measured routing gate, and a dependency check before a release branch exists.** 924 automated tests. 77 test files. 46 production-grade skills. 462 slash commands per harness. Zero failures. Zero credential leaks.

---

## 🛠️ What Changed in v8.8.3

- **Scaffold clone/pack retries** (`new-project`): Aria Builder and Instatic `git clone` and Atomic Payload `npm pack` each retry once with a fresh staging directory; the offline fallbacks remain the final fallback. The Astro create retry shipped in v8.8.2.
- **Routing held-out budget** (`tests/routing-heldout.test.ts`): the measured engineering, cross-domain, and v8 held-out cases have an explicit 15 s budget instead of the 5 s default. Cross-domain had run 5.15 s under parallel load with no code regression.
- **Pre-cut dependency check** (`scripts/cut-release.ts`): `release:cut` now runs `check:deps` before creating the release branch and stops with the failing dependency. v8.8.1 and v8.8.2 discovered drift only after the branch existed.
- **Dependency refresh**: `musememory` `3.4.4 → 3.4.5`, exact pin kept; `check:deps` reports it current.

## 📊 Verification

| Metric | v8.8.2 | v8.8.3 |
|:---|:---|:---|
| Automated Tests | 923 | **924** |
| Test Files | 77 | **77** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.8.2...v8.8.3

# 🏛️ Muse Skills v8.8.2 — Follow-up Hardening

> **Patch release: turns the v8.8.1 review follow-ups into enforced behavior — unique staging, physical path containment, honest invalid-plan accounting, and a release-notes placeholder gate.** 923 automated tests. 77 test files. 46 production-grade skills. 462 slash commands per harness. Zero failures. Zero credential leaks.

---

## 🛠️ What Changed in v8.8.2

- **Unique framework staging** (`new-project`): the Instatic, Aria Builder, and Atomic Payload branches use `mkdtemp` instead of `Date.now()`-suffixed names, so parallel runs cannot collide or be predicted.
- **Physical path containment** (`install.sh`): `physical_path` resolves symlinks in the nearest existing ancestor (and a final symlink) with `cd -P` before the `--new-project` prefix check; the `..` guard still runs first.
- **Honest invalid-plan accounting** (`swarm-dispatcher`): an invalid DAG reports `completedTasks/failedTasks/skippedTasks = 0`, `results: []`, and a summary that says no task ran and names the defect.
- **Release preflight rejects placeholders** (`check-release-ready`): a tag cannot be cut while `RELEASE_NOTES.md` still contains the skeleton title blurb, headline bullet, or placeholder test-count cells.
- **Scaffold fetch retry** (`new-project`): `bun create astro` gets one clean retry with a fresh staging directory after a failed registry fetch; the scaffold simulation no longer flakes the release gate on a transient network error.

## 📊 Verification

| Metric | v8.8.1 | v8.8.2 |
|:---|:---|:---|
| Automated Tests | 919 | **923** |
| Test Files | 76 | **77** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.8.1...v8.8.2

# 🏛️ Muse Skills v8.8.1 — Hardened Edges, Verified on Windows

> **Patch release: closes the hardening findings from the suite review — review tokens, worktrees, shell hooks, webhooks, and the Windows TEMP purge — and keeps the real Windows/macOS smoke as the proof.** 919 automated tests. 76 test files. 46 production-grade skills. 462 slash commands per harness. Zero failures. Zero credential leaks.

---

## 🛠️ What Changed in v8.8.1

- **Windows TEMP purge actually deletes** (`clean-system-cache`): the TEMP and Recycle Bin candidates were being dropped because a bare `ASK!` tier literal was consumed by delayed expansion; the internal tier is now `IRREV`, the display keeps `ASK!`, and the delete dispatcher uses single-line branches. `.gitattributes` forces CRLF for `.cmd`/`.bat`, and the Windows smoke asserts the contents are cleared while the TEMP directory survives.
- **Review secrets stay in one place** (`living-deliverable`): the review token lives only in a `0600` `review-token.txt`. It is no longer written to metadata, JSON output, or `wrangler` vars; the review URL renders a `<REVIEW_TOKEN>` placeholder and the CLI prints `[hidden]` unless asked to reveal it.
- **Fail-closed runtime** (`coupling-router`, `devops`, `new-project`, `telegram`): failed `git worktree add`/`git status` calls cannot report success or get force-pruned; federation defaults to `dev` then the repo default; duplicate swarm task ids and oversized webhook bodies are rejected; an unparsable deliverable expiry returns 410; framework scaffold failures abort.
- **Shell hooks and cross-skill contracts** (`scripts/install.sh`, `scripts/hooks/*`, `relay`, `ops`, `client-comms`, `devops`, `new-project`): installer traversal is rejected before containment; cron rejects shell metacharacters; the lease hook and secret scanner fail closed; `handoff` is a `relay` alias; devops emits a real Node template; new-project documents the generated hook.
- **Dependency refresh**: `musememory` `3.4.2 → 3.4.4` and `@biomejs/biome` `2.6.8 → 2.6.9`, exact pins kept.

## 📊 Verification

| Metric | v8.8.0 | v8.8.1 |
|:---|:---|:---|
| Automated Tests | 890 | **919** |
| Test Files | 72 | **76** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.8.0...v8.8.1

# 🏛️ Muse Skills v8.8.0 — Real Build Artifacts, Verified on Real Platforms

> **Minor release: cache cleanup now identifies build directories by their manifest and re-validates every discovery before deleting it; Windows and macOS run the cleaner in CI.** 890 automated tests. 72 test files. 46 production-grade skills. 462 slash commands per harness. Zero failures. Zero credential leaks.

---

## 🛠️ What Changed in v8.8.0

- **Manifest-verified artifact cleanup** (`clean-system-cache`, closes #491): a directory name alone is no longer evidence. Rust `target/` needs a sibling `Cargo.toml` or `CACHEDIR.TAG`; virtualenvs need `pyvenv.cfg`; Go `vendor/` needs `go.mod`; .NET `obj/bin` need a `.csproj`; `build` needs `CMakeCache.txt` or `pubspec.yaml`. Staleness uses the newest file inside, risky locations are report-only, and every discovery is re-validated immediately before deletion. Discovery prunes at the match and sizes in parallel.
- **Windows and macOS are verified in CI** (`.github/workflows/ci.yml`): a `platform-smoke` matrix runs the cleaner suite against BSD tools on macOS and an end-to-end batch + PowerShell fixture on Windows. The real runner found and fixed three Windows-only defects: inverted irreversible consent for `/only proj:`, shifted discovery columns when risk was empty, and UTF-16 state that `findstr` could not read.
- **Documentation ledger backfill**: the doctor surface repair, async embedding experiment, agent-routing fallback, and embedding-router removal (DP-0194–DP-0197) are recorded for the agent audience, so the release ledger is complete for every point since v8.7.1.

## 📊 Verification

| Metric | v8.7.1 | v8.8.0 |
|:---|:---|:---|
| Automated Tests | 881 | **890** |
| Test Files | 72 | **72** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.7.1...v8.8.0

# 🏛️ Muse Skills v8.7.1 — Doctor That Repairs What It Reports

> **Patch release: `muse doctor --fix` now installs the branch guard it reports, and a routing experiment that did not pay is recorded rather than shipped.** 881 automated tests. 72 test files. 46 production-grade skills. 462 slash commands per harness. Zero failures. Zero credential leaks.

---

## 🛠️ What Changed in v8.7.1

- **`doctor --fix` repairs the branch guard**: the check reported a missing safety net but could not install it. When the workspace has `scripts/hooks/install-hooks.sh`, `--fix` runs it and re-reads the hook; an installed device keeps the actionable message.
- **A rejected routing experiment, recorded**: extending the vector blend to overrule *confident* lexical answers cost 3–5 exact on the tuned set for +1 department on v7, at every ratio and evidence floor tried. Reverted rather than shipped.

## 📊 Verification

| Metric | v8.7.0 | v8.7.1 |
|:---|:---|:---|
| Automated Tests | 881 | **881** |
| Test Files | 72 | **72** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.7.0...v8.7.1

# 🏛️ Muse Skills v8.7.0 — Routing That Reads Meaning

> **Minor release: the router consults a vector-space second opinion when it is unsure — the first routing change to improve a blind set without costing another — plus a branch guard that refuses commits on integration branches and a resumable release cut.** 881 automated tests. 72 test files. 46 production-grade skills. 462 slash commands per harness. Zero failures. Zero credential leaks.

## 🛠️ What Changed in v8.7.0

- **Vector-space second opinion**: when the lexical router is unsure and IDF-weighted cosine over department vocabulary leads its runner-up by 2:1, the vector score re-ranks the answer. Tuned set 161 → 162 exact / 176 → 178 department, v9 blind **1 → 2 exact / 10 → 13 department** — nothing dropped. The 2:1 gate is the whole result; at 1.15:1 it cost the tuned set 23 prompts.
- **Branch guard**: a pre-commit hook refuses ordinary commits on `main`/`master`/`trunk`/`dev`/`develop`, exempting merges. `muse doctor` now reports whether it is installed.
- **Resumable releases**: `release:cut` records completed steps and resumes from the failure point; the ledger step fails fast with the exact commands instead of after a 90-second gate sweep.
- **Honest confidence**: a near-tie caps reported confidence at 75% instead of 95%.
- **`git` skill**: pre-tag gate, branch-guard pitfall, and resumable-release pitfall — shipped to every project that installs the skill.

## 📊 Verification

| Metric | v8.6.1 | v8.7.0 |
|:---|:---|:---|
| Automated Tests | 873 | **881** |
| Test Files | 70 | **72** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.6.1...v8.7.0

# 🏛️ Muse Skills v8.6.1 — Tooling That Removes the Manual Tax

> **Patch release: one command now runs every gate, one command cuts a release, and the router stops claiming certainty it does not have.** 873 automated tests. 70 test files. 46 production-grade skills. 462 slash commands per harness. Zero failures. Zero credential leaks.

---

## 🛠️ What Changed in v8.6.1

- **`bun run verify`** — 14 offline gates in one table (~35s), with per-gate timing and the tail of any failure. `--network`, `--skip`, `--list`, `--json`.
- **`bun run release:cut`** — the mechanical half of the release checklist: every version surface, changelog stamp, notes skeleton, ledger stamp, gates, branch, commit, push, PR. It stops before the tag, which `check:release-ready` guards.
- **`bun run check:release-ready`** — refuses to tag unless HEAD is `origin/main`, the tag is free, and `package.json` / CHANGELOG / notes / ledger agree.
- **Honest confidence** — a near-tie caps reported confidence at 75% instead of printing 95% beside a close call.
- **Fast-path precision** — every strong rule now has a positive and a negative probe; that table caught `flutter` matching "flutters" and `standup` matching furniture.

## 📊 Verification

| Metric | v8.6.0 | v8.6.1 |
|:---|:---|:---|
| Automated Tests | 870 | **873** |
| Test Files | 69 | **70** |
| Gates in one command | — | **14** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.6.0...v8.6.1

# 🏛️ Muse Skills v8.6.0 — Routing That Admits Uncertainty

> **Minor release: the router reports near-ties instead of guessing, two fast-path rules now match intent rather than vocabulary, installers resolve the latest release by default, and a broken release workflow can be repaired without moving a published tag.** 809 automated tests. 66 test files. 46 production-grade skills. 462 slash commands per harness. Zero failures. Zero credential leaks.

---

## 🛠️ What Changed in v8.6.0

- **Near-ties are named**: when the runner-up department is within 25% of the winner, `secretary --triage` prints `Close call: retain (13.8), webdev (11.2)` instead of implying certainty. Routing outcomes are unchanged.
- **Fast-path rules match intent**: `expo` was bundled with `react native|flutter` and sent every Expo project to the generic mobile mode; it now lands on `mobile:expo`. The review rule no longer short-circuits on the words "pull request" alone — it requires a review verb aimed at a diff. **v7 blind 1 → 2 exact**, no distribution regressed.
- **Installers resolve the latest release**: `install.sh` looks up the newest published release and keeps the pinned tag only as an offline fallback, still verifying the chosen tag against that release's `checksums.txt`.
- **Releases are repairable**: `release.yml` gained `workflow_dispatch`, which runs the workflow from the default branch, targets the latest release, and attaches assets only when that commit's checks are already green — no more re-tagging to fix a workflow bug.
- **Registry sync is idempotent**: `bun run sync` patches the two fields it owns instead of re-serialising `skills.json`, so a clean tree produces an empty diff.
- **Vector-space routing measured**: TF-IDF cosine beats the router on the blind sets (v9 10 → 22 departments) and loses on v6 (29 → 15); the conservative blend costs one tuned point. Recorded as a decision, not shipped.

## 📊 Verification

| Metric | v8.5.0 | v8.6.0 |
|:---|:---|:---|
| Automated Tests | 800 | **809** |
| Test Files | 63 | **66** |
| Skills | 46 | **46** |
| Commands / Harness | 462 | **462** |
| Routing distributions gated | 6 | **6** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.5.0...v8.6.0

# 🏛️ Muse Skills v8.5.0 — Auditable Routing Gates

> **Minor release: the routing quality gate becomes its own CI job with published numbers, mode coverage is measured instead of assumed, and the landing gate stops blocking its own commits.** 800 automated tests. 63 test files. 46 production-grade skills. 462 slash commands per harness. Zero failures. Zero credential leaks.

---

## 🛠️ What Changed in v8.5.0

- **Routing quality is published, not claimed**: the README carries a generated table of every distribution — the tuned 65.2% next to the blind sets at 2.5–7.5% — so the tuned number cannot be mistaken for routing skill. Drift-gated by `check:routing:docs`.
- **The matrix is a required check**: `routing-matrix` runs as its own CI job, is wired into the landing gate, and no longer inflates local test runs.
- **Coverage is measured**: `routing-coverage.json` records that 134 of 406 routable modes carry a curated routing signal and 272 are reachable only by name/description; the split may not grow silently.
- **A sixth blind set (v9)** written by an agent that never saw the router is gated at its honest 1/40 exact, 10/40 department.
- **The landing gate no longer poisons its own commit**: it ignores its own job and judges only the latest run per check name, so one cancelled check can no longer make a SHA unmergeable forever.
- **Phrase n-gram routing was measured and rejected**: it gained two prompts on tuned sets and moved nothing blind, so it was removed and recorded rather than kept.

## 📊 Verification

| Metric | v8.4.2 | v8.5.0 |
|:---|:---|:---|
| Automated Tests | 700 | **800** |
| Test Files | 47 | **63** |
| Skills | 46 | **46** |
| Commands / Harness | 462 | **462** |
| Routing distributions gated | 5 | **6** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.4.2...v8.5.0

# 🏛️ Muse Skills v8.4.2 — Release Hygiene Gates & Faster CI

> **Patch release: adds dependency and docs-ledger release gates, a weekly dependency-refresh tracker, backfills the ledger agent watermark, and cuts the parallel suite to about 40 seconds.** 700 automated tests. 47 test files. 46 production-grade skills. 460 slash commands per harness. Zero failures. Zero credential leaks.

---

## 🛠️ What Changed in v8.4.2

- **Dependency gate**: `bun run check:deps` fails when a direct dependency is behind the registry or the pinned `musememory` MCP runtime cannot start; CI runs it in the lint job.
- **Docs-ledger gate**: `bun run check:ledger` fails on pending docs debt or a stale release tag; the Release workflow blocks the tag on it.
- **Weekly tracker**: `.github/workflows/dependency-refresh.yml` runs every Monday, opens or updates a `dependencies` / `area:ci` / `p2` issue, and closes it when the gate is green.
- **Ledger backfill**: the agent watermark advances through DP-0126, so `updateagents --docs-backlog` starts from current state.
- **Faster suite**: the five isolated `new-project` scaffolds run concurrently (14.4s → 5.0s), lowering the parallel suite to about 40s.

## 📊 Verification

| Metric | v8.4.1 | v8.4.2 |
|:---|:---|:---|
| Automated Tests | 698 | **700** |
| Test Files | 47 | **47** |
| Suite time | ≈47s | **≈40s** |
| Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.4.1...v8.4.2

---

# 🏛️ Muse Skills v8.4.1 — Audit Follow-ups & Release Smoke

> **Patch release: closes the four post-audit follow-ups, refreshes dependencies and the docs ledger, and adds an automatic checksum-pinned smoke check for every published release.** 698 automated tests. 47 test files. 46 production-grade skills. 460 slash commands per harness. Zero failures. Zero credential leaks.

---

## 🛠️ What Changed in v8.4.1

- **Lockfile audit accepts directories**: `code-review --audit-lockfile <dir>` resolves `bun.lock`/`package-lock.json`/`pnpm-lock.yaml`/`yarn.lock` instead of failing with EISDIR.
- **CI security job**: a dedicated `security-audit` job runs boundary/tenant checks, EDR heuristic checks, and the lockfile supply-chain audit; the landing gate depends on it.
- **Release smoke**: `.github/workflows/release-smoke.yml` and `bun run release:smoke` verify the published tag commit against the release `checksums.txt` asset and the installer default ref.
- **Triage and threat model**: issue type/priority/area labels, blocked-by convention, and the installer→clone→scaffold→generated-CI threat model are documented.
- **Dependency and docs refresh**: `musememory` 3.3.0, Biome 2.6.6, `bun-types` 1.4.4; `docs/CHANGELOG.md` is marked historical; `.docs-ledger.json` is current; `twelve-asset-matrix` is now `fourteen-asset-matrix`.

## 📊 Verification

| Metric | v8.4.0 | v8.4.1 |
|:---|:---|:---|
| Automated Tests | 697 | **698** |
| Test Files | 47 | **47** |
| Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.4.0...v8.4.1

---

# 🏛️ Muse Skills v8.4.0 — Security Wave 3, Skill-Quality Gates & Faster CI

> **Minor release: the 2026-11-09 security audit's remaining waves land — honest client outputs, fail-closed gates, supply-chain pinning, path containment, and constant-time review auth — alongside the complete skill-quality program (one canonical discovery surface, import-safe scripts, repaired install URLs, reconciled docs) and a CI suite that runs in about half the time.** 697 automated tests. 16,400+ assertions. 46 production-grade skills. 460 slash commands per harness. Zero test failures. Zero tracked agent artifacts. Zero credential leaks.

---

## 🛠️ What Changed in v8.4.0

- **Honest outputs (#394)**: generated client artifacts carry a verified receipt or say "not run"; money math uses integer minor units; metering uses producer event IDs with a persisted dedupe set and clamps invoices to the spend ceiling; PII is reported by key only.
- **Fail-closed CI and supply chain (#395)**: the secret scan prints locations only and emits real SARIF; sync/landing gates run from the base ref and read check runs; release requires `vX.Y.Z`, `main` ancestry, and a protected environment; actions are SHA-pinned; `install.sh` verifies the tagged commit against a release checksum asset; `.mcp.json` has an allowlist gate.
- **Guidance and scanner truth (#396)**: SSRF allowlists, CSP/`__Host-` cookies, analytics retention and consent, Set-Cookie/CORS/CSRF gates, owner-only `.env`, pinned MCP servers, `--confirm-irreversible`, and `bun.lock` parsing.
- **Coverage gaps (#397)**: canonical path jail, constant-time review tokens, HMAC-before-parse webhook scaffolds, runner-flag rejection, cron-safe hooks, unknown-DDL flagging, Playwright error assertions, frontmatter dry-run/backups, confirmed port release, and SSRF-safe Python fetchers.
- **Skill-quality program (#373/#377–#380)**: one generated discovery surface (`bun run check:surface`) keeps SKILL tables, `argument-hint`, READMEs, `skills.json`, `llms.txt`, and `agents/openai.yaml` aligned; `updatedocs`/`new-project` are under the router cap; four scripts are import-safe; install URLs and relay branding are repaired; the `#380` contradictions are reconciled.
- **Production optimization**: `bun test --parallel` cuts the suite from ≈89s to ≈48s; CI caches package tarballs, drops two needless installs, and cancels superseded runs.
- **Release safety**: a new `tests/version-consistency.test.ts` pins `package.json` ⇄ README badge/install URL ⇄ installer default ⇄ release notes ⇄ checksum asset.

## 📊 Verification

| Metric | v8.3.0 | v8.4.0 |
|:---|:---|:---|
| Automated Tests | 408 | **697** |
| Test Files | 28 | **47** |
| Skills | 46 | **46** |
| Slash Commands / Harness | 460 | **460** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.3.0...v8.4.0

---

# 🏛️ Muse Skills v8.3.0 — Entry-Point Guard, Next 3 Follow-ups & Full-Coverage Simulations

> **Minor release: `updateagents` is entry-point gated so importing it never runs a sync, generated `AGENTS.md` files end highly technical work with a prioritized Next 3 follow-up block, the three-scenario agency simulation covers all 46 skills and gates releases, and CI caches and pins Bun to end release-asset 504 failures.** 408 automated tests. 14,729 assertions. 46 production-grade skills. 460 slash commands per harness. Zero test failures. Zero tracked agent artifacts. Zero credential leaks.

---

## 🛠️ What Changed in v8.3.0

- **Entry-point guard**: `updateagents.ts` gates its CLI program and argv parsing on `import.meta.main` (with a `process.argv[1]` fallback). Importing the module for helpers no longer runs a default sync or rewrites curated standards. Covered by `tests/updateagents-import-guard.test.ts`.
- **Next 3 follow-ups**: the generated `AGENTS.md` now requires user-facing highly technical work (code, debugging, architecture, security, infrastructure, dependencies, releases) to end with a prioritized **Next 3** block after the Layman Report. Mirrored in the root router and `updatedocs`.
- **Template render test**: `tests/updateagents-next-3-template.test.ts` proves the rule reaches rendered and freshly scaffolded `AGENTS.md` files with no unresolved placeholders.
- **Full-coverage simulations**: the three client scenarios (e-commerce, B2B SaaS, productized agency) now span every skill in `skills.json`, and the harness fails if the union drifts.
- **Release checklist**: `CONTRIBUTING.md` documents the per-release gate, including the 46/46 simulation coverage requirement.
- **CI Bun runtime**: workflows restore `~/.bun/bin/bun` from the Actions cache and pin `bun-version` to `1.4.4`, so `setup-bun` reuses the existing binary and avoids downloading each release asset on a warm cache instead of hitting the `504` failures.

## 📊 Verification

| Metric | v8.2.0 | v8.3.0 |
|:---|:---|:---|
| Automated Tests | 391 | **408** |
| Test Assertions | 14,335 | **14,729** |
| Test Files | 25 | **28** |
| Skills Count | 46 | **46** |
| Slash Commands / Harness | 460 | **460** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Quick Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.2.0...v8.3.0

---

# 🏛️ Muse Skills v8.2.0 — Universal Sync Gate & Language Enforcement

> **Minor release: every scaffolded project receives a self-contained pre-merge sync gate, `updateagents` can refresh existing workflow templates, the English-only policy now binds narration between tool calls, and URL intake rules are in the root router.** 391 automated tests. 14,335 assertions. 46 production-grade skills. 460 slash commands per harness. Zero test failures. Zero tracked agent artifacts. Zero credential leaks.

---

## 🛠️ What Changed in v8.2.0

- **Universal pre-merge sync gate**: `templates/github/workflows/sync-gate.yml` is provisioned by `new-project` and `updateagents`, is selected for every project type, and uses only Git (`git fetch` + `git merge-base --is-ancestor`). It blocks a pull request whose head does not contain the latest base without requiring a language runtime or project script.
- **Refresh path for established projects**: a plain `updateagents` run creates the workflow when missing; `updateagents --refresh-workflows` overwrites existing workflow templates while the default preserves user edits. The `git-workflow` standard records the pre-merge sync rule.
- **Repository sync gate**: `scripts/check-sync.ts` and the required `sync-gate` CI job fail stale branches, and branch protection on `dev` and `main` now requires the check alongside `bun test`, `lint`, `type-check`, `secret-scan`, and `landing-gate`.
- **Language policy**: rule 6 and the language-policy standard state that narration between tool calls is output, add a required `Known limit` section for what the file guard cannot see, add mid-turn recovery guidance, and add contract self-check assertions.
- **URL intake**: the root `AGENTS.md` router now directs every dropped URL through classify -> fetch -> dump -> owning-department routing.

## 📊 Verification

| Metric | v8.1.5 | v8.2.0 |
|:---|:---|:---|
| Automated Tests | 387 | **391** |
| Test Assertions | 14,313 | **14,335** |
| Skills Count | 46 | **46** |
| Slash Commands / Harness | 460 | **460** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Quick Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.1.5...v8.2.0

---

# 🏛️ Muse Skills v8.1.5 — Irreversible Data Hazard Banner & English Language Policy

> **Patch release: clean-system-cache gains a loud boxed irreversible-data hazard banner for ASK! selections, updateagents enforces a universal English-only working language policy across canon standards, @biomejs/biome moves to 2.6.5, and CI Bun setup absorbs release-asset CDN 504s.** 387 automated tests. 14,313 assertions. 46 production-grade skills. 460 slash commands per harness. Zero test failures. Zero tracked agent artifacts. Zero credential leaks.

---

## 🛠️ What Changed in v8.1.5

- **`clean-system-cache`: loud irreversible-data hazard banner**: before any `ASK!` confirmation prompt the CLI now prints a boxed `WARNING: IRREVERSIBLE DATA LOSS` naming each selected target and warning that deleted contents cannot be recovered. The Windows CLI prints the same box, listing every `ASK!` candidate in the catalog. `T1`/`T2`-only selections never print it, preserving warning salience.
- **`updateagents` universal English language policy**: `templates/.agents/standards/language-policy.md` becomes the 22nd canon standard and is registered in `ALWAYS_STANDARDS` plus generated `AGENTS.md`, ensuring all agent work stays strictly in English regardless of prompt language, with translated client-facing site copy as the explicit carve-out.
- **Dependencies**: `@biomejs/biome` bumped from 2.6.2 to 2.6.5 with a regenerated `bun.lock`.
- **CI resilience**: Bun setup in `ci.yml` and `release.yml` now absorbs transient `504 Gateway Timeout` errors from GitHub release asset CDNs with a guarded retry.

## 📊 Verification

| Metric | v8.1.4 | v8.1.5 |
|:---|:---|:---|
| Automated Tests | 386 | **387** |
| Test Assertions | 14,303 | **14,313** |
| Skills Count | 46 | **46** |
| Slash Commands / Harness | 460 | **460** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Quick Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.1.4...v8.1.5

---

# 🏛️ Muse Skills v8.1.4 — Cache Engine & Scaffold Fix

> **Patch release: the clean-system-cache engine grows to a 16-point architecture matrix with a candidate catalog, and `new-project` stops crashing when the emdash preset meets a missing `src/`.** 386 automated tests. 14,303 assertions. 46 production-grade skills. 460 slash commands per harness. Zero test failures. Zero tracked agent artifacts. Zero credential leaks.

---

## 🛠️ What Changed in v8.1.4

- **clean-system-cache: 16-point cache architecture matrix**: four new suite groups (AUR helpers, desktop indexes and runtimes, confirmation-gated candidates, discovery and learning) extend the previous 12-point matrix. The skill now documents candidate ownership in `references/candidate-catalog.md` so a menu can describe every entry instead of guessing.
- **Self-learning scanner description**: the `SKILL.md` frontmatter, `skills.json` registry, and `llms.txt` index carry the same rewritten description. Command surface moves from 459 to **460** per harness (46 skills + 404 `<skill>-<mode>` commands + 10 aliases).
- **`new-project` emdash scaffold fix**: the preset writes `src/live.config.ts` and `src/worker.ts` but relied on the Astro scaffold having created `src/` first. On a clean provisioning run that directory was absent, so scaffolding aborted with `ENOENT`. The directory is now created before the write. Latent on `main` before this release.
- **Test hermeticity**: `harness-hygiene` fixtures force their tracked paths past global git excludes so the public-surface gate is deterministic, and the clean-system-cache suite asserts the 16-point matrix.

## 📊 Verification

| Metric | v8.1.3 | v8.1.4 |
|:---|:---|:---|
| Automated Tests | 386 | **386** |
| Test Assertions | 14,267 | **14,303** |
| Skills Count | 46 | **46** |
| Slash Commands / Harness | 459 | **460** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Quick Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.1.3...v8.1.4

---

# 🏛️ Muse Skills v8.1.3 — Toolchain Patch

> **Patch release: TypeScript 7 and setup-uv 10 across the build and CI toolchain.** 386 automated tests. 14,267 assertions. 46 production-grade skills. Zero test failures. Zero tracked agent artifacts. Zero credential leaks.

---

## 🛠️ What Changed in v8.1.3

- **TypeScript 7.0.2**: the native compiler replaces TypeScript 5.9.3. `tsconfig.json` was already TS7-clean (`ESNext`, `bundler`, `strict`, explicit `bun-types`), and no programmatic compiler API, `tsserver`, typescript-eslint, ts-node, or tsx consumers exist. `bun.lock` is regenerated with the TS7 platform binaries; the dead `package-lock.json` stub is intentionally untouched.
- **setup-uv 10.3.3**: the CI ruff runner moves from v6.8.0 to v10.3.3. Only `.github/workflows/ci.yml` uses the action, with no `with:` inputs, so the v7–v10 breaking changes (node24, removed `server-url`, tag policy, cache defaults) are inert here.
- **Clean dependency hygiene**: the Dependabot TypeScript PR was replaced because it populated the abandoned npm lockfile instead of `bun.lock`; the replacement updates `package.json` + `bun.lock` only.
- **Documentation**: the Unreleased dependency note is stamped into this release, and the documentation ledger remains at zero pending points.

## 📊 Verification

| Metric | v8.1.2 | v8.1.3 |
|:---|:---|:---|
| Automated Tests | 386 | **386** |
| Test Assertions | 14,267 | **14,267** |
| Skills Count | 46 | **46** |
| TypeScript | 5.9.3 → 7.0.2 | **7.0.2** |
| setup-uv | 6.8.0 → 10.3.3 | **10.3.3** |
| Test Failures | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Quick Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.1.2...v8.1.3

---

# 🏛️ Muse Skills v8.1.2 — Audit & Boundary Hardening

> **The updateagents follow-up release: honest 14-asset scoring, a boundary fence across every write mode, and a clean 14/14 audit on this repository.** 386 automated tests. 14,267 assertions. 46 production-grade skills. Zero test failures. Zero tracked agent artifacts. Zero credential leaks.

---

## 🛠️ What Changed in v8.1.2

- **Honest audit scorecard**: the denominator is derived from the actual checks (14), so the engine can no longer report a false `13/13 AI-Ready` while an asset is failing. The root `AGENTS.md` router is back under the 90-line budget, and the matrix documents the Workspace Terrain Maps asset.
- **Boundary fence across every write mode**: `--sanitize`, `--promote`, and `--hygiene --consolidate/--purge` now refuse an umbrella workspace that merely contains repositories. Sanitization and audit skip nested VCS roots and `.stversions/` backups; a `--promote` target outside the workspace or inside a nested clone is refused unless `--follow-nested-repos` is set.
- **Audit classification**: compiled IDE artifacts (`.github/copilot-instructions.md`, `.cursor/rules/*.mdc`), generated `.opencode/commands/`, and `.stversions/` backups are treated as destinations, not legacy debts. This repository now audits **14/14**.
- **Instruction-source matching locked**: regression tests pin `agents/` personas, lowercase legacy names, and bare extensions as non-sources while preserving known names, `*.instructions.md`, rules/convention names, and harness rule directories.
- **Sanitize fixture hardening**: the boundary test assembles its synthetic marker at runtime so a release sanitization pass never rewrites the fixture.

## 📊 Verification

| Metric | v8.1.1 | v8.1.2 |
|:---|:---|:---|
| Automated Tests | 375 | **386** |
| Test Assertions | 14,226 | **14,267** |
| Skills Count | 46 | **46** |
| Repository Audit | 13/14 | **14/14** |
| Test Failures | 0 | **0** |
| Tracked Agent Artifacts | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Quick Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.1.1...v8.1.2

---

# 🏛️ Muse Skills v8.1.1 — updateagents Workspace Boundary Hotfix

> **Patch release for the 2026-11-03 cross-repository data-loss incident.** 375 automated tests. 14,226 assertions. 46 production-grade skills. Zero test failures. Zero tracked agent artifacts. Zero credential leaks.

---

## 🛠️ What Changed in v8.1.1

- **Nested-repository boundary fence**: instruction discovery stops at every nested VCS root (`.git` directory or file, `.hg`, `.svn`). An umbrella directory that is not itself a repository refuses to adapt anything and exits non-zero with the discovered paths. `--follow-nested-repos` (default `false`) is the only opt-in.
- **`agents/` is product content**: persona and subagent-definition trees are never classified as runtime instructions or rewritten into adapters.
- **Pre-write plan and confirmation**: `--dry-run` prints every source path and its replacement adapter and writes nothing. Multi-file or non-root adaptation requires `--yes` or an interactive prompt; non-interactive runs abort with zero writes.
- **Archive-before-adapt**: exact originals are snapshotted under `.agents/archive/agent-instructions/` with SHA-256 provenance before any rewrite.
- **Preserved behavior**: root `AGENTS.md` is never regenerated, `CLAUDE.md` stays exactly `@AGENTS.md`, existing snapshots work, and `.memory/**` remains untouched.

## 📊 Verification

| Metric | v8.1.0 | v8.1.1 |
|:---|:---|:---|
| Automated Tests | 371 | **375** |
| Test Assertions | 14,193 | **14,226** |
| Skills Count | 46 | **46** |
| Test Failures | 0 | **0** |
| Tracked Agent Artifacts | 0 | **0** |
| Secret Leaks | 0 | **0** |

## 🚀 Quick Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.1.0...v8.1.1

---

# 🏛️ Muse Skills v8.1.0 — Session-Proof Docs & Clean Agent Roots

> **Documentation that remembers, agent context that catches up, and project roots that stay clean across every harness.** 371 automated tests. 14,193 assertions. 46 production-grade skills. 458 slash commands per harness. Zero test failures. Zero tracked agent artifacts. Zero credential leaks.

---

## 🌟 What's New in v8.1.0

- **Documentation Point Ledger (`updatedocs` v2.8.0)** (#331): Every change that owes docs is now a sequential `DP-####` point in `.docs-ledger.json` with developer, user, and agent coverage, phrase-based evidence, a documented watermark, and shipped state. `--ledger` catches up forgotten sessions, `--checkpoint` advances only when complete, `--check-points` gates CI, `--whats-new` projects audience-specific notes, `--write-changelog` / `--write-client-changelog` publish managed blocks, and `--install-hook` captures every commit. Full reference: `updatedocs/references/DOCS-LEDGER.md`.

- **Agent Docs Backlog (`updateagents` v2.6.0)** (#331): `--docs-backlog` folds completed agent-facing points into `.agents/context/current.md`, stops at the first point still owing agent docs, and advances an independent agent watermark. The default sync consumes ready points automatically. Full reference: `updateagents/references/docs-backlog.md`.

- **Harness Hygiene & Clean Roots (`updateagents` v2.6.0)** (#331): `--hygiene` detects IDE/ADE/CLI artifacts at the root; `--hygiene --consolidate` archives and moves non-active artifacts under `.agents/`; `--hygiene --purge --yes` handles disposable caches. The running harness is detected and always skipped, managed adapters are preserved, and every archive writes a SHA-256 manifest. `--install-excludes` keeps agent state in local-only `.git/info/exclude`, while the public `gitignore.template` stays free of harness names and the new `gitignore.private.template` holds internal rules. Session, pre-commit, and pre-push hooks plus `check:hygiene` gate the workflow. Full reference: `updateagents/references/harness-hygiene.md`.

- **Client Onboarding Engine (`new-project` v2.8.0)** (#331): A five-section onboarding interview (identity, business, offerings/scope, engagement terms, technical access) with 30+ granular flags and JSON/Markdown `--intake` support. The engine renders the complete `Client-Intake/` suite and a client-aware `start-here.md` from real answers, then compiles `.agents/brand/` and `.agents/context/`. The decision tree now spans twelve archetypes with granular framework, CMS, commerce, database, auth, palette, and deployment choices. Full reference: `new-project/references/client-onboarding.md`.

- **Public-Safe Gitignore Split** (#331): Agent and harness paths are no longer advertised in the committed `.gitignore` template. Local excludes are installed through `updateagents --install-excludes`; `new-project` and `updateagents --scaffold` do this automatically when the target is a git repository. This repository dogfoods the model: the public `.gitignore` keeps a pointer, and the internal patterns live in `.git/info/exclude`.

- **Capability Sweep Fix** (#331): Scaffolding templates under `templates/` are no longer misreported as invisible skill reference files. The live capability sweep is back to 100% with zero undocumented capabilities.

---

## 📊 Suite Verification & Stats

| Metric | v8.0.1 | v8.1.0 |
|:---|:---|:---|
| Automated Tests | 366 | **371** |
| Test Assertions | 14,131 | **14,193** |
| Skills Count | 46 | **46** |
| Command Surface | 457 | **458** |
| Test Failures | 0 | **0** |
| Tracked Agent Artifacts | 0 | **0** |
| Secret Leaks | 0 | **0** |

---

## 🚀 Quick Install

```bash
npx skills add harshsinghmp/muse-skills
```

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.0.1...v8.1.0
