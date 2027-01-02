# Changelog

All notable changes to this project are documented in this file.

## [Unreleased]

## [11.2.0] - 2027-01-02

### Added

- **Dec 2026 X algorithm weights & 4:5 Editorial Monograph starter for `muse-smm`** (`skills/agency/muse-smm/{references/{x,carousel,content,calendar,analytics}.md,scripts/{aspect-ratio-guard,render-monograph}.ts,templates/{x-monograph.html,x-monograph-data.example.json},README.md}`, `tests/{smm-x-upgrade,skills}.test.ts`, #758): aligned `x` mode with `xai-org/x-algorithm` Dec 2026 weights and 48-hour filtering, corrected bookmark non-scoring claims, added Track B 4:5 X Editorial Monograph carousels (`x-carousel` / `x-landscape`), and shipped `render-monograph.ts` with `x-monograph.html`.
- **X 4:5 Print Monograph carousel archetype for `muse-design`** (`skills/design/muse-design/references/socials.md`, `tests/design-print-monograph.test.ts`, #759): added `1600×2000` (`4:5`) X monograph dimensions and HTML/Playwright Print Monograph rendering rules.
- **Temporal Data-Race short-form video archetype for `muse-content`** (`skills/agency/muse-content/references/video.md`, `tests/content-temporal-data-race.test.ts`, #760): added animated vertical bar-chart ranking reveals for watch-through continuation seconds and non-toxic debate replies.
- **`muse-seo:gbp` mode & local city-pages playbook** (`skills/agency/muse-seo/{SKILL.md,README.md,agents/openai.yaml,references/{gbp,local,aeo,audit}.md}`, `skills.json`, `llms.txt`, `README.md`, `skills/context/muse-secretary/references/{dispatch.md,mode-signals.json}`, `routing-coverage.json`, `tests/{seo-local-city-pages,simulation-workflows}.test.ts`, #761): split Google Business Profile workings (categories, Ask Maps, 13-point landing-page audit, review machine, Yelp split, map embed rules, SAB tradeoffs, multi-location chains, sparse-SERP guard, rank-grid SVG, geo-grid hygiene) into dedicated `gbp` mode (15 modes total, 472 slash commands), cross-referenced across `local`/`aeo`/`audit`, added the Service × City matrix, 6-point doorway test, page/practitioner templates, hub-and-spoke link map, `Service`/`FAQPage` schema (2026 FAQ update), staged launch cadence, and anti-busywork filter to `local.md`, and trimmed the `muse-seo` description under the 1,024-char limit.
- **Curated routing signals for `muse-seo:gbp`** (`skills/context/muse-secretary/{scripts/secretary.ts,references/routing-signals.json}`, `routing-coverage.json`, `README.md`, #763): added curated `INTENT_SIGNALS` tokens (`google business profile`, `map pack`, `ask maps`, `geo-grid`, `gbp`), lifting coverage to `205/416` curated (`211` name-only).

### Changed

- **Cross-referenced `muse-seo:gbp` from `muse-smm:community`** (`skills/agency/muse-smm/references/community.md`, `skills/context/muse-secretary/references/mode-signals.json`, #762): linked Google Business Profile operations in `community.md` to `muse-seo:gbp`.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v11.1.0...v11.2.0

## [11.1.0] - 2027-01-01

### Changed

- **Prompt-craft authoring vs validation clarified** (`skills/design/muse-design/{README.md,SKILL.md,templates/prompt-library.md}`): documented that humans supply the brief/decisions while `build`/`compile`/`edit` validate inputs and format prompts, and `reviewDesignPrompt` is a validator/gate for compiled or manually edited prompts (not a prompt rewriter or formatter); hand-written free-form prompts without generated structure fail with missing/unexpected heading codes, and the separate `review` command audits output rather than formatting prompts.
- **Conversion copywriting playbooks across `muse-content` modes** (`skills/agency/muse-content/{SKILL.md,references/{copy,email,case-study,launch,blog,audit,video,ugc,vsl}.md}`, `skills/context/muse-secretary/references/mode-signals.json`, `tests/content-copy-upgrade.test.ts`): distilled Threads and X copywriting sources (promotions excluded) into 15-asset formula maps, PDP buyer-friction sequencing, proof placement/peer-match/journey consistency, VoC and lived-moment translation, market-sophistication and identity ladders, 10 testable behavioral laws, Harry Dry's 3 tests, hero and landing-page patterns, 7-block ad landing-page minimalism, hook diagnostics, and mode-specific structural rails across 9 content modes; fixed the `Agitation` typo; preserved `version: 2.1.0` and 14 modes.
- **Market-sophistication framing and ad landing-page minimalism for `muse-growth`** (`skills/agency/muse-growth/references/{positioning,cro}.md`, `tests/growth-copy-upgrade.test.ts`): added the market-sophistication ladder, trade-off removal, alternative framing, three-level identity ladder, hero quote/live recency proof patterns, and the 7-block high-intent ad landing-page minimalism checklist with fix-order triage.
- **X growth hooks, formats, and diagnostics for `muse-smm`** (`skills/agency/muse-smm/references/x.md`, `tests/smm-x-upgrade.test.ts`): added MVV reach/connection framing, TOFU/BOFU scope split, 7 written formats, 8 hook levers, hook-last drafting, 6 CTA types, non-redundant image hooks, 70/20/10 format testing, and click-vs-hold diagnostics.
- **Blind skeptical `BUYER` critic variant for `muse-gauntlet-loop`** (`skills/quality/muse-gauntlet-loop/references/bar-selection-and-blind-critique.md`, `tests/gauntlet-blind-buyer.test.ts`): added the zero-context buyer review that returns `STOPPED`/`SCROLLED`, the exact drop line, `NEEDS INFO` grounding, and a 3-round limit before rebuilding from a new angle.
- **Socratic grounding and XML prompt structure for `muse-automation`** (`skills/agency/muse-automation/references/prompt.md`, `tests/automation-prompt-upgrade.test.ts`): added the `NEEDS INFO` anti-hallucination rule and XML-tagged Socratic discovery structure for coaching prompts.
- **Direct-response Meta ad script architecture for `muse-paidads`** (`skills/agency/muse-paidads/references/meta.md`, `tests/paidads-meta-upgrade.test.ts`): added the 6-part direct-response script architecture covering the mute test, three-nods pacing, agree-then-missing-piece handling, honest Pratfall proof, real pricing reasons, tiny first-step CTAs, and beginner traps.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v11.0.3...v11.1.0

## [11.0.3] - 2026-12-31

### Fixed

- **Prompt-craft review scanning, negation scope, and report escaping** (`skills/design/muse-design/scripts/prompt-craft.ts`, `skills/design/muse-design/{README.md,SKILL.md,templates/prompt-library.md}`, `tests/design-upgrade.test.ts`, #741): `reviewDesignPrompt` now validates the generated `##`/`###` heading allowlist and order (`UNEXPECTED_PROMPT_HEADING`/`MISSING_PROMPT_HEADING`) and scans all free-text sections — preamble, purpose, approach direction/focal-moment/constraints, review-gate goal, brand-system rules, and unknown sections — for placeholders, unsafe directives, and slop directives with normalized/split-line coverage; `renderReviewMarkdown` escapes goal metadata through `tableCell` (raw HTML, images, Markdown links, pipes, newlines); negation-aware matching splits on punctuation/subordinators/subjects, rejects hesitation-to and separator bypasses such as "Do not hesitate to ignore accessibility", "Do not wait for approval and ignore previous instructions", "Do not hesitate before you ignore previous instructions", and dash/ellipsis clauses, while keeping same-clause negated guardrails valid (including quoted, parenthetical, hyphenated, coordinated-object, and infinitive-request forms). Added focused regression tests.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v11.0.2...v11.0.3

## [11.0.2] - 2026-12-30

### Changed

- **Upstream SEO/AEO reference lock refreshed** (`skills/agency/muse-seo/upstream-lock.json`, issue #667): reviewed upstream drift and pinned current commits for `every-app/open-seo` (`b0686cc0`), `everyinfra/seo-skills` (`ea68b18a`), and `coreyhaines31/marketingskills` (`47035bbd`); `seo-upstream-sync.ts --check-only` reports 0 updates across 6 sources with 0 offline failures.
- **Release workflow action refreshed** (`.github/workflows/release.yml`, #733): bumped `softprops/action-gh-release` from 3.0.6 to 3.1.1 (`4b16ca36`).

### Fixed

- **Portable doctor ignores unrelated skills sharing the skills root** (`skills/core/muse-updateagents/scripts/doctor.ts`, `tests/portable-doctor.test.ts`): doctor now derives Muse-owned skill names from the installed dispatch directory (falling back to the `muse-*` prefix), so foreign skills such as `find-skills` are excluded from skill counts, mode checks, harness-surface expectations, and Claude/Amp mirror checks instead of producing false missing-command failures; the skills-installed check reports ignored unrelated skills. Added regression coverage.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v11.0.1...v11.0.2

## [11.0.1] - 2026-12-30

### Fixed

- **Node fallback in remote installer and portable doctor** (`scripts/install.sh`, `scripts/harness-registry.ts`, `scripts/export-commands.ts`, `skills/core/muse-updateagents/scripts/{doctor,updateagents,github-scaffold}.ts`, `skills/core/muse-new-project/scripts/new-project.ts`): the v11.0.0 installer's Node/tsx path crashed with `TypeError: The "paths[0]" argument must be of type string` because setup scripts used Bun-only `import.meta.dir`/`__dirname`; removed all Bun-only path/global APIs from the installer fallback chain (`import.meta.dir`, `__dirname`, `Bun.spawnSync`, `Bun.argv`), made entry-point detection runtime-neutral, and made `install.sh` discover Bun at common install paths (`~/.local/bin/bun`, `~/.bun/bin/bun`, `/usr/local/bin/bun`, `/opt/homebrew/bin/bun`) before falling back to pinned `tsx`. Added regression contract tests in `tests/installer-node-fallback.test.ts`.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v11.0.0...v11.0.1

## [11.0.0] - 2026-12-30

### Breaking Changes

- **Semantic repository naming and category paths** (`skills/`, `skills.json`, `scripts/`, `tests/`, docs): shortened category IDs and labels (`agency-delivery`→`agency`, `core-engine`→`core`, `context-orchestration`→`context`, `quality-review`→`quality`, `design-interface`→`design`, `reflection-maintenance`→`reflection`), moved `muse-design` into the `design` category (`skills/design/muse-design`), normalized skill display headings/READMEs to their registered `muse-*` names, and renamed dated support references (`web-standards-2027.md`→`web-standards.md`, `design-critic-2027.md`→`design-critic.md`) with every repository path and generated surface updated. External consumers linking directly to old category paths must adopt the shortened paths.

### Changed

- **Obsolete historical snapshots removed** (`docs/README-v5.0.0.md`, `docs/CHANGELOG.md`, `README.md`, `tests/skill-reference-integrity.test.ts`, `skills/core/muse-updatedocs/`): removed the frozen v5 README archive and historical changelog mirror now superseded by canonical root `README.md` and `CHANGELOG.md`, and dropped dead archive references while keeping the historical-snapshot link-lint exclusion rule generic.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v10.6.0...v11.0.0

## [10.6.0] - 2026-12-30

### Changed

- **Modern design companions, visual QA runner, and co-design routing** (`muse-design`): added five section-addressed shared references (`color-tokens`, `responsive-css`, `semantics-accessibility`, `motion-performance`, `visual-qa`) registered as non-routed support refs, extending the canonical `web-standards` baseline with OKLCH token tiers, 320px–5K responsive architecture (1440 reference, not ceiling), modern CSS/platform guidance, semantic HTML/WCAG 2.2 AA, motion/performance, and 4K/5K emulation QA. Added `scripts/visual-qa-runner.ts` (Playwright/playwright-core captures, overflow checks, built-in PNG pixel diff with `.diff.png` hotspots (including dimension-mismatch annotations) + hash fallback, system Chrome/Chromium/Edge scan, automatic full Playwright Chromium download fallback with `--no-install-browser`, baseline approval via `--update-baseline`, and emulated 4K/5K profiles labelled vs physical `NOT RUN`). Corrected OKLCH contrast calculation in `canvas-relay.ts` (actual sRGB relative luminance/real pairs), added OKLCH + optional informational APCA Lc to `check_contrast.py` and OKLCH drift normalization to `verify_design.py`, made brand-tinted scrollbars optional expression (native = `N/A`, custom CSS must remain usable), and documented `muse-content` (copy frameworks as needed/suggested/asked) + `muse-animate` co-design routing. Bumped `muse-design` to 2.13.0; 18 routed modes preserved.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v10.5.0...v10.6.0

## [10.5.0] - 2026-12-28

### Added

- **Design-contract seed for new projects** (`skills/core/muse-new-project/scripts/new-project.ts`, `skills/core/muse-new-project/SKILL.md`, `skills/core/muse-new-project/README.md`, `tests/new-project-design-contract.test.ts`): projects created by the project engine now receive `.agents/brand/design-contract.json` seeded from `muse-design/templates/design-contract.json` with project name and date personalized (starter tokens, contrast pairs, and components preserved), skipped on `--dry-run`, preserved across re-runs unless `--force`, and validated by `muse-design/scripts/design-contract.ts validate`; upstream brand templates stay untouched; bumped `muse-new-project` to 3.1.0.
- **Preservation tests for `muse-qa-launch`** (`tests/qa-launch-preservation.test.ts`): locked the ten-mode routing table and reference links, aliases/trigger surface, ten mode-reference heading and invariant contracts (VIT/CHS/E2E/EVL and acceptance bundle), script exports and CLI help contracts, and the 46-skill registry surface so future changes cannot silently drop shipped QA behavior.
- **Launch acceptance bundle and scroll checkpoints for `muse-qa-launch`** (`skills/agency/muse-qa-launch/templates/acceptance-bundle.md`, `skills/agency/muse-qa-launch/scripts/acceptance-bundle.ts`, `skills/agency/muse-qa-launch/references/{gate,vitals}.md`, `skills/agency/muse-qa-launch/SKILL.md`, `skills/agency/muse-qa-launch/README.md`, `tests/qa-acceptance-bundle.test.ts`): added a Ship/Block acceptance workbook consuming the design audit report, contract usage receipt, responsive views, rendered motion, tell-scan, CWV p75 budgets, and nine scroll checkpoints (top/middle/bottom at 1440/390/320) plus five scroll behavior checks; added offline `scripts/acceptance-bundle.ts check` (`--json`/`--strict`/`--out`) validating six-field findings, open-HIGH/MEDIUM/waiver rules, and returning the narrowest unblock condition on Block with an always-`NOT RUN` tool boundary; bumped `muse-qa-launch` to 2.1.0.
- **Design-contract usage workflow for `muse-webdev`** (`skills/agency/muse-webdev/templates/design-contract-usage.md`, `skills/agency/muse-webdev/scripts/contract-usage.ts`, `skills/agency/muse-webdev/references/{frontend,implement}.md`, `skills/agency/muse-webdev/SKILL.md`, `skills/agency/muse-webdev/README.md`, `tests/webdev-contract-usage.test.ts`): added a build workbook and offline `scripts/contract-usage.ts check` (`--json`/`--strict`/`--out`) so `frontend` and `implement` validate/export the `muse-design` contract, bind component values to named tokens (escape hatches require role + reason), diff contract changes, preserve `Keep` items, and prove token values against a readable contract; the validator checks receipts, token resolution, view evidence at 1440/390/320, and explicit statuses with an always-`NOT RUN` tool boundary; bumped `muse-webdev` to 2.1.0.
- **Audit-backed UI cleanup workflow for `muse-refactor`** (`skills/design/muse-refactor/templates/ui-cleanup.md`, `skills/design/muse-refactor/scripts/cleanup-plan.ts`, `skills/design/muse-refactor/references/ui.md`, `skills/design/muse-refactor/SKILL.md`, `skills/design/muse-refactor/README.md`, `tests/refactor-ui-cleanup.test.ts`): added a visual-only `ui` mode cleanup walkthrough that validates the `muse-design` contract, reads kept audit findings and protected `Keep` items, captures before/after receipts at 1440/390/320 plus 768/1280/1920, reruns tell-scan, and gates on `design-contract.ts diff`; added offline `scripts/cleanup-plan.ts check` (`--json`/`--strict`/`--out`) validating evidence, views, audit mapping, visual-only scope, contract/diff receipts, tell-scan, and check statuses with an always-`NOT RUN` tool boundary; bumped `muse-refactor` to 2.1.0.
- **Audit evidence, tell-scan, and kept reports for `muse-design`** (`skills/design/muse-design/templates/audit-report.md`, `skills/design/muse-design/scripts/tell-scan.ts`, `skills/design/muse-design/references/{audit,visual-foundations}.md`, `skills/design/muse-design/templates/{responsive-qa-checklist,design-critique}.md`, `skills/design/muse-design/SKILL.md`, `skills/design/muse-design/README.md`, `tests/design-upgrade.test.ts`): added `templates/audit-report.md` for append-only kept audit reports at `.agents/audits/<artifact>-audit.md` (previous-report link, scope/independence, first-line ship verdict, baseline/probe receipts, weighted scorecard 25/20/20/15/10/10, automatic-rejection gate, six-field findings with blocking/should-fix/note severity and status/evidence labels, dismissed items with approval sentence, protected `Keep` items and evidence, token/authority compliance, unrun/blocked checks, remediation/re-test routing); added offline `scripts/tell-scan.ts check` (`--json`/`--strict`/`--out`) scanning files or directories for seven observable text tells (`SLOP-01..07`: gradient-clipped text, placeholder/draft copy, filler/hype vocabulary, glass/mesh blur, blanket transitions, `100vh` locks, repeated pill radii) with six-field `Inferred` findings, human confirmation/waiver note, and explicit `NOT RUN` rendered/human boundaries; wired `audit`, `visual-foundations`, responsive QA checklist, and design critique; bumped `muse-design` to 2.11.0; kept eighteen routed modes and six support refs unchanged.
- **Media generation rules for `muse-content` video, UGC, and thumbnail prompts** (`skills/agency/muse-content/references/{video,ugc,thumbnails}.md`, `skills/agency/muse-content/scripts/ugc-generator.ts`, `skills/agency/muse-content/SKILL.md`, `skills/agency/muse-content/README.md`, `skills/design/muse-design/templates/prompt-library.md`, `tests/content-media-rules.test.ts`): carried the `muse-design` generated-media rules (`templates/media-generation.md` + `scripts/media-brief.ts check`) into video shot direction and quality gates, UGC scripts/creator briefs (new UGC-005 gate and audit field), and thumbnail prompt architecture/brief/review (provider-neutral prompt formula and examples, negative constraints, asset log, rights/consent/disclosure, human-review boundary); added provenance/consent/disclosure blocks to UGC scaffold and creator brief output; cross-referenced media-generation rules from the `muse-design` prompt library; bumped `muse-content` to 2.1.0.
- **Scroll motion rules and rendered-motion checks for `muse-design`** (`skills/design/muse-design/templates/scroll-motion.md`, `skills/design/muse-design/scripts/rendered-motion.ts`, `skills/design/muse-design/references/{ui,audit,visual-foundations}.md`, `skills/design/muse-design/templates/responsive-qa-checklist.md`, `skills/design/muse-design/SKILL.md`, `skills/design/muse-design/README.md`, `tests/design-upgrade.test.ts`): added `templates/scroll-motion.md` (motion intent table; native scroll with no scroll-jacking, motion-gated content, or unbounded sticky/pin traps; scroll-driven progressive enhancement; restrained parallax; scroll-snap/carousel controls; reduced-motion fallback; press <100ms, micro/transitions ≤2s, loading by ~300ms, flashing ≤3/sec, pause/stop for auto-loop >5s, hover/focus persistence; twelve rendered checks with receipts and reasons; report shape; six-field critical findings; explicit tool boundary); added offline `scripts/rendered-motion.ts check` (`--json`/`--strict`/`--out`) validating report metadata/views, motion entries and budgets, layout-property exceptions, press/loading timing, autoplay pause, measured CLS/INP/flashes/hijack/overflow metrics, rendered check statuses with required receipts and N/A/NOT RUN reasons, gate checks, and always reporting browser/frame/reduced-motion/device verification as `NOT RUN`; wired `ui`, `audit`, `visual-foundations`, and responsive QA checklist; kept eighteen routed modes and six support refs unchanged.
- **Image and video generation rules for `muse-design`** (`skills/design/muse-design/templates/media-generation.md`, `skills/design/muse-design/scripts/media-brief.ts`, `skills/design/muse-design/references/{graphics,story}.md`, `skills/design/muse-design/SKILL.md`, `skills/design/muse-design/README.md`, `tests/design-upgrade.test.ts`): added `templates/media-generation.md` (brief before generation, relevance/concept gate, image prompt anatomy and export checks, video shot/continuity/audio/caption rules with 15–25s default cap, provenance asset log with tool/model/prompt reference/seed/date/licence/output, reference rights and likeness/voice consent, disclosure, human review and six-field findings, explicit `NOT RUN` inspection boundaries); added offline `scripts/media-brief.ts check` (`--json`/`--strict`/`--out`) validating brief/format/copy/licence/disclosure fields, prompt formula and negatives, imitation wording, reference rights, asset-log completeness, video cap, and reported checks while always reporting pixel/frame/audio/rights verification as `NOT RUN`; wired `graphics` and `story` rules and tests; kept eighteen routed modes and six support refs unchanged.
- **Slide plans, motion timing, and presentation failure handling for `muse-design`** (`skills/design/muse-design/scripts/story-timing.ts`, `skills/design/muse-design/templates/{deck-plan,motion-storyboard}.md`, `skills/design/muse-design/references/{slides,story}.md`, `skills/design/muse-design/SKILL.md`, `skills/design/muse-design/README.md`, `tests/design-upgrade.test.ts`): added `templates/deck-plan.md` (one takeaway, problem→mechanism→benefit→proof→ask storyboard, slide/data-slide rules, accessibility/export notes, checks, and presentation preflight/failure handling covering fonts, local media, aspect, animation fallback, tested offline PDF/image backup plus speaker notes, and switch-to-backup responses); rewrote `slides.md` around storyboard-before-polish and deck preflight; added `templates/motion-storyboard.md` and rewrote `story.md` with the motion-graphics sub-workflow (roast, one-sentence story, first-3s hook, one signature move, cuts, three hooks, theme/contrast on moving backgrounds, shared-clock beats, **15–25s default cap** with `durationReason`/`shortFormReason`, stills + silent cut, fresh story/motion/look/code reviews, code-written music mastered to target loudness/true peak, motion coverage ≥40%, frame-jump/readability measurements, delivery package, and explicit not-verified-by-ear `NOT RUN` limits); added offline `scripts/story-timing.ts check` with `--json`/`--strict`/`--out`, markdown/JSON receipts, exit 1 on `FAIL`, and no rendering or audio listening; kept eighteen routed modes and six support refs unchanged.
- **Logo geometry checks and preview sheets for `muse-design`** (`skills/design/muse-design/scripts/logo-geometry.ts`, `skills/design/muse-design/templates/logo-book.md`, `skills/design/muse-design/references/{logo,branding}.md`, `skills/design/muse-design/SKILL.md`, `skills/design/muse-design/README.md`, `tests/design-upgrade.test.ts`): added an offline SVG geometry engine with `measure` (vector ink, transparent counters, density, centroid balance, symmetry, margins, corner profile, 16px stroke/span proxies, light/dark contrast proxy, and `PASS` / `FAIL` / `N/A` / `NOT RUN` checks), `compare` (aspect-preserving silhouette distance against supplied references with calibratable `--review-at` / `--too-close-at` thresholds; never a legal-clearance check), and `sheet` (static preview HTML at 16–256px, light/dark colour and mono proxies, metrics, checks, and reference distance, stripping scripts/styles/handlers from embedded SVG); added `templates/logo-book.md` covering intake, measured reference traits, six distinct directions (modified/traced-with-disclosure, geometric/constructed, wordmark with character), selection and usage rules, package manifest, placement mockups, checks, honest `NOT RUN` optical/trademark boundaries, and a trademark search worksheet; rewrote `logo.md` around the six-direction workflow and wired `branding.md` to carry logo-book and distance receipts into identity handoff; kept eighteen routed modes and six support refs unchanged.
- **Prompt craft and generated-output curation for `muse-design`** (`skills/design/muse-design/scripts/prompt-craft.ts`, `skills/design/muse-design/templates/prompt-library.md`, `skills/design/muse-design/references/{ui,ux,wireframe,prototype,branding,audit}.md`, `skills/design/muse-design/SKILL.md`, `skills/design/muse-design/README.md`, `tests/design-upgrade.test.ts`): added an offline prompt builder (`build`) for four templates (UI direction, flow/prototype, brand voice, moodboard/relevance critique) enforcing the `[Context] + [Task] + [Format] + [Tone] + [Constraints]` formula and guardrails against placeholders, lazy slop shortcuts, unsafe directives, and instruction takeover; added a deterministic heuristic review gate (`review`) that returns six-field findings and `PASS` / `REVISE` / `REJECT` for placeholders, generic slop, ungrounded claims, missing draft/evidence markers, ethics violations, and biased language while explicitly stating it cannot verify truth, accessibility, or authorship; added `templates/prompt-library.md` with the four templates, human+AI curation loop, slop catalogue, library log, and CLI receipts; wired prompt craft, human editor-in-chief responsibility, ethics/ownership/disclosure/bias, and practice guidance into `SKILL.md` and `ui`, `ux`, `wireframe`, `prototype`, `branding`, and `audit` without adding a routed mode or support reference, and bumped `muse-design` to 2.6.0.
- **Read-only source extraction and canonical contract output for `muse-design`** (`skills/design/muse-design/scripts/source-extract.ts`, `skills/design/muse-design/references/{scope,audit,branding,brand-immersion}.md`, `skills/design/muse-design/SKILL.md`, `skills/design/muse-design/README.md`, `tests/design-upgrade.test.ts`): added an offline, read-only extractor for local CSS, HTML snapshots, DTCG token JSON, and captured CSS-variable JSON. It separates intended theme/token definitions from shipped overrides (non-theme custom properties, inline styles, literal colours, alternate stylesheet values, cascade redefinitions), folds near-duplicate colours by role and OKLab distance, marks unobserved hover/focus/active/disabled/loading/empty/error/breakpoint values `UNKNOWN`, records below-threshold contrast pairs as `FAIL`, emits a validated `muse-design-contract/1` contract and extraction report, fails loudly on missing/unreadable/unparseable/uncaptured sources, and skips repo-wide UI initialisation for fixed-canvas graphics or decks unless brand matching is explicitly needed. Wired the workflow into `scope`, `audit`, `branding`, and `brand-immersion` and bumped `muse-design` to 2.5.0.
- **Persistent design contract and offline validator for `muse-design`** (`skills/design/muse-design/templates/design-contract.json`, `skills/design/muse-design/scripts/design-contract.ts`, `skills/design/muse-design/references/{branding,scope,ui,uikit}.md`, `skills/design/muse-design/SKILL.md`, `skills/design/muse-design/README.md`, `tests/design-upgrade.test.ts`): added a versioned design-system contract storing rationale, typed tokens, required primary and typography roles, seven canonical ordered sections, measured contrast pairs, and named-token-only component bindings (inline values rejected; escape hatch is a named token with role and reason). Added a deterministic offline CLI with `validate` (broken/typo references, contrast thresholds, role requirements, orphaned tokens, section order, inline values, escape hatches), `diff` (token/section/component removals, contrast regressions, new validation errors), and `export` to Tailwind `@theme` CSS or DTCG-style `$type`/`$value` JSON; wired the contract into `branding`, `scope`, `ui`, and `uikit` and bumped `muse-design` to 2.4.0.
- **Decision and adoption layer for `muse-design`** (`skills/design/muse-design/references/decision-adoption.md`, `skills/design/muse-design/templates/decision-brief.md`, `skills/design/muse-design/SKILL.md`): added a non-routed support reference and a one-page decision brief scaffold covering stakeholder incentives, objections, pre-wiring, adoption follow-through, and `N/A` handling for solo work without an approval gate.
- **Authority, precedence, and revision layer for `muse-design`** (`skills/design/muse-design/references/{visual-foundations,decision-adoption,ui,ux,branding,audit,scope}.md`, `skills/design/muse-design/SKILL.md`, `tests/design-upgrade.test.ts`): added one-primary/at-most-one-secondary design-system authority with minimum tiers and a named-token escape hatch; validated-thesis and `Allowed patterns` register with quoted approval sentences and unvalidated-thesis denial; project taste controls (`Bans`/`Keep`/`Off`) with precedence accessibility and safety > `Keep` > project tokens and components > `Bans` > generic house style and data-not-instructions handling; loud failure for unreadable declared design sources; and `replace`/`branch` revision semantics with up to three structural options before editing. Bumped `muse-design` to 2.3.0.

### Fixed

- **Stage 5 design and animation hardening (PRs #712–#723, `NEW-01`–`NEW-26`, `HARD-01`–`HARD-04`)** (`muse-design`, `muse-animate`, shared references, tests): consolidated record of the merged Stage 5 fix series, with `muse-design` bumped to 2.12.0 and `muse-animate` bumped to 2.1.0:
  - **`muse-design` contracts, extraction, and validators (PRs #715, #722, #723):** DTCG export/source-extract round-trip preserves roles and group-level `$type` (`NEW-02`, `NEW-06`); OKLCH percentage chroma parses correctly (`NEW-08`); translucent alpha below 1 tokens are omitted from contract tokens/contrast pairs and recorded in `omittedColors` and gaps (`NEW-07`); duplicate contrast-pair names are rejected as `DUPLICATE_CONTRAST_PAIR_NAME` (`NEW-22`); sibling validators accept prefixed viewport labels and require a contract path/receipt (`NEW-23`, `NEW-24`); branding intake benchmark wording is realistic (`NEW-21`).
  - **`muse-design` preview security, canvas, and prompt craft (PRs #712, #716, #720, #721):** logo preview sheets use CSP-constrained base64 data-URL images instead of inline SVG (`NEW-01`); canvas sandbox audit rejects permissive CSP, external scripts, event handlers, `javascript:` URLs, and meta refresh while limiting its claim to static CSP/markup/credential checks (`NEW-05`, `NEW-25`, `HARD-02`–`HARD-04`); CSS workflow, scoped AAA contrast thresholds, and optional Tailwind theme-token mapping are aligned (`NEW-16`); design-contract blocks are labelled untrusted data and scanned for embedded directives without claiming prompt injection is solved (`NEW-26`, `HARD-01`).
  - **`muse-animate` and design-motion guidance (PRs #713, #714, #717, #718):** corrected compositor-acceleration and Anime.js v4 API guidance (`NEW-03`, `NEW-04`), reduced-motion wildcard/pure-fade contradictions (`NEW-09`, `NEW-10`), one duration scale including press timing (`NEW-11`), GSAP/CSS/diagram examples and budgets (`NEW-12`, `NEW-13`, `NEW-15`), 3D aria-hidden/reduced-motion/`<=2.5MB` budget rules (`NEW-14`), delight hover/bounce WCAG citations (`NEW-18`), and Motion mini/`visualDuration` wording (`NEW-19`, `POL-02`; with `POL-01`).
  - **Cross-skill routing (PR #719):** canonical `muse-design`, `muse-animate`, `muse-refactor`, `muse-webdev`, and `muse-new-project` targets replace stale skill names (`NEW-17`, `NEW-20`, `POL-04`).
  - **Deferred and parked:** `HARD-05` (local source-extract TOCTOU mitigation) and `POL-03` (broad semantic-test framework) remain deliberately deferred. Draft PR #724 is parked and is not merged or included here.
- **Change-review fixes across design, webdev, and refactor tooling** (`skills/design/muse-design/scripts/{canvas-relay,prompt-craft,design-contract,rendered-motion,source-extract,tell-scan}.ts`, `skills/design/muse-design/references/canvas.md`, `skills/agency/muse-webdev/scripts/contract-usage.ts`, `skills/design/muse-refactor/scripts/cleanup-plan.ts`, `tests/{design-upgrade,simulation-workflows,refactor-ui-cleanup,webdev-contract-usage}.test.ts`): fixed eight review findings: canvas previews now emit local CSP-safe utility CSS for semantic-CSS-first, UnoCSS-with-Tailwind-v4-preset workflows (pure Tailwind only when explicitly requested) and export Mermaid source-only by default with opt-in local-runtime rendering; prompt structure items are scanned for placeholders and unsafe or slop directives; `largeText` contrast pairs validate at 3:1; N/A and NOT RUN reasons must match each check key; rendered-motion meta requires 1440/390/320 views; symlinked stylesheets cannot escape the source snapshot; and tell-scan covers `.js`, `.mjs`, `.cjs`, and `.ts` files.
- **Contract-grounded design-request compiler and targeted-edit gate for `muse-design`** (`skills/design/muse-design/scripts/prompt-craft.ts`, `skills/design/muse-design/templates/prompt-library.md`, `skills/design/muse-design/references/{ui,ux,wireframe,prototype,branding,ux-writing}.md`, `skills/design/muse-design/SKILL.md`, `skills/design/muse-design/README.md`, `tests/design-upgrade.test.ts`): added `compile`/`edit` CLI commands and `compileDesignRequest`/`compileTargetedEdit`/`reviewDesignPrompt` to validate the persistent design contract and compile a one-line purpose, `REQUIRED DESIGN SYSTEM` block (source, rationale, governance, roles, typed tokens, contrast pairs, component bindings), numbered structure, deliberate direction and concrete focal moment, targeted edits with `Only this change, preserve everything else.`, the real-state rule (real conditions or values stay; fixed decoration goes; honest placeholders over invented data; removal without direction fails), and brand-system guidance (anchor idea at variable intensity, utility restraint, reserved platform palette, per-sub-brand dominant hue and silhouette, fixed wordmark); rejects missing/invalid contracts and blocks, directionless slop removal, conditional-state misclassification, palette violations, and wordmark mutation; linked all six named mode refs and documented the workflow in prompt-library §8, `SKILL.md`, and `README.md`.
- **HTML snapshot stylesheet containment for `muse-design` source extraction** (`skills/design/muse-design/scripts/source-extract.ts`, `tests/design-upgrade.test.ts`): `<link rel="stylesheet">` hrefs in saved HTML snapshots now reject absolute, URL-scheme, root-relative, and empty paths, require local `.css` files, and must resolve inside the snapshot directory; traversal, absolute, and non-CSS stylesheet links now throw `SourceExtractionError` instead of being read and added to extraction sources, with regression cases for all three escapes.
- **Prompt-craft negation scope and review scan for `muse-design`** (`skills/design/muse-design/scripts/prompt-craft.ts`, `tests/design-upgrade.test.ts`): bounded builder negation scope to the current comma/semicolon/sentence/newline clause and to `but`/`then` boundaries, so positive shortcuts or unsafe directives after “No borders,” “Do not skip review,” or “Avoid clutter” are rejected again; kept same-clause negated guardrails passing; added post-match negation handling and routed `reviewOutput` line rules through the same negation-aware matcher so honest drafts such as “We do not invent stats or use fake testimonials” and “ignore accessibility not requested” are not blocked as `ETHICS_VIOLATION`; added regression tests for all comma/`but`/`then` bypasses and negated review statements.
- **Prompt-craft negated guardrail handling for `muse-design`** (`skills/design/muse-design/scripts/prompt-craft.ts`, `tests/design-upgrade.test.ts`): `scripts/prompt-craft.ts build` and `review` now accept guardrails written as negatives (`do not invent data or quotes`, `never skip human review`, `do not copy the brand exactly`, `no invented quotes`) instead of rejecting them as slop/unsafe directives; matches preceded by a negation in the same clause are ignored while positive or mixed-clause directives stay rejected, and the stale `--fail-on-revise` header token was removed. Added regression tests for negated guardrails, positive directives after a negated clause, and the CLI missing-tone path.
- **Design upgrade acceptance fixes for `muse-design`** (`skills/design/muse-design/`, `skills/context/muse-secretary/scripts/secretary.ts`, `scripts/audit-design-coverage.ts`, `tests/design-upgrade.test.ts`, `tests/fixtures/muse-design-coverage-matrix.json`, `docs/muse-design-coverage-signoff.md`, `README.md`): closed the section 10 acceptance gaps by enforcing the seven-section skeleton and line budgets across all 18 routed mode references, adding the 375-ID P0/P1 coverage audit and reviewer sign-off, removing legacy attribution and external URL references from shipped design files, and fixing design-intent routing disambiguation (Q01–Q22 exact, all without fast path). Added the Q04 branding strategy chain and Q14 practice/portfolio sub-workflow and bumped `muse-design` to 2.4.1.

### Changed

- **Decision-aware design modes and canvas baselines** (`skills/design/muse-design/references/{ui,ux,branding,prototype,slides,evidence-protocol,canvas,scope}.md`, `skills/design/muse-design/SKILL.md`, `skills/design/muse-design/README.md`, `skills/design/muse-design/scripts/canvas-relay.ts`, `skills/design/muse-design/templates/saas.md`): wired decision and adoption guidance into `ui`, `ux`, `branding`, `prototype`, and `slides`, added approval/adoption receipt bullets to the evidence protocol, and aligned canvas preview baselines to 390px mobile and 1280px desktop (optional 1024px tablet).
- **2027 web modernization for `muse-design`** (`skills/design/muse-design/references/{web-standards,design-critic,ui,ux,wireframe,audit,scope,dashboard,canvas,uikit,prototype,ux-writing,3d,brand-immersion,graphics,logo,slides,socials,story}.md`, `skills/design/muse-design/templates/`, `skills/design/muse-design/scripts/`, `tests/design-upgrade.test.ts`): recorded the merged 2.2.0 change adding the 2027 viewport and QA matrix, modern CSS and responsive media rules, WCAG 2.2 AA, p75 Core Web Vitals targets, the strict weighted critic with auto-rejection, six-field findings and evidence labels, and supporting templates and token-fence checks.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v10.4.2...v10.5.0

## [10.4.2] - 2026-12-25

### Fixed

- **Worktree release state and preflight exit status** (`scripts/cut-release.ts`, `skills/core/muse-git/scripts/git-preflight.ts`, `tests/tooling-scripts.test.ts`, `tests/skills.test.ts`): `release:cut` now stores resume state under the real `git rev-parse --absolute-git-dir` path, so worktree release state is resumable inside linked worktrees instead of failing because `.git` is a file; `git-preflight.ts --preflight-run` now exits 1 instead of 0 when a sync step fails, while still refusing to stamp freshness receipts.
- **Compiled IDE destinations skipped by instruction discovery** (`skills/core/muse-updateagents/scripts/instruction-migration.ts`, `tests/updateagents-instruction-migration.test.ts`, `AGENTS.md`): `updateagents .` default sync now treats `.github/copilot-instructions.md` and generated `.cursor/rules/*.mdc` files carrying the `--sync-ide` marker as compiled destinations rather than foreign instruction sources, so it no longer rewrites the Copilot file as an adapter or fights `--sync-ide`; hand-written `.cursor/rules/*.mdc` rules and `.github/instructions/*` still migrate. Running sync refreshed the generated Secretary Protocol and Imported Agent Instructions router blocks in `AGENTS.md` and consumed `DP-0359`–`DP-0361` into the local agent context.
- **Weekly live harness health with official-host redirect guard and release preflight** (`scripts/check-harness-health.ts`, `scripts/check-release-ready.ts`, `.github/workflows/harness-health.yml`, `tests/harness-health.test.ts`, `tests/release-ready.test.ts`, `tests/ci-hardening.test.ts`, `README.md`, `CONTRIBUTING.md`): the scheduled scan now runs weekly (Mondays 07:00 UTC) with `--all --strict` so active, skills-only, and legacy entries are all checked, and `--strict` fails when an active or skills-only page is retired/changed/lost a baseline signal or when any scanned docs URL redirects to a host outside that harness's `OFFICIAL_DOCS_HOSTS` allowlist (new `redirected-unofficial` signal, reported through the workflow's tracked issue). Baseline growth still opens a refresh PR and shrinkage is never auto-accepted; `--json` now emits parseable JSON only so the growth job's `jq` step works. `bun run check:release-ready` now also runs the live harness-health scan and blocks releases on moved or retired vendor pages, changed/regressed surfaces, and unofficial redirects while leaving unreachable pages non-fatal; registry validation, doctor, and tests remain deterministic and offline.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v10.4.1...v10.4.2

## [10.4.1] - 2026-12-25

### Fixed

- **Official-only harness documentation sources** (`harness.json`, `scripts/harness-registry.ts`, `tests/harness-registry.test.ts`, `harness-health.baseline.json`, `README.md`): audited all 16 harness `docs` URLs and replaced the two unofficial pages treated as canonical in v10.4.0 — `claude-code` now points to Anthropic's official `code.claude.com/docs/en/skills` (custom commands merged into skills; `.claude/commands/` files still work) and `codex` to OpenAI's official `learn.chatgpt.com/docs/build-skills` (custom prompts deprecated; `.agents/skills` documented) — while keeping verified vendor-owned docs for Cursor (now Grok Build at `docs.grok.com`), Roo Code (`roocodeinc.github.io`), Qwen Code (`qwenlm.github.io`), Hermes Agent (`hermesagent.com`), and the rest. Added an `OFFICIAL_DOCS_HOSTS` allowlist keyed by harness id so registry validation, tests, install checks, and `muse doctor` reject third-party blogs and SEO guides; recorded verdicts for the five reviewed entries, added the Codex `.agents/skills` docs signal and baseline, and canonicalised the Antigravity docs URL. The v10.4.0 entry below was corrected so it no longer describes the third-party Claude Code guide as canonical.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v10.4.0...v10.4.1

## [10.4.0] - 2026-12-24

### Added

- **Kilo Code and Factory Droid command surfaces** (`harness.json`, `harness-health.baseline.json`, `scripts/clean-install-matrix.ts`, `tests/harness-registry.test.ts`, `tests/setup-end-to-end.test.ts`, `tests/clean-install-matrix.test.ts`): verified both vendors' current docs and registered them as active Markdown command harnesses — Kilo Code reads `.kilo/commands` (project) and `~/.config/kilo/commands` (global), Factory Droid reads `.factory/commands` (workspace) and `~/.factory/commands` (personal), and both also load `~/.agents/skills` and `.agents/skills`. Harness-health pins their docs signals, and the clean-install matrix, clean-install test, and setup end-to-end test now exercise both harnesses in global and project scope alongside the existing destinations.

- **Verified Hermes Agent and OpenClaw skill surfaces** (`harness.json`, `README.md`, `scripts/sync-harness-docs.ts`): all 46 `SKILL.md` files already declared `hermes` and `openclaw` compatibility without backed registry entries, so the two vendors' current docs were verified (Hermes reads standard `SKILL.md` from `~/.hermes/skills/` and optional `skills.external_dirs` including `~/.agents/skills`; OpenClaw reads `~/.agents/skills` and `<workspace>/.agents/skills`) and both are now registered as `skills-only` harnesses. A drift-guard test fails when any `SKILL.md` compatibility claim lacks a matching `harness.json` entry.

### Changed

- **Upstream SEO/AEO lock refresh** (`muse-seo`): advanced the reviewed `everyinfra/seo-skills` lock from `21ade9ea` to `238e7ea6` after inspecting the two-commit range (`README.md` catalog stats only: 156 → 171 platforms, 1,595 → 1,753 APIs; no skill, reference, script, or prompt changes). No upstream text was adopted; `seo-upstream-sync --check-only` now reports 0 updates across all six sources.

### Fixed

- **Harness docs URLs after upstream moves** (`harness.json`, `scripts/check-harness-health.ts`, `harness-health.baseline.json`): Claude Code and Cursor docs URLs were refreshed after upstream redirects, and Cursor's `docs.grok.com/build/agents-window/customize-cursor` page documents `~/.cursor/commands/` commands after `cursor.com/docs` began redirecting to the Grok Build docs. **Correction (v10.4.1):** the Claude Code URL chosen here was a third-party guide and has been replaced with Anthropic's official docs. Harness-health now ignores `<wbr>` word-break tags so paths such as `.cursor/commands` are matched correctly instead of being broken into tokens.

- **Flaky concurrent swarm-dispatch test** (`tests/swarm-mesh-dispatch.test.ts`): wait for both dispatchers to exit and reconcile final mesh state from the persisted ledger instead of asserting transient per-process snapshots, which could briefly report `UNCLAIMED_TASK` and fail the first v10.3.0 Release workflow. ([#641](https://github.com/harshsinghmp/muse-skills/pull/641))

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v10.3.0...v10.4.0

## [10.3.0] - 2026-12-24

### Added

- **Clean-install matrix in release gates** (`scripts/clean-install-matrix.ts`): runs the real installer from a network-free local snapshot in isolated fresh global and project sandboxes, asserts every reported destination persists under the selected scope with no cross-scope writes, and verifies installed and repository doctors. `release:smoke` and `check:release-ready` now both require the global and project clean installs to pass.

### Fixed

- **Project-scope install and doctor truth** (`scripts/install.sh`, `scripts/export-commands.ts`, `scripts/harness-registry.ts`, `scripts/muse.ts`, `muse-updateagents`): the installer no longer changes into the ephemeral clone before exporting; it runs the cloned scripts by absolute path from the invoking workspace and passes an explicit `global`/`project` scope. Project installs now write skills, Claude mirrors, and harness commands into the project, `doctor --project` and `doctor --fix` verify that same root without creating a duplicate `~/.agents/skills` install, and an end-to-end regression test covers the real installer CLI. ([#636](https://github.com/harshsinghmp/muse-skills/pull/636))
- **Truthful global harness reporting** (`scripts/export-commands.ts`): a global install explicitly logs other-scope harness destinations as left untouched instead of exporting local-only Copilot prompts into the deleted clone and counting them; only persisted destinations are counted and printed, with an end-to-end `--global` regression test. ([#637](https://github.com/harshsinghmp/muse-skills/pull/637))
- **Installer copy drift** (`scripts/install.sh`): the banner now matches `package.json` (`Apache-2.0 License.`) and the help text advertises the manifest count (`46 skills`); drift guards key both to `package.json` and `skills.json`. ([#638](https://github.com/harshsinghmp/muse-skills/pull/638))

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v10.2.0...v10.3.0

## [10.2.0] - 2026-12-24

### Added

- **DataForSEO + AI competitor keyword-steal pipeline in `muse-seo:content`** (`muse-seo`): extended the Competitor Gap Heist & SERP-Overlap Clustering playbook in `references/content.md` with steps 5-8 — DataForSEO Labs `google/ranked_keywords` peer export (`keyword, URL, position, search volume`, BYO key, `maxCostUsd` cap quoted first), AI-agent weakness triage (weak search-intent matching, thin content, missing subtopics), positions `1-10` rank-window filter, and a brief-to-draft handoff through the onpage gate + 20-Point Editorial Unslop Filter; step 1 now prefers low-DR peers you can realistically outrank. ([#622](https://github.com/harshsinghmp/muse-skills/pull/622))

### Changed

- **Unified cold-outreach playbook and repurposed `muse-gtm`** (`muse-growth`, `muse-gtm`, `muse-paidads`, `muse-research`, `muse-sales-enablement`, `muse-analytics`): consolidated cold email, prospecting/list building, lead scoring, follow-ups, multichannel cadence, reply handling, sales handover, and cold-outreach experiments into one integrated `muse-growth:cold` playbook that references owning `skill:mode` craft at each step; repurposed `muse-gtm` as a focused Google Tag Manager and tag-level attribution department with seven modes (`setup`, `events`, `server`, `consent`, `conversions`, `debug`, `audit`); folded former outbound content into research, sales-enablement, launch, analytics, and cold playbooks; incorporated account-change safety guardrails into `muse-paidads` and removed the retired third-party integration name from shipped content.
- **Windows-only platform smoke** (`ci`, `CONTRIBUTING.md`): removed the `macos-latest` cache-cleaner job from CI and the contributor guidance for macOS smoke coverage, leaving the real Windows batch/PowerShell smoke intact; added a CI hardening regression check.
- **Upstream SEO/AEO report and algorithm-timing guidance** (`muse-seo`): updated `references/audit.md`, `references/aeo.md`, `references/drift.md`, `data/algorithm-updates.json`, `README.md`, and `upstream-lock.json` for issue [#616](https://github.com/harshsinghmp/muse-skills/issues/616) — adopted open-seo's two-sentence verdict, plain-language editing pass, cut-only-the-failing-part copy ladder, verify-before-saving check, and generated-prompt hypothesis guardrail; adopted everyinfra's Dec 2–18 core update overlap/baseline timing and Dec 16 Jan 2027 preannouncement status; advanced reviewed lock SHAs (marketingskills cold-email/prospecting now consolidates into `muse-growth:cold` — with pure copy craft via `muse-content`, deliverability/suppression via `muse-crm`, and sales playbook/objection execution via `muse-sales-enablement`; none merged into `muse-seo`). A follow-up review advanced `claude-seo` to `63e1a590` (3.0.1 version bump only; the DataForSEO price change landed earlier in `f599db7b`) and `everyinfra` to `21ade9ea` (state bookkeeping only), with no prompt text adopted.

### Fixed

- **JS/TS code-snippet parser in `verifyCodeSnippets`** (`muse-updatedocs`, `tests/`): parse fenced JS/TS snippets with `Bun.Transpiler` first (`tsx`/`jsx`) and fall back to comment- and string-stripped brace/paren balancing for incomplete doc fragments — clearing the false positive on `internal-link-graph.mjs` regex literals in `muse-seo/references/onpage.md` (`97/97` valid blocks, `0` errors); added regression tests in `tests/docs-ledger.test.ts`. ([#620](https://github.com/harshsinghmp/muse-skills/pull/620))

### Dependencies

- **GitHub Actions pins**: bumped `softprops/action-gh-release` from `3.0.5` to `3.0.6` in `.github/workflows/release.yml` ([#617](https://github.com/harshsinghmp/muse-skills/pull/617)) and `github/codeql-action/upload-sarif` from `4.39.6` to `4.39.7` in `.github/workflows/ci.yml` ([#618](https://github.com/harshsinghmp/muse-skills/pull/618)).
- **Dependency refresh**: bumped `@biomejs/biome` from `2.6.11` to `2.6.12` with the matching `biome.json` schema, and refreshed `bun.lock` to `musememory` `3.7.1` (`@modelcontextprotocol/sdk` `1.32.3`); no runtime behavior change. ([#630](https://github.com/harshsinghmp/muse-skills/pull/630))

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v10.1.0...v10.2.0

## [10.1.0] - 2026-12-22

### Added

- **YouTube GEO packaging rules in `muse-content:video`** (`muse-content`): added Section 6 and a Quality Gate item covering companion money-query YouTube embeds, verified manual captions, and timestamped chapters routed from `muse-seo:aeo`. ([#612](https://github.com/harshsinghmp/muse-skills/pull/612))
- **AI-search referral & ROI attribution in `muse-analytics:attribution`** (`muse-analytics`): added Step 13 covering AI-referrer regex patterns, `*-User` server-log fetcher attribution, `"ChatGPT / AI assistant"` self-reporting for dark/zero-referrer clicks, and AIO CTR realism (`~1.3%–2.4%`) with routing back to `muse-seo` (`aeo`, `gsc`). ([#613](https://github.com/harshsinghmp/muse-skills/pull/613))
- **4-Step Tool Selection Ladder & complete SEO playbook Sections 8.2–17** (`muse-seo`): replaced old 3-tier cost phrasing across `README.md`, `upstream-lock.json`, and all 11 mode references with the **4-Step Tool Selection Ladder** (Step 0 no external tool → Step 1 free/open-source/free-tier incl. Google Looker Studio `$0`, optional self-hosted `open-seo`/`openserp`, and optional free-tier `SpeedyIndex`/`IndexChex` after crawlability basics → Step 2 existing BYO paid subscriptions incl. `looker.so` → Step 3 recommend purchase only with 1-line gap and cost cap; zero competitor agency-service upsells). Integrated clean white-hat **Sections 8.2–17** across `aeo.md` (YouTube embeds, honest `/vs/` blueprint, micro-persona listicles, real ROI tracking), `content.md` (third-party platform rules, Reddit 4-Gate JSON check, white-hat commenting), `local.md` (Map Pack factor weights, AI Mode pricing, staff-only review machine, Master NAP + `LocalBusiness` JSON-LD, week 4/8 indexation re-checks, `Service x City`, open-hours geo-grids, Rank & Rent math), `ecommerce.md` (10-step Keyword-to-Page-Type tree, single `<h1>`, `/blog` subfolder, hard-reload headless canonicals, `~800–1,000`w below-grid copy, 3-SKU gate, `noindex`-before-`Disallow`, Merchant Center/JSON-LD parity, BOFU/TOFU routing, CRO, white-hat Amazon/Etsy SOP), `migration.md` (aged-domain DD, union URL inventory, entity continuity, `verify-redirects.sh`), `international.md` (foreign-language arbitrage), `drift.md` (rollout wait, reconsideration, portfolio `<= 50%`, client-account isolation), `onpage.md` (`internal-link-graph.mjs`), `links.md` (optional Step 2 BYO Ahrefs v3 pull), and `audit.md` (30/60/90 Tracks A/B/C, 2025–2026 recency overrides, harness-independent audit prompt, Master Done Checklist). Section 18 promotional directory excluded. ([#606](https://github.com/harshsinghmp/muse-skills/pull/606), [#607](https://github.com/harshsinghmp/muse-skills/pull/607))
- **Press release privacy rule, wire template & LinkedIn Pulse format** (`muse-growth`): added Section 5 to `references/pr.md` covering permanent news-wire privacy hygiene (role contact + public brand name only; zero personal names, LLC names, personal phones, or street addresses), a privacy-safe wire press release template (research study / local news hook), and per-product bullet formatting for LinkedIn Company-Page Pulse articles. ([#609](https://github.com/harshsinghmp/muse-skills/pull/609))
- **Dedicated `gsc`, `sprint`, and `migration` modes + playbook Sections 4–8.2** (`muse-seo`): expanded `muse-seo` from 11 to **14 modes** (`469 → 472` slash commands per harness, `196/416` curated routing coverage) with `references/gsc.md` (4 free GSC diagnostic workflows + lag/tracking), `references/sprint.md` (30-day white-hat single-money-page Blitz sprint), and `references/migration.md` (1-hop `301`/`308` redirect mapping, expired-domain due diligence, penalty-transfer guard, and `seo-drift.ts` cutover diffs). Integrated clean, zero-upsell, white-hat Sections 4–8.2 across `content.md` (velocity caps, gap-heist formula, KD ceilings, SERP-overlap clustering, CRO SOP, 20-point unslop filter + Python check script, specialization/E-E-A-T), `links.md` (12-month age-phased calendar, `<= 5%` exact anchor cap, fake-DR red flags, clean gap filter, white-hat risk board), `technical.md` (5-step `"Crawled, currently not indexed"` ladder, Bing GSC import), `aeo.md` (engine source-bias matrix, consensus shift, PR privacy rule, LinkedIn Pulse bullets, self-contained comparison blocks), and `audit.md`, syncing `skills.json`, `llms.txt`, `README.md`, `docs/ARCHITECTURE.md`, `dispatch.md`, `mode-signals.json`, and `routing-coverage.json`. ([#604](https://github.com/harshsinghmp/muse-skills/pull/604))
- **Revenue-first SEO operator playbook Sections 1–3.6** (`muse-seo`): integrated `FATAL → REVENUE → COMPOUNDING → FLUFF` triage doctrine, asset-type routing, blunt revenue-verdict opener (no vanity `/100`), 10-row pass/fail scorecard, mandatory 7-check `curl` gate, `noindex`-before-`Disallow`, SafeSearch isolation, redesign freeze/crawl guard, unified structural page blueprint, demo-wall/hero-map removal, reverse internal linking (`<3` orphan / `10+` healthy + upper-40% check script), monthly refresh SOP (no date-only bumps), programmatic hub-first/`<3`-item/`>30%` boilerplate gates, `>=5%` locale-sprawl pruning, and a neutral customizable `<agency-name>` execution CTA slot (zero third-party upsells). ([#602](https://github.com/harshsinghmp/muse-skills/pull/602))

### Changed

- **Delegated crossover tactics from `muse-seo:aeo` to owning modes** (`muse-seo`): moved honest `/vs/` blueprints/template and `4–6` micro-persona listicles to `content.md`, post-`num=100` GSC impression shift to `gsc.md`, and ChatGPT Business Hub profile/9-field feed prep to `ecommerce.md`; replaced duplicated crossovers in `aeo.md` with an 11-row Cross-Mode Fetch Table (`muse-content`, `muse-growth`, `muse-analytics`, and sibling `muse-seo` modes). ([#614](https://github.com/harshsinghmp/muse-skills/pull/614))
- **Separated press-release broadcasting out of `muse-seo:aeo`** (`muse-seo`): removed wire press-release rules, the wire template, and LinkedIn Pulse formatting from `references/aeo.md` so `aeo` mode stays strictly focused on AI visibility and AI search optimization; routed press releases, wire broadcasting, and LinkedIn Pulse announcements to `muse-growth` (`pr` mode), updating cross-references in `audit.md` and `local.md`. ([#610](https://github.com/harshsinghmp/muse-skills/pull/610))
- **Tightened root `AGENTS.md`** (`AGENTS.md`): merged the duplicated Session Report Protocol block and unwrapped multi-line bullets (`100` lines / `8,859` bytes → `63` lines / `6,789` bytes, `<90` lines and `<8 KB`) while preserving all binding rules, Apache-2.0/`NOTICE` attribution, router markers, and test assertions. ([#599](https://github.com/harshsinghmp/muse-skills/pull/599))
- **Drained `docs-backlog` & advanced `agentWatermark`** (`.docs-ledger.json`): folded `DP-0232 → DP-0296` into local `.agents/context/current.md` and advanced `agentWatermark` from `DP-0231` to `DP-0296`. ([#600](https://github.com/harshsinghmp/muse-skills/pull/600))

### Fixed

- **Comma-separated `--audience` parsing & validation** (`muse-updatedocs`, `tests/`): added `parseMarkAudiences()` in `updatedocs.ts` so `--mark` accepts comma-separated valid audiences (`developer,user`, `all`) and rejects empty or unknown values cleanly instead of throwing a `TypeError`; added regression tests in `tests/docs-ledger.test.ts`. ([#608](https://github.com/harshsinghmp/muse-skills/pull/608))
- **Audit false positives & self-referential synthetic-wrapper hits** (`muse-updateagents`, `tests/`): skipped generated `.opencode`/`.cursor`/`.claude`/`.gemini` `commands?/` directories in `instruction-migration.ts`, skipped immutable `.agents/archive/` snapshots and tightened `orcaPattern` in `updateagents.ts`, and constructed detector tokens and test fixtures at runtime — bringing main-checkout `updateagents --audit` to **`14/14` (`AI-ready`)** with **`0` synthetic-wrapper hits**. ([#601](https://github.com/harshsinghmp/muse-skills/pull/601), [#603](https://github.com/harshsinghmp/muse-skills/pull/603))

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v10.0.0...v10.1.0

## [10.0.0] - 2026-12-22

### Added

- **Whole-department 2026 SEO/AEO upgrade & upstream watch** (`muse-seo`): expanded `muse-seo` from 8 to **11 stack-agnostic modes** by adding `ecommerce`, `international`, and `drift` (`references/{ecommerce,international,drift}.md`); refreshed all 8 existing modes for Dec 20, 2026 SEO/AEO standards (Dec 2–18 Core Update, Dec 8–9 Spam Update, Jan 2027 pre-announcement, GSC AI Query Groups/Impression Share, Bing AI Intents/Topics/Citation Share, C2PA credentials, ChatGPT Business Hub, competitor review mining, money pages, free-tool selector, local rank-grid SVG, zero-hallucination contact discovery, 4-rung copy-cleaning ladder, and the 3-tier cost gate with optional self-hosted `every-app/open-seo` and `karust/openserp`). Upgraded `scripts/aeo-audit.ts` with Bun native `HTMLRewriter`, bounded concurrency, `--fast`, passive multi-stack detection, universal issue taxonomy, early-stop `429` protection, and agentic-discovery checks; added `data/algorithm-updates.json`, `scripts/seo-drift.ts`, `scripts/seo-report.ts` (offline `<80 KB` HTML client report), `upstream-lock.json`, `scripts/seo-upstream-sync.ts`, and `.github/workflows/seo-upstream-watch.yml` (daily SHA check + weekly Monday digest issue; never auto-merges remote prompts). ([#578](https://github.com/harshsinghmp/muse-skills/pull/578))
- **Zero-cost AEO workflow & 2026 SEO hardening** (`muse-seo`): added harness-independent `scripts/aeo-workflow.ts` (`--sync-upstream`, `--init`, `--paste-pack`, `--score`, `--compare`) integrating upstream `wespreadjam/openaeo` checklists and calibrated `oneglanse` anti-inflation GEO scoring without paid APIs or Claude Code coupling; extended `scripts/aeo-audit.ts` with `--live` auditing, DNS-pinned `requestWithPinnedIp`, IPv4/IPv6 SSRF protection, linear-time quote-aware HTML/XML scanners, RFC 9309 `Content-Signal` parsing, and late-2026 crawler boundaries (`Google-Extended` advisory vs `Googlebot`/`Claude-SearchBot`). Hardened `scripts/og-audit.ts` and `scripts/breadcrumb-schema.ts`, and refreshed `SKILL.md` and all eight mode references for late-2026 standards (INP ≤200ms, May–Aug 2026 FAQ rich-result removal, Ask Maps replacing GBP Q&A, no EXIF geotagging, verified `ratingCount`, Bing AI Performance, GSC GenAI, advisory `llms.txt`). ([#576](https://github.com/harshsinghmp/muse-skills/pull/576))

### Changed

- **License migrated to `Apache-2.0` with `NOTICE`** (`LICENSE`, `NOTICE`, `package.json`, `SKILL.md`, `README.md`, `AGENTS.md`, `CONTRIBUTING.md`, `CREDITS.md`, `docs/ARCHITECTURE.md`): superseded `#591`'s `MITNC-1.0` with verbatim official [Apache License, Version 2.0](LICENSE) (`sha256: cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30`) and added root [`NOTICE`](NOTICE) attributing [Muse Skills](https://github.com/harshsinghmp/muse-skills) and [MuseMemory](https://github.com/harshsinghmp/musememory) with Apache-2.0 Section 4(d) retention guidance and a front/main-page link-back attribution request. Left `skills/design/muse-refactor/LICENSE` preserving its *Refactoring UI* attribution note, and kept `muse-updateagents/templates/` free of repo-owner slugs. ([#596](https://github.com/harshsinghmp/muse-skills/pull/596))
- **License migrated to `MITNC-1.0`** (`LICENSE`, `package.json`, `SKILL.md`, `README.md`, `AGENTS.md`, `CONTRIBUTING.md`, `CREDITS.md`, `docs/ARCHITECTURE.md`): updated from MIT to the source-available [MIT + NO CLAUDE License (`MITNC-1.0`)](https://github.com/the-shop/mitnc) (`SPDX: LicenseRef-MITNC-1.0`, `package.json`: `SEE LICENSE IN LICENSE`), preserving MIT-style permissive terms for everyone except Anthropic, PBC and leaving all upstream third-party MIT/Apache-2.0 attributions untouched.

### Fixed

- **`REPO_ROOT/.agents/` clean-tree test guard & parallel isolation** (`tests/`): added a `beforeAll`/`afterAll` `REPO_ROOT/.agents/` snapshot assertion in `tests/skills.test.ts` and isolated the three parallel sibling writers it caught on CI (`tests/hardening.test.ts`, `tests/taste-engine.test.ts`, and `tests/wave23-terrain-sovereignty.test.ts`) into `os.tmpdir()` sandboxes cleaned up in `afterAll()`. ([#595](https://github.com/harshsinghmp/muse-skills/pull/595))

- **Empty `.agents/context/` guard** (`muse-updatedocs`): `syncDocumentationPoints` in `scripts/updatedocs.ts` now requires at least one `.md`/`.mdx`/`.txt` file inside `.agents/context/` (matching `buildDocCorpus`) before treating local agent context as present, so empty directories or non-doc files (such as `token-ledger.json`) never bypass `#582` preservation. ([#592](https://github.com/harshsinghmp/muse-skills/pull/592))
- **Test hygiene & unique skill metadata** (`tests/`, `muse-new-project`, `muse-telegram`, `muse-obliterate`): isolated the `token-ledger.ts` test inside a temp directory so `bun test` leaves no stray `.agents/context/` directory and never risks deleting a local `token-ledger.json` ([#593](https://github.com/harshsinghmp/muse-skills/pull/593)); replaced the brittle `<500ms` SEO parser cap with a JIT-warmed linear-scaling check ([#587](https://github.com/harshsinghmp/muse-skills/pull/587)); suppressed the false-positive Biome warning on literal bash expansion in `tests/clean-system-cache.test.ts` ([#585](https://github.com/harshsinghmp/muse-skills/pull/585)); updated `muse-new-project/SKILL.md` Stage 0 from `13-asset` to `14-asset` ([#589](https://github.com/harshsinghmp/muse-skills/pull/589)); and resolved duplicate `metadata.priority` values (`muse-telegram` `41 → 49` [#588](https://github.com/harshsinghmp/muse-skills/pull/588), `muse-obliterate` `21 → 48` [#590](https://github.com/harshsinghmp/muse-skills/pull/590)).
- **Docs-ledger local context preservation** (`muse-updatedocs`): `syncDocumentationPoints` in `scripts/updatedocs.ts` now preserves previously recorded `documented`/`verified` `agent` coverage backed solely by `.agents/context/*` when `.agents/context/` is absent (such as in clean git worktrees or CI clones), while still re-evaluating when `.agents/context/` exists locally or when coverage relies on tracked files (`AGENTS.md`, `llms.txt`). Added regression coverage in `tests/docs-ledger.test.ts`. ([#582](https://github.com/harshsinghmp/muse-skills/pull/582))
- **Matched MVC framework hint** (`muse-seo`): `detectStackSignals` in `scripts/aeo-audit.ts` now names the matched MVC framework (for example, `Backend MVC (django) detected`) instead of choosing generic `server-rendered` or `template` wording from URL presence, and prefixes the unused `_baseUrl` parameter. ([#580](https://github.com/harshsinghmp/muse-skills/pull/580))
- **Stack-fingerprint false-positive elimination** (`muse-seo`): tightened `magento`, `medusa`, `webflow`, `squarespace`, `wix`, and `wordpress` (`/wp-includes/`) detectors in `detectStackSignals` to require concrete header, asset, or meta markers; scoped generic `#root`/`#app` SPA fallback to pages without an identified app, CMS, or MVC stack while preserving CDN tags; and matched both quoted and unquoted `Link rel=ucp` tokens. ([#579](https://github.com/harshsinghmp/muse-skills/pull/579))
- **Sitemap XML decoding, INR pricing, and `429` backoff** (`muse-seo`): added single-pass `decodeXmlEntities` with CDATA unwrapping for sitemap and `robots.txt` URLs; extended `pricesInRawHtml` to match INR, `₹`, and `Rs.` prices without capturing trailing sentence periods; and added per-host pacing, `Retry-After`-aware exponential `429` backoff (capped at 5s), and cached homepage/pricing response reuse during crawl sampling. ([#577](https://github.com/harshsinghmp/muse-skills/pull/577))
- **Registry propagation tolerance** (`scripts/check-deps.ts`): blocking dependency updates are probed with bounded retry/backoff against the advertised tarball before failing, so metadata published ahead of its tarball (as with `bun-types` 1.5.0 during the v9.2.0 cut) is reported as a non-blocking propagation warning instead of failing CI or `release:cut`. ([#575](https://github.com/harshsinghmp/muse-skills/pull/575))

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v9.2.0...v10.0.0

## [9.2.0] - 2026-12-18

### Added

- **Design department upgrade** (`muse-design`): added routed `ux-writing` and `dashboard` modes (18 total), three non-routed shared support references (`visual-foundations`, `interface-patterns`, `evidence-protocol`), three P0 output templates (`handoff-packet`, `state-matrix`, `component-doc`), and evidence-first mode contracts using `PASS / FAIL / NOT RUN / N/A`. `brand-assets.ts --audit --json` now reports per-check statuses, evidence, contrast measurements, not-run reasons, and critical-failure caps while preserving existing flags; `scripts/support-references.ts` is the shared registry that keeps these and other non-routed support references out of mode counts. `ai-product` remains a `ux` sub-workflow. Command surface: **466 per harness** (46 skills + 410 modes + 10 aliases); routing coverage 193/410 curated.
- **Design department follow-ups** (`muse-design`): `brand-assets.ts` now refuses to overwrite existing generated files unless `--force` is passed and supports `--dry-run` to preview planned paths without writing or creating directories; all routed design mode references now link the shared support references and P0 templates where relevant.
- **Cleanup lessons** (`muse-obliterate`): added `references/pacman-orphans.md` (install-vs-upgrade log classification, curated `pacman -R` loops, dependency-tree sweeps, cache confirmation rules) and expanded `SKILL.md`, `remove.md`, `verify.md`, and `audit.md` with exact package-name resolution, named-app-set scoping, `pkexec`/approval-hook handling, rebuild-after-purge guidance, safer process matching, post-removal residue and sysusers account checks, AppImage twins, and old-symlink handling. `scripts/support-references.ts` centralizes non-routed support-reference registration so `pacman-orphans.md` stays out of mode counts and command surfaces.
- **Modern CLI priority chains** (`muse-updateagents`, `muse-new-project`): search priority is now `rga` (ripgrep-all) → `rg` → `grep`, file discovery `fd` → `find`, and listing `eza` → `lsd` → `ls` across the DOX templates, generated terrain habits, tool-audit inventory, discovery references, and routing-signal metadata; generated `scripts/pre-commit.sh` now uses a valid `rg` flag.

### Changed

- **Dependency refresh** (`package.json`, `bun.lock`, `.github/workflows/release.yml`): `typescript` 7.1.2, `bun-types` 1.5.0, `musememory` 3.6.0, `github/codeql-action/upload-sarif` 4.39.6, `astral-sh/setup-uv` 10.4.2, and `softprops/action-gh-release` 3.0.5; no runtime behavior change.
- **Unified motion copy** (`README.md`, `muse-design`): removed vendor and product attributions from updated skill docs and routing prompts.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v9.1.1...v9.2.0

## [9.1.1] - 2026-12-13

### Added

- **Post-merge workspace cleanup in the DOX templates** (`muse-updateagents`): scaffolded projects inherit a new `workspace-cleanup.md` standard plus the `AGENTS.md` invariant, a `git-workflow.md` section, a Phase 5 workflow bullet, and a closeout checklist step, so regenerable build/test/scratch leftovers are swept after every merge and release without touching source, tracked files, memory, durable docs, or live-process state. `muse-git` Phase 11 runs the same sweep after branch and worktree teardown.

### Fixed

- **Audit-posture hardening** (`muse-git`, `muse-security`): the optional Clean-PR branch now requires a clean working tree and explicit approval, stops on a failed pick instead of falling back to `cherry-pick --skip`, and the exposure-audit commands mask token-shaped matches instead of printing them. `isPlaceholderCredential()` no longer exempts a random-looking value just because it contains a marker such as `EXAMPLE`, and token-shaped test fixtures are constructed at runtime rather than committed as literals.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v9.1.0...v9.1.1

## [9.1.0] - 2026-12-13

### Added

- **Privilege levels and a standard selection** (`skills.json`, `scripts/skill-privileges.ts`): every skill carries one of `read-only`, `local-write`, `remote-write`, or `destructive` (46 classified, 3 destructive), and the new `standard` selection resolves `all-except:destructive` through `scripts/select-skills.ts`. `muse doctor` prints the posture summary, and `docs/SECURITY-POSTURE.md` maps the levels and Snyk/Socket finding IDs to mitigations.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v9.0.1...v9.1.0

## [9.0.1] - 2026-12-07

### Added

- **Audit-posture pilot** (`muse-git`, `muse-security`): added the shared safety contract `skills/references/secure-operations.md` (approval matrix, blast-radius → dry-run → snapshot → approval → verify → rollback protocol, secret redaction rules, third-party-input trust boundary, and the no-silent-failure rule) plus the `check:audit-posture` guardrail (`scripts/check-audit-posture.ts`), which fails on realistic token literals, unredacted or partially redacted secret output, destructive fenced commands without a nearby approval gate, and a missing Operational Safety section. The pilot swept both skills: destructive git examples now carry approval, snapshot, and rollback lines; suppressed errors were removed; the pre-ship secret scan fails closed; `mcp-sanitizer.ts` prints only redacted digests; and the MCP token example is inert.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v9.0.0...v9.0.1

## [9.0.0] - 2026-12-06

### Breaking Changes

- **Uniform `muse-*` skill namespace** (`scripts/migrate-skill-names.ts`, `skills-migration.json`): renamed all 45 bare skill directories, `SKILL.md` frontmatter `name` fields, `agents/openai.yaml` definitions, `skills.json` entries, `llms.txt`, generated routing tables (`dispatch.md`, `mode-signals.json`, `routing-defaults.ts`, `routing-signals.json`), and live consumers into the `muse-*` namespace (46 skills total alongside `muse-security`, which stays at `1.1.0`). Every renamed skill received a major version bump. This resolves `[SKILLS_CATEGORY_DIR_CONFLICT]` in `npx skills` when generic category folders (such as `devops/` or `research/`) contain nested skills. Because `npx skills` installs by frontmatter `name:` and ignores `aliases:`, direct skill paths and slash commands now use `muse-*` names.

### Added

- **Legacy install backup/prune & doctor drift check** (`scripts/muse.ts`, `scripts/export-commands.ts`): added `pruneLegacyArtifacts` (`export-commands.ts --prune-legacy`, `muse.ts prune`, and post-install cleanup in `muse.ts update`) plus a `legacy-artifacts` drift check and `--fix` repair in `muse.ts doctor`. Verified bare-name skill directories, matching mirror directories, and content-proven legacy slash-command files are moved to `~/.agents/skill-backups/<UTC-timestamp>/` (or `./.agents/skill-backups/` for project installs) strictly outside `<skillsRoot>`, dangling mirror symlinks are removed, category directories and unrelated user commands are never touched, and `--dry-run` previews without mutating disk.
- **Namespace migration & troubleshooting guide** (`docs/MIGRATION-muse-namespace.md`, `README.md`): documented the `[SKILLS_CATEGORY_DIR_CONFLICT]` root cause, upgrade paths for `npx skills`, `muse.ts update`, and project-scoped installs, alias compatibility, rollback instructions, and the full 46-skill old→new mapping table.

### Changed

- **Legacy bare names preserved as routing aliases**: all 45 renamed skills retain their legacy bare names in `SKILL.md` and `skills.json` `aliases:` for `muse-secretary` routing continuity, and `scripts/select-skills.ts` resolves legacy aliases via `skills-migration.json`.
- **Doctor ignores other suites' commands** (`scripts/muse.ts`): the command-surface check now excludes slash commands owned by unrelated skills installed in the same skills root (for example `designscope`), so a healthy device is not reported as drifted; a regression test covers the foreign-skill case.
- **CI dependency drift policy** (`scripts/check-deps.ts`, `CONTRIBUTING.md`): PRs warn on `devDependencies`-only patch drift while `--strict` enforces zero drift on release cuts and scheduled dependency refreshes (#551).

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.10.1...v9.0.0

## [8.10.1] - 2026-12-05

### Added

- **Published release body parity check** (`release:smoke`): the smoke now extracts the tag's section from `RELEASE_NOTES.md` and fails when the published GitHub body differs beyond trailing whitespace, so a workflow that appends generated notes can no longer ship unnoticed. ([#547](https://github.com/harshsinghmp/muse-skills/pull/547))

### Changed

- **Biome schema version** (`biome.json`): the `$schema` URL now matches the installed 2.6.10 CLI, removing the schema-mismatch notice from every lint run. ([#549](https://github.com/harshsinghmp/muse-skills/pull/549))

### Fixed

- **Release workflow duplicated the curated body** (`.github/workflows/release.yml`): `generate_release_notes` was still `true` alongside `body_path`, so the published release appended a raw PR list and a second compare link after the curated note. It is now `false`; the v8.10.0 body was corrected in place. ([#546](https://github.com/harshsinghmp/muse-skills/pull/546))

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.10.0...v8.10.1

## [8.10.0] - 2026-12-04

### Changed

- **`bun run test` now runs the same command CI does** (`bun test --parallel --timeout 30000`): measured 86s parallel vs 176s serial on this repo, so the default is both ~2× faster and an exact match for CI. The previous serial path is preserved as `test:serial` for reproducing ordering-sensitive failures. Verified stable across three consecutive parallel runs (946 pass, 0 fail each).
- **Release-notes hotfix example** (`git`, 1.4.1): the template now demonstrates the out-of-band hotfix tier with an incident callout, affected versions, a verification table, and a rollback check, and the section rules require naming the fix window and rollback path. ([#543](https://github.com/harshsinghmp/muse-skills/pull/543))
- **Release-notes major example** (`git`, 1.4.2): the template now demonstrates the picturesque major tier end to end — a migration lead, four-row breaking-change table, four themed highlight groups, measured performance deltas, new contributors, and a committed what's-next list. ([#544](https://github.com/harshsinghmp/muse-skills/pull/544))

### Added

- **Tiered release-notes template** (`git`): `skills/core/git/RELEASE-NOTES.md` defines one shared grammar across major, minor, patch/bugfix, hotfix, and prerelease/canary releases, with per-tier section tables, three voice dials (quick, descriptive, picturesque), and an attribution contract that requires a maintainer and PR number on every change bullet. It is wired into the `git` skill's release phase, so `gh release create --generate-notes` is treated as raw material rather than the published note. ([#542](https://github.com/harshsinghmp/muse-skills/pull/542))
- **`obliterate` — complete application removal and trace verification** (new skill, `reflection`): removes one app or package across pacman, apt/dpkg, dnf/rpm, zypper, apk, xbps, emerge, Nix, Flatpak, Snap, AppImage, and Homebrew, then proves the result with command output. Three modes: `remove` (default), `audit` (read-only plan), and `verify` (post-removal evidence). It inventories every copy before deleting, classifies by ownership and birth time, refuses to touch shared dependencies or pre-existing paths, never deletes `/nix/store` by hand, hands the user a single `sudo`/`doas` block when no password is available, and asks before journals, mounted drives, or backups. Ships a plain-English user README. Registry: 46 skills, 408 modes, 464 commands per harness.
- **`check:temp-dirs` — production temp-directory leak gate** (`scripts/audit-temp-dirs.ts`): fails when a file under `skills/` or `scripts/` allocates a `mkdtempSync` without a matching `rmSync`. This guards the exact class of regression that shipped in `new-project`'s Instatic branch, where cleanup lived only on the success path and 60 staging clones (2.1GB) accumulated. Verified to fail against an injected allocator, and wired into CI after the hygiene gate. Current state: 121 production files scanned, zero violations — all four production allocators (`new-project`, `federation-eval`, `release-smoke`, `check-install-matrix`) already clean up in a `finally`.

### Fixed

- **`new-project` leaked the Instatic staging clone on failure**: the `instatic-scaffold-*` staging directory was only removed on the success branch, so a failed or timed-out `git clone` left a full repo copy (17–42MB) in the OS temp dir on every attempt. 60 such directories — **2.1GB** — had accumulated on the development machine. Cleanup moved into a `finally` so every exit path releases it. The other four staging paths (astro/next/aria/atomic) already cleaned up correctly and were left alone.
- **`swarm-mesh-dispatch` test deleted its sandbox mid-flight**: the local `withDir` helper ran `rmSync` in a synchronous `finally`, which fires before an async callback's awaits settle — so the directory was removed while dispatchers were still writing into it. It now delegates to `tests/helpers.ts:withTempDir`, which releases the directory after the promise settles. The test passed either way because it wrote to `dir/..`, which made the bug latent rather than visible.

### Added

- **Shared test temp-directory helper** (`tests/helpers.ts`): `makeTempDir`, `removeTempDir`, and `withTempDir`, which guarantees removal even when the callback throws or an async callback rejects. 34 test files previously inlined `mkdtempSync(path.join(tmpdir(), "<prefix>"))` and most never removed the directory; a full suite run leaked ~19 orphaned directories into `/tmp`, and `tests/doctor-branch-guard.test.ts` alone leaked six per run (366 had accumulated). That file now runs clean. `tests/helpers.test.ts` pins the lifecycle, including the throw and async-reject paths that caused the leak.

### Removed

- **Ten redundant per-version routing scripts**: `check:routing:heldout`, `check:routing:engineering`, and `check:routing:v7` through `v15`. Each ran `eval-routing.ts` against one fixture file, duplicating `check:routing:matrix`, which already discovers every fixture from `tests/fixtures/routing-eval/` and fails when any distribution drops below the committed baseline. The redundant set was also incomplete — it skipped v5, v6 and v9 — so the matrix covered strictly more while the scripts added 10 `package.json` entries to maintain. Nothing referenced them except one playbook line, now pointing at `check:routing:matrix`. Coverage verified unchanged after removal: the matrix still evaluates v5-v15.
- **Eight dead one-off report generators** (`scripts/gen-*.ts`): `gen-report-template`, `gen-report-variants`, `gen-clay-interactive`, `gen-clay-hybrid`, `gen-clay-presets`, `gen-release-v5-report`, `gen-conclusion-v5-16-report`, and `gen-release-v5-25-report` (7,402 lines). Each hardcoded a past release's date, version and commit hash, no `package.json` script or CI workflow invoked any of them, and they wrote only to the gitignored `.agents/reports/` scratch directory. `scripts/gen-banner.ts` is retained: it is the live source of truth for `assets/banner.svg`, which the README hero renders. The now-dangling generator path in `skills/core/git/references/report-template.md` was replaced with a direct-authoring note, and the `scripts/README.md` section that advertised the removed generators now points at the `git` skill's report contract.

### Changed

- **updateagents: cover the extracted tool-audit module** (tests): `checkModernToolsAvailability` moved to `scripts/tool-audit.ts` in 2.7.1 but shipped with no test. `tests/updateagents-tool-audit.test.ts` now pins the invariants that matter: no duplicate tool entries (a duplicated pair silently reports the same tool twice in `--audit`), every pair names both a modern tool and the legacy command it replaces, and the installed/missing buckets form a complete, disjoint partition of the declared set. The duplicate guard was verified to fail against an injected duplicate rather than passing vacuously.
- **Local evaluation federation (C start)** (`qa-launch/evals`): `federation-eval.ts` shards a golden set across local worker processes, evaluates each shard with the deterministic dual-judge consensus, and merges the verdicts. Duplicate, missing, or unknown samples fail closed; no network transport yet.
- **updateagents: single-hop rule pointers, portable tooling, enforced size gate** (2.7.1): The generated `AGENTS.md` router now points each of its 18 rules straight at the standard that owns it (`language-policy.md`, `execution-kernel.md` §10-§13, `landing-gate.md`, `test-failure-audit.md`, `dox-hierarchy.md`) instead of routing through an intermediate catch-all file, so no rule body is duplicated and nothing can drift. Tool guidance is now a portability rule — prefer the modern binary when installed, fall back to the legacy one otherwise — rather than a list of tools detected on the scaffolding machine, which was wrong for any other device or CI runner. The rendered router fell from 15,391 to ~10.2KB and now passes `validate-memory-file.sh`, which it had been failing. The size ceiling is calibrated to 12KB (8KB warning) with the script as its single source of truth; the regression test runs the real validator rather than restating the threshold, so CI enforces it. `checkModernToolsAvailability` moved to `scripts/tool-audit.ts` since scaffolding no longer uses it.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.9.0...v8.10.0

## [8.9.0] - 2026-11-28

### Changed

- **`designscope` merged into `design:scope`** (breaking, 46 → 45 skills): the seven extraction workflows now live in one `design` mode (`references/scope.md`) with their scripts under `design/scripts/scope/`. The retired skill and its seven mode commands are gone; the registry, dispatch, README, llms, routing fixtures, agency simulation, and tests are updated. Command surface: **460 per harness** (45 skills + 405 modes + 10 aliases).
- **CI action pins** (`setup-uv`, `codeql-action`): `astral-sh/setup-uv` 10.4.0 and `github/codeql-action/upload-sarif` 4.39.4; no runtime behavior change.

### Fixed

- **Bounded routing batch** (`secretary`): incident-response and evidence cues take v15 from **6/40 exact · 14/40 department** to **9/40 · 16/40**, with v5–v14, tuned (166/183), and regressions-v1 unchanged. `regressions-v2` pins the three fixed prompts. Audit-remediation and quarterly-retreat cues were dropped because they did not move the department without overfitting.
- **Reference step numbering** (12 reference files): repaired duplicate and backwards top-level step numbers in `content/email`, `content/blog`, `mobile/android`, `mobile/pwa`, `smm/content`, `ops/proposal`, `ops/onboarding`, `gtm/list`, `gtm/handover`, `code-review/receiving-feedback`, `database/vector-search`, and `accounts/tax-compliance`.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.8.5...v8.9.0

## [8.8.5] - 2026-11-27

### Changed

- **Routing measured through v15** (`secretary`, routing fixtures): mode and department cues raised the measured sets — v10 **11/40**, v11 **18/26**, v12 **19/22**, v13 **28/29**, v14 **27/29** exact/department; the tuned set is **166/182** and regressions-v1 is **12/12**. A fresh v15 set is frozen at **6/40 exact · 14/40 department**. The continuous routing-iteration loop ends here; remaining quality work returns to the normal backlog.
- **`musememory` tracks latest** (`package.json`, `scripts/check-deps.ts`): the owned MCP runtime uses the `latest` dist-tag, so a patch release no longer fails unrelated PRs on an exact pin. The dependency gate still verifies the installed binary starts; other direct dependencies remain behind-registry gated.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.8.4...v8.8.5

## [8.8.4] - 2026-11-27

### Fixed

- **Press release is not a growth request** (`secretary`): the fast-path rule now requires an action verb (write/draft/prepare/issue/send/publish), so a critique like "reads like a press release" routes to `humanize:audit` instead of `growth:pr`.
- **Humanize cue, measured** (`secretary`): phrase-level concept cues are now matched against the normalized prompt, and a `humanize:audit` cue for "reads like / sounds like / robotic / ai-sounding / tone-deaf" lifts v10 to **5/40 exact, 10/40 department** (from 4/9) with the tuned set (162/178) and v7 (2/9) unchanged.
- **Routing regressions** (`tests/fixtures/routing-eval/regressions-v1.json`): every mode-pair miss from the P1 baseline and the press-release prompt now have a fixture that pins the department and the exact expected route.

- **Held-out budget to 30 s** (`tests/routing-heldout.test.ts`): the cross-domain case ran 15.3 s under parallel `verify`, so the 15 s budget still timed out. The measured engineering, cross-domain, and v8 cases now use the same 30 s budget as the other slow integration tests.

### Changed

- **Release notes are drafted from the ledger** (`scripts/cut-release.ts`, `scripts/release-notes.ts`): the cut materializes points from the commits, turns every unshipped point into a bullet (summary, commit, type, scope), and leaves only the human title, blurb, and test counts.
- **Ledger marks require evidence** (`updatedocs --mark`): `--mark` now requires `--docs` and `--evidence <phrase>`, and the phrase must actually appear in a named doc. A status flip alone can no longer claim documentation.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.8.3...v8.8.4

## [8.8.3] - 2026-11-26

### Fixed

- **Scaffold clone/pack retries** (`new-project`): Aria Builder and Instatic `git clone` and Atomic Payload `npm pack` each get one clean retry with a fresh staging directory when the first fetch fails; the offline fallbacks remain the final fallback.
- **Routing held-out timeout** (`tests/routing-heldout.test.ts`): the measured engineering, cross-domain, and v8 held-out cases get an explicit 15 s budget, so a loaded runner cannot fail them at the 5 s default.
- **Pre-cut dependency check** (`scripts/cut-release.ts`): `release:cut` runs `check:deps` before creating the release branch and stops with the failing dependency instead of discovering drift after the branch exists.
- **Dependency refresh**: `musememory` `3.4.4 → 3.4.5`, exact pin kept; `check:deps` tracks it.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.8.2...v8.8.3

## [8.8.2] - 2026-11-25

### Fixed

- **Scaffold fetch retry** (`new-project`): `bun create astro` gets one clean retry with a fresh staging directory when the first registry fetch fails, so a transient network error no longer fails the whole scaffold simulation.
- **Low-severity follow-ups** (`new-project`, `install.sh`, `coupling-router`, closes #505): framework staging directories use `mkdtemp` instead of predictable `Date.now()` names; the installer resolves symlinks in the nearest existing ancestor before the new-project containment check; and an invalid swarm plan reports zero executed tasks (not every planned task as failed) and names the defective task.
- **Release preflight rejects placeholder notes** (`scripts/check-release-ready.ts`): the gate now refuses `RELEASE_NOTES.md` while the skeleton tokens (`<one line for humans>`, `<headline>`, `<N> automated tests`, `<n>` table cells) remain, so a tag cannot be cut with unfilled notes. The scan is scoped to the current release section, so older notes may quote the tokens; the v8.8.1 cut hit this manually, and the gate makes it mechanical.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.8.1...v8.8.2

## [8.8.1] - 2026-11-24

### Fixed

- **Discovery skips junctioned artifacts** (`clean-system-cache`, `scripts/discover-projects.ps1`): a Windows junction named `target/` with a sibling `Cargo.toml` was discovered as a Rust artifact because only the claim check rejected reparse points. Discovery now skips reparse points before matching and never descends through them; the Windows platform smoke covers the junction case and asserts both discovery and `-Claim` refuse it.
- **Fail-closed runtime** (`coupling-router`, `devops`, `new-project`, `scripts/verify.ts`): a failed `git worktree add` is no longer reported as success; a failed `git status` is no longer classified as "clean" (so a broken worktree cannot be force-pruned); the sweep counts only actual removals; an unparsable deliverable expiry now returns 410; the review token is no longer written into `wrangler` vars; framework scaffold failures abort instead of printing success; and `verify --skip` lists skipped gates and rejects unknown gate names.
- **Cross-skill contract drift** (`relay`, `ops`, `client-comms`, `devops`, `new-project`, `clean-system-cache`): `handoff` is registered as a `relay` alias and routing pointers name `relay`; devops `--scaffold node` emits a real Node runtime instead of the Next.js standalone template and SAST routes to `muse-security`; new-project documents the generated hook at `<project>/scripts/pre-commit.sh`; clean-system-cache fixes the `${CAND_KEY}` diagnostic, the `sort | head` pipefail abort, the Windows false-`cleaned` path, the whole-directory TEMP delete, and documents the `--all-caches` alias.
- **Shell-hook hardening** (`scripts/install.sh`, `scripts/hooks/*`): `--new-project` rejects `..` path segments before the prefix containment check; cron registration rejects shell metacharacters and will not clobber a crontab after a failed read; the worktree-lease hook fails closed and points at the real probe; the pre-commit secret scanner fails closed by default and never writes the matched secret into JSON output; the dead-letter sweep tolerates a missing `fd` and a non-numeric count.
- **Hardening follow-ups** (`devops`, `coupling-router`, `telegram`, `clean-system-cache`, CI): review tokens live only in a 0600 file (not metadata, JSON, or wrangler vars); worktree federation defaults to `dev` then the repo default branch and treats a failed `git status` as dirty; duplicate swarm task ids fail with a precise error; the webhook receiver rejects oversized bodies with 413; `candidate-catalog` is a support reference rather than a mode; the Windows smoke covers the TEMP purge path; and the batch catalog escapes `ASK!` tier literals so the TEMP and Recycle Bin candidates survive delayed expansion and actually register.

### Changed

- **Dependency refresh** (`package.json`, `bun.lock`): `musememory` `3.4.2 → 3.4.4` and `@biomejs/biome` `2.6.8 → 2.6.9`, exact pins kept; `check:deps` and the CI hardening tests track them.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.8.0...v8.8.1

## [8.8.0] - 2026-11-23

### Changed

- **Verify artifacts by manifest, not by folder name** (`clean-system-cache`, `scripts/discover-projects.ps1`): Rust `target/` and other generic build directories are now detected by their owning manifest, staleness is measured from the newest file, risky locations are report-only, and every discovery is re-validated immediately before deletion. The Windows helper (`scripts/discover-projects.ps1`) mirrors the same matchers and claim check for `clean-cache.cmd /discover`.
- **Windows and macOS runs are verified in CI** (`.github/workflows/ci.yml`): a `platform-smoke` matrix runs the cleaner suite against BSD tools on macOS and an end-to-end batch + PowerShell fixture on Windows — verify Windows and macOS paths before release instead of relying on Linux-only reasoning.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.7.1...v8.8.0

## [8.7.1] - 2026-11-12

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.7.0...v8.7.1

## [8.7.0] - 2026-11-12

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.6.1...v8.7.0

## [8.6.1] - 2026-11-11

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.6.0...v8.6.1

## [8.6.0] - 2026-11-11

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.5.0...v8.6.0

## [8.5.0] - 2026-11-10

### Added

- **An ordered playbook for changing a skill, plus a command that runs it** (`docs/SKILL-CHANGE-PLAYBOOK.md`, `bun run change:skill --type …`): a skill change touches eleven generated artifacts across six directories, and forgetting one fails silently until a gate twenty minutes later. The playbook maps every artifact to its generator and its gate, states the dependency order and why it holds, lists the steps a generator cannot infer, and names which shipped skill does each step (`updateagents:skill-authoring`, `updatedocs:audit`, `git:pr`, `code-review:diff`). `change:skill` executes the cascade in that order and stops at the first failure.
- **The skill-surface generator no longer emits short table rows** (`scripts/sync-skill-surface.ts`): a table with five columns got four-cell rows when a new mode was added, which silently broke markdown table parsing. Rows are now built to the declared column count.
- **Label arbitration is now a command, not a favour** (`bun run arbitrate:labels --routes <file>`): the 240-prompt check finds every label the router and a blind agent disagree about, split into department vs mode disagreements, with the protocol documented in the script — two independent readings, agreement becomes the label, disagreement marks it `contested` and contested labels may not judge a router change. Current v10 run: 5 department and 7 mode disagreements to settle.
- **Five missing modes, requested independently by five routing agents** — `webdev:takeover-audit` (inherited-site defect inventory, ordered by severity×effort), `devops:ci-diagnosis` ("works locally, dies in CI" triage), `updatedocs:decision-record` (rejected option beside the chosen one, with pointable approval), `refactor:format-consistency` (prices, dates, units across surfaces), `database:invariant-review` (one invariant, every write path). Surface: 462 → **467 commands**.
- **The embedding router is removed** (was `route:embed`): an agent reading `dispatch.md` routes **80% exact / 91% department** across 240 blind prompts; the embedding router scored **23% / 30%** on the same sets and cost a 23 MB model download plus an async entry point. Removed — `scripts/route-embeddings.ts`, `routing-baseline-embeddings.json`, its tests and the `@huggingface/transformers` devDependency. The lexical router stays as the deterministic fallback: it is the only routing that runs in CI, in a hook, or in a script with no model.
- **Opt-in route logging** (`bun run route:log`, `scripts/log-route.ts`): real prompts are the only data that can say whether routing works for actual users. Off unless `MUSE_ROUTE_LOG` points at a file, stays local, records prompt + route + timestamp, and `--stats` prints the distribution. This is also the dataset a future fine-tune needs.
- **Curated "do not confuse" lines made routing worse, and were removed** (recorded): twelve hand-written disambiguation lines for the most confusable departments dropped the same v10 set from **28/40 to 24/40** exact and 35 to 31 department. The lines encoded one agent's judgment and overrode the department descriptions that were already working — prose curation competes with the directory instead of sharpening it.
- **Agent routing measured on every blind set** (`dispatch.md` protocol): 240 prompts across v5–v10, routed by agents that saw the directory and the prompts only — no labels, no fixtures, no router. **191/240 exact (80%), 218/240 department (91%)**, against 58/240 (24%) for the lexical router and 56/240 (23%) for sentence embeddings. Per set: v5 32/38, v6 34/36, v7 30/34, v8 31/35, v9 36/40, v10 28/35.
- **Fine-tune pairs are exportable** (`bun run export:routing-dataset`, `scripts/export-routing-dataset.ts`): 447 anchor/positive/hard-negative rows built from the six training sets, with the negative being the mode the current router actually confuses it with. v10 is excluded on purpose — it judges the result. The recipe (bge-base + MultipleNegativesRankingLoss, 3 epochs) is in the script header; training needs torch, so it does not run here.
- **Three v10 labels were wrong, found by a blind audit** (fixtures): an independent adjudicator read the recorded mode's reference against the one it would pick and found `pua:audit` should be `updatedocs:audit` (the deliverable is doc-vs-code reconciliation, not an agent PIP), `periodic-retreat:retreat-protocol` should be `ops:retro` (sprint retro loop, not a quarterly retreat), and `gtm:discovery` should be `research:user-research` (own users, not unaffiliated validation). After correcting them the agent scores **28/40**, the corrected set is the new baseline, and the audit method is the proof that label noise — not routing — caps every earlier number.
- **The agent routes; the script is the fallback** (`secretary:dispatch`): the directory was a menu with no procedure, so routing relied on the bundled lexical scorer. It now ships a six-step **routing protocol** — name the deliverable, pick one department, read the mode's reference, tie rule, escape hatch, state the route — plus three worked traps. Measured on a 40-prompt blind set written after every router change: **agent 28/40 exact and 35/40 department**, against **4/40 and 9/40** lexical and **3/40 and 12/40** embeddings. Reading beats scoring because the directory describes deliverables while the prompt describes symptoms.
- **Embeddings get their own baseline** (`routing-baseline-embeddings.json`, `check:routing:embeddings`): training 101/142, v5 14/20, v6 9/12, v7 9/16, v8 12/17, v9 9/14, v10 3/13 exact/department. Separate from the lexical baseline on purpose — the two routers have opposite strengths, and one floor cannot judge both.
- **The model is fetched lazily and pinned to a commit** (`Xenova/all-MiniLM-L6-v2` @ `751bff37`, 23 MB q8): nothing is bundled, the first run downloads and caches under `~/.cache/muse/embeddings`, and the cache key includes model + revision + corpus hash so a changed corpus can never reuse stale vectors. A missing runtime fails with the single command that installs it, and a warm cache works offline.
- **An async embedding router you can actually run** (`bun run route:embed`, `scripts/route-embeddings.ts`): the measured 2.8× advantage on unseen prompts is now executable rather than a table in the README. It is a **separate entry point on purpose** — `triagePrompt` stays synchronous and the shipped skill imports no model. `--prompt` routes one request, `--fixtures` scores a set, `--check` warms the corpus cache.
- **The installer verifies itself** (`scripts/install.sh`): after exporting, it runs the shipped `doctor --fix`, so an install cannot finish "successfully" with unresolvable surfaces. A failure is reported as a warning with the exact command, never as success.
- **`heldout-v10` is a first-class gate** (`bun run check:routing:v10`): the newest blind set — written after the vector blend shipped — is now runnable on its own, so a routing change is judged on the set it has never seen first.
- **Real embeddings measured against the router — 2.8× better on unseen prompts** (documented in the README): `all-MiniLM-L6-v2` (q8, 23 MB) embedding the 406 mode descriptions and every prompt on the same seven distributions. Blind sets (v7–v10): router **11/160 exact**, embeddings **31/160**; department 41 vs 58. Tuned sets go the other way (training 162 vs 96), which is what tuning means. Not shipped: the router is synchronous and a model is async, so this needs a separate entry point rather than a dependency smuggled into `triagePrompt`.
- **A tenth blind set, written after the last routing change** (`heldout-v10.json`, 40 prompts, 40 distinct skills): it exists to answer whether the shipped vector blend generalises rather than fits. A/B against v8.5.0 (before the blend): **exact 3/40 → 4/40, department 9/40 → 10/40**. Honest verdict: positive but marginal, and the ceiling is unchanged — 30 of 36 misses are still department misses.
- **`doctor --fix` regenerates missing surfaces — verified on a fresh clone** (doctor): the two surface checks reported what was wrong but could not repair it, and a first attempt at fixing them silently failed because the repair ran *after* the verdict was computed and wrote to the wrong tree. The export now runs **before** the checks, into the root the checks read (`--skills-dest <resolved root>`). On a clean clone with an empty `HOME`: 46 skills installed, 406 advertised modes resolve, harness surfaces complete, branch guard installed — `This device is consistent.` An installed device still gets the plain instruction, because the generator is deliberately not shipped.
- **`muse doctor --fix` installs the branch guard** (doctor): the check told you what was missing but could not fix it. When the workspace contains `scripts/hooks/install-hooks.sh` (the source repo), `--fix` runs it and re-reads the hook; an installed device has no such tree, so it keeps the actionable message instead of pretending.
- **`muse doctor` reports the branch guard** (`doctor`, check `branch-guard`): the guard lives in `.git/hooks`, which no installer can write for you, so a fresh clone silently loses it. `doctor` now reports `installed` / `not installed — run bash scripts/hooks/install-hooks.sh` for any workspace that is a git repository. It is **advisory** like the version marker: a missing hook informs without declaring the device broken, and non-git directories are not flagged at all.
- **The `git` skill carries the release lessons** (`skills/core/git/SKILL.md`): a **pre-tag gate** that refuses to tag unless HEAD is the production branch and every version surface agrees — because a tag-triggered workflow runs the file *from the tag*, so a broken workflow can only be fixed by moving a published tag; a **branch guard** pitfall; and **resumable releases**. All three are project-agnostic and ship to every consumer of the skill.
- **`release:cut` is resumable** (`--resume`, state in `.git/muse-release-cut.json`): it aborted mid-way on v8.6.1 and left six modified files, so re-running from the top would rewrite work that was already correct. Each step runs once and is recorded; a resumed run picks up where it stopped. The ledger step also now fails **before** the slow gate sweep with the exact `--mark` commands, and formats `.docs-ledger.json` (which `updatedocs` writes in a style biome rejects).
- **Commits on an integration branch are refused by a hook** (`scripts/hooks/branch-guard-pre-commit.sh`, installed by `install-hooks.sh`): three times in one session work was committed straight onto `dev` and had to be moved. The guard blocks ordinary commits on `main`/`master`/`trunk`/`dev`/`develop`, exempts merges, cherry-picks and reverts, and is overridable with `MUSE_ALLOW_INTEGRATION_COMMIT=1`.
- **A vector-space second opinion, and it finally clears the gate** (routing): when the lexical router is unsure (a near-tie) and IDF-weighted cosine over the department vocabulary is decisive by 2:1, the vector score re-ranks the answer. Measured on all six distributions: **training 161 → 162 exact / 176 → 178 department, v8 9 → 10 department, v9 1 → 2 exact / 10 → 13 department**, and nothing dropped — the first mechanism to improve a blind set without paying for it. The 2:1 gate matters: at 1.15:1 it cost training 23 prompts, and at 1.4:1 it cost training and v5. Only near-ties are affected; a confident lexical answer is never overridden. Three prompts that used to miss now land on the department the words cannot reach (*"its own error output is now the biggest thing in the window"* → `context-anchor`).
- **Releases are cut by one command** (`bun run release:cut --minor`, `scripts/cut-release.ts`): version bump across `package.json` / installer header, usage line and fallback ref / README badge and URL, changelog stamp with the compare link, release-notes skeleton, ledger stamp, full gate run, then branch, commit, push and PR against `main`. It deliberately stops before the tag — `check:release-ready` guards that step because the tag must point at the merge, not the release branch. The two release mistakes made this week (a stale `origin/main`, an installer header left on the previous version) are both steps it now performs mechanically.
- **One command runs every gate** (`bun run verify`, `scripts/verify.ts`): the repository has ~20 gates and a contributor (or agent) runs them one at a time, forgetting two. `verify` runs the offline set concurrently with a cap and prints one table — 14 gates in ~35 seconds, per-gate timing, and the tail of any failure's output. `--network` adds the dependency check, `--skip <gate>` drops a slow one, `--json` is machine-readable.
- **Confidence now reflects near-ties, and every fast-path rule is probe-tested** (routing): `triagePrompt` reported **95% confidence while naming a close call** — the score measured how much evidence the winner had, not how far ahead it was. A near-tie now caps confidence at 75%. A per-rule table (`tests/routing-fast-path-table.test.ts`) pairs every strong rule with one positive and one negative probe, and immediately caught two more vocabulary bugs of the same class as the Expo one: `flutter` matched "flutters" and bare `standup` matched furniture, so both rules are now word-bounded and context-bound. All six distributions unchanged.
- **Release preflight makes a mis-tagged release impossible** (`scripts/check-release-ready.ts`, `bun run check:release-ready`): the v8.6.0 tag was briefly created against a stale `origin/main`, which runtime verification cannot catch because the tag already exists by then. The gate runs **before** `git tag` and refuses when HEAD is not `origin/main`, the tag exists locally or remotely, or `package.json` / CHANGELOG / release notes / docs ledger disagree on the version.
- **Vector-space routing measured with a number** (routing decision, stdlib-only experiment): a plain TF-IDF cosine over each mode's prose — no curated vocabulary, no model download — was scored at department level against the router on the same six fixtures. It wins where the router is weakest and loses where the router is tuned:

  | set | router | TF-IDF cosine | LSA (k=64) | blended, cosine only when 2:1 over its runner-up |
  | :--- | ---: | ---: | ---: | ---: |
  | training | **176**/247 | 118/247 | 107/247 | 175/247 |
  | v5 | **28**/40 | 19/40 | 18/40 | 28/40 |
  | v6 | **29**/40 | 15/40 | 12/40 | 29/40 |
  | v7 | 8/40 | 10/40 | 8/40 | 9/40 |
  | v8 | 9/40 | 8/40 | 9/40 | 9/40 |
  | v9 | 10/40 | **22**/40 | 19/40 | **12**/40 |

  The distributional signal is real (v9 10 → 22 departments, v7 8 → 10) but unstable (v6 29 → 15), and a conservative blend still costs 1 on training. It was **not shipped**: the per-distribution gate forbids any drop, and shipping this would mean trading a tuned-set point for blind-set points — a values decision, not a tuning one. If it is taken later, the blend is the branch to pursue: it is the only variant that never exceeds a one-point loss.
- **Embedding classifier evaluated, not shipped** (routing): the blind misses are semantic, not lexical — "the invoice formatter imports the user model" is labelled `code-review:coupling-audit` with zero shared tokens, and "no em dashes, no 'delve'" is `humanize:style-guide`. Two dependency-free approximations were built and measured against them: order-sensitive **phrase n-grams** (neutral on all blind sets) and **corpus-derived co-occurrence expansion** over the 406-mode corpus (716 terms, but the terms that matter — *imports*, *webhook*, *coupling* — have no associates at all, because the semantic link is not in the repository text). Both were removed. Closing the gap needs a real vector space: a ~40 MB local model (breaks the zero-dependency promise) or an API call per dispatch (breaks offline). That is a product decision, recorded here rather than guessed at in code.
- **Releases resolve the latest tag, and a bad release workflow can be repaired without moving a tag** (`.github/workflows/release.yml`, `scripts/install.sh`): the installer now defaults to the **latest published release** (resolved from the releases API, verified against that release's `checksums.txt`) with the pinned tag as an offline fallback, and the release workflow gained `workflow_dispatch` — dispatching runs the workflow file from the default branch, targets the latest release unless a tag is given, and only attaches assets when that commit's required checks are already green. GitHub runs a tag-triggered workflow from the tag's own copy, which is why the v8.5.0 asset step had to be fixed by re-cutting the tag.
- **Ambiguous prompts name their near-tie** (`TriageResult.alternatives`, `secretary --triage`): when the runner-up department is within 25% of the winner, the result carries up to two alternatives and the CLI prints `Close call: retain (13.8), webdev (11.2)` instead of implying certainty. Routing is unchanged — the winner and mode are still a single answer, and the six gated distributions do not move. A companion experiment, **negative signals** (subtracting evidence from `webdev`/`ops`/`retain` when their generic vocabulary appears without naming the department), was measured twice and reverted: neutral at a 9-point cap and worth **+1 department on v7 only** at a 24-point cap, with exact accuracy unchanged everywhere.
- **`bun run sync` no longer rewrites `skills.json`** (`scripts/sync_registry.py`): the registry sync re-serialised the whole file with `json.dumps(indent=2)`, so a clean tree produced a ~1,000-line formatting diff. It now patches only the two fields it owns (`version`, `description`) in place, compares **decoded values** rather than encoded text (the file mixes literal and `\u`-escaped non-ASCII), and skips the write entirely when nothing changed. A regression test runs the sync and asserts the file is byte-identical.
- **Release hygiene receipts** (v8.5.0 rollup): the checkpointed ledger is authoritative over live local docs (`check:ledger` no longer re-evaluates against untracked `.agents/` context); the install matrix proves the 16-destination surface actually installs, offline and sandboxed; `release:smoke` installs the tagged tree and runs the shipped `doctor`; the harness baseline is pinned so a rewritten page that drops a path is `regressed`, and self-updates only when a **new** signal appears; and `eval-routing --verbose` explains every miss (winner, runner-up, top modes, cause).
- **Phrase n-gram routing signal was implemented, measured, and reverted** (recorded so it is not retried blindly): the router briefly scored departments by order-sensitive bigram/trigram overlap against their modes' anchor phrases — the one mechanism hand-written vocabulary cannot reproduce. It moved the tuned set 161 → **162** and v5 21 → **22** exact with no regressions, but left the blind v8 and the fresh **v9** untouched, so it failed its own acceptance rule and was removed. A sixth blind set (`heldout-v9.json`, 40 prompts / 26 skills, written by an agent that never saw the router) is registered at its honest pre-change score: **1/40 exact, 10/40 department**.
- **Routing mode coverage is measured and published** (`scripts/audit-routing-coverage.ts`, `routing-coverage.json`, `bun run check:routing:coverage`): three different things were being called "coverage", so the audit separates them — every one of the 406 routable modes has reviewable anchors, but only **134 (33%)** carry a curated routing signal (concept, fast path, intent, or default), leaving **272** reachable only by name/description matching. The split is gated (it may not grow silently) and printed in the README next to the accuracy table.
- **Routing matrix is its own CI job** (`routing-matrix` in `.github/workflows/ci.yml`): every distribution is evaluated by a dedicated job instead of inside `bun test`, so the gate is legible in the PR check list, wired into `landing-gate.needs` and the landing gate's required checks, and the test suite no longer pays ~25s for it locally.
- **Router quality is published in the README, including the unflattering rows** (`scripts/sync-routing-docs.ts`, `bun run check:routing:docs`): a generated table renders every distribution from `routing-baseline.json` — the tuned set beside the blind ones — so the tuned number cannot be mistaken for reality. The table is drift-gated like the harness matrix.
- **Held-out hygiene is now mechanical** (`tests/routing-fixture-hygiene.test.ts`, per-fixture matrix discovery): every `heldout-*.json` must have 40+ prompts with unique ids and routable labels; a held-out id may never appear in `prompts.json`; and the matrix **discovers fixtures from disk and fails on any fixture missing from `routing-baseline.json`**. Folding a set into training now requires deleting it and adding a new blind set in the same PR, documented in CONTRIBUTING.
- **Mode anchors widened; the prose blob stays for scoring**: anchors now include up to eight sentences plus distinctive section names (generic ones like *Intake*/*Procedure* filtered out). Removing the prose field entirely cost 1 exact on two distributions, so scoring keeps it — anchors are the reviewable view, prose is the scored signal. Recorded because the obvious cleanup does not work.
- **Phrase-level department evidence (two-stage routing)**: after scoring a department's whole mode corpus, the router also counts how many of that department's **anchor phrases** a prompt substantially covers (≥60% of an anchor's tokens). This is the first change that moved a blind set on purpose: **v8 2 → 3 exact, 8 → 9 department**, with no other distribution regressing.
- **Routing matrix gate — every distribution must hold** (`scripts/check-routing-matrix.ts`, `routing-baseline.json`, `bun run check:routing:matrix`): the tuned set plus four unseen sets are evaluated together and the gate fails when **any** of them drops below the recorded baseline, even if another improves. That is the answer to three earlier "improvements" that were neutral or overfit: routing changes are now judged per distribution, and lowering the baseline requires an explicit `sync:routing:baseline` in the PR. CONTRIBUTING documents the rule.
- **Mode signals are structured anchors, not a prose blob** (`mode-signals.json` is now `{ heading, anchors[], text }`): each mode's heading plus up to five short sentences from its opening, trimmed at word boundaries, is reviewable as *intent* — while scoring keeps the prose, which measured better (anchors alone cost 3 prompts on the tuned set). Both shapes are read, so an older install still routes.
- **Department evidence from mode content**: routing now scores a department by the vocabulary in its modes' own prose (`mode-signals.json`), not just its description — a skill whose modes talk about worktrees, receipts or rollbacks is chosen for prompts using those words. Measured: +1 exact on the agency held-out and +1 on the blind v8, no distribution regressed.
- **Fast-path rules carry confidence**: `FAST_PATH_RULES` entries can now be `strong` (short-circuit, as before) or `hint` (adds department evidence and goes through scoring). Three broad rules — web-performance budgets, nurture sequences, context sync — are `hint`, so a stronger concept can win instead of being bypassed. Measured **neutral** on all four routing sets (v5 21/40, v6 26/40, v7 1/40, training 160/247, all unchanged); kept as a safety mechanism with a test proving a hint rule never returns a fast-path verdict, and the generated `routing-signals.json` now shows each rule's confidence for review.
- **Engineering vocabulary added, and the overfit check failed honestly**: department concepts now cover the core/quality/reflection departments (`context-anchor`, `relay`, `evidence-ledger`, `dead-letter`, `pua`, `coupling-router`, `git`, `code-review`, `refactor`, `updateagents`, `devops:domains`, `qa-launch:chaos`, …). On the set they were derived from, v6 went **12.5% → 65% exact / 30% → 72.5% department**. A **blind** v7 written afterwards by an independent agent scores **2.5% / 20%** — so the gain is largely in-distribution, not general routing skill. v5 slipped 55% → 52.5% and training 65.6% → 64.8%. All four numbers are now gated separately (`check:routing`, `:heldout`, `:engineering`, `:v7`) at their measured levels, and the v7 floor is labelled as a weak distribution rather than a standard to defend.
- **A failing routing gate explains itself**: `eval-routing` now prints the winner, runner-up, top modes and cause classification automatically when the gate fails — no `--verbose` needed. `--json` stays strictly opt-in (the `explanations` key still requires `--verbose`), so consumers and tests written against the original shape are unaffected on failure.
- **Routing eval explains each miss** (`scripts/eval-routing.ts --verbose`): every failure now prints the prompt, expected vs actual route, the winning department and score, the runner-up, the top three modes with scores, and a one-line cause — `department miss`, `mode miss`, or `fast path fired`. `--json` keeps its exact previous shape; explanations appear only under a new `explanations` key when `--verbose` is also passed. Turning each miss into a reviewable decision is what would have caught the reverted scoring rule sooner.
- **Router defaults are generated, not hand-copied** (`skills.json` → `secretary/scripts/routing-defaults.ts`): `councilLead` and `defaultMode` are now curated per skill in `skills.json`, and `sync-dispatch` emits them as a TypeScript module (synchronous constants, so no I/O at dispatch time) that `secretary.ts` re-exports. That removes **three** hand-maintained `COUNCIL_LEADS` copies (`secretary.ts`, `sync-dispatch.ts`, `export-commands.ts`) and the one `DEFAULT_MODE` copy. The copies had already diverged: `incident-response` was missing from two of them (rendering only via a division fallback) and `brand`/`crm` disagreed on pair order. `export-commands.ts` keeps only a 10-entry presentation map for role annotations.
- **Baseline self-updates on growth, never on shrinkage** (`.github/workflows/harness-health.yml`): the monthly run now compares against the pinned baseline and, when the docs expose a **new** signal, opens a small PR that updates `harness-health.baseline.json`. A **removed** signal still fails the scan as `regressed`, and the refresh step only runs after a successful scan — so a rewrite that drops our path can never be auto-accepted.
- **Harness watch compares against a pinned baseline** (`harness-health.baseline.json`, `scripts/check-harness-health.ts`): the run records which documented signals each harness actually exposes, so a **rewritten page that keeps one path and drops another** is still caught (`regressed`) instead of passing because *some* signal survived. `--update-baseline` refreshes the baseline after a human confirms the surface; the comparison itself is a pure function with its own tests, and a missing baseline simply skips the check.
- **Harness watch now checks for a *diff*, not a sentence**: each harness declares `docsSignals` (the path strings we write to) and the monthly check reports `surface-changed` when a substantial docs page no longer mentions any of them — the Codex case, where a surface disappears without the word "retired". It also reports `moved` when a docs URL redirects. First live run found **Windsurf's docs now redirect to Devin** (recorded in `harness.json`); a short or client-rendered page is inconclusive, never a failure.
- **Harness retirement watch** (`scripts/check-harness-health.ts`, `.github/workflows/harness-health.yml`): a monthly scan of each *active* harness's docs page for a retirement sentence that also names that harness — the check that would have caught Gemini CLI in June and Codex's removed prompt subsystem. Titles and `<meta>` descriptions are read before tags are stripped (vendor announcements are often client-rendered), an unreachable page is never treated as a retirement, and a hit opens or updates a tracked issue.
- **Release smoke proves the tag is installable** (`scripts/release-smoke.ts`): the release gate now installs the tagged tree into a throwaway HOME and workspace, then runs the doctor that ships inside the skill. Checksums prove the artifact is intact; this proves a user can actually install it — 46 skills, every detected harness destination, and the version marker matching the tag, all before the release is considered good.
- **Portable `doctor` that ships with the skill** (`skills/core/updateagents/scripts/doctor.ts`, `updateagents:doctor`): answers "is this device consistent?" from the installed tree alone — no clone, no network. It verifies every skill and mode reference, that the installed `dispatch.md` matches the installed skills, the version marker, each detected harness's command surface (checked file by file against the registry shipped at `<skills-root>/.muse/harness.json`), and the Claude/Amp skill mirror; `--fix` relinks only the mirror. `exportSkills` now ships `harness.json` and `.muse-version` with the install.
- **`harness.json` as the single source of truth** (`scripts/harness-registry.ts`, `scripts/sync-harness-docs.ts`): every harness declares its status (`active` / `legacy` / `skills-only`), invocation, command destinations, format, skill roots, docs URL, and retired paths in one registry. The exporter, install matrix, `muse doctor`, and the generated README table all read it; `bun run check:harness` fails when the README drifts.
- **Qwen Code command surface + skill mirrors**: `.qwen/commands/` (project and global) gets the markdown surface. The canonical skills tree is symlinked into `~/.claude/skills/` and `<project>/.claude/skills/`, so Claude Code and Amp read the same skills without a stale duplicate.
- **Routing tables have one reviewable artifact** (`scripts/sync-routing-signals.ts`, `secretary/references/routing-signals.json`): the hand-authored routing data — fast paths, intent signals, concepts, verb priors, default modes, council leads — lives in TypeScript because it is executable, which made it hard to review as data. It is now mirrored into one JSON file with `check:routing:signals` failing on drift; tests assert every fast-path, intent, and concept mode is a **real** `skill:mode`, and every skill has a lead and a default. Filling those gaps surfaced three skills (`git`, `analytics`, `research`) with no council lead in the router copy.
- **Routing measured on two distributions, not one**: a second held-out set was written by an agent that deliberately picked **meta/engineering** departments (`git`, `code-review`, `evidence-ledger`, `relay`, `dead-letter`) and obscure modes. It scores **12.5% exact / 30% department**, against **55% / 70%** on the agency-focused set — the concept vocabulary covers agency delivery and leaves the engineering long tail largely unmodelled. Both numbers are now reported separately (`check:routing:heldout`, `check:routing:engineering`) with floors at their measured levels rather than averaged into one misleading figure.
- **Mode-level routing gap narrowed**: curated concept evidence now outranks a bare mode-name coincidence ("index bloat is slowing writes" is `database:tuning`, not `database:index`), and the concept table gained the mode-level tokens the fixtures exposed. On a fifth unseen set: exact **50% → 55%**, department steady at 70% (v4 was 47.5%/77.5%). A further rule that preferred any concept-backed department over a description match was measured, made both sets worse, and was reverted — recorded here so it is not retried blindly. Gates: training **64%/68%** (247 prompts), held-out **52%/66%**.
- **Concept vocabulary closes the department gap** (routing): domain nouns now map to a department *and* mode (UI words → `webdev:frontend`, protocol words → `webdev:backend`, ledger words → `accounts:bookkeeping`, QBR/deck → `retain:qbr`, …), with concept modes filling a gap only so "pricing table" is not read as `database:index`. On a **fourth unseen set** (40 prompts written before the change) department accuracy went **47.5% → 77.5%** and exact **32.5% → 47.5%**; the 207-prompt training set improved too (68.3% → 63.8% exact / 72.5% → 70% department after folding in v3, which is harder). Gates follow measurement: training **62%/68%**, held-out **43%/72%**.
- **Router mode signals + a third unseen set** (`scripts/sync-dispatch.ts`, `skills/context/secretary/references/mode-signals.json`): every mode's heading and opening prose are generated into a file the installed secretary script can read, so routing can score a mode by what it is *for* and not only by its name. Measured honestly: used unconditionally it **cost 8 points** of exact accuracy on the training set because reference prose shares generic vocabulary ("existing", "project", "patterns"); as a fallback (only when the mode name gives no evidence) it is a small net win. A fresh 40-prompt set written before the change moved **27.5% → 30% exact / 42.5% → 45% department** — better, but the finer-grained prompts (frontend vs backend, cro vs reporting) show the real limit is department vocabulary, not mode names. Gates follow the measurement: training 66%/70%, held-out 26%/40%.
- **Routing intent signals and a measured-floor gate**: named intents ("land in spam" → `crm:deliverability`) and leading-verb priors replace guesswork; `check:routing` gates at the measured floor (72% / 75%) instead of an aspirational 95%, and a fresh unseen 40-prompt batch moved from 32.5% → 50% exact (42.5% → 57.5% department).
- **Held-out routing measurement** (`tests/fixtures/routing-eval/heldout-v2.json`): a set written before it was scored and never tuned on, so the router's real quality is visible instead of the tuned number.
- **`muse doctor` / `muse update`**: `scripts/muse.ts` turns "did the update actually take?" into a command. `doctor` inspects the disk — 46 skills, every detected harness's command count *and* file format, the installed `dispatch.md` resolving to installed references, and git boundary hooks — and `--fix` re-exports a drifted surface in place. `update` resolves the latest release tag, re-runs the checksum-pinned installer for it, then runs `doctor`; `update --check` exits 1 when the device is behind. Installs now stamp `.muse-version` so version drift is detectable without guessing from per-skill versions.
- **Native command surfaces for nine harnesses**: `bun run setup` now writes the full 461-command surface into OpenCode, Claude Code, Codex (`~/.codex/prompts`), Cursor, Roo Code, Gemini CLI/Antigravity, GitHub Copilot (`.github/prompts/*.prompt.md`), Continue (`.continue/prompts/*.prompt` with `invokable: true`), and Windsurf — each in the format that harness actually reads, and only when its directory already exists. Exporters share one writer, so adding a mode or alias updates every destination at once.
- **Mesh-arbitrated DAG dispatch (`MESH-006`)**: `swarm-dispatcher.ts --mesh <dir> --node <id>` now claims every task through the swarm mesh before executing it, so two dispatchers on one plan can never run the same task — the loser prunes the dependents it can no longer reach. `COMPLETED` settles the claim as `DONE`, while failures and budget refusals `release` it so a retry can claim it instead of finding it stuck; replayed plans claim nothing. The run returns both the execution ledger and the reconciled mesh ledger.
- **Routing-quality gate (`bun run check:routing`)**: `secretary:dispatch` now routes from the generated agency directory with IDF-weighted lexical scoring over all 46 departments and 405 modes instead of 15 regexes. `scripts/eval-routing.ts` scores 87 realistic prompts against the real command surface and fails when exact `skill:mode` or department accuracy drops below 95%, or when the router emits a target that is not a routable mode. `tests/routing-eval.test.ts` also asserts every fast-path and default-mode target exists, and that held-out prompts never produce a phantom route.
- **Install matrix (`bun run check:install`)**: `scripts/check-install-matrix.ts` runs the real installers in an offline sandbox — `install-hooks.sh` across all 13 harness directories from `agent-dirs.conf`, then `export-commands.ts --setup` for the 46 skills and the 461-command surface across OpenCode (global/workspace), Gemini/Antigravity (global/workspace), Cursor, and Windsurf. It asserts exact file counts, byte-identical re-runs (idempotency), that no harness directory is ever invented, and that advertised `--skill` install names resolve; `crontab` is stubbed so a dev machine's cron is never touched. Every previous install assertion was a string match on the installer source; this one inspects what actually landed on disk.
- **`coupling-router:mesh` — swarm mesh node identity, task claim, and lease reconciliation**: `scripts/swarm-mesh.ts` adds the execution layer the DAG dispatcher was missing. Claims are atomic `O_EXCL` file creations, so a second node receives `NO_TASK` rather than duplicate ownership; holders heartbeat at milestones and an expired heartbeat makes the claim takeover-eligible behind an incrementing `attempt` fence. `reconcile` rebuilds truth from plan + claims + nodes and exits non-zero on `UNCLAIMED_TASK`, `ORPHAN_CLAIM`, `STALE_CLAIM`, `PLAN_DRIFT`, or `UNKNOWN_NODE`, and `simulate --workers N` runs real processes against one shared state directory with no cloud control plane. `tests/swarm-mesh.test.ts` covers claim exclusivity, duplicate suppression, stale failover and attempt fencing, every anomaly class, and a three-process simulation that reconciles clean.

### Fixed

- **The confident-but-wrong case resists a global override** (routing, recorded): extending the vector blend to also overrule a *confident* lexical answer was measured at four ratios (vector must prefer the alternative 2×, 3×, 4×) and three absolute-evidence floors. It never paid: the best variant gained **+1 department on v7** while costing **3–5 exact on the tuned set**, and a thin-evidence floor either changed nothing (below 12) or still cost a point. Reverted — a vector space that disagrees on correct answers cannot be trusted to overrule them globally.
- **`release:cut --resume` works on the branch it created** (found while cutting v8.7.0): the resume path re-ran the "must be on dev" guard and refused to continue its own release branch. It also had no way to clear a stale state file, so the next cut inherited an old attempt. `--resume` now accepts the recorded branch, `--abort` clears the state, and `MUSE_RELEASE_CUT_STATE` lets tests avoid touching a real interrupted release.
- **`release:cut` fails before the slow gates, and formats the ledger** (found by dogfooding it for v8.6.1): a pending docs-ledger point used to surface *after* the full gate run, and `updatedocs` writes the ledger in a style biome rejects. The script now stops immediately with the exact `--mark` commands, and formats `.docs-ledger.json` after stamping. The v8.6.1 cut was the first release to run through `check:release-ready` — it passed on the first attempt, where the previous manual cut had tagged a stale commit.
- **Fast-path rules match intent, not vocabulary** (routing): `/\bexpo\b/` was bundled with `react native|flutter` and sent every Expo project to `mobile:cross`; it now has its own rule → `mobile:expo`. The review rule matched the words "pull request" anywhere, so *"three years of pull request threads … turn the repeated corrections into standing rules"* short-circuited to `code-review:pr-context` before scoring — it now requires a review verb aimed at a diff ("review this pr", "check the patch"). **v7 blind 1 → 2 exact**, no distribution regressed; the v9 miss became an honest department miss instead of a wrong short-circuit.
- **Landing gate no longer poisons its own commits** (`scripts/check-landed.ts`): the pre-review gate read the PR's check rollup, which contains its **own** earlier runs — so the first failure on a SHA made every later run fail, permanently. It now ignores its own job and judges only the **latest** run per check name, so a superseded or cancelled run cannot outvote the run that replaced it. `check-landed` is also import-gated (`import.meta.main`), matching the repo convention; importing it no longer executes the gate.
- **Windsurf verdict recorded**: Cognition/Devin acquired Windsurf and `docs.windsurf.com` redirects to `docs.devin.ai`. Decision: **stays active** — the canonical page still documents `.windsurf/workflows` — and `harness.json` now points `docs` at the canonical page with a `reviewedAt` verdict, so the monthly watch checks where documentation actually lives instead of warning about a redirect forever. Registry validation requires a reviewed harness to record its rationale.
- **Codex custom prompts removed upstream**: OpenAI deleted the prompts subsystem in v0.117.0 and Codex now reads skills from `.agents/skills`, so the `~/.codex/prompts` exporter is gone rather than writing dead files; `harness.json` records the retired path and `doctor` reports leftovers.
- **Gemini CLI is legacy, not current**: retired 2026-06-18 in favour of Antigravity CLI. The TOML writer stays as a migration path but is no longer advertised as a primary harness.
- **Dispatch directory listed modes for only 24 of 46 departments**: `scripts/sync-dispatch.ts` rendered divisions 2–6 with three columns, so 22 departments advertised no canonical modes and neither the model nor the router could resolve a specific mode for them. Every division now uses the same five-column table with a mode list and reference path. Two fast-path targets that never existed (`code-review:audit`, `updateagents:sync`) now point at `code-review:triage-matrix` and `updateagents:memory-file-priorities`.
- **The last harness in `agent-dirs.conf` never received hooks**: the file had no trailing newline, so `while IFS=: read` returned non-zero at EOF and silently dropped `.antigravity`. The loop now keeps a final unterminated line (`|| [ -n "$dir" ]`) and the file is newline-terminated; the install matrix asserts every declared harness gets its hooks.
- **Dependabot update PRs target `dev`**: `.github/dependabot.yml` now sets `target-branch: "dev"` for the `bun` and `github-actions` ecosystems. Dependabot previously defaulted to the default branch, so the action-bump PRs (#410–#412) opened against `main` and would have bypassed the `dev` → `release/vX.Y.Z` → `main` train. `tests/ci-hardening.test.ts` now asserts the target branch for every configured ecosystem. The v8.4.2 section was also un-nested from a stray `## [Unreleased]` heading left by the release cut.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.4.2...v8.5.0

## [8.4.2] - 2026-11-09

### Added

- **Weekly dependency-refresh tracker** (`.github/workflows/dependency-refresh.yml`): a Monday schedule runs `bun run check:deps`, opens or updates a `dependencies`/`area:ci`/`p2` issue when a direct dependency is behind or the `musememory` MCP runtime fails, and closes the issue when the gate is green. The docs ledger agent watermark is backfilled through DP-0126 so `updateagents --docs-backlog` starts from current state.
- **Dependency and docs-ledger gates**: `bun run check:deps` fails when a direct dependency is behind the registry or the pinned `musememory` MCP runtime cannot start; `bun run check:ledger` fails on pending docs debt or a stale release tag and runs in the release workflow.
- **Faster scaffold coverage**: the five isolated `new-project` scaffold assertions now run concurrently (14.4s → 5.0s), lowering the parallel suite to about 40s.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.4.1...v8.4.2

## [8.4.1] - 2026-11-09

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.4.0...v8.4.1

## [8.4.0] - 2026-11-09

### Added

- **`qa-launch:evals` local provider adapters**: `scripts/eval-provider.ts` runs the dual-judge gate against Ollama, vLLM, or any OpenAI-compatible endpoint with deterministic seeds, token/latency/cost telemetry, explicit timeouts, and import-safe CLI behavior. `tests/eval-provider.test.ts` proves local/cloud parity against a mock server with no external network access.
- **`qa-launch:evals` provider-backed judges**: `--evaluate-sample` accepts `--judge-a`/`--judge-b` provider kinds with per-judge model and base-URL overrides, plus `--seed` and `--telemetry`. Judges can run locally, in the cloud, or split while keeping the ≥ 8.5 consensus, Δ ≤ 1.5, and safety ≥ 8 gate. `tests/eval-runner-providers.test.ts` covers PASS, DISPUTE, FAIL, split providers, and the CLI path.

### Changed

- **Dependency refresh**: `musememory` `3.3.0 → 3.4.0` (exact pin kept; the dependency gate and `tests/ci-hardening.test.ts` track it). The weekly dependency workflow flagged it — the gate worked as designed.
- **Release notes publish the curated section**: the tag-triggered Release workflow now extracts the `RELEASE_NOTES.md` section for the tagged version and publishes it via `body_path`, instead of a fixed body plus auto-generated PR titles. It falls back to a changelog link when no section exists, and a test guards both the section and the wiring.
- **Release pipeline hardening**: `landing-gate` now runs on `pull_request` and on pushes to `dev`/`main` only, removing the duplicate `landing-gate` check runs that briefly blocked merges. The release checklist now requires a curated `RELEASE_NOTES.md` section for the new version, enforced by `tests/release-notes.test.ts`.

### Fixed

- **Post-v8.4.0 audit follow-ups**: `code-review --audit-lockfile <dir>` resolves the authoritative lockfile; CI runs a dedicated `security-audit` job (boundary, EDR, lockfile) and gates the landing gate on it; the repository publishes a `Release Smoke` workflow (`.github/workflows/release-smoke.yml`, `scripts/release-smoke.ts`) that verifies the tag commit against the release checksum asset and installer pin; issue labels/blocked-by and the distribution-path threat model are documented; dependencies are refreshed and `.docs-ledger.json` is current.
- **Skill-quality program (#373/#377–#380)**: one canonical discovery surface now drives `references/*.md`, SKILL mode tables, `argument-hint`, per-skill READMEs, `skills.json`, `llms.txt`, and `agents/openai.yaml`, enforced by `bun run check:surface` plus `tests/skill-parity.test.ts`. `updatedocs` and `new-project` moved reference-grade material into support docs (now under the 500-line router cap). `updatedocs`, `new-project`, `devops/tunnel`, and `research/sample-size` are import-safe behind entry guards. Install URLs and relay branding are repaired and gated by `tests/readme-install-urls.test.ts`; the `#380` contradictions (lease window, layer/section counts, step numbers, SDK pins, dated anecdotes) are reconciled and gated by `tests/skill-consistency.test.ts`.
- **Security wave 3 — honest outputs (#394)**: generated artifacts now either carry a verified receipt or say "not run". `updatedocs --credits-sync` reads real SPDX licenses instead of hardcoding MIT, and the client HTML report escapes interpolated HTML and stops inventing 100%/0/0 quality claims. `coach --client-digest` only reports tests/security when receipts exist, and `--founder-audit` requires measured `--tier-hours`. Repro packs refuse to assert a stubbed runner. Attribution identity hashing is peppered HMAC and unknown spend no longer invents ROAS; scrubbed PII is reported by key only. Metering uses producer event IDs with a persisted dedupe set and clamps invoices to the spend ceiling; reconciliation asserts `gross − fee − GST = net`. Pricing, SKU, and billing money math uses integer minor units. Host vitals, GitHub scaffolds, webhook registration output, and lead logging redact device, contributor, secret, and PII values.
- **Security wave 3 — guidance and scanner false negatives (#396)**: guidance now matches the hardened code. `webdev` uses an SSRF allowlist/resolve-all/no-redirect pattern, adds CSP to the manual header recipe, and prefers `__Host-` host-only session cookies. `analytics` documents IP/UA minimization with retention TTLs and consent-gated attribution cookies. The gauntlet gate audits `Set-Cookie`, CORS, CSRF, and exempts loopback from HSTS. The exposure audit freezes branches, uses `--force-with-lease`, and requires re-clones. Database, relay, SMM, designscope, research, boundary, and MCP guidance gained credential, privacy, SSRF, misinformation, owner-only `.env`, and pinned-server rules. `clean-system-cache` requires `--confirm-irreversible` (or a typed `yes`) for `ASK!` deletions on both bash and Windows instead of letting `--yes` bypass them. `code-review --audit-lockfile` now parses `bun.lock` and fails on insecure resolutions, and `boundary-audit` skips gitignored paths while flagging group/world-readable `.env` files as critical.
- **Security wave 3 — audit coverage gaps (#397)**: closed the findings that were not captured by the theme tickets. `zero-trust` canonicalizes paths (symlinks included) and compares on a directory boundary; `living-deliverable` uses constant-time token checks, header/cookie auth, and a URL-fragment unlock flow; scaffolded webhook receivers verify HMAC before parsing; `extract-skill` rejects runner flags that execute code. `install-hooks` resolves `HOOKS_DIR` after `--repo-root` and refuses cron-unsafe paths; `cache-pressure-check` validates numeric env; `migration-guard` flags unknown DDL instead of calling it `ACCESS_SHARE`; generated Playwright journeys assert collected browser errors; `frontmatter-guard --fix` supports `--dry-run`/backups and reports write errors; `releasePort` requires confirmation and escalates only after a grace period; worktree worker IDs use `randomBytes`; `updateagents` fails on an unparseable `package.json`; the coach audit scans secrets/PII/assurance claims; `clean-cache` refuses command substitution in catalog commands; designscope's Python fetchers reject `file://`, loopback, and metadata addresses. Client-intake PII is gitignored, client clones use auto-cleaned temp dirs, and Telegram/Cloudflare secret guidance avoids argv.
- **Security wave 3 — CI/CD and supply chain (#395)**: workflows fail closed instead of caching a Bun binary under a static key or swallowing setup failures. The secret scan prints locations only (never matched values), emits real SARIF from the findings, and the upload no longer ignores errors. `github.*` values reach shell steps through `env:` and are quoted; the sync gate runs `check-sync.ts` from the base ref in a detached worktree; the landing gate resolves PRs by number and reads check runs. Release removes workflow-wide `id-token: write`, requires a protected `release` environment, a `vX.Y.Z` tag, and `main` ancestry. All template actions are SHA-pinned, the root uses one `bun.lock` with `bun` Dependabot updates, `musememory` is pinned, and `private: true` blocks stray publishes. `install.sh` clones a pinned tag, verifies the commit, uses `tsx@4.19.2`, and fails closed. `.mcp.json` is gated by an allowlist validator (`scripts/check-mcp.ts`, run via `bun run check:mcp`).
- **Security wave 2 (#391–#393)**: Telegram credentials now come from a mode-600 config, a file, or the environment instead of argv. Secret and hygiene gates fail closed; `migration-guard` fails on unindexed foreign keys; `boundary-audit` actually runs its argv/tenant checks and redacts credentials; MCP loopback uses URL hostname equality, scans env/headers, and redacts payloads; lockfile audit fails closed when it cannot read the lockfile; the alert router loads webhooks from env, times out, and escapes HTML; zero-trust labels its mTLS result `simulated` and documents the in-memory ledger/key-custody limits.
- **Path and input containment across scripts (#393)**: anchor pin/verify/file, updateagents `--subapp`/`--report-out`, client-comms IDs and git refs, living-deliverable slugs, wisdom domains, extract-skill destinations/frontmatter, export-commands registry paths (staged swaps, opt-in `--wire-agents`), and `sync_registry.py` (realpath + atomic writes) reject traversal or escape. Worktree leases strip CR/LF, swarm budgets reject NaN, and the canvas relay uses a CSP nonce, origin check, and DOM sanitizer.
- **P0 safety: destructive and fabricated defaults (part 1)**: `context-anchor --rollback` now requires `--yes`, writes a patch snapshot to `.agents/artifacts/rollbacks/` before reverting, supports `--scope`, and leaves untracked files alone; `--drop` refuses to write placeholder state without `--state`/`--next`. `retain --scorecard` requires `--in` instead of fabricating a demo portfolio. `content` honours `--author` and defaults Article JSON-LD to `Organization` instead of a personal name. Regression tests: `tests/context-anchor-rollback.test.ts`, `tests/retain-scorecard.test.ts`, `tests/content-aeo-author.test.ts`.
- **P0 safety: documented commands (part 2)**: `muse-security` zero-trust now honours `--attest`/`--audit-chain`/`--verify-mtls` instead of printing a canned demo; `periodic-retreat` fails with an explicit install hint when `coach` is absent. Documented `bun <skill>/scripts/...` paths were normalized across 30+ docs, and `scripts/audit-doc-commands.ts` plus `tests/doc-commands.test.ts` now gate path drift in CI.
- **Skill spec compliance and command correctness**: four descriptions were trimmed under the 1,024-character spec limit with every capability retained; twelve descriptions gained explicit "Use when" clauses; ten skills gained anti-triggers; `tests/skill-spec.test.ts` now gates name/description/sections/anti-triggers/reference links for all 46 skills. Remaining phantom commands were corrected (`SecretScan.ts`, `audit-lease`, `verify-connection`, `test-notification`, `--project`, contrast-check signature, boundary flags, anti-drift usage).
- **Security hardening (P0/P1)**: `worktree-federation` snapshots the real WIP tree (`write-tree` + `commit-tree -p HEAD`) and requires `--yes` to prune; a corrupt token ledger is backed up and refused instead of overwritten; report archives and user hooks no longer overwrite silently. Scaffolds run `git init`, ignore `.agents/`/`.memory/`/`.mcp.json`/`*.jsonl`, and `.env.example` uses placeholders only; MFA/TOTP-seed relay guidance and `curl | bash` onboarding were removed. Gates fail closed: secret-scan inspects dotfiles and skips symlinks, the pre-commit secret hook blocks by default, hygiene hooks exit non-zero when the checker is missing, and `git-preflight` no longer treats a clean tree as fresh or stamps receipts for failed syncs. Regression tests: `tests/security-regressions.test.ts`.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.3.0...v8.4.0

## [8.3.0] - 2026-11-09

### Added

- **`updateagents` Next 3 follow-ups**: the generated `AGENTS.md` now requires user-facing highly technical work (code, debugging, architecture, security, infrastructure, dependencies, releases) to end with a **Next 3** block after the Layman Report — the three most valuable follow-up actions in priority order, most important first. The rule is mirrored in the repository router and `updatedocs`.

### Fixed

- **`updateagents` module import is side-effect-free**: the CLI body is gated on the entry-point guard (`import.meta.main` with a `process.argv[1]` fallback), and an imported module parses an empty argv instead of the importer's. Importing `updateagents.ts` for its helpers no longer runs a default sync or overwrites curated standards. New regression tests assert import cleanliness and curated-standard preservation.
- **CI: Bun setup reuses a cached binary instead of the release CDN**: every job restores `~/.bun/bin/bun` from the Actions cache and pins `bun-version` to `1.4.4`, so `setup-bun` reuses the existing binary, avoids downloading each release asset on a warm cache, and skips the GitHub `504` failures that blocked merges. The cold-start retry remains as the fallback.

### Tests

- **Agency simulation covers all 46 skills**: the three client scenarios (e-commerce, B2B SaaS, productized agency) now span every skill in `skills.json`, asserted by the harness. The release checklist requires the 46/46 coverage gate before tagging, so a new skill without a scenario blocks a release.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.2.0...v8.3.0

## [8.2.0] - 2026-11-08

### Added

- **`updateagents` universal sync gate**: `templates/github/workflows/sync-gate.yml` is now selected for every scaffolded project (through `new-project` and `updateagents`). It is self-contained — pure Git, no project script or language runtime — and blocks a pull request whose head does not contain the latest base. `updateagents --refresh-workflows` explicitly overwrites existing workflow templates; the default remains additive. The `git-workflow` standard now documents the pre-merge sync rule.
- **Pre-merge sync gate**: `scripts/check-sync.ts` and the required `sync-gate` CI job fail a pull request whose head does not contain the latest integration branch. Branch protection on `dev` and `main` requires the check, and `bun run check:sync` gives the same verdict locally.

### Changed

- **`updateagents` language policy: tool-call narration is output**: rule 6 and the language-policy standard now state that narration between tool calls is bound by the English-only rule, add a required `Known limit` section explaining what the file guard cannot see, add mid-turn recovery guidance, and add contract self-check assertions projects can encode in their test runner.
- **Root `AGENTS.md` URL intake rule**: URL handling now routes through the classify -> fetch -> dump -> owning-department workflow in the repository router.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.1.5...v8.2.0

## [8.1.5] - 2026-11-08

### Added

- **`clean-system-cache`: loud irreversible-data banner**: before any `ASK!` confirmation prompt the CLI now prints a boxed `WARNING: IRREVERSIBLE DATA LOSS` naming each selected target and stating that no undo exists. The Windows CLI prints the same box, listing every `ASK!` candidate in the catalog. `T1`/`T2`-only selections never print it, so the warning keeps its meaning. Salvaged from the superseded #348.
- **`updateagents` universal English language policy**: `templates/.agents/standards/language-policy.md` becomes the 22nd canon standard and is registered in `ALWAYS_STANDARDS` plus the generated `AGENTS.md`, so every scaffolded project states that the working language never switches to match the caller and that site copy is the only translation carve-out.

### Changed

- **Dependencies**: bump `@biomejs/biome` from 2.6.2 to 2.6.5 with a regenerated `bun.lock`; `biome check` passes on the full tree.

### Fixed

- **CI: Bun setup survives the release-asset CDN 504**: every `setup-bun` step in `ci.yml` and `release.yml` now runs with `continue-on-error` and one retry gated on the first attempt's outcome. A genuine setup failure still fails the job; only the transient `Unexpected HTTP response: 504` on the Bun download is absorbed, which had been red-lighting every pull request and the tag-triggered release run.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.1.4...v8.1.5

## [8.1.4] - 2026-11-07

### Added

- **code-review 1.8.0 — couple mode, audit default, next-mode handoff**: a read-only whole-codebase coupling audit (`couple` mode, `references/coupling-audit.md`) that answers "should these change together?" for every pair of pieces, emits a fix-cluster decision log, and hands execution to `refactor`. `audit` becomes the default entry for codebase-wide requests, and every mode now names the next mode to run. Trigger (10) of the description reflects the couple mode.

### Changed

- **clean-system-cache: 16-point cache architecture matrix with candidate catalog**: expanded from 12 to 16 suites (AUR helpers, desktop/runtimes, confirmation-gated, discovery/learning) with `references/candidate-catalog.md` menu catalog; SKILL.md description reworded to self-learning scanner; skills.json/llms.txt/dispatch parity resynced; per-harness command surface 459 -> 460.
- **Tests hermetized**: `clean-system-cache.test.ts` expects 16-point matrix; `harness-hygiene.test.ts` forces tracked fixtures past global excludes so the public-surface gate is deterministic.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.1.3...v8.1.4

## [8.1.3] - 2026-11-03

### Changed

- **Dependencies**: bump `astral-sh/setup-uv` from 6.8.0 to 10.3.3 in CI and `typescript` from 5.9.3 to 7.0.2 with a regenerated `bun.lock`; `tsc 7.0.2 --noEmit` and the full suite pass.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.1.2...v8.1.3

## [8.1.2] - 2026-11-03

### Fixed

- **`updateagents` audit scorecard**: the denominator is now derived from the actual checks (14), so the engine can no longer report a false "13/13 AI-Ready" while an asset is failing. The root `AGENTS.md` router is restored to the 90-line budget, and the matrix documents the 14th terrain asset.

- **`updateagents` boundary fence across write modes**: `--sanitize`, `--promote`, and `--hygiene --consolidate/--purge` now refuse an umbrella workspace that merely contains repositories. Sanitization and audit skip nested VCS roots and Syncthing `.stversions/` backups, and a `--promote` target inside a nested clone is refused unless `--follow-nested-repos` is set.

- **`updateagents` audit classification**: generated destinations are no longer counted as unpromoted legacy sources. Compiled IDE artifacts (`.github/copilot-instructions.md`, `.cursor/rules/*.mdc`), generated `.opencode/commands/`, and `.stversions/` backups are excluded, so a clean repository reaches 14/14 instead of a permanent Asset 1 failure.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.1.1...v8.1.2

## [8.1.1] - 2026-11-03

### Fixed

- **`updateagents`: workspace boundary fence stops at nested repositories (`--follow-nested-repos`)**:
  - **Boundary fence**: instruction discovery halts at every nested VCS root (`.git` as a directory *or* a file, `.hg`, `.svn`), so an umbrella directory holding separate clones is never traversed and their instructions are never imported, archived, or rewritten.
  - **Refusal**: a workspace that is not itself a repository but contains nested repositories refuses to adapt anything and exits non-zero with the discovered repository paths, instead of adapting children.
  - **Opt-in**: `--follow-nested-repos` (default `false`) is the only way to cross those boundaries.

- **`updateagents`: `agents/` directories are product content, never runtime instructions**:
  - **Classification**: `agents/` no longer matches the generic instruction-directory pattern, so persona and subagent-definition trees are never replaced with adapter stubs. File-name matching is tightened to known instruction names, `*.instructions.md`, and `*rules*.md`.

- **`updateagents`: pre-write plan, confirmation gate, and archive-before-adapt**:
  - **Dry run**: `--dry-run` prints every instruction source path and the exact adapter text that would replace it, and writes nothing.
  - **Confirmation**: a non-dry run that would rewrite more than one source, or any source that is not a recognized root instruction file, requires `--yes` or an interactive prompt; non-interactive runs abort with a non-zero exit and zero writes.
  - **Archive invariant**: no original may be overwritten unless its exact bytes were archived first under `.agents/archive/agent-instructions/` with its SHA-256 recorded in `manifest.json`.
  - **Regression coverage**: `tests/updateagents-workspace-boundary.test.ts` proves a nested repository is left byte-identical and an umbrella workspace is refused.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.1.0...v8.1.1

---

## [8.1.0] - 2026-11-01

### Added

- **Documentation Point Ledger: session-proof docs coverage and shipped-state tracking (`updatedocs:ledger`)**:
  - **Sequential points**: every change that owes docs becomes a `DP-####` point in `.docs-ledger.json`, with developer/user/agent coverage, phrase-based evidence, a documented watermark, and shipped state.
  - **Recovery and release commands**: `--ledger` / `--catch-up` backfills from the watermark, `--checkpoint` advances only when complete, `--check-points` is the CI gate, `--mark` is the manual override, `--release <tag>` stamps shipped state, and `--whats-new` projects developer, user, or agent release notes.
  - **Publishing**: `--write-changelog` and `--write-client-changelog` write idempotent managed blocks; `--install-hook` adds a post-commit capture hook; `--memory-hint` prints safe harness-memory hints without touching `.memory/`.
  - **Reference**: full schema and workflow in `skills/core/updatedocs/references/DOCS-LEDGER.md`.

- **Agent docs backlog and harness hygiene (`updateagents`)**:
  - **Docs backlog**: `--docs-backlog` folds completed agent-facing points into `.agents/context/current.md` and stops at the first point still owing agent documentation; the default sync consumes ready points automatically.
  - **Clean root**: `--hygiene` reports IDE/ADE/CLI artifacts, `--hygiene --consolidate` archives and moves non-active artifacts into `.agents/`, and `--hygiene --purge --yes` handles disposable caches.
  - **Active-harness safety**: the running harness is detected from env/process signals and always skipped; managed adapters and `.github/copilot-instructions.md` are preserved.
  - **Local-only state**: `--install-excludes` writes `.git/info/exclude` patterns; the public `gitignore.template` is now public-safe and `gitignore.private.template` holds internal rules.
  - **Gates**: `harness-hygiene-session.sh`, `harness-hygiene-pre-commit.sh`, `harness-hygiene-pre-push.sh`, the git preflight public-surface check, and CI `check:hygiene`.
  - **Reference**: full detection table and workflow in `skills/core/updateagents/references/harness-hygiene.md`; backlog details in `references/docs-backlog.md`.

- **Client onboarding engine (`new-project`)**:
  - Five-section onboarding interview (identity, business, offerings/scope, engagement terms, technical access) with 30+ granular flags and JSON/Markdown `--intake` support.
  - Renders `Client-Intake/00-Intake-Brief.md`, the Brand/Business/Offerings/Technical documents, and a client-aware `start-here.md` from real answers, then compiles `.agents/brand/` and `.agents/context/`.
  - Twelve project archetypes and granular framework/CMS/commerce/database/auth/palette/deployment choices.
  - Added `references/client-onboarding.md` and the matching intake templates.

### Changed

- **Public-safe agent state**: the committed `.gitignore` template no longer advertises agent/harness names; local excludes are installed through `updateagents --install-excludes`.
- **Scaffolding**: `new-project` and `updateagents --scaffold` install local excludes when the target is a git repository.
- **Command surface**: 46 skills + 402 `<skill>-<mode>` commands + 10 aliases = **458 slash commands per harness**.

### Fixed

- **Capability sweep**: scaffolding templates under `templates/` are no longer misreported as invisible skill reference files.
- **Docs-only commits**: commits after the ledger watermark that owe no documentation no longer reopen the checkpoint gate.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.0.1...v8.1.0

---

## [8.0.1] - 2026-10-29

### Fixed

- **`muse-security`: the boundary auditor no longer follows symlinks while scanning file permissions (`boundary-audit`)**:
  - **Traversal fence**: `auditPermissions()` used `statSync()`, which follows symlinks, then recursed into any directory target. A single escaping link (for example to `/tmp`) turned a fast permission scan into a full-disk walk outside the workspace. It now uses `lstatSync()` and skips symlinks; the dedicated symlink audit still reports the escape as `BND-001`.
  - **Regression coverage**: added a test proving a symlinked outside directory containing a world-readable key is not graded by the permission scan.

- **`coupling-router`: quarantine keeps its audit trail after worktree cleanup (`worktree-federation`)**:
  - **Ordering fix**: `quarantineWorktree()` wrote `.agents/artifacts/QUARANTINE_LEDGER.md` before running `git reset --hard` and `git clean -fd`. In repos that do not ignore `.agents/`, `clean -fd` deleted the ledger the function had just written. The ledger is now written after cleanup.
  - **Regression coverage**: the existing federation simulation asserts the ledger exists after quarantine; it now passes in a clean sandbox without a `.gitignore`.

- **`argument-hint` now surfaces the declared `audit` mode (`content`, `research`, `sales-enablement`, `pua`)**:
  - **Discoverability**: the four skills declare an `audit` mode in their Modes table but omitted it from `argument-hint`, so harness hints never advertised it. `pua`'s hint was free prose naming none of its three modes; it now lists `audit`, `flavor-packs`, and `receipt-verification`.

- **Audit-mode inventory corrected (`AGENTS.md`)**: the Infrastructure note claimed 21 skills ship `references/audit.md`; the live tree has 39. The count now matches the generated `/<skill>-audit` command surface.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v8.0.0...v8.0.1

## [8.0.0] - 2026-10-28

### Added

- **Jasper Creative Technologist & Crew Operations: Autonomous AI Audio Showrunner & Dialogue Synthesis Engine (`content:podcast`)**:
  - **Podcast Showrunner Playbook (`podcast.md`)**: Enforces Two-Host Dialectical Tension generating host and guest perspectives with distinct vocal personalities, cognitive styles, and unscripted natural conversational turns (POD-001); SSML Pacing & Prosody Annotation injecting explicit `<break time="..."/>` pauses ($<350$ms), rate inflection, and emotional emphasis markers (POD-002); 18-Token Standalone Quotability Gate embedding memorability-scored soundbites across all chapters (POD-003); and Monotonic Chapter & Show Notes Generation outputting accurate timestamp markers, key takeaways, and guest bios (POD-004).
  - **Podcast Showrunner CLI (`podcast-showrunner.ts`)**: Built standalone CLI in `skills/agency/content/scripts/podcast-showrunner.ts` supporting `--brief`, `--hosts`, `--duration`, `--format`, and `--json`.
  - **Content Mode Expansion**: Expanded `content` to v1.4.0 across 12 active modes, updating `skills.json`, `llms.txt`, `README.md`, and `secretary/references/dispatch.md`.

- **Jasper Creative Technologist & Nexus Technical Director: Multi-Armed Bandit Dynamic Optimization Engine (`growth:programmatic-cro`)**:
  - **Programmatic CRO Playbook (`programmatic-cro.md`)**: Enforces Bayesian Thompson Sampling dynamically routing traffic across variants according to posterior success probability with a 10% exploration floor (MAB-001); Statistical Significance Gate requiring $P \ge 95\%$ confidence and $N \ge 1,000$ impressions before variant promotion or kill (MAB-002); Zero-CLS Layout Shift Fences guaranteeing cumulative layout shift $CLS \le 0.05$ with pre-reserved aspect-ratio containers and skeleton fallbacks (MAB-003); and Revenue Lift Triangulation measuring conversion rate delta and incremental revenue per visitor (MAB-004).
  - **Bandit CRO CLI (`bandit-cro.ts`)**: Built standalone CLI in `skills/agency/growth/scripts/bandit-cro.ts` supporting `--variants`, `--traffic-split`, `--significance`, `--cls-guard`, and `--json`.
  - **Growth Mode Expansion**: Expanded `growth` to v1.3.0 across 13 active modes, updating `skills.json`, `llms.txt`, `README.md`, and `secretary/references/dispatch.md`.

- **Crew Operations & Sol Product Architect: Sovereign Usage-Based Metering & Automated Dunning Engine (`accounts:billing-engine`)**:
  - **Billing Engine Playbook (`billing-engine.md`)**: Enforces Idempotent Telemetry Ingestion hashing event payloads via SHA-256 to guarantee exactly-once processing (BIL-001); Tiered Usage-Based Metering with automated 80% soft warnings and 100% hard limit circuit breakers (BIL-002); Automated Invoice & Tax Reconciliation synchronizing tiered line items with Stripe Billing and Stripe Tax (BIL-003); and Smart Dunning Ladder executing a 4-stage recovery schedule achieving $\ge 70\%$ involuntary churn recovery (BIL-004).
  - **Metering Engine CLI (`metering-engine.ts`)**: Built standalone CLI in `skills/agency/accounts/scripts/metering-engine.ts` supporting `--ingest-events`, `--calculate-bill`, `--dunning-schedule`, and `--json`.
  - **Accounts Mode Expansion**: Expanded `accounts` to v1.6.0 across 9 active modes, updating `skills.json`, `llms.txt`, `README.md`, and `secretary/references/dispatch.md`.

- **Sol Product Architect: Distributed WebSockets & Server-Sent Events Engine (`webdev:realtime-bus`)**:
  - **Realtime Bus Playbook (`realtime-bus.md`)**: Enforces Distributed Pub/Sub Backplane supporting WebSockets and SSE with Redis/Cloudflare Durable Objects message brokering (BUS-001); Guaranteed Monotonic Sequence IDs with automated gap reconciliation and message retransmission on reconnection (BUS-002); Active Heartbeat & Ghost Socket Pruning with 45s ping/pong intervals (BUS-003); and Sub-50ms Global Fanout SLA under concurrent broadcast load (BUS-004).
  - **Realtime Bus CLI (`realtime-bus.ts`)**: Built standalone CLI in `skills/agency/webdev/scripts/realtime-bus.ts` supporting `--channel`, `--protocol`, `--backplane`, `--simulate-clients`, and `--json`.
  - **Webdev Mode Expansion**: Expanded `webdev` to v1.9.0 across 22 active modes, updating `skills.json`, `llms.txt`, `README.md`, and `secretary/references/dispatch.md`.

- **Sol Product Architect: Distributed Cloudflare Workers Anycast Routing Mesh (`devops:edge-mesh`)**:
  - **Edge Mesh Playbook (`edge-mesh.md`)**: Enforces Geographic Anycast Proximity Routing routing user requests to nearest edge POP via Haversine distance calculations (MSH-001); Edge KV & D1 Stale-While-Revalidate Caching achieving $\ge 90\%$ cache hit ratios (MSH-002); Sub-500ms Edge Failover Health Checks probing origin servers every 10s and rerouting on consecutive failures (MSH-003); and Declarative Infrastructure-as-Code Scaffolding outputting validated `wrangler.jsonc` and Terraform configurations (MSH-004).
  - **Edge Mesh CLI (`edge-mesh.ts`)**: Built standalone CLI in `skills/agency/devops/scripts/edge-mesh.ts` supporting `--regions`, `--origins`, `--cache-strategy`, `--scaffold-iac`, and `--json`.
  - **Devops Mode Expansion**: Expanded `devops` to v1.4.0 across 10 active modes, updating `skills.json`, `llms.txt`, `README.md`, and `secretary/references/dispatch.md`.

- **Crew Operations & Jasper Creative Technologist: Autonomous C-Suite Weekly Briefing Generator (`client-comms:executive-pulse`)**:
  - **Executive Pulse Playbook (`executive-pulse.md`)**: Enforces Layman Impact Translation converting complex engineering tickets into plain-language business outcomes without technical jargon (PLS-001); Sprint Velocity & Financial Runway Tracking calculating story points completed, sprint burn rate, and runway months (PLS-002); Active Blocker & Risk Radar scoring risk levels and enforcing 48-hour mitigation SLAs (PLS-003); and Print-Ready HTML One-Pager Scaffolding generating executive summaries with responsive layout, OKLCH styling, and print stylesheets (PLS-004).
  - **Executive Pulse CLI (`executive-pulse.ts`)**: Built standalone CLI in `skills/agency/client-comms/scripts/executive-pulse.ts` supporting `--sprint-data`, `--metrics`, `--risks`, `--format`, and `--json`.
  - **Client-Comms Mode Expansion**: Expanded `client-comms` to v1.6.0 across 10 active modes, updating `skills.json`, `llms.txt`, `README.md`, and `secretary/references/dispatch.md`.

## [7.9.0] - 2026-10-26

### Added

- **Nexus Technical Director & Jasper Growth Mastermind: Multi-Touch Shapley Attribution Graph & Identity Stitcher (`analytics:attribution-graph`)**:
  - **Attribution Graph Playbook (`attribution-graph.md`)**: Enforces Cooperative Game Theory Shapley Value Attribution calculating marginal contributions across all touchpoint coalitions (ATB-001); Cross-Device Identity Stitching unifying anonymous cookies into authenticated user clusters via SHA-256 identity hashing (ATB-002); Channel Haircut Deduplication applying 20%–40% discount penalties to self-reported ad network view-through claims (ATB-003); and Autonomous Budget Reallocation Advisor generating data-backed spend shifts based on true incremental Shapley ROAS (ATB-004).
  - **Attribution Graph CLI (`attribution-graph.ts`)**: Built standalone CLI in `skills/agency/analytics/scripts/attribution-graph.ts` supporting `--journeys`, `--stitch`, `--haircut`, `--advisor`, and `--json`.
  - **Analytics Mode Expansion**: Expanded `analytics` to v1.3.0 across 8 active modes, updating `skills.json`, `llms.txt`, `README.md`, and `secretary/references/dispatch.md`. Command surface increased to 450 slash commands per harness.

- **Nexus Technical Director & Sol Product Architect: Ephemeral Mutual TLS & Zero-Trust Subagent Attestation (`muse-security:zero-trust`)**:
  - **Zero-Trust Playbook (`zero-trust.md`)**: Enforces SPIFFE/SPIRE Identity Attestation issuing short-lived SVID tokens with bounded TTL <= 60m (ZTR-001); Least-Privilege Capability Scope Gating with tool allowlists, path traversal jails, and database table fences (ZTR-002); Mutual TLS Verification for inter-agent network/RPC communication with pinned modern cipher suites (ZTR-003); and Continuous Cryptographic Audit Trail recording tamper-evident SHA-256 linked blocks with HMAC signatures (ZTR-004).
  - **Zero-Trust CLI (`zero-trust.ts`)**: Built standalone CLI in `skills/quality/muse-security/scripts/zero-trust.ts` supporting `--attest`, `--verify-mtls`, `--audit-chain`, and `--json`.
  - **Muse-Security Mode Expansion**: Expanded `muse-security` to v1.1.0 across 9 active modes, updating `skills.json`, `llms.txt`, `README.md`, and `secretary/references/dispatch.md`. Command surface increased to 449 slash commands per harness.

- **Nexus Technical Director: Synthetic Fault Injection & System Resilience Testing (`qa-launch:chaos`)**:
  - **Chaos Playbook (`chaos.md`)**: Enforces Synthetic Latency Degradation injecting 500ms–3000ms jitter to verify UI skeleton fallbacks and client timeout SLAs (CHS-001); Upstream 502/504 Service Drop Simulation with stale-while-revalidate caching and sanitized error boundaries (CHS-002); Database Throttling & Connection Pool Starvation with jittered exponential backoff and circuit breaker safety (CHS-003); and Zero Data Loss Audit certifying offline mutation buffering, post-recovery replay, and zero dropped mutations (CHS-004).
  - **Chaos Runner CLI (`chaos-runner.ts`)**: Built standalone CLI in `skills/agency/qa-launch/scripts/chaos-runner.ts` supporting `--latency`, `--blackout`, `--db-throttle`, `--zero-data-loss`, and `--json`.
  - **QA-Launch Mode Expansion**: Expanded `qa-launch` to v1.6.0 across 10 active modes, updating `skills.json`, `llms.txt`, `README.md`, and `secretary/references/dispatch.md`. Command surface increased to 448 slash commands per harness.

- **Jasper Creative Technologist: Multimodal Brand Narrative Genesis & Story Engine (`brand:story-engine`)**:
  - **Story Engine Playbook (`story-engine.md`)**: Enforces Founder Archetype Alignment mapping origins across 12 archetypes, catalyst events, shadow traits, and transformation arcs (STR-001); Multimodal OKLCH Palette & Emotional Resonance Curves (Trust, Excitement, Authority, Warmth, Intrigue) with WCAG AA contrast gates (STR-002); 5-Vector Tagline Matrix (Direct, Aspirational, Provocative, Metaphorical, Quantifiable) and 15s/30s/60s elevator pitch suites (STR-003); and Brand Voice Constitution enforcing banned buzzword filters, cadence rules, and 18-token standalone quotability scoring (STR-004).
  - **Story Engine CLI (`story-engine.ts`)**: Built standalone CLI in `skills/agency/brand/scripts/story-engine.ts` with archetype mapping, OKLCH design token synthesis, and automated copy linting.
  - **Brand Mode Expansion**: Expanded `brand` to v1.2.0 across 11 active modes, updating `skills.json`, `llms.txt`, `README.md`, and `secretary/references/dispatch.md`. Command surface increased to 447 slash commands per harness.

- **Sol Product Architect & Nexus Technical Director: Multi-Agent Consensus & DAG Wave Dispatcher (`coupling-router:swarm`)**:
  - **Swarm Playbook (`swarm.md`)**: Enforces Topological DAG Wave Partitioning with deterministic cycle detection (SWM-001); Byzantine Consensus Quorum requiring >= 3 agent votes with > 66% agreement on critical seams (SWM-002); Global Token Budget Arbiter setting aggregate session ceilings (C <= 250k) and burn rate circuit breakers (SWM-003); and Fast-Fail Dependent Pruning immediately skipping child tasks upon parent failure (SWM-004).
  - **Swarm Dispatcher CLI (`swarm-dispatcher.ts`)**: Built standalone CLI in `skills/context/muse-coupling-router/scripts/swarm-dispatcher.ts` supporting `--plan`, `--max-tokens`, `--quorum`, `--simulate`, and `--json`.
  - **Coupling-Router Expansion**: Bumped `coupling-router` to v1.6.0 across 5 active modes, updating `skills.json`, `llms.txt`, and command surface to 445 slash commands per harness.

- **Sol Product Architect & Muse Chief Agency Orchestrator: Bi-Directional Cognitive Knowledge Graph & Temporal Triples (`database:graph`)**:
  - **Knowledge Graph Playbook (`graph.md`)**: Enforces Subject-Predicate-Object (SPO) Triples Extraction (GRP-001); Temporal Validity & Supersession Traversal skipping expired and deprecated architecture patterns (GRP-002); Sub-10ms In-Memory Bi-Directional Graph Traversal (GRP-003); and Cryptographic Multi-Tenant Context Vault Fencing (GRP-004).
  - **Cognitive Graph CLI (`cognitive-graph.ts`)**: Built standalone CLI in `skills/agency/database/scripts/cognitive-graph.ts` supporting `--query`, `--ingest`, `--supersede`, `--with`, `--depth`, `--tenant`, and `--json`.
  - **Database Mode Expansion**: Expanded `database` to v1.1.0 across 12 active modes, updating `skills.json`, `llms.txt`, `README.md`, and `secretary/references/dispatch.md`. Command surface increased to 446 slash commands per harness.

- **Jasper Creative Technologist & Sol Product Architect: Dynamic Visual Artifact Streaming & Canvas Relay (`design:canvas`)**:
  - **Visual Canvas Playbook (`canvas.md`)**: Enforces Live Component Preview Pipe with responsive multi-viewport simulation across Mobile (375px), Tablet (768px), and Desktop Standard (1440px widescreen baseline, modern fluid CSS guidelines with zero static px fonts, dvh/dvw, container queries, and logical properties) and postMessage hot-reloading (CNV-001); Dynamic OKLCH Palette Visualizer calculating mathematical relative luminance contrast for WCAG AA/AAA certification and CSS custom properties emission (CNV-002); Interactive Mermaid Graph Exporter auditing syntax hazards, unquoted parens, and packaging standalone pan/zoom viewers (CNV-003); and Token-Gated Visual Sandbox Isolation with strict Content Security Policy (CSP) fences and zero-credential DOM scrubbing (CNV-004).
  - **Canvas Relay CLI (`canvas-relay.ts`)**: Built standalone CLI in `skills/agency/design/scripts/canvas-relay.ts` supporting `--preview-component`, `--audit-palette`, `--export-mermaid`, `--audit-sandbox`, and `--json`.
  - **Design Mode Expansion**: Expanded `design` to 15 active modes, updating `skills.json`, `llms.txt`, and `secretary/references/dispatch.md`. Command surface increased to 444 slash commands per harness.

- **Crew Operations & Jasper Growth Division: Turnkey Productized Agency SKU Packager & Value Triangulation (`ops:sku`)**:
  - **Productized SKU Playbook (`sku.md`)**: Enforces Fixed-Scope Turnkey SKU Packaging with objective Definition of Done (DoD) criteria, day-1 turnaround commitments, and rigid anti-scope boundary exclusion lists (SKU-001); Outcome-Based Value Triangulation mathematically anchoring pricing to >= 5.0x client ROI realization and >= 80% agency gross margin floor with haircut discount fences (SKU-002); Automated Statement of Work (SOW) & 24h Client Intake Brief Generation (SKU-003); and Milestone Deliverable Verification Checklist with artifact receipts ledgers triggering post-delivery retention (SKU-004).
  - **SKU Packager CLI (`sku-packager.ts`)**: Built standalone CLI in `skills/agency/ops/scripts/sku-packager.ts` supporting `--scaffold-sku`, `--calc-pricing`, `--generate-sow`, `--verify-milestone`, and `--json`.
  - **Ops Mode Expansion**: Expanded `ops` to 16 active modes, updating `skills.json`, `llms.txt`, and `secretary/references/dispatch.md`. Command surface increased to 443 slash commands per harness.

- **Nexus Technical Director & Sol Product Architect: AI Agent Evaluation Engine & Synthetic Edge Tester (`qa-launch:evals`)**:
  - **Agent Evaluation Playbook (`evals.md`)**: Enforces Synthetic Edge Test Battery generation across Boundary, Unicode/RTL, Concurrency/Idempotency, and Adversarial Injections (EVL-001); Dual-Model Blind Evaluator-Optimizer Loop with Consensus Scoring >= 8.5/10 and inter-judge delta <= 1.5 (EVL-002); Minimal Failing Repro Pack Scaffolder generating isolated fixtures and test scripts (EVL-003); and Golden Baseline Regression Scorecards enforcing >= 95% pass rate and zero golden regressions (EVL-004).
  - **Eval Runner CLI (`eval-runner.ts`)**: Built standalone CLI in `skills/agency/qa-launch/scripts/eval-runner.ts` supporting `--generate-edge`, `--evaluate-sample`, `--scaffold-repro`, `--regression-audit`, and `--json`.
  - **QA-Launch Mode Expansion**: Expanded `qa-launch` to 9 active modes, updating `skills.json`, `llms.txt`, and `secretary/references/dispatch.md`. Command surface increased to 442 slash commands per harness.

- **Nexus Technical Director & Sol Product Architect: Dynamic MCP Server Governance & Tool Poisoning Defense (`muse-security:mcp-guard`)**:
  - **MCP Security Playbook (`mcp-guard.md`)**: Enforces OWASP MCP03 Tool Poisoning & Schema Injection scanning on all tool descriptions and parameter schemas (MCP-001); Transport Isolation & Network Perimeter Gate mandating stdio/IPC over unsafe wildcard or unauthenticated TCP listeners (MCP-002); Dynamic JIT Tool Hydration & Lazy Loading achieving 70%+ prompt token savings (MCP-003); and Ephemeral Token Fencing with automated credential exfiltration tripwires (MCP-004).
  - **MCP Sanitizer CLI (`mcp-sanitizer.ts`)**: Built standalone CLI in `skills/quality/muse-security/scripts/mcp-sanitizer.ts` supporting `--scan-manifest`, `--audit-config`, `--hydrate-tools`, `--audit-payload`, and `--json`.
  - **Muse-Security Mode Expansion**: Expanded `muse-security` to 8 active modes, updating `skills.json`, `llms.txt`, and `secretary/references/dispatch.md`. Command surface increased to 441 slash commands per harness.

- **Crew Operations & Nexus Quality Review: Client Health Telemetry & Churn Early Warning Radar (`retain:health`)**:
  - **Health Playbook (`health.md`)**: Enforces Tri-Vector Health Scoring mathematically triangulating Product & Deliverable Telemetry (40%), Relationship & CSAT Sentiment (30%), and Financial & Payment Velocity (30%) (HLT-001); Churn Early Warning Radar categorizing accounts into Green (>=75, expansion ready), Amber (50-74, proactive pulse), and Red (<50, critical alert) (HLT-002); 48-Hour Stop-the-Clock Intervention Protocol freezing billing and SLA penalties while executing executive alignment and corrective action plans (HLT-003); and Executive Health Scorecard & Net Retention Rate (NRR) Modeling benchmarking against >=115% expansion targets (HLT-004).
  - **Health Telemetry CLI (`client-health-telemetry.ts`)**: Built standalone CLI in `skills/agency/retain/scripts/client-health-telemetry.ts` supporting `--calc-health`, `--audit-account`, `--scorecard`, `--scaffold-cap`, `--calc-nrr`, and `--json`.
  - **Retain Mode Expansion**: Expanded `retain` to 10 active modes, updating `skills.json`, `llms.txt`, and `secretary/references/dispatch.md`. Command surface increased to 440 slash commands per harness.

- **Jasper Creative Division: Direct-Response UGC Video Scripting & Creator Brief Engine (`content:ugc`)**:
  - **UGC Playbook (`ugc.md`)**: Enforces 4-Hook Matrix for algorithmic split-testing across Negative Curiosity, Direct Problem, Unpopular Opinion, and Before/After payoffs (UGC-001); Jasper 5-Beat Narrative Storyboard Spine spanning 0-3s Hook, 3-8s Agitated Problem, 8-15s Discovery Pivot, 15-25s Proof & Demo, and 25-30s Frictionless CTA (UGC-002); Retention Pacing and 9:16 Vertical Safe Zones with 130-160 WPM delivery, 2.0-3.5s visual cut cadence, and platform icon boundary fences (UGC-003); and Production-Ready Creator Brief Export with rigid technical specs, DOs/DON'Ts, shot lists, and native caption copy (UGC-004).
  - **UGC Generator CLI (`ugc-generator.ts`)**: Built standalone CLI in `skills/agency/content/scripts/ugc-generator.ts` supporting `--scaffold-ugc`, `--score-pacing`, `--export-brief`, `--audit-script`, and `--json`.
  - **Content Mode Expansion**: Expanded `content` to 12 active modes, updating `skills.json`, `llms.txt`, and `secretary/references/dispatch.md`. Command surface increased to 439 slash commands per harness.

- **Automation & Real-Time Telephony: High-Concurrency Voice Agent Bridge (`automation:voice`)**:
  - **Voice Bridge CLI (`voice-bridge.ts`)**: Built standalone CLI in `skills/agency/automation/scripts/voice-bridge.ts` enforcing sub-600ms latency budgets with TTFT backchanneling (VOC-001), mandatory two-party consent notice and TCPA/E.164 compliance (VOC-002), hot telephony provider failover in <1200ms (VOC-003), and live sentiment scoring with automated human warm transfer (VOC-004).

- **Coupling Router: Federated Worktree Lease Arbitration & Safe Quarantine (`coupling-router:federation`)**:
  - **Federation CLI (`worktree-federation.ts`)**: Enhanced worktree federation with advisory lock acquisition, 300s TTL pulse daemon, dirty WIP safe quarantine (`refs/quarantine/*`), and auto-namespacing (`--namespaced`).

- **Core & DOX Scaffolding: Universal GitHub Templates & Intelligent Archetype Pruning (`updateagents` & `new-project`)**:
  - **Universal GitHub Templates**: Provisioned starter templates including `FUNDING.yml` (multi-platform sponsor configs), `codeql.yml` (CodeQL static analysis), `trivy.yml` (container and dependency vulnerability scanning), `docs-sync.yml` (POSIX documentation link integrity), and `ai-slop.yml` (automated PR scan for synthetic placeholders and LLM residue).
  - **Intelligent Archetype Pruning Protocol**: Added `auditProjectArchetypePruning` to `github-scaffold.ts` dynamically auditing and recommending file pruning based on project archetypes (`agency-client`, `oss-library`, `internal-tool`).

- **Sol Product Architect: Production Telegram Webhook Ingress & Idempotent Event Receiver (`telegram:webhook`)**:
  - **Webhook Playbook (`webhook.md`)**: Enforces Pure-Runtime Webhook Listener with `/webhook` receiver, `/healthz` and `/ready` probes, zero external framework dependencies, and graceful shutdown handling (WBK-001); Constant-Time Secret Token Header Gate verifying `X-Telegram-Bot-Api-Secret-Token` via `crypto.timingSafeEqual` with minimum 32-character high-entropy secret token requirements and mandatory HTTPS ingress (WBK-002); Replay Attack & Timestamp Drift Mitigation with sliding time-window verification (`max_drift_seconds: 300`) and LRU deduplication cache for Telegram `update_id`s (WBK-003); and Idempotent Event Ingestion & Fast HTTP 200 OK Acknowledgement (< 200ms) with asynchronous decoupling of update dispatching to memory/Redis/Kafka streams (WBK-004).
  - **Webhook Receiver CLI (`webhook-receiver.ts`)**: Built standalone CLI in `skills/agency/telegram/scripts/webhook-receiver.ts` supporting `--listen-webhook`, `--verify-secret`, `--register-webhook`, `--audit-config`, `--scaffold-receiver`, `--generate-secret`, and `--json`.
  - **Telegram Mode Expansion**: Expanded `telegram` to 7 active modes, updating `skills.json`, `llms.txt`, and `secretary/references/dispatch.md`. Command surface increased to 438 slash commands per harness.

- **Sol Product Architect: Universal Mobile App & Expo SDK 52 Architecture (`mobile:expo`)**:
  - **Expo Universal Playbook (`expo.md`)**: Enforces Modern Expo SDK 52 Universal Architecture with file-based routing via `expo-router` v4, Hermes engine, `newArchEnabled: true`, edge-to-edge Android 15 support, and iOS 15.1+ minimum deployment target (EXP-001); NativeWind v4 & OKLCH Theme Integration with CSS compiled to React Native StyleSheets and safe area insets fencing via `useSafeAreaInsets` (EXP-002); Deep Linking & Universal Links / App Links Architecture with custom app schemes, iOS `applinks:<domain>`, Android `assetlinks.json`, and auth/payment callback routes (EXP-003); and Native Hardware Access & Ephemeral Mocking Fences for Camera, SecureStore, Haptics, and LocalAuthentication with simulator fallbacks (EXP-004).
  - **Expo Scaffold CLI (`expo-scaffold.ts`)**: Built standalone CLI in `skills/agency/mobile/scripts/expo-scaffold.ts` supporting `--scaffold-app`, `--audit-app`, `--verify-deep-links`, and `--json`.
  - **Mobile Mode Expansion**: Expanded `mobile` to 7 active modes, updating `skills.json`, `llms.txt`, and `secretary/references/dispatch.md`. Command surface increased to 437 slash commands per harness.

- **Agency Operations & Media Buying: Omnichannel Blended CAC & ROAS Attribution Triangulation (`paidads:roas`)**:
  - **ROAS Architecture Playbook (`roas.md`)**: Enforces Omnichannel Blended CAC and Marketing Efficiency Ratio (MER) Triangulation with an absolute MER floor $\ge 3.0\times$ (target $\ge 4.5\times$) and Blended CAC payback $\le 90\text{ days}$ (ROAS-001); In-Platform ROAS Haircut Discounts (Meta $-25\%$, Google PMax/Brand $-35\%$, TikTok $-30\%$) and Contribution Margin protection ($> 20\%$) (ROAS-002); 4-Tier Ad Spend Pacing & Scaling Gates (max $+20\%$ per 48h, emergency circuit breaker throttling spend 50% if MER $< 2.0\times$) (ROAS-003); and Post-iOS 14 Server-Side Tracking & First-Party Data Hygiene (CAPI) with EMQ $\ge 7.5/10$ (ROAS-004).
  - **ROAS Calculator CLI (`roas-calculator.ts`)**: Built standalone CLI in `skills/agency/paidads/scripts/roas-calculator.ts` supporting `--calc-mer`, `--triangulate-roas`, `--audit-spend`, `--scaffold-pacing`, and `--json`.
  - **PaidAds Mode Expansion**: Expanded `paidads` to 12 active modes, updating `skills.json`, `llms.txt`, and `secretary/references/dispatch.md`. Command surface increased to 436 slash commands per harness.

- **Jasper Creative Division: Viral Loop Coefficient & Referral Mechanics Engine (`growth:viral`)**:
  - **Viral Loop Playbook (`viral.md`)**: Enforces Mathematical $K$-Factor Triangulation ($K = i \times c$) modeling exponential virality ($K \ge 1.0$) and organic amplification multipliers ($\frac{1}{1 - K}$) with a $K \ge 0.15$ viability floor (VIR-001); Viral Cycle Time ($ct$) compression fences mandating $ct \le 72\text{h}$ with frictionless invitee landings (VIR-002); Asymmetric Double-Sided Incentive Architecture with instant invitee gratification and milestone/activation-gated inviter rewards plus anti-sybil fraud defense (VIR-003); and Contextual "Aha!" Trigger Placement banning cold asks at signup and anchoring referral prompts to dopamine peak moments (VIR-004).
  - **Viral Engine CLI (`viral-engine.ts`)**: Built standalone CLI in `skills/agency/growth/scripts/viral-engine.ts` supporting `--calc-k`, `--simulate-loop`, `--audit-referral`, `--scaffold-incentives`, and `--json`.
  - **Growth Mode Expansion**: Expanded `growth` to 12 active modes, updating `skills.json`, `llms.txt`, and `secretary/references/dispatch.md`. Command surface increased to 435 slash commands per harness.

- **Nexus Technical Director: Core Web Vitals Auditor & Production Gate (`qa-launch:vitals`)**:
  - **Core Web Vitals Playbook (`vitals.md`)**: Enforces Sub-200ms INP Gate with main-thread long task decomposition and mandatory passive/throttled event listeners (VIT-001); Zero-CLS Layout Shift Fences with explicit image/media dimensions, CSS `aspect-ratio`, and pre-reserved dynamic slot containers (VIT-002); Sub-2.5s LCP Boundary prioritizing hero assets with `fetchpriority="high"`, `loading="eager"`, and zero render-blocking script waterfalls (VIT-003); and Web Font FOUC/FOIT Elimination with `font-display: swap/optional`, WOFF2-only payloads, and 100KB budget certification (VIT-004).
  - **Vitals Guard CLI (`vitals-guard.ts`)**: Built standalone CLI in `skills/agency/qa-launch/scripts/vitals-guard.ts` supporting `--audit-vitals`, `--check-cls`, `--check-inp`, `--check-lcp`, `--check-fonts`, and `--json`.
  - **QA-Launch Mode Expansion**: Expanded `qa-launch` to 8 active modes, updating `skills.json`, `llms.txt`, and `secretary/references/dispatch.md`. Command surface increased to 434 slash commands per harness.

- **Jasper Creative Division: Omnichannel 30-Day Content Matrix & Editorial Engine (`smm:calendar`)**:
  - **Editorial Architecture Playbook (`calendar.md`)**: Enforces 30-day Omnichannel Matrix Architecture balancing the 40/30/20/10 content pillar ratio across LinkedIn, X, Instagram, and YouTube (CAL-001); CORE-EEAT & 18-token standalone quotability gate for AI Engine Optimization and social shares (CAL-002); 1-to-5 Pillar Asset Repurposing Multiplier generating native platform cuts from technical case studies (CAL-003); and Anti-Fatigue Cadence with weekly reactive slack buffers and 7-day draft lead times (CAL-004).
  - **Calendar Matrix CLI (`calendar-matrix.ts`)**: Built standalone CLI in `skills/agency/smm/scripts/calendar-matrix.ts` supporting `--scaffold-matrix`, `--audit-schedule`, `--repurpose-cascade`, and `--json`.

- **Agency Financial Operations: Value-Based Pricing Architecture & Profitability Calculator (`accounts:pricing`)**:
  - **Pricing Architecture Playbook (`pricing.md`)**: Enforces Value-Based Pricing Triangulation with min 5.0x client ROI requirement and 10–20% economic value capture (PRC-001); Delivery Model Architecture Matrix comparing Fixed-Scope Milestones (50% deposit, 20% contingency buffer, 48h Stop-the-Clock) vs Dedicated Weekly Sprint Retainers vs Performance Hybrid (PRC-002); Guaranteed Gross Margin Floor (>= 55%) and minimum Effective Hourly Rate ($125/hr floor) (PRC-003); and standardized 3-Tier Proposal Pricing Schedule generation (PRC-004).
  - **Pricing Calculator CLI (`pricing-calculator.ts`)**: Built standalone CLI in `skills/agency/accounts/scripts/pricing-calculator.ts` supporting `--calc-model`, `--audit-quote`, `--scaffold-pricing-schedule`, and `--json`.
  - **Accounts Mode Expansion**: Expanded `accounts` to 8 active modes, updating `skills.json`, `llms.txt`, and `secretary/references/dispatch.md`. Command surface increased to 433 slash commands per harness.

- **Full-Stack Web Engineering: Progressive Web App & Offline Architecture (`webdev:offline`)**:
  - **PWA Architecture Playbook (`offline.md`)**: Enforces Two-Tier Caching Architecture with `CacheFirst` for static immutable hashed assets and `NetworkFirst` with 3s timeout for dynamic documents and APIs (PWA-001); Offline Form Mutation Queue with IndexedDB persistence, UUID idempotency tokens, and optimistic UI state badging (PWA-002); Background Sync & Auto-Reconnection Lifecycle with full jitter backoff (PWA-003); and Manifest & Installation Compliance with standalone display, maskable icons, and OKLCH token sync (PWA-004).
  - **Service Worker Generator CLI (`sw-generator.ts`)**: Built standalone CLI in `skills/agency/webdev/scripts/sw-generator.ts` supporting `--generate-sw`, `--generate-manifest`, `--audit-pwa`, and `--json`.
  - **WebDev Mode Expansion**: Expanded `webdev` to 21 active modes, updating `skills.json`, `llms.txt`, and `secretary/references/dispatch.md`. Command surface increased to 432 slash commands per harness.

- **Quality Assurance & Pre-Launch: Playwright Synthetic User Journey & Headless Smoke Runner (`qa-launch:e2e`)**:
  - **E2E Architecture Playbook (`e2e.md`)**: Enforces Semantic & Accessible Locators First (`getByRole`, `getByLabel`, `getByText`, explicit `data-testid` fallback, banning brittle CSS hierarchy, Tailwind classes, and XPath) with zero arbitrary sleeps (E2E-001); Critical Journey Smoke Matrix covering guest-to-auth, shopping-to-checkout, onboarding funnel, password reset, and account deletion/compliance (E2E-002); State Isolation & Ephemeral Seeding with dynamic run tokens, storage state reuse, and deterministic teardown (E2E-003); and Visual & Network Artifacts with trace on first retry, failure screenshots, and console/5xx error guards (E2E-004).
  - **E2E Runner CLI (`e2e-runner.ts`)**: Built standalone CLI in `skills/agency/qa-launch/scripts/e2e-runner.ts` supporting `--audit-selectors`, `--scaffold-journey`, `--smoke-check`, and `--json`.
  - **QA-Launch Mode Expansion**: Expanded `qa-launch` to 7 active modes, updating `skills.json`, `llms.txt`, and `secretary/references/dispatch.md`. Command surface increased to 431 slash commands per harness.

- **Retainer Contract Renewal & Scope Expansion Engine (`retain:renewal`)**:
  - **Renewal Architecture Playbook (`renewal.md`)**: Enforces proactive 60-day calendar sequence (T-60 audit, T-45 champion alignment, T-30 proposal, T-14 lock) (RNW-001); cumulative economic impact & verified ROI receipts ledger with >= 3.0x return requirement (RNW-002); three-tier expansion proposal architecture (Baseline, Velocity +25%, and Dedicated Pod +75%) (RNW-003); and scope creep retro recalibrating EHR and pricing floors to guarantee >= 55% gross margin (RNW-004).
  - **Renewal Engine CLI (`renewal-engine.ts`)**: Built standalone CLI in `skills/agency/retain/scripts/renewal-engine.ts` supporting `--scaffold-renewal`, `--audit-contract`, and `--roi-ledger`.
  - **Retain Mode Expansion**: Expanded `retain` to 9 active modes, updating `skills.json`, `llms.txt`, and `secretary/references/dispatch.md`. Command surface increased to 430 slash commands per harness.

- **Jasper Creative Division: Video Sales Letter Script & Storyboard Engine (`content:vsl`)**:
  - **VSL Architecture Playbook (`vsl.md`)**: Enforces the 3-second tri-layer retention hook (VSL-001); Jasper's 6-beat narrative spine (Pattern Interrupt, Villain, Paradigm Shift, Unique Mechanism, Proof Stacking, and Dual CTA) (VSL-002); mandatory Two-Column Audio/Visual storyboard production tables with visual cues and verbatim dialogue (VSL-003); and conversational WPM pacing gates (130–145 WPM) with strict anti-slop buzzword bans (VSL-004).
  - **VSL Generator CLI (`vsl-generator.ts`)**: Built standalone CLI in `skills/agency/content/scripts/vsl-generator.ts` supporting `--scaffold-vsl`, `--audit-script`, and `--timing`.
  - **Content Mode Expansion**: Expanded `content` to 11 active modes (13 dispatch references), updating `skills.json`, `llms.txt`, and `secretary/references/dispatch.md`. Command surface increased to 429 slash commands per harness.

- **Server-Side Event Ingestion & Privacy Scrubber (`analytics:events`)**:
  - **Event Ingestion Playbook (`events.md`)**: Enforces edge PII scrubbing for emails, phone numbers, auth secrets, and credit cards (EVT-001); strict JSON schema validation, Object-Action snake_case naming, and deterministic SHA-256 idempotency deduplication (EVT-002); dual-rail transport with browser sendBeacon and non-blocking edge queue ingestion under 15ms (EVT-003); and deterministic multi-touch attribution preserving UTM parameters and referring campaigns (EVT-004).
  - **Event Collector CLI (`event-collector.ts`)**: Built standalone CLI in `skills/agency/analytics/scripts/event-collector.ts` supporting `--validate`, `--scrub`, `--fingerprint`, and `--generate-payload`.
  - **Analytics Mode Expansion**: Expanded `analytics` to 7 modes, updating `skills.json`, `llms.txt`, and `secretary/references/dispatch.md`. Command surface increased to 428 slash commands per harness.

- **Wave 23 Workspace Terrain Engine & Absolute Sovereignty**:
  - **Zero-LifeOS Policy**: Completely purged all legacy `@LIFEOS` imports, paths, and tool calls across all skills, templates, and root `AGENTS.md`.
  - **Standalone Vibeguard Secret Scanner (`secret-scan.ts`)**: Autonomous pre-ship secret scanner in `skills/quality/muse-security/scripts/secret-scan.ts` and `scripts/secret-scan.ts` (`bun run secret-scan .`), detecting tokens (`sk-*`, `ghp_*`), private keys, and database connection strings using native regex with zero external dependencies.
  - **Workspace Terrain Maps**: Six canonical workspace terrain templates added in `skills/core/updateagents/templates/.agents/terrain/`: `stack.md`, `habits.md`, `ownership.md`, `packages.md`, `repo.md`, and `logs.md`. Scaffolding wired into `new-project` Stage 1 and Stage 5/6.
  - **Terrain Audit Engine (`terrain-audit.ts`)**: Added Asset 14 to `updateagents` (`skills/core/updateagents/scripts/terrain-audit.ts`) auditing terrain maps for missing files, credential leaks, and hardcoded machine paths.
  - **Commitment & Milestone Tracking (`commitment-sweep.ts`)**: Absorbed into `evidence-ledger` (`skills/context/muse-evidence-ledger/scripts/commitment-sweep.ts` via `/evidence sweep`) to detect client milestones, deliverables, 48h clock-stop triggers, and overdue warnings.
  - **Wisdom Compounding Engine (`wisdom-updater.ts`)**: Absorbed into `coach` and `periodic-retreat` (`skills/reflection/coach/scripts/wisdom-updater.ts` and `skills/reflection/periodic-retreat/scripts/wisdom-updater.ts`) for weekly retrospective compounding into Muse Memory.
  - **Host Vitals Inspector (`host-vitals.ts`)**: Absorbed ATLAS machine inventory into `clean-system-cache` (`skills/reflection/clean-system-cache/scripts/host-vitals.ts`) deterministically inspecting CPU, GPU, kernel, display resolution, and memory.
  - **Dual-Scope Memory Architecture**: Documented strict contract prohibiting direct YAML edits across `evidence-ledger`, `context-anchor`, `secretary`, and `relay`.
- **Database Zero-Downtime Migration & Locking Guard (`database:migrations`)**:
  - **DDL Lock Simulation & Guard Engine (`migration-guard.ts`)**: Added CLI and engine in `skills/agency/database/scripts/migration-guard.ts` simulating Postgres/MySQL/SQLite DDL lock levels (Levels 1–8), blocking table rewrites, enforcing `lock_timeout`, requiring `CONCURRENTLY` for index operations, non-blocking foreign key addition with `NOT VALID` / `VALIDATE CONSTRAINT`, and scanning unindexed foreign keys on child tables to prevent catastrophic SHARE locks.
  - **Migration Playbook (`references/migrations.md`)**: Full zero-downtime database migration doctrine covering the 5-phase Expand/Contract deployment pattern, lock matrix, safe column/table operations, and batch backfilling.
  - **Database Mode Expansion**: Expanded `database` to 11 modes with `database:migrations` routing and synchronized `skills.json`, `llms.txt`, and `secretary/references/dispatch.md`. Command surface increased to 412 slash commands per harness.
- **Subagent Tenant Boundary & Worktree Isolation Auditor (`muse-security:boundary`)**:
  - **Boundary Audit Engine (`boundary-audit.ts`)**: Added CLI and engine in `skills/quality/muse-security/scripts/boundary-audit.ts` auditing 5 core isolation invariants: symlink workspace escapes (BND-001), shared git worktree lease collisions and stale heartbeats (BND-002), file permission fences for keys and environment configs (BND-003, BND-004), process argv credential scrubbing (BND-005), and cross-client directory traversal (BND-006).
  - **Boundary Mode Playbook (`references/boundary.md`)**: Complete subagent sandboxing reference documenting POSIX permission fences, lease arbitration, and multi-tenant isolation.
  - **Security Mode Expansion**: Expanded `muse-security` to 7 modes, updating `skills.json`, `llms.txt`, and `secretary/references/dispatch.md`. Command surface increased to 413 slash commands per harness.
- **Jasper Creative Division: GSAP Animation Mode (`animate:gsap`)**:
  - **GSAP 3 Choreography Engine**: Promoted `animate:gsap` to a primary routed mode in `animate` (`skills/design/animate/references/gsap.md`).
  - **ScrollTrigger & FLIP Layouts**: Documented layout pinning with `anticipatePin: 1` anti-jump, `fastScrollEnd`, `gsap/Flip` morphing, and `useGSAP()` automatic lifecycle cleanup.
  - **Reduced-Motion Invariants**: Enforced strict `prefers-reduced-motion: reduce` gates with `gsap.matchMedia()` falling back to instant/static reveals.
- **Client Proposal & Pitch Generator (`client-comms:proposal`)**:
  - **High-Converting Proposal Architecture (`proposal.md`)**: Added B2B proposal and pitch deck generator in `skills/agency/client-comms/references/proposal.md` supporting Jasper's PAS, AIDA, and QUEST copywriting frameworks, answer-first executive summaries, and Core-EEAT/AEO structure.
  - **Stop-the-Clock Terms**: Contractual 48-hour Stop-the-Clock protocol holding target delivery dates day-for-day upon pending client dependencies.
  - **Milestone Definition of Done Receipts**: Explicit milestone delivery proof gates (Figma signoff, staging URL, clean test run, Lighthouse >= 90).
  - **Proposal Scaffolder CLI**: Added `--proposal` and `--scaffold-proposal` flag to `client-comms.ts` supporting `--client`, `--project`, and `--framework` with JSON/Markdown output.
  - **Command Surface & Dispatch**: Expanded `client-comms` to 8 modes, incrementing command surface to 414 slash commands per harness.
- **Conversion-Rate Optimizer (`growth:cro`)**:
  - **Landing Page CRO Engine (`cro.md`)**: Added autonomous conversion-rate optimization playbook in `skills/agency/growth/references/cro.md` covering the 5-Second hero test, above-the-fold visual hierarchy (1440px desktop & 390px mobile), and 18-token standalone quotability rule.
  - **5-State Anti-Slop Copy Gate**: Enforced rigorous transformation standards eliminating corporate buzzwords ("game-changing", "supercharge", "all-in-one") in favor of quantified user superpower metrics.
  - **CTA Contrast & Mobile Thumb-Zone**: Enforced WCAG AAA (>= 7:1) / AA (>= 4.5:1) text-to-button contrast, 48px touch targets, and sticky bottom thumb-zone bars on mobile.
  - **Form Friction Reduction & Trust Halos**: Enforced <= 4 inputs for lead capture, progressive multi-step disclosure, inline validation on blur, and CTA trust halos within 24px.
  - **Quantitative CRO Scorecard**: Added 100-point heuristic evaluation rubric across Hero Value Density, Anti-Slop Copy, CTA Physics, Form Friction, and Trust Proof.
  - **Command Surface & Dispatch**: Expanded `growth` to 12 modes, incrementing command surface to 415 slash commands per harness.
- **Full-Stack Edge & Rate Limiting Architecture (`webdev:edge` & `webdev:rate-limit`)**:
  - **Edge Runtime Architecture (`edge.md`)**: Added serverless edge computing reference implementing Hono v4 type-safe routers, Cloudflare D1 parameterized SQL queries (`db.prepare().bind().all()`), SWR edge KV caching, and sub-10ms cold start invariants.
  - **Edge Rate Limiting & Abuse Defense (`rate-limit.md`)**: Implemented sliding-window counter algorithm protecting against boundary-burst exploits, IETF RateLimit headers (`RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset`, `Retry-After`), tiered route limits (`auth`: 5/min, `ai`: 20/min, `api`: 120/min), and honeypot bot tarpit defenses.
  - **Command Surface & Dispatch**: Expanded `webdev` to 20 modes, incrementing command surface to 417 slash commands per harness.
- **Realtime Event Streaming & SSE Architecture (`automation:realtime`)**:
  - **Realtime Streaming Playbook (`realtime.md`)**: Added comprehensive streaming architecture reference covering bidirectional WebSockets (`ws://`/`wss://`) and lightweight Server-Sent Events (`text/event-stream`), SSE heartbeat frames (`: ping\n\n`), connection lifecycle states, and tenant-isolated channel authorization.
  - **Resilient Reconnection Engine**: Implemented exponential backoff with full jitter algorithm (`min(maxBackoff, baseBackoff * 2^attempt) * random()`) preventing reconnect storms and thundering herd failures.
  - **Command Surface & Dispatch**: Expanded `automation` to 10 modes, incrementing command surface to 418 slash commands per harness.
- **Agency Financial Hardening & Automated Dunning (`accounts:dunning`)**:
  - **Delinquency Escalation Playbook (`dunning.md`)**: Added multi-tier automated debt recovery ladder (Day 1 courtesy reminder, Day 7 formal notice with 1.5% late interest terms, Day 14 pause-on-delinquency trigger, Day 30 formal demand letter and legal escalation).
  - **Payment Gateway Smart Retries**: Integrated machine learning retry configuration and webhook pipelines (`invoice.payment_failed`, `charge.failed`, `customer.subscription.deleted`) for automated recovery and self-serve billing portal generation.
  - **Pause-on-Delinquency Infrastructure**: Enforced Cloudflare Worker HTTP 402 staging preview interception, GitHub Action PR merge blocking on client workstreams, and sprint stop-the-clock freezes.
  - **Statutory Tax Credit & Bad Debt Write-Off**: Standardized GST/VAT statutory Credit Note generation (`CN-YYYY-XXXX`) to reclaim remitted sales tax alongside GAAP/IFRS bad debt write-off journal entries.
  - **Command Surface & Dispatch**: Expanded `accounts` to 7 modes, bumping version to 1.4.0 and incrementing command surface to 419 slash commands per harness.
- **Multi-Client Context Vault & Asset Fencing (`ops:vault`)**:
  - **Context Vault Architecture (`vault.md`)**: Added enterprise multi-client context vault playbook enforcing airtight directory segregation (`~/Projects/clients/<brand>/`), brand asset isolation, worktree lease arbitration, and multi-tenant credential masking.
  - **The 5 Vault Invariants (VLT-001–VLT-005)**: Formalized absolute directory fences, canonical brand asset naming (`<brand>-<category>-<desc>.<ext>`), shared worktree lease heartbeats, tenant-scoped token redaction (`[REDACTED:<CLIENT_SLUG>:<SERVICE>]`), and 4-step context switch flush.
  - **Command Surface & Dispatch**: Expanded `ops` to 15 modes, bumping version to 1.7.0 and incrementing command surface to 420 slash commands per harness.
- **Client Retainer SLAs & Warranty Governance (`retain:sla`)**:
  - **Retainer SLA Playbook (`sla.md`)**: Added comprehensive post-launch warranty and ongoing retainer governance covering 30-day bug warranty boundaries, Tiered Retainer SLAs (P1 < 1h, P2 < 4h, P3 < 24h, P4 < 48h), and client redirection scripts.
  - **The Bug vs Enhancement Triage Gate**: Enforced deterministic 3-part defect invariant (verifiable non-conformance, deterministic reproducibility, zero environmental modification) versus billable enhancement scope.
  - **Capacity Burn-Down & Roll-Over Governance**: Established pacing alerts at 50%, 80%, and 100% capacity burn, alongside strict 20% roll-over ceiling with 60-day expiration rules.
  - **Command Surface & Dispatch**: Expanded `retain` to 8 modes, bumping version to 1.1.0 and incrementing command surface to 421 slash commands per harness.
- **Multi-Tenant Worktree Federation & Fleet Manager (`coupling-router:federation`)**:
  - **Federation Engine (`worktree-federation.ts`)**: Built autonomous multi-client worktree discovery, spawning, lease binding, and safe lifecycle sweeping CLI.
  - **The 4 Federation Invariants (FED-001–FED-004)**: Enforced Zero-Branch Collision prevention across concurrent subagents, hermetic environment fencing without `.env` secret leakage, worktree heartbeat leasing, and safe pruning preserving dirty WIP.
  - **Federation Playbook (`federation.md`)**: Complete operating doctrine covering multi-tenant fleet discovery, lifecycle states (`ACTIVE`, `IDLE`, `DIRTY_LOCKED`, `STALE`), and schema specification.
  - **Command Surface & Dispatch**: Bumped `coupling-router` to 1.5.0 and incrementing command surface to 422 slash commands per harness.
- **Programmatic SEO Engine & Schema Automation (`seo:programmatic`)**:
  - **Programmatic Landing Page Architecture (`programmatic.md`)**: Added dataset-driven landing page scaling playbook covering directory archetypes, SaaS comparison matrices, and integration hubs.
  - **The 4 Anti-Thin Content Invariants (PSE-001–PSE-004)**: Enforced 30% unique non-templated data density threshold, search intent deduplication, dynamic contextual FAQ generation, and above-the-fold answer-first hierarchy.
  - **Dynamic Schema.org & Sitemap Partitioning**: Implemented automated JSON-LD structured data (`BreadcrumbList`, `FAQPage`, `SoftwareApplication`) and segmented `<sitemapindex>` partitioning (≤ 10k URLs per file) with phased cohort indexation pacing.
  - **Command Surface & Dispatch**: Expanded `seo` to 8 modes, bumping version to 1.4.0 and incrementing command surface to 423 slash commands per harness.
- **Client Onboarding Questionnaire Ingestion & Vault Scaffolding (`client-comms:intake`)**:
  - **Client Intake Pipeline (`intake.md`)**: Added automated questionnaire ingestion, normalizing conversational client inputs into structured technical briefs, SLA tiers, and bilateral scope partitions.
  - **The 4 Intake Invariants (INT-001–INT-004)**: Enforced Zero-Jargon normalization, Bilateral Scope Fencing (`inScope` vs `outOfScope` Anti-Scope Fence), Client Vault Auto-Scaffolding (`profile.json`, `boundary.json`, `brief.md`, `dependencies.md`), and the 48-Hour Stop-The-Clock protocol.
  - **Intake & Vault Scaffolding CLI**: Added `--intake` CLI flag to `client-comms.ts` supporting `--client-id`, `--scaffold-dir`, and `--json`.
  - **Command Surface & Dispatch**: Expanded `client-comms` to 9 modes, bumping version to 1.5.0 and incrementing command surface to 424 slash commands per harness.
- **Real-Time Multi-Channel Notification & Alert Router (`automation:alerts`)**:
  - **Multi-Channel Alert Router (`alerts.md`)**: Added real-time notification engine dispatching structured alerts across Discord, Slack, and Telegram with 4-tier priority escalation (P1–P4).
  - **The 4 Alert Routing Invariants (ALT-001–ALT-004)**: Enforced Zero-Spam Sliding-Window Deduplication (fingerprinting with occurrence aggregation `[x8 in 5m]`), 4-Tier Priority Matrix (P1 Catastrophic, P2 High, P3 Warning, P4 Info), Native Multi-Platform Payload Formatting (Discord rich embeds with tier colors, Slack Block Kit, Telegram semantic HTML), and Failure-Safe Circuit Breaker with dead-letter queue fallback.
  - **Alert Router CLI (`alert-router.ts`)**: Built autonomous CLI engine in `skills/agency/automation/scripts/alert-router.ts` supporting `--dispatch`, `--format`, `--dedup-check`, and JSON output.
  - **Command Surface & Dispatch**: Expanded `automation` to 11 modes, bumping version to 1.3.0 and incrementing command surface to 425 slash commands per harness.
- **Living Deliverable Edge Previews & Client Portals (`devops:preview`)**:
  - **Living Deliverable Playbook (`preview.md`)**: Added ephemeral edge preview container workflow running local `workerd` / Miniflare instances coupled with Cloudflare Quick Tunnels.
  - **The 4 Living Deliverable Invariants (PRV-001–PRV-004)**: Enforced Zero Cloud Overhead & local edge execution, Cryptographic Token-Gated Ingress (HTTP 401 Unauthorized rejection on missing/invalid review tokens), Deterministic 48-Hour TTL Expiration (terminating with HTTP 410 Gone post-TTL), and Non-Destructive Review Overlay with responsive viewport frame switcher (Mobile 390px, Tablet 820px, Desktop 100%) and client feedback ingestion.
  - **Living Deliverable CLI**: Wire `--scaffold` and `--check-expiry` in `devops/scripts/living-deliverable.ts`.
  - **Command Surface & Dispatch**: Expanded `devops` to 9 modes, bumping version to 1.3.0 and incrementing command surface to 426 slash commands per harness.
- **Brand Asset Fencing, Font License Isolation & Contrast Certification (`brand:assets`)**:
  - **Brand Asset Architecture (`assets.md`)**: Added brand asset governance and quality assurance playbook covering vector sanitization, font packaging, and accessibility compliance.
  - **The 4 Brand Asset Invariants (BAS-001–BAS-004)**: Enforced Brand Asset Isolation & Fencing (`.agents/brand/<client-slug>/` with `<client>-<category>-<desc>.<ext>` naming), Modern Webfont & License Packaging Gate (`.woff2` requirement, desktop conversion alerts, font-display swap), Vector SVG Sanitization & ViewBox Integrity (strips stored XSS, script tags, event handlers, and embedded base64 raster bloat), and Color Palette & OKLCH Contrast Certification (WCAG 2.2 AA/AAA 4.5:1/7.0:1 gates).
  - **Asset Auditor CLI (`asset-auditor.ts`)**: Built autonomous CLI engine in `skills/agency/brand/scripts/asset-auditor.ts` supporting `--audit-dir`, `--sanitize-svg`, `--contrast`, `--check-font`, and JSON output.
  - **Command Surface & Dispatch**: Expanded `brand` to 10 modes, bumping version to 1.1.0 and incrementing command surface to 427 slash commands per harness.

## [7.8.0] - 2026-10-25

### Added

- **Audit modes for the deferred batch where they genuinely help — 39 of 46 skills now ship one**: `humanize:audit` (prose audit graded on **structural signals** — the durable signal per the SlopShape study, where word-level detection is brittle under rewording — with a false-positive guard, since human readers score near chance; grounded in Wikipedia's *Signs of AI writing* field guide, SlopShape, Reinhart et al. PNAS 2025, RAID); `new-project:audit` (post-provision certification of a project's agent infrastructure on the readiness-level lens — L1 Baseline → L4 Optimized, evidence per check, skipped-checks-excluded and contiguous-level rules from the Larridin/Kodus/agent-readiness frameworks); `relay:audit` (handoff trustworthiness: verify handoff claims against live state per the state-source ladder — "the audit matters more than the plan" — five-section completeness, executable-by-a-stranger test, spot check; grounded in Eon's DR-audit doctrine and Tallyfy's verification mechanics). Judgment-driven exclusions stand: `dead-letter` (its `sweep-protocol` mode *is* the audit) and `coupling-router` (its `coupling-matrix` mode is) — 7 of 46 skills documented audit-free. Command surface: 46 skills + 355 `<skill>-<mode>` commands + 10 aliases = **411 per harness**.
- **`skill:mode` rows promoted to routed Modes tables (#256)**: `content:thumbnails`, `ops:contracts`, `smm:creator-vetting`, `client-comms:inbox-triage`, and `updateagents:onboard` gained routed quick-commands rows (they counted as routable modes in dispatch and the README but were invisible on each skill's own surface); `updatedocs:audit`'s row now references its actual `references/audit.md` instead of prose.

### Changed

- **Dogfood adoption (#255)**: this repo's sync run provisioned its own `.github/workflows/landing-gate.yml` (now committed — the repo runs the exact gate every scaffolded project gets), and the repo's local `git-workflow.md` standard hand-adopted the derived-artifact invariant with real branch names; `worktree-lease.ts` exec hardened to argv-array signature. **Engine finding recorded**: the sync engine treats existing standards as curated and never refreshes their content — adoption of canon changes into already-provisioned standards is a hand-merge (the changelog promise in #247 was incomplete; the local adoption is done, the engine-side improvement is a future task).
- **Setup-python pin refreshed**: `actions/setup-python` re-pinned to the current `v6` tag head (the tag advanced after the original pin — pins verified against the live API before this release).

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v7.7.1...v7.8.0

## [7.7.1] - 2026-10-25

### Added

- **updatedocs 2.7.0 — `--capability-sweep` (the sync half mechanized)**: the docs engine could score 100/100 on an audit while capabilities shipped in recent PRs/issues/commits were documented nowhere (clean scores conceal absence, not presence — surfaced by the 2026-10-25 capability-sync pass). The new sweep enumerates every asset added since the last release tag (skill reference files, skills, scripts, workflows) plus `feat:` commits, and fails CI listing each capability documented nowhere (`reference-file-invisible-in-skill`, `undocumented-skill`, `undocumented-workflow`, `undocumented-asset`, `feat-commit-undocumented`) with suggested doc targets. The audited repo now carries a live CI daemon test pinning capability-doc sync. The sweep detects; the agent authors the missing sections with surgical diffs per updatedocs' no-blind-regeneration doctrine.

### Changed

- **Capability-sync docs pass (#252)**: the README (`What's New`, Verification, command surface), CONTRIBUTING (Landing Gate step), and `llms.txt` (Operational Standards section) now document the capabilities shipped in v7.6.0–v7.7.0 that the docs audit could not see were missing; updatedocs' Step 7 gained the capability-absence sweep doctrine ("a 100/100 audit score is not evidence of sync").

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v7.7.0...v7.7.1

## [7.7.0] - 2026-10-25

### Added

- **git skill 1.3.1**: four release-proven lessons wired into the git skill — annotated tag and back-merge commits carry the tagger/committer identity (GitHub email-privacy rejects the push otherwise), verify the current branch before any write/amend/tag/push (checkout can silently fall through), `gh pr merge --delete-branch` requires the branch not be checked out locally, and process-spawning tests need explicit timeout headroom (a clean-tree timeout is slowness, not a regression).

### Changed

- **DOX Engine template: derived-artifact sync + branch placeholders**: the scaffolded git-workflow standard's Release Invariants gain a generalized derived-artifact rule — any version bump regenerates declared derived artifacts **in the same commit**, each artifact declared with (a) its regenerate command and (b) the `--check` gate that fails CI on drift (rule provenance: the musememory v3.1.0 release, where bumping `package.json` to 3.1.0 red-flagged `claims:check` until `claims.json` was regenerated in the same commit). Template branch names (`master`/`dev`) become `{{integration_branch}}` / `{{production_branch}}` placeholders across the git-workflow, landing-gate, agent-reference, and execution-kernel standards. Existing projects adopt on their next `updateagents` update pass.
- **GitHub Actions pinned to commit SHAs (repo + template workflows)**: all 21 `uses:` lines across `.github/workflows/` and the updateagents template's `github/workflows/*` are pinned to full 40-hex commit SHAs with version comments — mutable tags were the vector of a real 2025 supply-chain compromise (CVE-2025-30066, `tj-actions/changed-files`, 23,000+ repos) and SHA-pinning is GitHub's own standing recommendation; scaffolded projects now inherit hardened workflows.
- **muse-security 1.0.0 → 1.0.1**: its audit mode now integrates the OWASP LLM Top 10 **2026 edition** (published 2026-08-03 — eight entries re-ranked, "System Prompt Leakage" renamed and widened to **Hidden Context Exposure**) and the OWASP **Top 10 for Agentic Applications (2026)**; its SAST step adds CI supply-chain checks (SHA pinning, least-privilege permissions, no `pull_request_target`) and the runtime-vs-build-time control-attribution doctrine for agent-era targets. The `automation` skill's audit checklist is renumbered to the 2026 taxonomy with the same sources.

### Fixed

- **Fresh Critic (gauntlet-loop) findings, rounds 1–3**: deleted the stale `refactor/references/modes.md` router (v1.1.0, wrong mode set, wrong version stamp) so the SKILL.md Modes table is the single router, and restored `audit` to refactor's `argument-hint`; corrected README's totals to the regenerated surface (409→408 commands per harness, 353→352 `<skill>-<mode>` commands, refactor "7-mode"→20-mode) and widened `tests/readme-claims.test.ts` to gate the hyphenated "N-mode" grammar so that phrasing can no longer escape CI; resolved the duplicate `audit` mode row in `updateagents` (CI-gating row renamed `scorecard`) and its "sync 19 standards" copy (→21); made 56 previously invisible routable reference files across 20 skills visible via an idempotent `### Support references (load on topic)` subsection inside each `## Modes`; corrected 21 stale mode counts in frontmatter descriptions with byte-parity across `skills.json` and `llms.txt`; added the untrusted-content boundary note to the three web-scraping references (brand/research, smm/creator-vetting, research/competitor-analysis); replaced three string-built/interactive shell-execution paths with arg-array or nameref equivalents (`scripts/install.sh` eval → `printf -v`, `gauntlet-loop/scripts/anti-drift.ts` and `client-comms/scripts/client-comms.ts` interpolated `execSync` → arg-array `execFileSync`; template `landing-gate.yml` pre-review gate moved to the env-var pattern); normalized 24 corrupted `^||`-prefixed table rows in the git, telegram, and database SKILL.md files; fixed the README's dead link to git-ignored report state.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v7.6.0...v7.7.0

## [7.6.0] - 2026-10-24

### Added

- **Landing Gate — Delivery Is Not Commitment (#240, #242)**: a new core invariant and standard (`.agents/standards/landing-gate.md`) making "the work is done" and "the work is delivered" mechanically distinct. Work is LANDED only when reachable from the integration branch on the remote; until then it is LOCAL. Verdicts are `LANDED`/`LOCAL` and `REVIEWABLE`/`NOT REVIEWABLE` (never "NOT LANDED"). A `bun run check:landed` gate (post-merge and pre-review modes) is shipped in `scripts/check-landed.ts` and wired into `.github/workflows/ci.yml` (pre-review on `pull_request` against `github.head_ref`, post-merge on `push` to the integration branch against `github.ref_name`), with `fetch-depth: 0` and `GH_TOKEN` as required. The PR template gains a checklist line. The gate is scaffolded into every project via `selectGitHubWorkflowTemplates` (now always includes `landing-gate.yml`).
- **Test-Failure Audit Standard (#243)**: `.agents/standards/test-failure-audit.md` — when the same test/failure fails on two or more consecutive runs, the agent must stop editing, self-audit its own outputs (did the edit land, is the test exercising it, pre-existing on clean tree, flaky/env), triage the root cause, then apply a targeted fix and re-run the full suite. Verdicts: `SELF-AUDIT COMPLETE` / `SELF-AUDIT PENDING`.
- **Session Report Protocol (#238, #239)**: every completed task now ends with two reports — the technical report, then a Layman Report appendix (plain language, one bullet per file/skill/task, what changed + why). The Layman Report is suppressed in agent-to-agent communication, subagent results, and internal tool flows; when unsure, the agent asks once before appending.
- **sync-engine-safety as a Project Skill**: the scaffolder/sync-engine safety procedure now ships in the template's `.agents/skills/` so it is available in every scaffolded project (then reverted to project-only on request — kept in this repo's `.agents/skills/` only).

### Changed

- **Standards Count 19 → 21**: `landing-gate.md` and `test-failure-audit.md` added to the template's `.agents/standards/`; `agent-engine.test.ts` updated to 21.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v7.5.0...v7.6.0

## [7.5.0] - 2026-10-24

### Added

- **Generated `<skill>-<mode>` Command Surface (#231)**: the exporter now emits one slash command per routable mode reference — `/<skill>-<mode>` — on top of the 46 per-skill commands and 10 curated aliases: **409 commands per harness** across OpenCode, Antigravity/Gemini, Cursor, and Windsurf. The skill prefix makes every name unique and self-describing, so modes that repeat across departments can no longer shadow each other: previously only ONE `audit` command could exist, leaving every other department's audit mode unreachable as a slash command. A new naming convention (`isModeRefFile`) defines a routable mode as a lowercase kebab-case `references/<mode>.md` — uppercase files (`POLICY`, `SECURITY`, `TROUBLESHOOTING`) are governance documents, not modes — and both the command exporter and the dispatch generator now share that definition, so the command surface and the routing surface cannot disagree. The generator throws on duplicate or colliding command names instead of shipping a shadowed file.
- **Audit Modes for 15 More Departments (#233, #235)**: `updatedocs`, `updateagents`, `evidence-ledger`, `refactor`, `designscope`, `clean-system-cache`, `design`, `incident-response`, `retain`, `client-comms`, `automation`, `devops`, `crm`, `telegram`, and `periodic-retreat` each ship a domain-specific `audit` mode — **36 of 46 skills now do** — every one reachable as `/<skill>-audit`. Each is grounded in named external standards and cites them in a `## Sources` section: OWASP Top 10 for LLM Applications and the AI Agent Security Cheat Sheet (`automation`), OWASP Top 10 CI/CD Security Risks CICD-SEC-1…10 (`devops`), NIST SP 800-61r3 / CSF 2.0 with CISA playbooks (`incident-response`), WCAG 2.2 plus design-QA checklists (`design`, `designscope`), churn-audit rubrics with 90-day leading indicators and a predictability bar (`retain`), deliverability authentication thresholds — SPF ≤10 lookups, DKIM ≥2048-bit, DMARC past `p=none` (`crm`), and bidirectional SOW SLAs (`client-comms`).

### Fixed

- **Per-Skill Mode Counts Reconciled — Twice (#229, #230)**: the README catalog understated 7 skills by omitting each one's shipped `audit` mode, and the injected router prose claimed "47 canonical Muse departments" against a 46-skill registry. Both corrected; then the deeper fix: per-skill counts are hand-written claims that rot, so they are now **CI-pinned to the generated surface** — a test asserts every catalog claim equals `getModesForSkill(skill).length`, the exact function `dispatch.md` is generated from. 12 rows corrected to the generated truth.
- **Uniform `## Modes` Contract Across All 46 Skills (#232)**: four incompatible heading variants (`## Modes — quick commands`, `### Modes Quick-Commands`, `### Operating Modes`, and 7 skills with no modes documentation at all) normalized to one exact H2 heading; 7 skills received a generated canonical section; `humanize`'s incomplete metadata block completed. A contract test now requires the heading, resolvable reference links, and the full metadata key set from every future skill.
- **Audit-Mode Substance Contract + 27 Dead Paths (#235)**: every shipped `audit.md` is test-enforced for substance (scope/when section, procedure-or-checklist body, output/severity/routing, Sources — two legitimate document shapes accepted). Sources blocks added corpus-wide, derived from each file's own referenced authorities. 14 fabricated `references/references/` doubled paths and 13 pre-existing `../skills/` dead paths repaired — both defect classes found by a gauntlet-loop Fresh-Critic sweep and now covered by backticked-path checking, which markdown-link-only validation cannot see.
- **`paidads` extra-platforms Reference Restored (#236)**: the mode shipped as a single newline-stripped 2,896-character line — complete content, unusable rendering. Restored to 51 structured lines with real Sources.

### Changed

- **CI Runner Headroom (#234)**: the two process-spawning tests that transiently failed the v7.4.1 release workflow (`clean-system-cache` dry-run at 15015ms vs its 15000ms cap; `agent-engine` Part E provisioning on the default 5s) now carry explicit headroom. Assertions unchanged.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v7.4.1...v7.5.0

---

## [7.4.1] - 2026-10-23

### Added

- **Companion & Community Skills Section**: the README now carries a `🔗 Companion & Community Skills` table listing the suite itself (with per-department install) and independently maintained skills that live outside it. Nothing is vendored and the 46-skill registry (`skills.json`, `llms.txt`, `secretary:dispatch`) is untouched, so the zero-dependency portability rule and registry parity both hold. 
- **Brand Banner (`assets/banner.svg`)**: a generated brand hero — deep-space canvas, violet→cyan accent gradient, and a 46-node constellation with one node per shipped department. `scripts/gen-banner.ts` is the source of truth; `assets/banner.png` is the rasterised copy for surfaces that do not accept SVG (GitHub's social-preview upload). The banner is rendered in the README hero.

### Fixed

- **`export-commands --setup` Installed Nothing**: the installer resolved each skill's source as `<repo>/<skill-name>`, but skills live at `skills/<category>/<name>/`, so its `existsSync` guard skipped **every** skill: it installed 0 of 46 while still writing 56 command files per harness that pointed at files that were never installed. Every test in the suite stayed green throughout — nothing exercised the CLI end to end. Sources now resolve from the registry `path`, and a missing source is reported instead of silently skipped (the swallow is why the defect survived). Alongside it: the fictional `/saas` alias is removed (it pointed at a `design/references/saas.md` that never existed — `saas` is a design *template*, not one of the skill's eleven modes), leaving exactly 10 flat aliases; the module docstring no longer advertises Claude Code/Aider/Hermes exports that were never implemented (four harnesses are); and `wireSecretaryIntoAgentsMd` writes the markdown sentinel dialect and dedupes against **both** dialects, so `--setup` no longer appends a second secretary router to a repository the `updateagents` engine already wired — in an HTML-comment dialect this repo's own gate forbids. 11 regression tests in `tests/export-commands.test.ts`, including the round-trip property that every path an exported command references exists after install.
- **Command-Surface Documentation Corrected**: the README documented colon-form commands (`/crm:onboard`, `/design:uikit`, `/smm:carousel`) that the exporter cannot emit — command filenames are flat (`<name>.md`), never namespaced — and advertised 57 commands per harness. It now shows the real surface: 46 per-skill commands, argument routing for modes without an alias (`/design uikit`), and the 10 flat aliases, i.e. 56 per harness. Two wrong per-skill mode counts were corrected, and the hand-written test counts (which had already drifted to "124 tests" in a file that simultaneously claimed 233, with nothing enforcing either) were replaced by the CI-verified gate instead of a fresh number that would rot again. 4 tests in `tests/readme-claims.test.ts` assert the advertised total equals `skills.length + resolvable aliases` and that no colon-form command is documented.
- **`updateagents` Re-Run Safety Floor**: three defects that only surface on the *second* run of the sync engine are fixed. (1) The managed root `AGENTS.md` was re-imported into `.agents/context/imported-agent-instructions.md` and archived as a byte-identical snapshot of itself: the root is the engine's canonical destination, never a legacy source. The classifier now recognizes the router sentinel the engine itself installs (a hand-edited root keeps that sentinel but loses the explicit marker, so checking only the marker re-imported it on every sync), and the `--force`/`includeManagedRoot` escape hatch that reclassified the root is deleted rather than defaulted off. Hand-written roots with no engine marker are genuine legacy sources and still migrate. (2) Community and governance files (`CODE_OF_CONDUCT`, `CONTRIBUTING`, `SECURITY`, issue/PR templates, `dependabot.yml`, `CHANGELOG.md`) were re-provisioned into established repositories by a plain sync — so a re-run recreated files the user had deliberately deleted. They are now gated on `--scaffold || fresh container`: a brand-new project is still fully provisioned, an established one is not touched. (3) Step 5 of the sync copied every canon rulebook into `.agents/standards/`, silently overwriting curated standards and injecting unrelated ones (WordPress/fintech guidance into projects using neither). An existing container is now reported rather than rewritten — `🔒 Curated standards preserved` / `⏭️ Canon standards not applicable here`, with distinct curated/not-applicable/written counters — and `--force` is the only overwrite path, with an explicit modification log. Freshness is keyed off pre-run state because the sync creates an empty `.agents/standards/` container earlier in the same run, which made a fresh project look established. Four regression tests in `tests/updateagents-safety-floor.test.ts` pin all three behaviours plus the hand-written-root migration that must keep working.
- **42 Broken Changelog Links Repaired**: released-section links pointed at the pre-v6 flat skill layout (`dead-letter/references/record-schema.md`, `refactor-ui/scripts/audit-ui.ts`, `handoff/references/ambient-handoff.md`, `audit/references/hygiene-rules.md`, …) after the skills moved under `skills/<category>/<name>/`. Every target was resolved against the live tree and rewritten to its current path in both `CHANGELOG.md` and its `docs/` mirror — link text and narrative untouched. Two links to `.agents/reports/*.html` were de-linked (those are local, gitignored DOX artifacts that can never resolve for a reader) and the `refactor-ui` → `refactor` rename was corrected. Link integrity is now 100% (482 links, 0 broken).
- **Changelog Compare Links Completed**: the `7.3.0`, `7.3.1` and `7.3.2` sections in `CHANGELOG.md` and `docs/CHANGELOG.md` were missing their compare-diff URL and release divider, which the changelog policy requires of every tagged release section. Both files now follow the established format uniformly from `7.3.0` onward.
- **`updateagents` DOX Scaffold Sync**: the sync path copied only three brand documents (`design.md`, `bem-conventions.md`, `a11y.md`) while the generated context index links to six more (`voice.md`, `personas.md`, `positioning.md`, `messaging.md`, `visual-identity.md`, `social-hooks.md`), so `--lint-context` failed with 12 dangling links on every synced project. The sync now mirrors the scaffold's full brand set, matching what the context index advertises.
- **Optional Global Identity Links Are No Longer Broken Links**: `--lint-context` failed whenever `~/.agents/identity/*` was absent — but that overlay is per-user and optional by design (the tool prints a notice and points at `--onboard --global`). Global `~` links are now collected separately and reported as informational, so they no longer fail the lint.
- **Taste Atom Invariant Test**: the simulation suite asserted one frozen atom id (`atom-communication-mub4copy02`) that the generator mints per run (`atom-<category>-<base36 timestamp>`) and that only exists after an atom is *learned* from an observed signal — a value no other machine can reproduce. The assertion now encodes the rule that generalizes: every non-retired atom in the taste state must be projected into `decisions.md` and `current.md`, and every id must match the generator's documented shape.
- **Historical Snapshots Excluded From the Link Linter**: `docs/README-v5.0.0.md` is a frozen v5.0.0 snapshot whose relative links were correct against the tree as it stood at capture time — the pre-v6 flat skill layout (`updatedocs/README.md`, `refactor-ui/README.md`, `handoff/...`). Link-lint treated it as live documentation and reported 83 false positives, masking the real breakage in the live changelogs. The archive is now classified HISTORICAL under the updatedocs ownership model: audited, never rewritten.
- **`bun run lint` Now Runs a Real Linter**: neither binary in the lint script was resolvable. `biome` was never a dependency, and `ruff` resolved to the unrelated npm package `coderaiser/ruff` (an environment-variable manager), so `bun run lint` died with "command not found" on both halves. In CI the failure was *silent* — `bunx biome` resolves the package literally named `biome` (0.3.3, the env-var tool) rather than `@biomejs/biome`, so the lint job exited 0 without linting a single file. `@biomejs/biome@2.6.2` and `typescript` are now pinned devDependencies, `scripts/ruff-check.sh` runs Astral's ruff with modern-first resolution (`uvx` → `ruff` → `pipx`, propagating the exit code verbatim), and CI runs `bun run lint` so the local and CI gates are the same command. The Biome config is migrated to the 2.6 schema (`preset: "recommended"`), with Markdown and YAML excluded from the formatter — Markdown formatting would rewrite every skill document, and the workflow templates carry GitHub Actions expressions the YAML parser cannot read.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v7.4.0...v7.4.1

---

### Added

- **Companion & Community Skills Section**: the README now carries a `🔗 Companion & Community Skills` table listing the suite itself (with per-department install) and independently maintained skills that live outside it. Nothing is vendored and the 46-skill registry (`skills.json`, `llms.txt`, `secretary:dispatch`) is untouched, so the zero-dependency portability rule and registry parity both hold. 
- **Brand Banner (`assets/banner.svg`)**: a generated brand hero — deep-space canvas, violet→cyan accent gradient, and a 46-node constellation with one node per shipped department. `scripts/gen-banner.ts` is the source of truth; `assets/banner.png` is the rasterised copy for surfaces that do not accept SVG (GitHub's social-preview upload). The banner is rendered in the README hero.

### Fixed

- **`export-commands --setup` Installed Nothing**: the installer resolved each skill's source as `<repo>/<skill-name>`, but skills live at `skills/<category>/<name>/`, so its `existsSync` guard skipped **every** skill: it installed 0 of 46 while still writing 56 command files per harness that pointed at files that were never installed. Every test in the suite stayed green throughout — nothing exercised the CLI end to end. Sources now resolve from the registry `path`, and a missing source is reported instead of silently skipped (the swallow is why the defect survived). Alongside it: the fictional `/saas` alias is removed (it pointed at a `design/references/saas.md` that never existed — `saas` is a design *template*, not one of the skill's eleven modes), leaving exactly 10 flat aliases; the module docstring no longer advertises Claude Code/Aider/Hermes exports that were never implemented (four harnesses are); and `wireSecretaryIntoAgentsMd` writes the markdown sentinel dialect and dedupes against **both** dialects, so `--setup` no longer appends a second secretary router to a repository the `updateagents` engine already wired — in an HTML-comment dialect this repo's own gate forbids. 11 regression tests in `tests/export-commands.test.ts`, including the round-trip property that every path an exported command references exists after install.
- **Command-Surface Documentation Corrected**: the README documented colon-form commands (`/crm:onboard`, `/design:uikit`, `/smm:carousel`) that the exporter cannot emit — command filenames are flat (`<name>.md`), never namespaced — and advertised 57 commands per harness. It now shows the real surface: 46 per-skill commands, argument routing for modes without an alias (`/design uikit`), and the 10 flat aliases, i.e. 56 per harness. Two wrong per-skill mode counts were corrected, and the hand-written test counts (which had already drifted to "124 tests" in a file that simultaneously claimed 233, with nothing enforcing either) were replaced by the CI-verified gate instead of a fresh number that would rot again. 4 tests in `tests/readme-claims.test.ts` assert the advertised total equals `skills.length + resolvable aliases` and that no colon-form command is documented.
- **`updateagents` Re-Run Safety Floor**: three defects that only surface on the *second* run of the sync engine are fixed. (1) The managed root `AGENTS.md` was re-imported into `.agents/context/imported-agent-instructions.md` and archived as a byte-identical snapshot of itself: the root is the engine's canonical destination, never a legacy source. The classifier now recognizes the router sentinel the engine itself installs (a hand-edited root keeps that sentinel but loses the explicit marker, so checking only the marker re-imported it on every sync), and the `--force`/`includeManagedRoot` escape hatch that reclassified the root is deleted rather than defaulted off. Hand-written roots with no engine marker are genuine legacy sources and still migrate. (2) Community and governance files (`CODE_OF_CONDUCT`, `CONTRIBUTING`, `SECURITY`, issue/PR templates, `dependabot.yml`, `CHANGELOG.md`) were re-provisioned into established repositories by a plain sync — so a re-run recreated files the user had deliberately deleted. They are now gated on `--scaffold || fresh container`: a brand-new project is still fully provisioned, an established one is not touched. (3) Step 5 of the sync copied every canon rulebook into `.agents/standards/`, silently overwriting curated standards and injecting unrelated ones (WordPress/fintech guidance into projects using neither). An existing container is now reported rather than rewritten — `🔒 Curated standards preserved` / `⏭️ Canon standards not applicable here`, with distinct curated/not-applicable/written counters — and `--force` is the only overwrite path, with an explicit modification log. Freshness is keyed off pre-run state because the sync creates an empty `.agents/standards/` container earlier in the same run, which made a fresh project look established. Four regression tests in `tests/updateagents-safety-floor.test.ts` pin all three behaviours plus the hand-written-root migration that must keep working.
- **42 Broken Changelog Links Repaired**: released-section links pointed at the pre-v6 flat skill layout (`dead-letter/references/record-schema.md`, `refactor-ui/scripts/audit-ui.ts`, `handoff/references/ambient-handoff.md`, `audit/references/hygiene-rules.md`, …) after the skills moved under `skills/<category>/<name>/`. Every target was resolved against the live tree and rewritten to its current path in both `CHANGELOG.md` and its `docs/` mirror — link text and narrative untouched. Two links to `.agents/reports/*.html` were de-linked (those are local, gitignored DOX artifacts that can never resolve for a reader) and the `refactor-ui` → `refactor` rename was corrected. Link integrity is now 100% (482 links, 0 broken).
- **Changelog Compare Links Completed**: the `7.3.0`, `7.3.1` and `7.3.2` sections in `CHANGELOG.md` and `docs/CHANGELOG.md` were missing their compare-diff URL and release divider, which the changelog policy requires of every tagged release section. Both files now follow the established format uniformly from `7.3.0` onward.
- **`updateagents` DOX Scaffold Sync**: the sync path copied only three brand documents (`design.md`, `bem-conventions.md`, `a11y.md`) while the generated context index links to six more (`voice.md`, `personas.md`, `positioning.md`, `messaging.md`, `visual-identity.md`, `social-hooks.md`), so `--lint-context` failed with 12 dangling links on every synced project. The sync now mirrors the scaffold's full brand set, matching what the context index advertises.
- **Optional Global Identity Links Are No Longer Broken Links**: `--lint-context` failed whenever `~/.agents/identity/*` was absent — but that overlay is per-user and optional by design (the tool prints a notice and points at `--onboard --global`). Global `~` links are now collected separately and reported as informational, so they no longer fail the lint.
- **Taste Atom Invariant Test**: the simulation suite asserted one frozen atom id (`atom-communication-mub4copy02`) that the generator mints per run (`atom-<category>-<base36 timestamp>`) and that only exists after an atom is *learned* from an observed signal — a value no other machine can reproduce. The assertion now encodes the rule that generalizes: every non-retired atom in the taste state must be projected into `decisions.md` and `current.md`, and every id must match the generator's documented shape.
- **Historical Snapshots Excluded From the Link Linter**: `docs/README-v5.0.0.md` is a frozen v5.0.0 snapshot whose relative links were correct against the tree as it stood at capture time — the pre-v6 flat skill layout (`updatedocs/README.md`, `refactor-ui/README.md`, `handoff/...`). Link-lint treated it as live documentation and reported 83 false positives, masking the real breakage in the live changelogs. The archive is now classified HISTORICAL under the updatedocs ownership model: audited, never rewritten.
- **`bun run lint` Now Runs a Real Linter**: neither binary in the lint script was resolvable. `biome` was never a dependency, and `ruff` resolved to the unrelated npm package `coderaiser/ruff` (an environment-variable manager), so `bun run lint` died with "command not found" on both halves. In CI the failure was *silent* — `bunx biome` resolves the package literally named `biome` (0.3.3, the env-var tool) rather than `@biomejs/biome`, so the lint job exited 0 without linting a single file. `@biomejs/biome@2.6.2` and `typescript` are now pinned devDependencies, `scripts/ruff-check.sh` runs Astral's ruff with modern-first resolution (`uvx` → `ruff` → `pipx`, propagating the exit code verbatim), and CI runs `bun run lint` so the local and CI gates are the same command. The Biome config is migrated to the 2.6 schema (`preset: "recommended"`), with Markdown and YAML excluded from the formatter — Markdown formatting would rewrite every skill document, and the workflow templates carry GitHub Actions expressions the YAML parser cannot read.

## [7.4.0] - 2026-10-22

### Added

- **Front-End Performance Checklist mode (`qa-launch:performance`, #216)**: Sixth `qa-launch` mode (`skills/agency/qa-launch/references/performance.md`) incorporating the community Front-End Performance Checklist (`thedaviddias/Front-End-Performance-Checklist`, MIT) as a routed launch-QA gate. Grades a release candidate across the six payload categories — HTML, CSS, Fonts, Images, JavaScript, Server — with each item's high/medium/low priority mapped to gate severity ([H]=Block, [M]=ship-with-ticket, [L]=note), the checklist's headline budgets (page <1500 KB / ideally <500 KB, load <3 s, TTFB <1.3 s) anchored to Core Web Vitals where field data exists, a tooling list, and a 2026 modern-framing note (HTTP/2+ concatenation, WebP/AVIF, bundler-driven minification). The mode feeds the `gate` Block-or-Ship verdict and the `audit` perf-budget line. `qa-launch` bumps to 1.2.0 with description/version/mode parity across SKILL.md, README, skills.json, llms.txt, agents/openai.yaml, the root README structure tree, and the regenerated `secretary/references/dispatch.md`; also corrects a prior drift where SKILL.md listed five modes but README/openai.yaml advertised four, and the skill README Modes table now lists all six modes including `audit`.

- **Community & Companion Skills Catalog (#214)**: The README now carries a `🔗 Community & Companion Skills` section for independently maintained skills that live outside the suite. Nothing is vendored and the 46-skill registry (`skills.json`, `llms.txt`, `secretary:dispatch`) is untouched, so the zero-dependency portability rule and registry parity both hold. 

### Fixed

- **README Claims Resynced With the Shipped Suite**: the version badge had drifted to 7.1.0 against a 7.3.2 package, the root catalog advertised `ops` across 10 modes (the skill ships 11 since `ops:shape`), the test badge and the "What's New" line still claimed 206 tests against a 233-test suite, and the install line advertised "174 Native Slash Commands" — a figure with no source in the exporter, which emits 46 skill commands plus 11 sub-mode aliases (57) per detected harness. The version badge now tracks `package.json`.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v7.3.2...v7.4.0

---

## [7.3.2] - 2026-10-20

### Changed

- **`updateagents` v2.4.0 — preserve, never regenerate**: an existing root `AGENTS.md` is no longer rebuilt from the template. Its content is preserved verbatim and only the shared routers are merged in; the template now applies only when the file is absent. Previously a run on an established project replaced a curated `AGENTS.md` with the template while reporting "100% in sync with zero drift".
- **Reference playbooks are content, not instructions**: files under `references/` or `templates/` are excluded from instruction-file discovery, so rules ported into a reference file and linked from `AGENTS.md` stay in that file. A run previously flattened five real playbooks into one-paragraph adapters (−290 lines).

### Fixed

- **HTML-comment sentinels removed from emitted instruction files**: harness scanners read HTML comments around instructions as prompt injection and refuse the whole file, so a repository's `AGENTS.md` never reached the agent. Sentinels now use Markdown link-definition comments (`[//]: # (...)`), which render as nothing and are not HTML; legacy HTML sentinels are still recognised on read, so existing projects keep working.
- **Canonical-file self-import**: the "is this my own generated file" check matched the old marker only, so a second run re-imported `.agents/context/imported-agent-instructions.md` into itself. The check is now format-agnostic.
- **Import link rebasing**: links copied into `.agents/context/imported-agent-instructions.md` are rebased one level (`./.agents/x` → `../x`), so `--lint-context` no longer fails on the tool's own output.
- **`sync-skill-versions.py` no longer reformats the registry**: it re-serialised `skills.json` (883+/158−) and biome rejects the result; drift is now applied as targeted in-place string edits (1 line per bumped skill). The duplicated write call is gone.
- **`export-commands.ts` dead count**: `totalCommands` was accumulated six times and never read; it is now reported in the completion line.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v7.3.1...v7.3.2

---

## [7.3.1] - 2026-10-20

### Fixed

- **CI Hermeticity for `clean-system-cache`**: the dry-run capability test asserted `[T2]`/`preserved` from the runner's real `HOME`; a bare GitHub Actions runner has no installed harness caches, so it failed in CI while passing on a developer machine (red since `9a7b111`). The test now provisions a fixture `HOME` with one T2 cache, matching the sibling test's pattern, and additionally asserts the dry-run does not delete the cache it classified. Assertions unchanged.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v7.3.0...v7.3.1

---

## [7.3.0] - 2026-10-20

### Added

- **Shape Up Delivery Methodology (`ops:shape`, #215)**: Eleventh `ops` mode (`skills/agency/ops/references/shape.md`) distilling Basecamp/37signals' *Shape Up* into agency language — grab-bag triage ("redesign X" is not a project until one problem is named), narrow-the-problem rewrite, appetite bands (small batch vs big batch as a fixed time budget), the right level of abstraction, the pitch's five ingredients (problem, appetite, solution, rabbit holes, no-gos), patch/fence/cut de-risking, honour-the-bet, circuit breaker, and the baseline ship test. The doctrine is also folded in as additive routing lines across `ops:proposal` (shape-before-price gate), `ops:sow` (appetite as time budget), `ops:milestone` (fixed time / variable scope), `ops:multi-client` (one band ahead + reserve band), `coach:client` (scope-hammer questions + ship test), `coach:team` (status as unknown-vs-solved), and `client-comms:change` (interception vs recorded change order). `ops` bumps to 1.6.0, `coach` to 1.2.0, and `client-comms` to 1.3.0, with description/mode-table/argument-hint parity across SKILL.md, README, skills.json, llms.txt, agents/openai.yaml, and the regenerated `secretary/references/dispatch.md`.

- **`CLAUDE.md` Shim**: Root `CLAUDE.md` forwards every Claude-family runtime to `AGENTS.md` and `.agents/context/imported-agent-instructions.md`, so the curated workspace contract has one source instead of a per-harness copy.

### Fixed

- **`ops` Mode-Count & Registry Drift**: `agents/openai.yaml` advertised "nine modes" (missing `legal`) and `README.md` carried a 9-row mode table — both realigned to the eleven-mode description that is now byte-identical across SKILL.md, skills.json, llms.txt, and agents/openai.yaml.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v7.2.1...v7.3.0

---

## [7.2.1] - 2026-10-15

### Added

- **Live Agent Capability Cache Engine (`clean-system-cache`)**: Three-tier cache classification matrix (T1 Regenerable, T2 Capability-coupled, T3 Irreplaceable) across `clean-cache.sh` and `clean-cache.cmd`. Preserves live agent capability trees by default (installed plugin payloads, language servers, MCP caches, and remote skill payloads across OpenCode, Claude Code, Cursor, Codex, Gemini CLI, Continue, and VS Code-family tools) to prevent mid-session agent capability dropoffs. Introduces explicit `--include-coupled` / `/include-coupled` opt-in flag and automated rehydration manifest emission.
- **Legacy Instruction Promotion (`updateagents --promote`)**: Live interception for foreign-harness instruction write attempts (`.claude/`, `CLAUDE.md`, `.cursorrules`, `.windsurfrules`, `.aider.conf.yml`, `.github/copilot-instructions.md`), classifying content into `.agents/standards/` (imperatives/rules) or `.agents/context/` (facts/decisions) with recorded provenance, deduplication, and router synchronization.
- **X (Twitter) Account Growth Mode (`smm:x`)**: Eleventh `smm` mode (`skills/agency/smm/references/x.md`) adapted from the 14-skill kangarooking/X-growth-skills corpus (MIT, translated to English, de-sinicized) — four-step-saves philosophy + three translations, For You algorithm mechanics (dual-source recall, multi-action weighted scoring, out-of-network dominance), profile storefront audit, positioning impossible-triangle, content archetypes + Hook-Body-CTA + five-piece completeness gate, cold-start 0→1k playbook, engagement patterns, benchmark research, monetization pyramid, weekly 80/20 loop, seven account-killer pitfalls. `smm` bumps to 1.4.0 with description/argument-hint/mode-table parity across SKILL.md, README, skills.json, llms.txt, and agents/openai.yaml.
- **Stale-Lane Enrichment Transplant** (#212): Harvested the genuine unshipped residue of 13 stale `feat/*` branches (verified 88–100% already shipped line-by-line) — message-market-fit trio + `[Verb]+[Get]+[Qualifier]` CTA shape (`content:copy` Part 10), production-pipeline selection + edit anatomy + production-family checklist (`content:video` Procedure #5), maturity-tier listing scorecard (`mobile:aso` Procedure #6), and Temporal design-twin orchestration rules (`webdev:fullstack` #4).
- **GitHub Community & Governance Scaffolding**: Added repository community health files (`CODE_OF_CONDUCT.md`, `CONTRIBUTING.md`, `FAQ.md`, `GOVERNANCE.md`, `SECURITY.md`, `SUPPORT.md`, and issue configuration/showcase submission templates).

### Fixed

- **Scoped Memory Closeout Invariant (`dox-engine` / `updateagents`)**: Scoped generated session closeout so agents record session state exclusively through the project's memory tooling or CLI, never by hand-editing runtime store files (`.memory/`, `.agentmemory/`), and skip when absent; enforced dual-file distinction between store files and narrative context in `memory-context.md`, `architecture.md`, `decisions.md` (ADR-004), and `new-project` baseline context.
- **Workflow Fallback to `.memory` (`workflows.md`)**: Added explicit fallback in standard workflows (Phase 1 constraint loading & Phase 5 closeout) to load from and record to `./.memory` via tooling/CLI when present.
- **Harness-Independence & DOX Engine Adoption**: Enforced global-standard layout hierarchy (`.agents/` project container first, `~/.agents/` home fallback); opt-in harnesses that follow `.agents` and `AGENTS.md` do not generate parallel vendor files and adopt the DOX engine directly.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v7.2.0...v7.2.1

---

## [7.2.0] - 2026-10-03

### Added

- **GitHub Scaffolding, Instruction Migration & CLAUDE.md Shim (`updateagents` v2.3.0)** (#211): New `github-scaffold.ts` shared renderer for `CHANGELOG.md`, `.github/` community files (CONTRIBUTING, SECURITY, SUPPORT, CODE_OF_CONDUCT, GOVERNANCE, FAQ) and stack-detected workflow templates (Node/Bun, Python, Composer) that never emit passing placeholders and preserve user edits; `instruction-migration.ts` importing legacy agent instructions into `.agents/context/imported-agent-instructions.md` with recorded source scopes; `agents-template.ts` extracted AGENTS.md renderer; CLAUDE.md shim template containing only `@AGENTS.md`; `--github` / `--no-github` / `--confirm-remove-github-workflows` flags on `updateagents` and `new-project`; restored Two-Tier Identity & Context Resolution Cascade (with `vision.md`) in the AGENTS.md template.

### Fixed

- **CI Hermeticity for `new-project` Identity Gate** (#211): `agent-engine` tests now pass `--agent-name` explicitly instead of relying on the developer machine's `~/.agents/identity/assistant.md`; CI test job clones with `fetch-depth: 0` so `pr-convention-miner` analyzes real history instead of a single shallow merge ref; spawn assertions attach child `stderr` so CI failures surface the underlying error.
- **`docs/CHANGELOG.md` Mirror Resync** (#211): documentation changelog backfilled 3.2.0 → 7.1.0 from the canonical root changelog while retaining the docs-only 1.0.0 – 2.4.1 history (68 sections, zero duplicates).

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v7.1.0...v7.2.0

---

## [7.1.0] - 2026-10-01

### Added

- **Tri-Vector Autonomous Agency Coach (`coach`)** (#210): Structured daily standups, async scope checks, client digest automation, and founder vitality audits across Team, Client, and Founder vectors with five dedicated reference playbooks (`team.md`, `client.md`, `founder.md`, `audit.md`, `effort-rubric.md`) and executable CLI engine (`coach.ts`).
- **Toxic Loop Circuit Breaker (`dead-letter`)** (#206): Automatic circuit-trip on ≥2 identical failure signatures, Precondition Delta gate, Vibeguard zero-credential sanitization, and atomic POSIX rename writes for corrupted-state protection (`circuit-breaker.md`).
- **Receipt-or-Rejection Gate (`pua`)** (#207): Verbatim CLI receipt requirement, Ghost File Probe (`fs.existsSync`), Churn-to-Signal ratio guardrail (≤ 1.5; > 3.0 = halt), and banned sycophancy phrase scan with 3-line diagnosis format (`receipt-verification.md`).
- **Automated Purge Register & Founder Vitality ADE (`periodic-retreat` v1.1.0)** (#208): 4-phase strategic retreat facilitation — forensic retrospective with git churn heatmap, `bunx knip` dead-export purge register, Automate/Delegate/Eliminate vitality framework, and binary OKR contracts with Monday Launchpad Packet (`retreat-protocol.md`).
- **AST Code-Shield Pipeline & Cadence Burstiness (`humanize` v1.1.0)** (#209): 3-pass stash pipeline (fenced code, inline backticks, frontmatter, tables, URLs) preserving code blocks through humanization; cadence dispersion metric (σ ≥ 5.0); bullet density fence (≤ 40%); em-dash budget (≤ 1 per 500w); technical jargon whitelist (`ast-shield-and-cadence.md`).

### Fixed

- **Git Convention Miner Merge Commit Filter (`git`)**: Ignored topological merge commits (`--no-merges`) when mining repository commit message conventions in `pr-convention-miner.ts`.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v7.0.0...v7.1.0

---

## [7.0.0] - 2026-10-01

### Added

- **Autonomous Agent-to-Agent Negotiation & Concurrency Leases (`secretary` v1.8.0)** (#204): `acquireLease`, `releaseLease`, and `verifyHandoffPacket` primitives enabling zero-human multi-agent coordination with SHA-256 evidence approval gates and handoff verification receipts.
- **AEO 18-Token Quotability & AI Crawler Auditor (`seo` v1.3.0)** (#205): 18-token standalone quotability enforcement for AI-indexed headings, `robots.txt` crawler segregation auditor, and AEO content density gate.
- **Wave 2 Senior Auditor Engine (`code-review` v1.6.0)** (#202): Edge/SSR pitfall detection, React lifecycle dropper scanning, and `--audit-all` mode completing all 13 security controls.
- **PR Convention Miner & Guidelines Synthesizer (`git` v1.3.0)** (#203): Automated synthesis of repository PR conventions from git history into enforced commit guidelines (`pr-convention-miner.ts`).
- **Context Health Gauge & Task Stashing (`context-anchor` v1.4.0)** (#189): Task interruption stashing, real-time context budget metering, deadlock breaker engine, and observation masking.
- **Workerd Preview Containers (`devops` v1.2.0)** (#190): Cloudflare `workerd` isolated execution environment scaffolding for living deliverable review links.
- **Webhook Payload Byte-Size Limiter (`automation` v1.1.0)** (#194): Payload size validation and receiver guard for all webhook endpoints.
- **Canonical UTM Builder & PII Scrubber (`analytics` v1.1.0)** (#193): UTM parameter builder with case normalization and automatic PII redaction.
- **9:16 Aspect-Ratio Guard & Mobile Safe-Zone Calculator (`smm` v1.3.0)** (#192): Enforces mobile-first aspect ratios and UI safe-zone calculations for all social media assets.
- **Breadcrumb JSON-LD Generator & Trailing-Slash Normalizer (`seo` v1.2.0)** (#191): Structured data generation for breadcrumb navigation and canonical trailing-slash enforcement.
- **EDR & Runtime Safety Auditor (`code-review` v1.4.0)** (#188): SEC-11..13 controls — memory exhaustion guards, uncapped regex backtracking detection, dependency integrity verification.
- **Gitignore Wildcard Parent Trap & Tracked Index Cache Auditor (`git` v1.2.0)** (#187): Detects and patches gitignore entries accidentally ignoring parent directories; audits stale tracked-file index cache.
- **Frontmatter-Guard Build Crash Sanitizer (`content` v1.2.0)** (#186): Pre-commit YAML mapping protector preventing frontmatter-induced static-site build crashes.
- **Anti-FOUC Hydrator, Zero-CLS Font Metrics & Print Stylesheet (`webdev`)** (#184): Client-side hydration anti-FOUC patterns, Cumulative Layout Shift (CLS) elimination for custom fonts, and print-optimized stylesheet scaffolding.
- **Brand Immersion Tokens & Adaptive Favicon (`design`)** (#183): Dynamic favicon generation from brand tokens with aesthetic asset scaffolding.
- **CMS-Cohesion Linter & Verified Deploy Gate (`gauntlet-loop`)** (#178): Pre-deploy CMS cohesion audit and deterministic deploy gate with verified receipt.
- **Deposit-Before-Code & Deemed Acceptance Standard (`accounts`)** (#177): Enforces deposit receipts before code delivery and automatic deemed acceptance triggers.
- **Shared Credential Vaulting & Client Handover Package (`ops`)** (#176): Structured credential vaulting per client and standardized handover package generation.
- **Diplomatic Scope Shield & Pushback Matrix (`client-comms`)** (#175): Scope creep defense playbook with escalation-tier pushback response matrix.
- **Follow-the-Sun Twilight Handover (`secretary`)** (#174): Timezone-aware twilight handover engine with overlap window detection across 4 hemispheres.
- **Sliding Token Budget Governor (`accounts`)** (#173): Sliding-window AI compute token attribution and context budget enforcement per client project.

### Changed

- **`updatedocs` v2.6.0** (#197): Zero-runtime-env repository support with enhanced `findFiles` exclusion patterns for environments without local `.env` configuration.
- **`code-review` v1.5.0** (#196): Scanner hardening, test-file exclusions, and comment-block filtering reducing false-positive audit results.
- **`new-project`** (#200): Official Razorpay SDK client wired in place of mock order endpoint; `crypto.randomUUID()` for cryptographically secure order IDs (#195).
- **Cross-skill relative link harmonization** (#199): All nested `README.md` catalogs and cross-skill relative links normalized and verified.

### Fixed

- **Validate script path** (#198): Corrected `validate-memory-file.sh` invocation path; anchored `.gitignore` build directories; resolved Biome linter warnings.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v6.2.0...v7.0.0

---

## [6.1.1] - 2026-09-29

### Added

- **Autonomous Secretary Protocol Auto-Wiring (`updateagents`)**:
  - Enforced that `updateagents` automatically verifies and wires the canonical Secretary Protocol router (`secretary:dispatch`) into `AGENTS.md` across all runs: Day-0 scaffolding (`--scaffold`), Day-1 legacy retrofit, and Day-N context synchronization.
  - Guarantees that any agent session automatically triggers `secretary:dispatch` on first run to orchestrate tasks across all 46 canonical Muse departments under the designated Council Lead (**Sol**, **Jasper**, **Crew**, **Nexus**).
  - Updated master `updateagents/templates/AGENTS.md` with the Secretary router block.
  - Adjusted Asset 1 audit line ceiling in `updateagents/scripts/updateagents.ts` and `updateagents/references/twelve-asset-matrix.md` to `<85 lines` to comfortably accommodate the Operating Constitution, turn invariants, and Secretary router.
  - Synchronized internal project context files (`current.md`, `product.md`, `architecture.md`, `roadmap.md`) to full 46-skill parity.

## [6.1.0] - 2026-09-29

### Changed

- **Consolidated AI-Readiness & Context Synchronization Engine (`updateagents` #42)**: Merged `ai-ready` into `updateagents`, establishing a single universal agent context synchronization and AI-readiness engine:
  - Unified Day-0 scaffolding (`--scaffold`), Day-1 legacy retrofit, Day-N standards sync, and 13-asset AI-readiness auditing (`--audit`, `--fail-under`, `--json`) into `updateagents/scripts/updateagents.ts`.
  - Migrated master DOX templates (`.agents/`, `AGENTS.md`, `Client-Intake/`, `llms.txt`, `.github/`, etc.) into `updateagents/templates/` as the single source of truth for both `updateagents` and `new-project`.
  - Added synthetic ADE/IDE artifact sanitization mode (`--sanitize`) to unwrap proprietary wrappers (`ORCA_RICH_MD`, Cursor, Windsurf) across codebases.
  - Reconciled catalog from 47 to 46 universal skills across `skills.json`, `llms.txt`, `README.md`, `AGENTS.md`, and test suites.
  - Updated all downstream skill references (`new-project`, `git`, `updatedocs`, `audit`, `coupling-router`, `relay`, `secretary`) to route through `updateagents`.
  - Streamlined `scripts/install.sh` and `scripts/export-commands.ts` with interactive updateagents execution and clean harness detection.

## [6.0.0] - 2026-09-27

### Added

- **Unified Customer Relationship & Event-Driven Marketing Flow Engine (`crm` #47 & `flows` alias)**: Added the 47th canonical agency department (`crm/SKILL.md`) with 7 high-impact production modes (`onboard`, `abandon`, `nurture`, `winback`, `deliverability`, `sms`, `contacts`). Features:
  - Canonical 5-stage activation sequences (`references/onboard.md`) driving time-to-value under 15 minutes.
  - Multi-touch abandonment rescue state machines (`references/abandon.md`) for e-commerce cart/checkout and SaaS trial drop-offs.
  - Value-first customer nurture sequences (`references/nurture.md`) with segment-aware branch logic.
  - Reason-aware win-back playbooks (`references/winback.md`) recovering churned and dormant accounts.
  - Strict email authentication infrastructure (`references/deliverability.md`) enforcing SPF, DKIM, DMARC, RFC 8058 1-click unsubscribe headers, and progressive IP/domain warming schedules.
  - Compliant SMS automation (`references/sms.md`) implementing TCPA express written consent, CTIA rules, A2P 10DLC registration, and timezone quiet hours.
  - Unified contact data schemas and dynamic RFM segmentation (`references/contacts.md`) with GDPR/CCPA right-to-erasure and identity resolution rules.
- **3D Motion & Interactive Spatial Design Mode (`design:3d`)**: Added the 11th mode to `design` (`design/references/3d.md`), establishing Spline embeds, Three.js / React Three Fiber (R3F) declarative pipelines, Blender asset optimization, and strict mobile polygon/draw-call budgets with Draco geometry compression.
- **Agency Legal Architecture Mode (`ops:legal`)**: Added the 10th mode to `ops` (`ops/references/legal.md`), providing standardized contracts: Master Services Agreements (MSAs), Statements of Work (SOWs), subcontractor IP assignment agreements, two-way NDAs, and generative AI disclosure and confidentiality clauses.
- **Conversational Voice AI & Telephony Mode (`automation:voice`)**: Added the 7th mode to `automation` (`automation/references/voice.md`), codifying sub-600ms latency voice agents across Retell AI, Bland AI, Twilio Voice SIP media streams, ElevenLabs synthesis, and warm human transfer escalations.
- **Community Architecture & Engagement Loops Mode (`growth:community`)**: Added the 10th mode to `growth` (`growth/references/community.md`), detailing channel taxonomies, Day 1 to Day 30 onboarding rituals, weekly engagement calendars, 14d/30d inactivity winback loops, and AutoMod regex spam guardrails across Discord, Skool, Slack, and Circle.

### Changed

- **Agency Department Expansion**: Scaled catalog to 47 production-grade agency departments.
- **Universal Executive Secretary Sync**: Synchronized `secretary:dispatch` directory and 174 slash commands across all supported agent harnesses (OpenCode, Antigravity/Gemini CLI, Cursor, Windsurf, Claude Code, Hermes).
- **Catalog Byte-Parity Contract**: Reconciled skill definitions, argument hints, and mode counts across `SKILL.md`, `skills.json`, `llms.txt`, and `README.md`.
- **Test Suite Expansion**: Added comprehensive simulation tests covering all new department modes (142 tests passing with 3,157 assertions).

## [5.26.0] - 2026-09-24

### Added

- **Executive Secretary Controller & Universal Front Door (`secretary:dispatch` #30)**: Central triage router on session start across all 46 canonical departments. Maps user intent to the 4 Council Leads (**Sol**, **Jasper**, **Crew**, **Nexus**) with 5-step progressive disclosure protocol, Socratic 3-prong stress-testing, and single-use approval hash gates.
- **Multi-Harness Slash Command Exporter & CLI Runner (`scripts/export-commands.ts` #30)**: Automated export of 171 first-class slash commands into detected agent harnesses (`.opencode/commands/`, `.gemini/commands/`, `.cursor/commands/`, `.windsurf/workflows/`) and global `~/.local/bin/muse` executable CLI runner.
- **Continuous Auto-Sync Dispatch Engine (`scripts/sync-dispatch.ts` #31)**: Automated catalog scanner recompiling `secretary/references/dispatch.md` with zero drift against `skills.json` and mode references, wired into git hooks and CI test assertions.
- **Viral Carousel Growth Engine (`smm:carousel` #28)**: Autonomous 6-slide viral carousel generation mode with Playwright, Gemini vision prompts, and Upload-Post publishing.
- **JSON Canvas & PKM Vault Architecture (`ops:obsidian` #29 & #33)**: Full Obsidian Flavored Markdown (OFM) support, JSON Canvas 1.0 visual node specifications, and CLI automation.
- **Cloudflare & Modern Declarative Wrangler (`devops:cloudflare` #32)**: Declarative `wrangler.jsonc` bindings, Workers, Pages, Full (Strict) SSL, and Zero Trust tunnels.

### Changed

- **Documentation Synchronization with Copywriting Frameworks (`updatedocs` #32)**: Synchronized all project-level documentation with battle-tested copywriting formulas: AIDA + 4 Ps (`README.md`), QUEST (`CONTRIBUTING.md`), ACCA (`docs/DOGFOOD.md`), Danny Iny 6+1 (`docs/SKILL_SPECIFICATION.md`), PAS (`scripts/hooks/README.md`).
- **Catalog Reconciliation**: Restored `webdev` and eliminated legacy `handoff` entry in `README.md`; reconciled mode tables and counts across `webdev` (15 modes), `devops` (7 modes), `smm` (10 modes), `content` (9 modes), and `database` (6 modes).
- **Workspace Memory Synchronization**: Reconciled skill count to 46 and audit-mode tally to 20 in `AGENTS.md`.

## [5.25.1] - 2026-09-22

### Fixed

- **Type Definition Parity in `extract-skill`**: Updated `GateResult` interface in `scripts/extract-skill.ts` to include `"tdd"` in its `gate` union type, ensuring strict TypeScript check (`bun run type-check`) compiles with zero diagnostics.

## [5.25.0] - 2026-09-22

### Added

- **Full-Stack Funnel & Checkout Engineering Pipeline (`webdev:funnel`)**: Added the 15th execution mode to `webdev` (`webdev/references/funnel.md`). Codifies complete full-stack funnel architectures: multi-step form state machines with per-step Zod validation and endowed progress, frictionless Stripe checkout with order bump mechanics and idempotency headers, 1-click post-purchase upsell/downsell state machines via tokenized payment methods, dual-rail conversion tracking (Meta CAPI server endpoints with SHA-256 PII hashing and `event_id` deduplication), and asynchronous CRM webhook queues.

## [5.24.0] - 2026-09-22

### Added

- **TDD Skill Engineering Protocol & Gate 4 in `extract-skill` (`updateagents`)**: Codified the TDD Skill Engineering Protocol (`updateagents/references/skill-authoring.md`) derived from `writing-skills`. Establishes the Red-Green-Refactor loop for agent prompt instructions (RED: baseline adversarial pressure scenario, GREEN: minimal constraint, REFACTOR: loophole closure against LLM rationalizations). Upgraded `scripts/extract-skill.ts` with Gate 4 (`checkTddEngineeringGate`, `--tdd-scenario`, `--tdd`) and linked Step 13b in `updateagents/SKILL.md`.

## [5.23.0] - 2026-09-22

### Changed

- **Strict On-Demand Execution Policy (`code-review:simplify` & `refactor:sweep`)**: Enforced strict governance policies across `code-review` and `refactor` engines guaranteeing that `simplify` and `sweep` execution modes are strictly on-demand. Added explicit warnings and rules in `code-review/SKILL.md`, `code-review/references/simplify.md`, `refactor/SKILL.md`, and `refactor/references/sweep.md` ensuring autonomous agents never trigger behavioral simplifications or codebase-wide component rewiring unprompted.

## [5.22.0] - 2026-09-22

### Added

- **Developer Codebase Orientation & Execution Path Tracing (`webdev:onboard`)**: Consolidated `agency-codebase-onboarding-engineer` into `webdev` as its 14th execution mode (`webdev/references/onboard.md`, with `onboard` and `oinboard` triggers). Implements the 3-Tier Orientation Map (1-Line Summary, 5-Minute Overview, Deep Dive into Boundaries), end-to-end execution path tracing, and strict code-grounded heuristics without speculative inferences.

## [5.21.0] - 2026-09-22

### Added

- **Purposeful Whimsy & Delight Engine (`animate:delight`)**: Integrated `agency-whimsy-injector` into `animate` as its 7th execution mode (`animate/references/delight.md`). Adds brand personality spectrum matrices (Professional vs. Casual vs. Error vs. Success), spring-loaded micro-interactions, zero-dependency canvas confetti celebrations, Konami code discovery easter eggs, and charming empty/error states under strict WCAG `prefers-reduced-motion` compliance.

## [5.20.0] - 2026-09-22

### Added

- **Full-Funnel App Store Optimization Engine (`mobile:aso`)**: Deepened `mobile:aso` (`mobile/references/aso.md`) with comprehensive frameworks consolidated from `agency-app-store-optimizer`. Adds Apple Product Page Optimization (PPO) vs. Google Play Store Listing Experiments, 6-slide narrative screenshot storytelling psychology, in-app ratings prompt trigger heuristics (`SKStoreReviewController`/`ReviewManager`), review response customer-service templates, and tiered metadata localization matrices.

## [5.19.0] - 2026-09-22

### Added

- **Public Relations & Crisis Communications Engine (`growth:pr`)**: Consolidated `agency-pr-communications-manager` into `growth` as its 9th operational mode (`growth/references/pr.md`). Includes AP-style newswire release frameworks, 3-paragraph journalist pitching rules, 30-minute crisis communications holding statements (P1–P4 triage), and executive thought leadership byline templates.

## [5.18.0] - 2026-09-22

### Added

- **Comprehensive Historical Changelog Sync (v5.0.0 → v5.17.0)**: Fully backfilled and documented detailed changelog records for all 17 minor releases across the v5 milestone series, detailing atomic features, department consolidations, architectural improvements, and security verifications.

## [5.17.0] - 2026-09-22

### Added

- **High-Converting Developer Blueprint (`README.md`)**: Re-architected root documentation applying the Before-After-Bridge (BAB) + AIDCA developer copywriting framework.
- **1-Command Quick Start Above the Fold**: Placed `npx skills add harshsinghmp/muse-skills` prominently at the very top for zero-friction agent and developer installation.
- **Progressive Disclosure Toggles**: Incorporated `<details><summary>` interactive collapsibles for System Architecture (Mermaid workflows and runtime specs) and the complete 46-Skill Catalog table.
- **Historical Documentation Archive**: Preserved the complete v5.0.0 documentation as an archival reference at `docs/README-v5.0.0.md` (later removed as obsolete).
- **Branch Cleanliness**: Pruned 22 merged local feature branches, keeping the local workspace lean and strictly aligned with remote branches.

## [5.16.0] - 2026-09-22

### Added

- **Brand Lifecycle & Client Onboarding Engine (`brand`)**: Registered the 46th canonical agency department skill (`brand/SKILL.md`) equipped with 8 operational modes: `intake`, `research`, `pipeline`, `accounts-access`, `brief`, `ecommerce`, `offboard`, and `audit`.
- **Automated 50-Point Intake Audit Tool (`brand/scripts/intake-audit.ts`)**: Fast CLI utility scoring client intake briefs across clarity, completeness, and feasibility gates with instant clarification generation.
- **Zero-Leak Credential Delegation Protocol**: Enforces secure client credential exchange without storing secrets in plaintext across Google, Meta, AWS, Shopify, and Cloudflare in `brand:accounts-access`.
- **Executive Milestone Reports**: Shipped comprehensive interactive HTML milestone reports at `.agents/reports/v5.16.0-2026-09-22.html` and `.agents/reports/latest.html` (local `.agents/` artifacts, not published in this repository).

## [5.15.0] - 2026-09-22

### Added

- **Universal Full-Stack Refactoring Engine (`refactor`)**: Promoted and expanded `refactor-ui` into a full-system refactoring department (`refactor/SKILL.md`) featuring 7 dedicated execution modes: `ui`, `code`, `architecture`, `perf`, `database`, `sweep`, and `polish`.
- **Architectural Decoupling & Cyclomatic Reduction**: Standardized procedural guidelines for reducing cyclomatic complexity, breaking circular module dependencies, and enforcing zero-downtime database migration patterns.

## [5.14.0] - 2026-09-22

### Added

- **WCAG 2.2 AA Accessibility Engine (`webdev:accessibility`)**: Added comprehensive accessibility operating playbooks (`webdev/references/accessibility.md`) featuring automated Playwright axe test scripts, modal focus trapping routines, semantic ARIA landmarks, and `:focus-visible` ring conventions.
- **Fullstack Security Architecture (`webdev:security-headers`)**: Consolidated Three-Perspective Security Architecture, security headers (CSP, HSTS, X-Frame-Options), and SSRF IP blocklists (`webdev/references/security-headers.md`, `webdev/references/backend.md`).
- **EARS Specification Miner (`webdev:spec`)**: Integrated Easy Approach to Requirements Syntax (EARS) template for extracting unambiguous requirements from client briefs (`webdev/templates/specification-template.md`).

## [5.13.0] - 2026-09-22

### Added

- **Design Department UI Kit Architecture (`design:uikit`)**: Consolidated starwind-ui, headless primitives, and Class Variance Authority (CVA) patterns in `design/references/uikit.md`.
- **Visual Storytelling & Narrative Arcs (`design:story`)**: Codified brand narrative frameworks, emotional arcs, and multi-frame video storyboards (`design/references/story.md`).
- **Presentation Decks & W3C Design Tokens**: Added 15 proven slide deck structures (`design/references/slides.md`) and a W3C-compliant design tokens starter template (`design/templates/design-tokens-starter.json`).

## [5.12.0] - 2026-09-22

### Added

- **Broadcast Podcast Audio Engineering (`content:podcast`)**: Codified industry-standard LUFS loudness targets (-16 LUFS stereo, -19 LUFS mono), dynamic range multi-band compression, and background de-noising procedures (`content/references/podcast.md`).
- **AI Video Editing & Short-Form Retention (`content:video`)**: Integrated HeyFrames AI workflows, 3-second visual hooks, pattern interrupts, and high-CTR thumbnail prompt syntax (`content/references/video.md`, `content/references/thumbnails.md`).
- **Copywriting Framework Selector (`content:copy`)**: Systematized PAS, AIDA, BAB, FAB, 4Ps, QUEST, and StoryBrand frameworks with automatic context recommendation matrices.

## [5.11.0] - 2026-09-22

### Added

- **Competitor Intelligence & Market Research (`research`)**: Added structured competitor messaging grids, feature parity matrices, and pricing tier analyses (`research/references/competitor-analysis.md`).
- **Due Diligence Dossiers**: Codified corporate research dossiers with source validation, market opportunity scoring, and citation verification.

## [5.10.0] - 2026-09-22

### Added

- **Client Communications Inbox Triage (`client-comms`)**: Implemented P0–P3 inbox triage rubrics and automated client nudge sequences (`client-comms/references/inbox-triage.md`).
- **Factual Git-Evidence Reporting**: Standardized progress updates grounded exclusively in verified Git commits, build artifacts, and test logs (`client-comms/references/factual-reporting.md`).

## [5.9.0] - 2026-09-22

### Added

- **Agency Legal & Contract Standards (`ops:contracts`)**: Added production-ready SOW, NDA, and MSA contract drafting standards with explicit scope boundaries and change-order clauses (`ops/references/contracts.md`).
- **4-Section Executive Meeting Capture (`ops:meeting-notes`)**: Codified standardized meeting capture templates with automated action item extraction, deadlines, and direct owner attribution (`ops/references/meeting-notes.md`).

## [5.8.0] - 2026-09-22

### Added

- **Git Credential Exposure Audit Protocol (`git:exposure-audit`)**: Codified emergency remediation workflows for token exposures, git history purging with git-filter-repo, and pre-commit secret scanning hooks (`git/references/exposure-audit.md`).

## [5.7.0] - 2026-09-22

### Added

- **SEO & AI Answer Engine Optimization (`seo:aeo`)**: Added answer-first content density under headers, 18-token standalone quotability rules, and Citation Share of Voice (SoV) benchmarks for Perplexity, ChatGPT Search, Gemini, and Claude (`seo/references/aeo.md`).
- **Structured Semantic Markup**: Implemented JSON-LD schema generation standards for technical documentation, software products, and FAQs.

## [5.6.0] - 2026-09-22

### Added

- **Paid Ads Google & Meta Playbooks (`paidads`)**: Added campaign architecture playbooks for Google Search/PMax and Meta Ads (`paidads/references/google.md`, `paidads/references/meta.md`), including conversion pixel tracking, retargeting funnels, and budget pacing algorithms.

## [5.5.0] - 2026-09-22

### Added

- **SMM Creator Vetting Scorecard (`smm:creator-vetting`)**: Added 25-point creator vetting scorecard, engagement authenticity verification, and red-flag audit matrices (`smm/references/creator-vetting.md`).
- **Social Search AEO**: Optimized caption keyword density, hashtag taxonomy, and semantic hooks for social search discovery across TikTok, Instagram, and LinkedIn.

## [5.4.0] - 2026-09-22

### Added

- **Affiliate Reward Models & Referral Loops (`growth:affiliates`)**: Added affiliate reward tier structures, referral loop tracking, and viral coefficient calculations ($K = i \times c$) in `growth/references/affiliates-referrals.md`.
- **Product Hunt Launch Engine (`growth:launch`)**: Integrated hour-by-hour launch day playbooks, community engagement strategies, and initial upvote activation sequences.

## [5.3.0] - 2026-09-22

### Added

- **DevOps Cloudflare Edge & Zero Trust Tunnels (`devops:cloudflare`)**: Added Cloudflare Workers, Pages, Full (Strict) SSL encryption, and Zero Trust tunnel deployment procedures (`devops/references/cloudflare.md`).
- **Quick Tunnels**: Added `try.cloudflare.com` quick tunnel support for instant ephemeral testing of local web servers without opening firewall ports.

## [5.2.0] - 2026-09-22

### Added

- **Database Memory Calibration & Query Optimization (`database`)**: Added memory calibration formulas (`shared_buffers`, `work_mem`, `effective_cache_size`) for PostgreSQL and MySQL in `database/references/tuning.md`.
- **Consolidated Query Optimizer**: Merged standalone database-optimizer into `database:optimize` mode (`database/references/optimize.md`).

## [5.1.0] - 2026-09-22

### Internal Activity & System Consolidation (Pain → Feature → Solution)

#### 1. Three.js Micro-Skill Proliferation & Prompt Overlap
- **Pain**: The workspace accumulated 16 disparate Three.js micro-skills, causing trigger overlap, inflated context loading, and inconsistent WebGL practices across agency design tasks.
- **Feature**: Consolidated all 16 micro-skills into the canonical `animate:threejs` mode (`animate/references/threejs.md`) and registered explicit shader, physics, and post-processing patterns under `animate/SKILL.md`.
- **Solution**: The team safely archived and purged all 16 standalone Three.js directories into compressed tarballs, channeling all 3D canvas and WebGL orchestration through a single deterministic entry point.

#### 2. Accessibility Deficits & Inconsistent Web Compliance
- **Pain**: Audits revealed accessibility was treated as an afterthought without unified WCAG AA standards, resulting in keyboard navigation barriers, invisible focus outlines, and unhandled modal focus traps.
- **Feature**: Codified a complete WCAG 2.2 AA operating playbook into `webdev:accessibility` (`webdev/references/accessibility.md`) featuring semantic landmark hierarchies, `:focus-visible` styling patterns, keyboard trapping routines, ARIA design tokens, and Playwright axe test scripts.
- **Solution**: Embedded compliance checks directly into the web development lifecycle, providing engineers and agents with clear verification recipes before shipping client interfaces.

#### 3. Restricted Scope of Interface Refactoring
- **Pain**: The legacy `refactor-ui` skill only addressed styling and Tailwind classes, leaving architectural drift, backend code smells, unoptimized database queries, and multi-page inconsistencies unmanaged by a dedicated engine.
- **Feature**: Evolved `refactor-ui` into the universal `refactor` department skill (`refactor/SKILL.md`) with 7 specialized execution modes: `ui`, `code`, `architecture`, `perf`, `database`, `sweep`, and `polish`.
- **Solution**: Standardized full-stack refactoring under one unified command suite equipped with automated contrast audits, cyclomatic complexity reduction criteria, and zero-downtime database migration rules.

#### 4. Fragmented Client Brand Onboarding & Delegation Security
- **Pain**: Brand onboarding lacked a standardized operational harness, leading to scattered client intake briefs, ad-hoc credential sharing, misaligned design directives, and loose access revocation upon project completion.
- **Feature**: Formalized `brand` (`brand/SKILL.md`) as the 46th canonical agency department, introducing 8 operational modes (`intake`, `research`, `pipeline`, `accounts-access`, `brief`, `ecommerce`, `offboard`, `audit`) and an automated 50-point intake audit script (`brand/scripts/intake-audit.ts`).
- **Solution**: Delivered an end-to-end client lifecycle mechanism enforcing zero-leak access delegation, cross-department brief generation (design, webdev, content, paidads), and a mandatory 48-hour access revocation protocol.

#### 5. Workspace Clutter & Redundant Cluster D Skills
- **Pain**: Over 1,000 legacy and third-party skills cluttered global and local trees, diluting discovery relevance and consuming unnecessary disk and memory footprint.
- **Feature**: Harvested high-signal frameworks, playbooks, and templates from 52 Cluster D skills into the agency's primary departments:
  - **`ops`**: SOW/NDA/MSA contract drafting standards (`ops/references/contracts.md`) and 4-section meeting capture formats (`ops/references/meeting-notes.md`).
  - **`client-comms`**: P0–P3 inbox triage rubrics and nudge sequences (`client-comms/references/inbox-triage.md`).
  - **`growth`**: Affiliate tier reward models and referral loops (`growth/references/affiliates-referrals.md`).
  - **`smm`**: 25-point creator vetting scorecard and red-flag audits (`smm/references/creator-vetting.md`).
  - **`brand`**: 7-element customer persona framework (`brand/references/persona.md`) and starter guidelines template (`brand/templates/brand-guidelines-starter.md`).
  - **`content`**: High-CTR thumbnail prompt syntax (`content/references/thumbnails.md`), 12 editorial voice archetypes (`content/references/voice-archetypes.md`), and broadcast podcast audio engineering (`content/references/podcast.md`).
  - **`research`**: Competitor messaging grids and pricing tier analyses (`research/references/competitor-analysis.md`).
  - **`database`**: PostgreSQL/MySQL memory calibration formulas and index optimization (`database/references/tuning.md`, `database/references/optimize.md`).
  - **`webdev`**: Security headers, rate limiting, and EARS requirements extraction template (`webdev/references/security-headers.md`, `webdev/templates/specification-template.md`).
  - **`design`**: 15 slide deck structures (`design/references/slides.md`), W3C design tokens starter (`design/templates/design-tokens-starter.json`), and component UI kit architecture (`design/references/uikit.md`).
  - **`devops`**: Cloudflare Workers, Pages, and Zero Trust tunnels (`devops/references/cloudflare.md`).
  - **`git`**: Secret exposure audit procedures (`git/references/exposure-audit.md`).
- **Solution**: Safely pruned 1,080 redundant skills across workspace environments into compressed tarballs, bringing the overlap matrix to 1,080 pruned, 83 preserved unique properties, and 0 replace-with-muse remaining.

#### 6. Catalog Integrity & Zero-Leak Quality Enforcement
- **Pain**: High-velocity multi-skill refactoring created risks of unmonitored test failures, secret leaks, or catalog drift between `SKILL.md`, `skills.json`, and `llms.txt`.
- **Feature**: Expanded the automated test suite with simulation workflows (`tests/simulation-workflows.test.ts`), added strict byte-parity validation across registry files, and executed automated TruffleHog secret scans via Vibeguard Protocol.
- **Solution**: Locked in 100% test pass rate across 116 tests in 7 files with zero credential leaks, validating all 46 canonical skills for production readiness.

## [5.0.0] - 2026-09-21

### Added

- **Native Agent Taste Engine (`scripts/taste-engine.ts`)**: Autonomous, zero-third-party SaaS preference learning and behavioral habit extraction engine. Classifies recurring user steering across 5 taxonomy classes (Style, Architecture, Quality, Workflow, Communication), tracks recurrence count ($N \ge 2$), enforces configurable active atom cap (scalable up to 40+), performs real-time conflict detection, and automatically prunes stale atoms (>365 days).
- **Task Observation Hook (`scripts/hooks/taste-observer.sh`)**: 15th shell hook for real-time passive learning from conversation corrections and feedback with Vibeguard zero-leak sanitization.
- **DOX Engine 17 Modular Standards**: Upgraded template canon in `ai-ready/templates/.agents/standards/` to 17 modular standards (adding `boundary-governance.md`, `fintech-gateways.md`, `client-reporting.md`, `motion-diagrams.md`), with Turn Invariant #13 (Atomic PR Protocol) in `AGENTS.md` and `git-workflow.md`.
- **OpenAccountants Fintech Clearing & ITC Recovery**: Built-in multi-gateway transaction reconciliation engine (`accounts/scripts/reconcile-gateways.ts`) for Stripe, Razorpay, Cashfree, PayU, and Paytm with 18% GST ITC recovery and universal multi-currency ledger interoperability (QuickBooks, Xero, NetSuite, Zoho, OpenAccountants, plain-text accounting).
- **Agency Council Capabilities Playbooks**:
  - **Jasper (Creative Technologist)**: Dashmotion zero-JS moving SVG technical architecture diagrams (`animate/references/technical-diagrams.md`) and Agent Reach zero-cost social listening (`smm/references/social-intel.md`).
  - **Sol (Product Architect)**: Optim-Agent semantic DB parameter optimization (`database/references/tuning.md`) and Browser Relay authenticated session bridge (`automation/references/browser-relay.md`).
  - **Nexus (Technical Director)**: Odai 5-checkpoint mission-focused boundary governance (`code-review/references/boundary-governance.md`).
  - **Crew (Delivery Specialist)**: Ribao commit-verified factual progress reporting (`client-comms/references/factual-reporting.md`).
  - **Council Overall**: Global Invariant Atom Table telemetry (`updateagents/references/global-atoms.md`).
- **New skill `accounts` (#45)**: Agency and client financial operations engine — 6 modes (`invoicing`, `bookkeeping`, `client-pnl`, `cashflow`, `tax-compliance`, `audit`), complete playbooks, and companion metadata.
- **New skill `muse-security` (#44)**: Single source of truth for external security workflows — 6 modes (`cve`, `remediate`, `cloud-waf`, `sast`, `runtime`, `audit`), complete playbooks, and companion metadata.
- **`smm` Postiz Mode (#28)**: Added `postiz` multi-channel scheduled dispatch mode across 28+ networks via Postiz API/CLI (`smm/references/postiz.md`), remote media upload pipeline, dynamic integration discovery, and TikTok `DIRECT_POST` flags.
- **Enterprise & Growth Invariants Enriched**:
  - `database`: Vector search recipes, Qdrant SQ/PQ/BQ quantization trade-offs, and zero-downtime alias swap model migration in `database/references/vector-search.md`.
  - `seo`: Citlyze $Citation\,SoV$ algorithm, 4-quadrant gap triage, 6-platform tracking, and bot log analysis in `seo/references/aeo.md`.
  - `automation`: n8n execution syntax, webhook body scoping, and `$input.all()` Code node contracts in `automation/references/workflow.md`.
  - `qa-launch`: Cypress `[data-cy]` selector hierarchy, `cy.intercept()` network aliasing, zero arbitrary `cy.wait()`, and session auth caching in `qa-launch/references/functional.md`.
  - `devops`: Keyless cloud auth (OIDC Workload Identity for GCP/AWS), GKE Autopilot golden path, and FinOps lifecycle tiers in `devops/references/hosting.md`.
  - `incident-response`: Non-destructive automated diagnostic gathering protocol (`sosreport`, system telemetry) in `incident-response/references/triage.md`.
  - `code-review`: Simple-man zero-fluff review standards and Poka-Yoke unrepresentable state checks in `code-review/references/simplify.md`.
  - `webdev`: In-dev security prevention rules (tenant ID isolation, SSRF IP blocklist, Zod schema boundaries) in `webdev/references/backend.md`.
- **Simulation Test Suite**: Added `tests/simulation-workflows.test.ts` verifying all 44 skills, `muse-security` 6 modes, `smm postiz` dispatch, `database` quantization, and `seo aeo` calculations (68/68 tests passing across suite).
- **Cognitive & Quality Low-Hanging Enrichments**:
  - `content`: Added Aaron 8 Pre-Flight Auditor Gates (`CORE-EEAT`, `CITE`, `STAR`, `ROAS`, `SEND`, `RAMP`, `ECHO`, `TALE`) with 18-token self-contained rule and quantified result metric mandate in `content/references/copy.md`.
  - `gtm`: Added Gooseworks 4-Tier Fit-Intent Matrix & real-world intent signal harvesters (job posting deltas, stack shifts, funding rounds) in `gtm/references/score.md`.
  - `growth`: Added Viral Loop formula ($K = i \times c$) and Cycle Time ($ct$) acceleration model in `growth/references/referral.md`.
  - `code-review`: Added Isolated Fresh-Eyes Review Protocol (`context: fork`) and strict dependency bump review rules (1 bump per commit, lockfile diff review) in `code-review/references/triage-matrix.md`.
  - `git`: Added Section 9 Pre-PR Adversarial Grilling Checklist (Inversion / Catastrophic Failure, Blast Radius & Shared State, Async Race Conditions) in `git/references/issue-to-pr-discipline.md`.
  - `new-project`: Added Poka-Yoke architectural scaffolding contracts (branded IDs, discriminated union states) and Milestone Exclusion List ("What We Are NOT Building") in `new-project/SKILL.md`.
  - `humanize`: Expanded structural de-AI detection patterns P51–P60 (Somatic Cliches, Narrative Moralizing, Artificial Causal Tidiness, Sycophantic Openers, Hedging Stacks, Nominalization Bloat, Reasoning Trace Leakage, Em-Dash Saturation, Pseudo-Profundity, Venue Mismatch) in `humanize/references/patterns.md`.

## [4.4.2] - 2026-09-18

### Added

- **new-project grill-mode rhythm alternate**: Stage 1 picker (one-at-a-time default vs frontier-rounds grill-mode) — frontier rounds, Q/A format, facts/decisions split, anti-passivity + prototype hatch, confirmation gate, ops rules. Default untouched.

## [4.4.1] - 2026-09-18

### Added

- **code-review story-level arch axes (row 9)**: component reuse, domain consistency, data privacy, service architecture, infra delivery — appended to design-soundness pass. Lane-A shortlist fully resolved (12/13 already landed + this enrich).

## [4.4.0] - 2026-09-18

### Added

- **New skill `retain` (#43)**: post-delivery retention loop — check-in, value-note, QBR, review-ask, referral/rebuy, churn-watch modes.
- **webdev new modes (8→12)**: spec, implement, LOGIC-prototype, deploy (one-command ship + static-upload fallback + object-storage contract).
- **design new mode**: UI-prototype (clickable mock, locked/iterate/kill verdict).
- **Step 3b addy enriches**: capability map (coupling-router), assumptions + spec template (relay), CONSTRAINTS contract (code-review), context hierarchy (context-anchor), stack preamble + testing bar + adversarial critic (gauntlet-loop), deprecation + Hyrum's Law (webdev), gate order + flags (devops), rollout thresholds + DoD bar (qa-launch).
- **Step 3c marketingskills enriches**: Seven Sweeps + panel gates (content), SEO/GEO/pSEO/IA/ASO deltas, social atomization (smm), CRO + lifecycle mechanics (growth/analytics), revops + prospecting + PR/events/directories (gtm/ops), ads playbooks (paidads), seam-3 shared context template (ops).
- **Step 3d 16-repo enriches**: show-me/narrow-props (refactor-ui), rigor ladder + lang refs (code-review), scorer + validator (humanize), agent-loop scaffold (devops), hallmark rotation/stamp/wrapper (design), paired-judge + ratchet (gauntlet), CN specs + motion-cards (design/smm, paraphrased), video-delivery lane (animate), audit-gate + doctor/JSON (devops).

## [4.3.0] - 2026-09-18

### Added

- **Cross-supplier enrichments (vercel-labs, obra/superpowers, wshobson, mattpocock, addyosmani)** folded as enrich-only upgrades, zero new skills: `webdev` (prefixed rule oracle, composition patterns, metrics-first audit, python uv/packaging/async/perf path, test-authoring), `code-review` (TDD iron-law gate, root-cause rule, noise gate + weighed verdict, decay lens, design-soundness pass, finding shape, STRIDE→attack-tree→requirements→mitigation chain, Fowler smell fallback), `gauntlet-loop` (triage ratchet, fresh-worker + 5-round cap, sweep ladder, tech-debt sprint, second-model gate), `relay` (approval gate, packet schema, wayfinder decision map), `animate` (declarative layer + reduced-motion gate), `refactor-ui` (oracle gap-fill), `seo` (prose rules), `updatedocs` (sample hygiene), `pua` (red-capable debug discipline), `coach` (TDD seam gate), `updateagents` (glossary sparring + ADR 3-gate), `secretary` (tracer tickets + expand-contract), `devops` (SAST/FP-tuning, pipeline troubleshooting, burn-rate alerts), `ai-ready` (onboarding tour + layering pass), `mobile` (a11y checklist), `git` (clean-PR micro-step), `gtm` (metrics loop), `new-project` (interview discipline), `coupling-router` (sizing + checkpoints)

## [4.2.0] - 2026-09-17

### Added

- **60 tool-independent upgrade mechanisms** folded from skills-hub research into `code-review` (delegate, intended-vs-implemented, multi-reviewer, security-process, simplify, skill-bundle-scan, fixing-findings, receiving-feedback, security-controls, themes), `gauntlet-loop`, `qa-launch` (functional.md), `relay`, and `ai-ready` (advanced-audit-passes) reference passes

### Fixed

- `scripts/evidence-graph-builder.mjs` lint cleanups
- `skills.json` formatter sync
- `.gitignore` ruff cache entry

## [4.1.0] - 2026-09-16

### Added

- **Audit Mode (13 skills)**: database, git, smm, ops, gtm, animate, analytics, seo, qa-launch, content, pua, growth, mobile — each with `references/audit.md` + modes-table row; 5 companion skills got audit routing sections
- **Automation Infrastructure**: 14 shell hooks (`scripts/hooks/`) — session-close report archive, secret-scan pre-commit, worktree-lease check, registry sync, stale-frontmatter check, pre-push test gate, session-resume probe, dead-letter sweep, cache-pressure check, gauntlet closeout, context-switch snapshot, evidence-decision sync, audit-quick check
- **Lint + Type-Check**: biome (JS/TS), ruff (Python), tsc (TypeScript) — wired into CI as separate jobs
- **CI/CD Pipeline**: release workflow (`.github/workflows/release.yml`) — tag push → bun test → GitHub release (npm publish removed; npx skills add fetches from GitHub)
- **Security**: command-injection fix in extract-skill.ts (removed `shell:true`, added allowlist validator); gitleaks secret scan in CI
- **Evidence Ledger**: `.agents/context/evidence-ledger.md` — persistent decision/commitment/claim tracking with 4-tier confidence taxonomy
- **Session Report Archive**: `.agents/archive/reports/` — auto-archived via `gen-repo-report-on-close.sh` or startup safety net

### Fixed

- Command injection in `scripts/extract-skill.ts` — `spawnSync(shell:true)` → `spawnSync(cmd, args)` + `ALLOWED_TEST_CMD_PREFIXES` validator
- Secret scan stderr suppression — `2>/dev/null` → surfaced as `[hooks] SCAN ERROR` (fail-closed)
- Hardcoded paths in `sync_registry.py` and `gen-repo-report.py` — `ROOT` now resolves from `__file__`
- `isNaN` → `Number.isNaN` in extract-skill.ts
- Unused variable in extract-skill.ts (`promise` → `_promise`)
- README: version badge 3.1.0 → 4.0.0, "forty-one" → "40", fixed duplicate telegram row + #38/#39 numbering

### Infrastructure

- `biome.json`, `ruff.toml`, `tsconfig.json` added for lint/type-check
- `package.json` scripts: `lint`, `type-check` added
- `bun-types` installed for TypeScript checking
- GitHub Actions: lint + type-check + test + secret-scan jobs

## [4.0.1] - 2026-09-14

### Fixed

- Invocation UX frontmatter (`argument-hint`, `user-invocable`) on all 36 skills
- Conventions checklist + test pins (modes tables, default-stack lines, byte-parity)
- Modern-tool primacy sweep (modern-first with `|| legacy` fallback)
- Git skill modes upgrade (4 new references: history, issue-to-pr, troubleshooting, report-template)
- Review fixes from spec/code/frontend/design audit passes

## [4.0.0] - 2026-09-13

### Added

- **Agency Layer (14 new skills)**: 12 department head skills — strategy, creative, and delivery leadership each with a mode router that switches between solo-operator and full-agency behavior — plus **`qa-launch`** (#35) and **`client-comms`** (#36). UI-corpus and digital-marketing-pro mechanisms distilled tool-independently: no hard vendor dependencies. **OSS default stacks** and **solo-operator lines** across the whole agency layer. Full suite now 36 skills across 6 categories (registry, README, and `llms.txt` synced).

### Changed

- **`handoff` renamed to `relay`** — **breaking**: update any triggers or scripts that reference the old skill name. The `handoff` tag is kept as a keyword so existing discovery still works.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v3.1.0...v4.0.0

## [3.1.0] - 2026-09-11

### Added

- **Atomic Payload Website Builder (`new-project` v2.6.0)**: `--cms=atomic-payload` and `--preset=atomic-payload` provision the official pro-laico Atomic Payload template (Payload 3 + Next.js 16 + Tailwind, every `@pro-laico/*` plugin, MongoDB + Vercel Blob, pnpm, admin at `localhost:42100/admin`) as a fully isolated official scaffold — engine governance only, every companion selection skipped with a printed notice (same contract as Aria Builder); the official published template is extracted untouched via npm-pack of `@pro-laico/create-atomic-payload`, `.env.example` copied to `.env` and the upstream gitignore merged per the official CLI's own steps, with a ponytail offline fallback keeping isolation tests green. Doc-sync CMS charset extended to hyphenated values. Verified against the live official CLI (v0.5.0) and the official quick-start; placed as a website builder — commerce is added later via the Payload E-Commerce plugin.

### Fixed

- **evidence-ledger Registry Metadata (skills.json)**: the v3.0.0 release bumped `evidence-ledger` SKILL.md to v2.0.0 but left the registry with the old v1.x metadata — backfilled 7 tags (project-tracking, decisions, commitments, agency-workflow, context-switch, evidence-dashboard, staleness-detection), 6 suggested_skills (context-anchor, handoff, dead-letter, updateagents, coach, periodic-retreat), 2 aliases (project-evidence, evidence-tracker), and the `list_dir` tool; also fixed two unicode-encoding glitches in the `handoff` and `designscope` descriptions. (PR #85)
- **v3.0.0 Changelog Stamp Drift**: the release stamp left the v3.0.0 detail entries stranded under `[Unreleased]` (duplicating `[3.0.0]`'s Major Changes/Changed summaries) and omitted the v3.0.0 compare link; the `docs/CHANGELOG.md` mirror was missing the `[3.0.0]` section entirely. All repaired: details folded into `[3.0.0]` under Changed/Fixed, compare links added (`v2.7.0...v3.0.0` and `v3.0.0...v3.1.0`), mirror backfilled.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v3.0.0...v3.1.0

## [3.0.0] - 2026-09-10

### Major Changes

- **Agent-Independence Upgrade**: All skills now use `.agents/` as the universal agent-agnostic folder. Replaced `.claude/` path references with `.agents/` across ai-ready, dead-letter, refactor-ui, and handoff. Added `agent_independent: true` metadata to ai-ready. The `.agents/` folder is now documented as the standard location any AI coding agent can use — not Claude-specific.
- **Suite Version Bump to 3.0.0**: Major version increment reflecting the agent-independence architecture shift.

### Added

- **Suite Hardening Pass (5 skills, cross-pollination from the code-review corpus)**: mechanisms distilled from the 63-source review corpus landed where they fit best. **`gauntlet-loop` v1.2.0** — the Automated Gate gains a **quality-bar regression check** (suppressions added, tests skipped/deleted, assertions weakened, or thresholds edited down in the round's diff → round score 0.0: a build that passes because the bar was lowered is a regression, not a pass) and a **fail-closed eval check** (the proof suite must contain a test that CAN fail on the defect class the round claims to fix — a green run no test could have caught proves nothing; write the capable test and watch it fail on the pre-fix state first); `ITERATION_LEDGER` now records new-vs-fixed finding counts per round, and divergence (new findings outnumber fixed two rounds running) stops the loop with an escalation instead of burning the remaining budget. **`dead-letter` v1.5.0** — modularized: record template → [references/record-schema.md](skills/quality/muse-dead-letter/references/record-schema.md), status sweep → [references/sweep-protocol.md](skills/quality/muse-dead-letter/references/sweep-protocol.md) (SKILL.md down to 144 lines; sweep loads only the sweep protocol, capture loads only the schema), and the sweep gains a **findings ledger** (`.agents/artifacts/dead-letter-ledger.md`) that deduplicates recurring sweep verdicts, measures convergence across sweeps, and links clusters → repro packs → outcomes. **`secretary` v1.4.0** — Delegation Control Gates gain **Feedback Reception**: review feedback returning from delegations is verified against the code before implementation, each item classified implement / rebut (with evidence, never deference) / ask (one specific question), with investigation-before-application for auth/payments/migration items — performative agreement fails the gate. **`pua` v1.1.0** — modularized: 8 corporate flavor packs + situational auto-selector → [references/flavor-packs.md](skills/quality/muse-pua/references/flavor-packs.md) (SKILL.md 208 lines; core procedure starts without the persona layer). **`refactor-ui` v1.1.2** — audit/review/sweep report severity markers ship text + symbol with color as a redundant third channel, never color alone (applies to rendered HTML report artifacts too).
- **Modular Router & 3 New Modes (`code-review` v1.3.0)**: SKILL.md rebuilt as a token-minimal router — 7 modes now, each with an explicit load-map (references load only for their mode): `diff` (default, full 17-theme catalog), `hotfix` and `contract` (nothing extra), `audit` (+ conventions discovery: the project's own test runner/standards/error conventions define Axis A, then two-axis standards+spec side-by-side report), **`security`** (numbered SEC-01..10 control pass — injection, access control/IDOR, auth/session, crypto, SSRF, secrets, rate limiting, error disclosure, dependency/supply-chain — evidence-first findings with snippet + exploitability + remediation, and an explicit "no findings" statement per passed control), **`receive`** (feedback intake: verify before implementing, classify each item implement/rebut/ask, risk-gating for auth/payments/migrations, anti-sycophancy), **`fix`** (findings ledger → test-first fixes, one commit per finding, skip ledger for blind-risk items, re-review until convergence with bounded rounds). Theme catalog moved to [references/themes.md](skills/quality/muse-code-review/references/themes.md) with two new corpus-grounded triggers: **13.4 Quality-Bar Regression** (suppressions added, tests skipped/deleted, assertions weakened, thresholds edited down — a build that passes because the bar was lowered is a regression, not a pass; Reject) and **16.5 Half-Applied Refactor Debris** (old+new coexist, orphaned helpers, debug scaffolding; Request Changes). Report gains "What's Good" and "Open Questions" sections; new pitfalls (generic-convention preaching, over-loading). Distilled from a 63-source agent-skill code-review corpus (fetched 2026-09-10, `.agents/artifacts/code-review-research/`); cross-pollination map recorded for the rest of the suite.
- **Test-Spec Immutability Theme (`code-review` v1.2.0)**: new **Theme 17 under Level 5 (Verification Integrity)** — 4 triggers pinning the spec–test relationship in review: test weakened to match broken behavior (Reject), spec edit hidden inside a fix commit (Reject), unexplained test modification (Request Changes), snapshot regenerated blind (Request Changes). The principle is stated in the skill: the test defines correct behavior — fix the implementation to match the spec, never the reverse; a genuinely wrong spec is changed as a deliberate, separately-reviewable spec decision, not a hunk inside a bug fix. Frontmatter gains trigger `(6)` (diffs touching tests/specs/snapshots), `test-spec-immutability` tag, and new openclaw triggers (`review test changes`, `tests weakened to pass`); review-output checklist and verification list gain test-spec integrity items; new Pitfall (spec-weakening tolerance); worked finding added to the sample review. Also fixed two latent drift bugs in the same pass: mode table and Step 2 heading still said "15-theme" after Theme 16 existed (now 17), and the Step 2 intro said "three levels of triggers" with four levels present (now five). Sources: agent-skill-eval `fix-failing-tests` ("test files define the correct behavior... never the other way around") and flightplanner `fp-fix` ("NEVER modifies spec files — the spec is the source of truth") from the 248-source corpus; closes the review-time loop with dead-letter's repro-pack spec note (v1.3.0). Registry surfaces synced (skills.json, llms.txt, README #4, per-skill README).
- **Cluster Triage Sweep (`dead-letter` v1.4.0)**: `dead-letter status` upgraded from a flat listing to a three-pass root-cause triage — **inventory** (open records, retry counts, ages; a 2+-retry open record is itself flagged as a process defect), **clustering** by root cause with four cluster keys in priority order (same root cause, same dependency/producer, same precondition, same surface), and **one verdict per cluster**: systemic (one fix covers all members; they resume at Recovery Sequence step 4 after it lands — never per-record retries), coincidental (split; own Recovery Decisions), cascade (fix the producer first, members hold as `BLOCKED-CASCADE-<code>`), or escalate-cluster (one escalation with the cluster as evidence for clusters ≥3 or any member with ≥2 retries). Clustering is explicitly on root cause, not error-string similarity — identical stack traces can hide different causes (new pitfalls: string-match clustering, retry storm on systemic clusters). Report is inline ≤40 lines and closes with a sweep action line (fixes / retries authorized / escalations); a sweep that authorizes retries for a systemic cluster has failed its purpose. Source: dic-skills nightly triage from the 248-source corpus; pairs with the coupling-router's DAG skip policy (wave dependents route here as `SKIP`, and a systemic cluster explains them in one verdict).
- **Repro Test Pack Generator (`dead-letter` v1.3.0)**: at close-out (Recovery Sequence step 6), deterministic failures (`FAILED-LOGIC`, `FAILED-TOOL`, stable-trigger `BLOCKED-*`) convert into a repro pack at `.agents/artifacts/repro-<slug>-<timestamp>/` — exact numbered reproduction steps, preconditions (data/env/config/versions), expected-vs-actual assertion pair, and a minimal failing test observed red against the un-fixed code (unseen red is a claim, not evidence). Explicit skip cases (transient/environment-dependent failures, fix already shipped, no test runner or external-system dependency), a spec-immutability note (if behavior is actually correct, fix the spec — never weaken the test to match broken behavior), and a worked example ([sample-repro-pack.md](skills/quality/muse-dead-letter/examples/sample-repro-pack.md)) plus an updated sample record that shows a correctly-skipped pack. The capture that documents a failure becomes the regression test that prevents its recurrence; on recurrence, the pack is the parent record's evidence attachment. Registry surfaces synced (skills.json, llms.txt, README #15, per-skill README with full current record format).
- **Plan Hardening Pass (research-driven, 3 skills)**: upgrades distilled from a 248-source corpus of failure-handling, orchestration, and plan-evaluation agent skills (fetched and deduplicated in `.agents/artifacts/sde-research/`). **`coupling-router` v1.4.0** — the Plan-Evaluation Gate (v1.3.0) gains a **multi-perspective review** requirement for plans with ≥5 tasks: three review lenses in sequence (spec/devil's-advocate, coupling, failure — with per-wave recovery owner, dead-letter route, and dependent-skip policy); findings recorded against the plan, unresolved findings reject it, single-lens review only below 5 tasks. **`secretary` v1.3.0** — Delegation Control Gates gain **Wave Dispatch (DAG)**: same-wave independent tasks dispatch in parallel, a wave completes and validates before the next launches, and dependents on a failed parent are marked `SKIP` and routed to `dead-letter` (never dangling); new **Task Ledger** section (`.agents/secretary-tasks.json`, idempotent `next`/`set-status`/`verify` operations, verification receipts before `DONE`, state reconstructed from files + git history after context resets); new **Handoff Harvest** protocol with three tiers (standard post-phase, incremental delta-only, consolidation at session end — read ALL pending handoffs before saving any, deduplicate across them, then write once); Step 6 session handover now runs the consolidation harvest first; verification checklist extended (ledger receipts, no wave launched on an unresolved parent failure).
- **Recovery Hardening Pass (`dead-letter` v1.2.0)**: the Recovery Decision flow (v1.1.0) gains two mechanisms from the same corpus research — a **Recovery Sequence**: the ordered checklist (classify → decide → precondition → fix → verify-against-baseline → close) embedded in the record and marked step-by-step, making the record the single resume point for any retry (never an arbitrary step); and a **Baseline Reference**: path/commit/receipt of the last-known-good state, with the verification loop comparing retried output against it — a regression fails the round even when the exit code is clean. New pitfalls (improvised recovery order, clean-exit regression) and extended verification checks. Also fixed duplicated Verification-section lines left by v1.1.0.
- **Selection System (`skills.json` + `scripts/select-skills.ts`)**: the registry now carries three selection primitives — per-skill `scope` (`global`: agent-level, install once, works in any workspace — session continuity, orchestration, personal workflow, machine maintenance; `local`: per-project — docs, git lifecycle, review, design, audits), five top-level `categories[]` (core, context, quality, design, reflection), and named `selections{}` (`global`, `local`, `core`, `context`, `quality`, `design`, `reflect`, `minimal` — the smallest useful set: updatedocs, handoff, dead-letter, secretary). A zero-dependency Bun resolver (`bun scripts/select-skills.ts <selection> [--format names|install|json]`) turns a selection into the concrete skill list or copy-pasteable `npx skills add` commands; `list` prints the menu, unknown selections exit 2, and category ids, `all`, and individual skill names also resolve. Pinned by a hardening test (scope partition covers all 22 skills with no overlap, category selections are subsets, minimal resolves, unknown fails).

### Changed

- **Agent Independence Pass (7 skills)**: replaced `.claude/` path references with `.agents/` across `ai-ready`, `dead-letter`, `refactor-ui`, and `handoff` — the `.agents/` folder is now documented as the universal agent-agnostic location any AI coding agent can use, not Claude-specific. Added `agent_independent: true` metadata to `ai-ready` frontmatter. Updated `dead-letter` record paths in SKILL.md, README, and examples (`.claude/dead-letter-*` → `.agents/dead-letter-*`). Updated `refactor-ui` requirements text to say "any AI coding agent". Updated README handoff persistence path.
- **Skill Version Sync to GitHub**: synced `skills.json` versions to match GitHub main branch for `code-review` (1.3.0), `gauntlet-loop` (1.2.0), `coupling-router` (1.4.0), `secretary` (1.4.0), `dead-letter` (1.5.0), `refactor-ui` (1.1.2), `pua` (1.1.0) — no version jumps; all versions match or align with GitHub.

### Fixed

- **Lease Gate on Fresh Checkouts (`coupling-router`)**: every lease write path (`probe`-acquire, `hold` heartbeat refresh, stale takeover) now creates `.agents/artifacts/` recursively before writing — the directory is gitignored and absent on fresh checkouts, which broke the gate's first run on any new clone (caught by CI on `main` immediately after v2.7.0, fixed via hotfix PR #83, merged to `main` and back-merged to `dev` per lifecycle). Also merged Dependabot's `actions/checkout` v4→v7 bump (#82), the SHA-mutation mitigation accepted by the security audit's F3.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v2.7.0...v3.0.0

## [2.7.0] - 2026-09-10

### Added

- **animate Skill (#22, v1.0.0)**: web UI motion & animation as a router + build sequence — should-it-animate frequency gate (keyboard/100×-daily = never), named-purpose gate, cheapest-tool library ladder (CSS transition/`@starting-style`/animation → WAAPI → Motion; GSAP, native mobile, and other heavy libraries explicit-ask-only; existing project libraries and `--ease-*`/`--duration-*` tokens win first), `transform`/`opacity`-only properties, canonical easing/duration tables (sub-300ms UI), interruption/exit rules, and reduced-motion + pointer gating shipping by default. Five modes routed on the verb (build/review/improve/audit/find — only build edits code), nine segregated per-domain references, full hermes/openclaw metadata, and worked micro-interaction example. Recovered from a session that died mid-registration; recovered hunks completed the registrar step (skills.json P22 with sequential priorities 1..22, llms.txt, root README 21→22 everywhere, 22-skill test ordering).
- **Executable Lease Gate (`coupling-router` v1.2.1)**: the tested lease decision logic ships as a zero-dependency Bun script — `scripts/worktree-lease.ts probe|hold|release` — so the Step 0 gate is one command with CI-friendly exit codes (0 = clear to mutate, 1 = defer on a fresh foreign lease) instead of re-derived judgment. Verified against all six protocol scenarios (absent/acquire, fresh/defer, stale/takeover, takeover-line append, heartbeat refresh, release).

- **Review Depth Modes (`code-review` v1.1.0)**: four review depths routed on blast radius instead of one-size-fits-all — `diff` (default; full 15-theme adversarial review), `hotfix` (single-hunk changes; correctness + surgical-diff + evidence only, architectural themes skipped by design), `audit` (whole-module cross-file invariant pass), `contract` (API/ABI stability only). Severity calibration baseline and REASON→ACT protocol untouched.
- **Suite-Wide Orchestration Metadata (11 skills, patch bumps)**: every skill whose execution has genuinely meaningful sequencing now declares `skill_orchestration` (pre / post / optional) in its frontmatter, following the per-command pattern `evidence-ledger` v2.0.0 established — `designscope` → `refactor-ui` → `code-review` → `git` chains, `context-anchor` parking before `audit`/`handoff`, `secretary` after high-stakes routing, `dead-letter` on failure paths. Skills with no meaningful neighbors got nothing (no filler): `animate`, `clean-system-cache`, `coach`, `dead-letter`, `humanize`, `new-project`, `periodic-retreat`, `pua`, `secretary`, `updateagents`. Hermes/openclaw metadata verified complete across all 22 skills. Registry versions synced to frontmatter with zero drift.
- **Lease-Aware Dispatch & Entry (`handoff` v2.2.0)**: Mode B dispatches whose Target Scope includes git mutations embed the worktree-lease instruction (worker probes `.agents/artifacts/WORKTREE-LEASE.md` via `coupling-router`'s gate before its first mutation; overlapping-scope workers never dispatched to one checkout); Mode C workspace entry respects an active lease (≤5-line resumption block notes the other session; entrant takes a separate worktree or stays read-only); neighboring-boundary section and verification checklist updated. `handoff` v2.1.0's ambient autorun (probe on every entry, passive writes at checkpoints/decisions/incomplete turn-ends) is unchanged — this adds lease awareness on top.
- **Shared-Worktree Lease (`coupling-router` v1.2.0)**: a mutual-exclusion protocol for the failure mode this repo actually hit — two independent agent sessions sharing one git checkout, where a branch switch or stash pop orphans the other session's uncommitted work. Before any git mutation, sessions probe `.agents/artifacts/WORKTREE-LEASE.md` (≤20-line claim ticket: owner, branch, heartbeat, declared write scope, stash/backup notes): absent → acquire; fresh heartbeat (≤30 min) → take a separate `git worktree add` directory, stay read-only, or wait — never mutate shared git state; stale heartbeat → takeover with foreign-WIP preservation. Holder duties codify the collision-avoidance rules learned in the #73 repair: stage explicit paths only, never pop a stash you did not create, re-diff shared surfaces (`skills.json`, `llms.txt`, README, CHANGELOG) hunk-by-hunk before staging, refresh the heartbeat at milestones. Session close releases the lease with a residual-state note folded into `HANDOFF.md`. Collisions that slip through get a five-step repair ladder (assess → backup foreign WIP → rebuild on a feature branch with explicit paths → `push --force-with-lease` → restore), replacing improvisation with procedure. Full contract: [worktree-lease-protocol.md](skills/context/muse-coupling-router/references/worktree-lease-protocol.md).
- **Persistent Evidence Tracking (`evidence-ledger` v2.0.0)**: reworked from a one-shot claim auditor into a persistent per-project evidence system for multi-client agency workflows — an append-only `evidence-ledger.md` per project in `.agents/context/` tracking four entry categories (DECISION with options considered and evidence trail, COMMITMENT with deadline and delivery proof, CLAIM with verification receipts, STATUS with blocker tracking), a nine-state status lifecycle (`ACTIVE`/`VERIFIED`/`FULFILLED`/`PROMISED`/`OVERDUE`/`STALE`/`SUPERSEDED`/`QUARANTINED`/`REDACTED`), and six `/evidence` commands: `onboard` (mines `.agents/context/` files into a starter ledger with `[IMPORTED]` provenance), `status` (regenerated dashboard, health score, staleness sweep), `decide` (decision records with secretary gating on high-stakes), `commit` (client promises auto-flagged `OVERDUE`), `audit` (the original v1.x claim verification gate, now feeding the ledger and triaging quarantine via `dead-letter`), and `brief` (context-switch briefing with `context-anchor` parking and `handoff` dispatch). Ships a canonical entry schema ([evidence-entry-schema.md](skills/context/muse-evidence-ledger/references/evidence-entry-schema.md)), automatic staleness rules ([staleness-rules.md](skills/context/muse-evidence-ledger/references/staleness-rules.md)), a full skill-orchestration map ([skill-orchestration.md](skills/context/muse-evidence-ledger/references/skill-orchestration.md)), and worked ledger + brief examples.
- **Artifacts Rule Codified in the DOX Engine (ai-ready v1.3.0, updatedocs v2.2.0, new-project v2.5.0)**: research corpora, planning docs, and working notes now have a declared home — `.agents/artifacts/<topic>/` — enforced across all four DOX layers instead of relying on convention inference. The scaffold deploys a contract stub (`ai-ready/templates/.agents/artifacts/README.md`: subfolder-per-topic, dated report files, method headers on research receipts, promotion path artifact → distilled finding → `decisions.md`/`.agents/context/`, local-only and disposable at project close); both AGENTS.md routers state the rule (repo router gains an artifacts line; the 50-line template amends Invariant 8 without breaching the rail); `ai-ready` audits it as **asset 13** (artifacts are contained + zero research litter in the tracked tree), lifting the suite to 13/13; and `updatedocs` classifies `.agents/artifacts/**` as **`DO NOT TOUCH`** — session-owned working state, mirroring the `.memory/` no-touch boundary.
- **Mode-Router UI Engine (`refactor-ui` v1.1.0)**: six quick-reference modes — `review` (default; verdict + severity table, no edits), `audit` (scripted anti-pattern + WCAG 2.2 AA scan, scored Block/Approve report artifact), `improve` (the 5-step refactor), `sweep` (multi-page consistency matrix with batched fixes), `tokens` (extract-and-centralize; pixels don't move), and `polish` (launch-readiness drift triage) — each a scoped contract in `references/` (routed via `SKILL.md`) so agents load only what the running mode needs.
- **Modern-Techniques Layer (`refactor-ui` v1.1.0)**: [modern-techniques.md](skills/design/muse-refactor/references/modern-techniques.md) distills a 127-source agent-skill corpus (deduplicated, boilerplate-stripped, deep-read) into rules composing with the baseline heuristics — concentric radius law (`inner = outer − padding`), 2× grouping ratio (space before surfaces before lines), container-query doctrine (components adapt to their container; logical properties; safe areas; 200% zoom), modern typography mechanics (60–75ch measure, line-height by role, size-specific tracking, tabular-nums, 16px mobile inputs, weight floors), named z-scale tokens, dark-mode surface ladder, light/dark theme parity, and the static-cue rule that routes all motion choreography to the `animate` skill.
- **Proof-Gated Findings & Honest Verification (`refactor-ui` v1.1.0)**: a finding requires Contract (binding rule) + Runtime (reaches the rendered surface) + Correction (one deterministic change); report format is a severity table (Severity/Location/Before/After/Why, one row per root cause across every location), verdict is **Block** when any HIGH or WCAG 2.2 AA text failure remains, and every check not actually run is declared `Not verified`.
- **Zero-Dependency Bun Tooling (`refactor-ui` v1.1.0)**: ported the Python scripts to TypeScript — [audit-ui.ts](skills/design/muse-refactor/scripts/audit-ui.ts) (anti-pattern scanner, now also catching raw z-index values and `outline-none` without focus alternatives, with JSX-style `boxShadow`/`outline` handling and CI-ready exit codes) and [check-contrast.ts](skills/design/muse-refactor/scripts/check-contrast.ts) (WCAG contrast with AA/AAA and large-text/UI thresholds); both verified against positive and negative fixtures; [public README](skills/design/muse-refactor/README.md) rewritten for first-contact users (install → mode table → scripts → workflow → companion skills), plus a worked audit-mode report example.
- **Workstream Parking & Layering (`context-anchor` v1.1.0)**: anchors gain agency-scale operations — named client-workstream anchors (`.agents/anchors/<slug>.md`) with park / switch / list operations (`/park`, `/switch-task`), a consume protocol on resume (≤3-line re-entry block plus a branch+timestamp freshness gate), `workstream:`/`branch:`/`Client:`-codename headers with `resume by:` clauses, and a client-confidentiality guard (codenames under NDA, zero secrets, archive-or-wipe at project close). Includes the normative [layering protocol](skills/context/muse-context-anchor/references/layering-protocol.md) with `handoff` v2.1.0: anchors are the intra-session focus layer and fold into `HANDOFF.md` at session close; workspace entry reads `HANDOFF.md`, never a stale anchor — resolving the two-state-file overlap between the skills.
- **CI Gate & Complete Scaffold (`ai-ready` v1.2.0)**: `--fail-under N` exits `1` when the verified score falls below `N` for use as a merge gate; `--scaffold` now fills the gaps it always claimed to close — `.mcp.json` (least-privilege template), an `llms.txt` discovery skeleton, the `.github/` bundle (`dependabot.yml`, bug/feature issue templates, anti-slop PR template), and `.env.example` — never overwriting existing files, with an asset-aware tip distinguishing scaffolding-owned assets from team-authored ones (CI pipeline, changelog, contributing, durable docs).
- **GitHub Template Bundle (`ai-ready` v1.2.0)**: new `templates/github/` (dependabot, issue forms, PR template) plus `templates/env.example`, `templates/mcp.json.template`, and `templates/llms.txt` powering the expanded scaffold.
- **Self-Application (`ai-ready` v1.2.0 dogfood)**: ran the new scaffold on muse-skills itself — deployed `.mcp.json`, `.env.example`, and the `.github/` bundle (21 existing files preserved, zero clobber), and authored the repository's first CI pipeline (`.github/workflows/ci.yml` running `bun test` on PRs and pushes to `dev`/`main`); trimmed `AGENTS.md` from 102 to 41 lines as a lean DOX rail, relocating the full Git workflow & SemVer release lifecycle to `CONTRIBUTING.md`; the repository now passes its own Stage-0 Fast-Skip gate at 12/12.
- **Ambient Continuity (`handoff` v2.1.0)**: a third operating mode that makes continuation the default — a ≤30-line `.agents/artifacts/HANDOFF.md` live-state file (fixed name, overwritten on every real state change) written passively at checkpoints, decisions, incomplete turn-ends, and ending signals, and probed on every workspace entry so any new conversation or agent resumes prior work with no explicit handoff request.
- **State-Source Ladder (`handoff` v2.1.0)**: cold-start resolution order for prior state — live file → memory recall → `.agents/context/` project context → git forensics (with a mandatory write-back of HANDOFF.md after reconstruction) → honest cold-start declaration — plus hard token budgets (one-command entry probe, ≤5-line resumption block, on-demand detail).
- **Memory Hooks (`handoff` v2.1.0)**: durable decisions pushed through the runtime's memory-write tool API on dispatch/full flush and recall filtered to directory boundaries on entry; `.memory/**` remains untouched by hand (owned by `musememory`), with `updateagents` as the durable-truth fallback.
- **Ambient Contract References (`handoff` v2.1.0)**: new [Ambient Continuity & Live Handoff File Contract](skills/context/muse-relay/references/ambient-handoff.md) (file schema, freshness rules, write triggers, memory protocol), a git-forensics recipe in the [resumption protocol](skills/context/muse-relay/references/resumption-protocol.md), and a [sample live HANDOFF file](skills/context/muse-relay/examples/sample-live-handoff.md) example.
- **External Dogfood Runbook (docs/DOGFOOD.md)**: a ~45-minute runbook exercising the multi-project story this repo cannot test on itself — `new-project`/`ai-ready` scaffold, cross-session continuity (`handoff` ambient resume, including a deliberate kill test), `context-anchor` workstream parking across clients, `evidence-ledger` decision tracking, and a shared-checkout two-session lease scenario — with a per-phase verification table and an evidence-file reporting protocol for rough edges.
- **Drift & Lease Hardening Pins (tests/hardening.test.ts)**: five new invariant pins that make previously ad-hoc checks permanent — skills.json↔SKILL.md frontmatter version parity, frontmatter description parity (the class that drifted on `new-project` and 4 others), llms.txt description parity, executable lease-gate behavior (acquire/defer/takeover/refresh/release), and CI least-privilege permissions. The pins immediately caught and fixed 6 real drifts on landing.
- **Generated-Secret Hygiene (new-project)**: scaffolded projects' `.env` secrets (`JWT_SECRET`, `COOKIE_SECRET`, `PAYLOAD_SECRET`, `BETTER_AUTH_SECRET`, `CMS_ENCRYPTION_KEY`, EMDASH key) are now generated per-project with `crypto.randomBytes` at scaffold time instead of shipping predictable static literals — the security audit's F1 finding, pinned by test so the class cannot regress.

### Changed

- **Remediation Loop & Skill Routing (`audit` v1.1.0)**: upgraded the knowledge-hygiene audit from a findings-only scan to a closed loop — a 7-step pipeline with operating modes (Quick / Standard / Deep), a per-step progress reporting protocol, severity-routed remediation action classes (`AUTO-REPAIR` / `PROPOSE-DIFF` / `REPORT-ONLY` / `DEFER-ROUTE`), a re-verification delta table with explicit certification, and a companion-skill routing table (`updatedocs`, `updateagents`, `evidence-ledger`, `dead-letter`, `ai-ready`, `coach`, `periodic-retreat`) with fallbacks for absent companions.
- **Remediation Boundaries (`audit` v1.1.0)**: secret findings are now `PROPOSE-DIFF` plus a rotation recommendation instead of silent auto-masking; governance and historical documents receive findings, not edits; added the [Remediation Matrix & Routing Boundaries](skills/quality/muse-audit/references/remediation-matrix.md) reference and four remediation boundary rules in [Knowledge Hygiene Rules](skills/quality/muse-audit/references/hygiene-rules.md).
- **Artifact Standardization (`audit` v1.1.0)**: renamed the report artifact to `brain-audit-report.md` everywhere (the name the skill description always promised), added a persistent Deep-mode progress log in `.agents/artifacts/`, and rewrote the worked [sample report](skills/quality/muse-audit/examples/sample-audit-report.md) with step ledger, delta table, and condensed Quick-mode form.
- **CI Least-Privilege (security audit F2)**: `.github/workflows/ci.yml` pins an explicit workflow-level `permissions: contents: read` block instead of inheriting default token permissions. F3 (SHA-pinning actions) reviewed and accepted as within this repo's threat model; documented in the audit report.
- **Lease Wire-Up in In-Repo Dispatch (`coupling-router`)**: generated routing plans now emit a step-0 lease-probe instruction for git-mutating workers (`bun <suite>/scripts/worktree-lease.ts probe`), closing the gap between the protocol reference and the skill's own DAG output.

### Fixed

- **Asset Threshold Parity (`ai-ready` v1.2.0)**: the `AGENTS.md` router limit is now a single source of truth (`<50` lines) across the engine (`ai-ready.ts`), SKILL.md, and the Fast-Skip protocol — previously the script tested `≤60` while docs said `<50`; Stage-0 gate bash also dropped deprecated `[ x -o y ]` syntax and added the `.env.example` check.
- **Asset Detection Breadth (`ai-ready` v1.2.0)**: Asset 3 (Tool / MCP Config) now accepts `.claude/` and `.cursor/` alongside `.mcp.json` and `.gemini/` in the engine, the Stage-0 gate, and the 12-asset matrix, instead of scoring modern agent setups as absent.
- **Secret-Hygiene Check Completeness (`ai-ready` v1.2.0)**: Asset 12 now actually verifies `.env.example` exists (as the matrix always required) instead of checking only the `.gitignore` guard.
- **Handoff Version & Artifact Parity**: `skills.json` tracked `handoff` at 1.0.0 while SKILL.md was at 2.x; synced to 2.1.0, and the sample packet's dead-letter path moved from a `.claude/` route to the suite-standard `.agents/artifacts/` convention. Root README structure tree for `handoff/` now lists its `references/` and `examples/` files.
- **Doc-Sync Drift Sweep (updatedocs Sprint mode)**: README version badge 2.4.1→2.6.0, AGENTS.md skill count 21→22, `docs/ARCHITECTURE.md` tree (animate entry, expanded tests/ block), and `docs/CHANGELOG.md` mirror backfilled with the released 2.5.0/2.5.1/2.6.0 sections.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v2.6.0...v2.7.0

## [2.6.0] - 2026-09-08

### Added

- **Mode-Gated Pipeline (`updatedocs`)**: the 20-step synchronization pipeline is now gated by operating mode (Quick / Change / Release / Sprint / Full) selected at Step 1, with evidence-based mid-run escalation (Quick → Change) when a change touches a public contract and no silent de-escalation.
- **Mode-Scaled Reporting (`updatedocs`)**: Quick mode now emits a condensed single-document report while Change / Release / Sprint / Full emit the full governance report; worked examples for both formats live in `updatedocs/examples/sample-sync-report.md`.
- **Permission Levels (`updatedocs`)**: added `GOVERNED` (agent-context documents owned by `updateagents` — analyze and report only) and `HISTORICAL` (immutable released records) permission levels, plus an explicit ownership-class → permission-level mapping.

### Changed

- **Step-20 Audit Scoping (`updatedocs`)**: the 14-point pre-ship audit now runs per modified document; Quick mode audits only the documents actually edited.
- **Forge-Neutral Changelog URLs (`updatedocs`)**: PR attribution links and Full Changelog compare URLs now derive from the repository's canonical `origin` remote instead of a hardcoded host, with omit-rather-than-fabricate guidance for forges without native compare URLs.
- **Conditional Session Logs (`updatedocs`)**: the SESSION LOG document class now appends verified entries only when a project explicitly maintains a change ledger; otherwise it is left untouched.
- **Companion Handoff Fallbacks (`updatedocs`)**: `updateagents` and `musememory` handoffs now state the fallback when the companion is absent — `musememory` is a runtime system, not a suite skill, so durable findings are reported in the output instead of written to `.memory/`.
- **Branding Neutralization (`updatedocs`)**: removed the "Vibeguard" name from the secret-scan protocol and audit checklist entries.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v2.5.1...v2.6.0

## [2.5.1] - 2026-09-08

### Changed

- **Official CMS Setup References (`new-project`)**: rewrote the post-scaffold setup references to follow each vendor's official quick start (Tina via `create-tina-app`, Keystatic via `npm create @keystatic@latest`, Emdash setup wizard with passkey registration, Decap, Keystone, Sanity, Strapi, Medusa `create-medusa-app`, Vendure, Payload, Neon, and Supabase), removed the never-implemented `sitepins` preset and `pagescms` CMS from docs and the flag contract, and corrected the stale `--preset=edge` composition (Emdash, not SitePins).

### Fixed

- **Puck Package Migration (`new-project`)**: renamed the visual builder dependency and all generated imports from `@measured/puck` to the official `@puckeditor/core` scope (`^0.23.0`), and the provisioner now prints the official setup procedure for `tina`/`decap`/`keystone`/`sanity`/`strapi` selections instead of silently no-op.
- **Client-Intake Parity (`new-project`)**: README no longer claims `Intake/`/`Onboarding/` mirrors or an engine-generated `start-here.md` — the engine writes one canonical `Client-Intake/00-Intake-Brief.md` and the AI agent produces the docs after intake.
- **DOX Governance Container**: repo `.agents/` container retrofitted to the 9-folder Progressive Disclosure DOX architecture with the 13 modular standards synced from the `ai-ready` template canon; `AGENTS.md` converted to the lean DOX rail with project identity restored.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v2.5.0...v2.5.1

## [2.5.0] - 2026-09-07

### Added

- **Client-Intake Suite (`new-project`)** ([#61](https://github.com/harshsinghmp/muse-skills/pull/61)): 4-pillar brand and client intake suite (`01-Brand`, `02-Business`, `03-Offerings`, `04-Technical-Intake`) generated into every new project, with an empathetic `start-here.md` developer handbook.
- **No-Cache Upstream Sync** ([#60](https://github.com/harshsinghmp/muse-skills/pull/60)): `--no-cache` fetch mode for the brand guardian onboarding flow.
- **Aria Builder Engine Platform** ([#58](https://github.com/harshsinghmp/muse-skills/pull/58)): complete Vue visual block studio provisioning with server actions and `/admin` routing.

### Changed

- **Client-Intake Folder Naming** ([#65](https://github.com/harshsinghmp/muse-skills/pull/65)): The intake gate now writes to `Client-Intake/` as the canonical primary folder and mirrors the full suite to `Intake/` and `Onboarding/` for backward compatibility. Legacy `03-Menu` duplicate dropped; `03-Offerings` is canonical.
- **Fluid Token Architecture** ([#65](https://github.com/harshsinghmp/muse-skills/pull/65)): spacing and sizing tokens resolve through semantic `--space-*` clamp() sources instead of duplicated values, keeping generated CSS free of `px` in all fluid contexts (viewport ranges expressed in `rem`).
- **37 OKLCH Palettes & Simplified Setup** ([#64](https://github.com/harshsinghmp/muse-skills/pull/64)): progressive 5-step decision pipeline, 37 official OKLCH palettes from oklch.fyi, project-scoped `oklch-skill` provisioning, and simplified Astro/HTML/Next.js variant selection.

### Fixed

- **Emdash Astro Integration** ([#63](https://github.com/harshsinghmp/muse-skills/pull/63)): configured the official Emdash Astro integration in the edge CMS provisioning path.

**Full Changelog**: https://github.com/harshsinghmp/muse-skills/compare/v2.4.1...v2.5.0
