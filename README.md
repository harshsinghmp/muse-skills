<div align="center">

<img src="assets/banner.svg" alt="Muse Skills — 46 production-grade agent departments" width="100%" />

# 🏛️ Muse Skills

**Production-grade skills for AI coding agents. Turn any coding assistant into an autonomous senior engineering team and full-service digital agency with persistent context, automated verification gates, and zero external dependencies.**

[![License: Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg?style=for-the-badge)](LICENSE)
[![Version](https://img.shields.io/badge/Version-11.2.0-blue.svg?style=for-the-badge)](https://github.com/harshsinghmp/muse-skills/releases)
[![Skills Count](https://img.shields.io/badge/Skills-46%20Available-purple.svg?style=for-the-badge)](#-complete-skill-catalog)
[![Tests Passing](https://img.shields.io/badge/Tests-CI%20Green%20Required-brightgreen.svg?style=for-the-badge)](.github/workflows/ci.yml)
[![Runtime Compatibility](https://img.shields.io/badge/Compatible%20With-OpenCode%20%7C%20Antigravity%20%7C%20Cursor%20%7C%20Windsurf%20%7C%20Claude%20Code%20%7C%20Hermes%20%7C%20OpenClaw-orange.svg?style=for-the-badge)](#-runtime-compatibility)

</div>

```bash
# ⚡ Option A: Quick Install (Agent Natural Language Discovery)
npx skills add harshsinghmp/muse-skills

# 🚀 Option B: Instant Remote Setup (46 Skills + 472 Slash Commands Per Harness — No Clone Needed)
curl -fsSL https://raw.githubusercontent.com/harshsinghmp/muse-skills/v11.2.0/scripts/install.sh | bash

# 🛠️ Option C: Manual Setup (From Source)
git clone https://github.com/harshsinghmp/muse-skills.git && cd muse-skills && bun run setup
```

---

## 🆕 What's New

- **GBP mode separation, city-pages playbook, X algorithm weights & 4:5 monograph starter** (v11.2.0): splits Google Business Profile operations into dedicated `muse-seo:gbp` (15 modes total, 472 slash commands per harness, curated routing signals `205/416`), upgrades `muse-seo:local` with the Service × City matrix, 6-point doorway test, templates, and schema updates, cross-references `muse-seo:gbp` from `muse-smm:community`, updates `muse-smm` with Dec 2026 X algorithm weights and a Playwright `4:5` Editorial Monograph starter (`render-monograph.ts`), adds the Print Monograph archetype to `muse-design:socials`, and adds the Temporal Data-Race short-form archetype to `muse-content:video`; 1,325 automated tests across 112 files. See [`RELEASE_NOTES.md`](RELEASE_NOTES.md) for the full v11.2.0 notes.
- **Copywriting playbooks and six skill upgrades** (v11.1.0): six atomic skill upgrades add conversion copywriting across nine `muse-content` modes, sophistication framing and ad landing-page minimalism for `muse-growth`, X hooks/formats/diagnostics for `muse-smm`, a blind skeptical `BUYER` critic for `muse-gauntlet-loop`, `NEEDS INFO` grounding and XML Socratic prompts for `muse-automation`, and a 6-part Meta ad script architecture for `muse-paidads`; includes a prompt-craft scope clarification and refreshed docs ledger; 1,318 automated tests across 109 files. See [`RELEASE_NOTES.md`](RELEASE_NOTES.md) for the full v11.1.0 notes.
- **Prompt-craft review hardening** (v11.0.3): `muse-design` now validates prompt titles/headings, scans all free-text prompt sections for placeholders and unsafe directives, hardens negation-scope handling against control-verb/connector/separator bypasses while preserving guardrails, and escapes goal metadata in Markdown reports; independently security-reviewed with final PASS; 1,306 automated tests across 103 files. See [`RELEASE_NOTES.md`](RELEASE_NOTES.md) for the full v11.0.3 notes.
- **Portable doctor foreign-skill fix and SEO reference refresh** (v11.0.2): portable doctor now ignores unrelated skills sharing the skills directory (such as `find-skills`) instead of reporting false missing commands; refreshed the `muse-seo` upstream reference lock after review; bumped `action-gh-release` to 3.1.1; 1,303 automated tests across 103 files. See [`RELEASE_NOTES.md`](RELEASE_NOTES.md) for the full v11.0.2 notes.
- **Installer Node fallback repaired** (v11.0.1): the remote installer now runs cleanly under Node + pinned `tsx` (removed Bun-only `import.meta.dir`/`__dirname`/`Bun.*` APIs from setup and doctor paths), discovers Bun at common install locations before the Node fallback, and ships regression tests for the fallback contract; 1,302 automated tests across 103 files. See [`RELEASE_NOTES.md`](RELEASE_NOTES.md) for the full v11.0.1 notes.
- **Semantic category paths and shorter skill names** (v11.0.0): shortened category folders and labels (`agency`, `core`, `context`, `quality`, `design`, `reflection`), moved `muse-design` into the Design category, normalized every skill heading and README title to its registered `muse-*` name, renamed dated references to `web-standards.md` and `design-critic.md`, updated every repository path and generated surface, and removed obsolete historical snapshots; 1,300 automated tests across 102 files. See [`RELEASE_NOTES.md`](RELEASE_NOTES.md) for the full v11.0.0 notes.
- **Modern design companions, visual QA runner, and co-design routing** (v10.6.0): `muse-design` 2.13.0 adds five section-addressed references (`color-tokens`, `responsive-css`, `semantics-accessibility`, `motion-performance`, `visual-qa`), extends the 2027 web standard with 4K/5K emulation and modern platform rules, corrects OKLCH contrast/APCA/scrollbar guidance, and introduces `scripts/visual-qa-runner.ts` for Playwright/playwright-core viewport captures, PNG pixel diffs, desktop baseline approval, system Chrome/Chromium/Edge scanning, and automatic Playwright Chromium fallback. `muse-content` and `muse-animate` are documented as co-design partners; 1,300 automated tests across 102 files. See [`RELEASE_NOTES.md`](RELEASE_NOTES.md) for the full v10.6.0 notes.
- **Contract-first design system and Stage 5 hardening** (v10.5.0): `muse-design` 2.12.0 adds a persistent design contract with offline validation, diff, and Tailwind/DTCG export; read-only source extraction from local CSS, HTML snapshots, DTCG JSON, and CSS-variable captures; a contract-grounded prompt compiler and targeted-edit gate; tell-scan and kept audit reports; logo geometry, slide, motion, and media checks; and 26 Stage 5 correctness and safety fixes across `muse-design` and `muse-animate`. `muse-webdev`, `muse-refactor`, `muse-qa-launch`, `muse-new-project`, and `muse-content` now consume or seed the design contract, with 1,288 automated tests across 101 files. See [`RELEASE_NOTES.md`](RELEASE_NOTES.md) for the full v10.5.0 notes.
- **Routing gates that admit uncertainty** (v8.6.0): near-tie departments are reported instead of guessed, two fast-path rules were narrowed to match intent rather than vocabulary (Expo no longer routes to the generic mobile mode), installers resolve the latest release by default, and a release workflow bug can now be repaired without moving a published tag.
- **Routing gates you can audit** (v8.5.0): the routing matrix runs as its own CI job and the README publishes every measured distribution — the 65% tuned row beside the blind sets at 2.5–7.5% — plus the real coverage split (134 of 406 modes carry a curated signal, 272 are name/description only). A sixth blind set (v9) is gated at its honest score, and the landing gate no longer counts its own earlier runs.
- **v8.4.2 release hygiene** (v8.4.2): dependency and docs-ledger gates, a weekly dependency-refresh tracker, a fully backfilled agent watermark, and a 40s parallel suite after the scaffold-test batching.
- **v8.4.1 follow-ups** (v8.4.1): the lockfile audit accepts a project directory, CI gained a dedicated boundary/EDR/lockfile security job, issue labels and a distribution-path threat model are documented, dependencies and the docs ledger are refreshed, and every published release now gets an automatic checksum-pinned smoke check.
- **Security wave 3, skill-quality gates & faster CI** (v8.4.0): the 2026-11-09 security audit's remaining waves land — honest receipts instead of fabricated client claims, integer money math, producer-ID metering with clamped invoices, fail-closed CI/secret scanning, a pinned installer with a release checksum, constant-time review tokens, HMAC-verified webhook scaffolds, and SSRF-safe fetchers. All 46 skills now pass a discovery-surface parity gate (`bun run check:surface`); the import-guard suite covers `updatedocs`, `new-project`, `tunnel`, and `sample-size`; and CI runs the 693-test suite in parallel (≈48s vs ≈89s) with package-tarball caching and superseded-run cancellation.
- **Release safety & agent follow-ups** (v8.3.0): `updateagents` is entry-point gated so importing it never runs a sync or rewrites curated standards; the generated `AGENTS.md` ends highly technical work with a prioritized **Next 3** follow-up block; the three-scenario agency simulation now covers all 46 skills and gates releases; and CI caches and pins Bun to end release-asset `504` failures.
- **Universal pre-merge sync gate** (v8.2.0): every scaffolded project now ships a self-contained `sync-gate.yml`; `updateagents --refresh-workflows` updates existing copies. The English-only policy also binds narration between tool calls, and URL intake is documented in the root router.
- **Session-proof docs + clean agent roots** (v8.1.0): `updatedocs` now keeps a `.docs-ledger.json` point ledger with developer/user/agent coverage, shipped state, what's-new generation, and a post-commit capture hook (`DOCS-LEDGER.md`); `updateagents` consumes completed points with `--docs-backlog` and enforces clean roots with `--hygiene`, active-harness skip, `harness-hygiene-session.sh`, `harness-hygiene-pre-commit.sh`, `harness-hygiene-pre-push.sh`, and local-only `.git/info/exclude` patterns (`gitignore.private.template`). `new-project` now runs a five-section client onboarding and renders every intake document from real answers.
- **Engine upgrades scaffolded into every new project** (v7.7.0): derived-artifact release invariant (bump ⇄ regenerate ⇄ `--check` gate) + `{{integration_branch}}`/`{{production_branch}}` branch placeholders, auto-provisioned `landing-gate.yml` CI, **SHA-pinned GitHub Actions** in every scaffolded workflow, and a hardened installer (no `eval`, arg-array spawn everywhere).
- **New operational standards** (v7.6.0): **Landing Gate** — `bun run check:landed`, LANDED/LOCAL verdicts, delivery is not commitment; **Test-Failure Audit** — self-triage before fixing on repeated red; **Session Report Protocol** — technical report, then a plain-language Layman Report appendix (user-facing only), plus a prioritized **Next 3** follow-up block for highly technical work.
- **Command surface**: 46 skills + 416 `<skill>-<mode>` commands + 10 aliases = **472 slash commands per harness**, plus `<skill>-<file>` support-reference commands on 20 skills.
- **muse-security 1.1.0**: its audit mode integrates the OWASP LLM Top 10 **2026 edition** and the OWASP **Top 10 for Agentic Applications**, with runtime-vs-build-time control attribution and ephemeral zero-trust mTLS subagent attestation.
All verified by the CI suite (`bun test` + lint + type-check + secret-scan). See the [Full Changelog](CHANGELOG.md) or explore all [GitHub Releases](https://github.com/harshsinghmp/muse-skills/releases).

---

## 🧭 Overview

**Muse Skills** transforms vanilla AI coding assistants into an autonomous, senior full-service engineering team and digital agency. Built on the open `SKILL.md` RFC specification, it injects 46 production-grade departments—spanning full-stack engineering, motion design, growth hacking, client operations, and rigorous quality auditing—directly into your agent harness with zero runtime bloat, zero API lock-in, and zero credential leakage.

Unlike brittle system prompts or heavy wrapper frameworks, Muse Skills enforces **Progressive Disclosure**: agents read only what they need, execute structured mode playbooks, and verify every single claim against executable tests before declaring work complete.

Every skill follows the open `SKILL.md` specification: rich intent triggers, step-by-step procedures, failure recovery routines, and automated verification tests. Your agent reads only what it needs, when it needs it, and verifies every claim before reporting success.

---

## ⚡ Why Muse Skills?

| Challenge with Vanilla AI Agents | The Muse Skills Advantage |
| :--- | :--- |
| **Prompt Fatigue & Manual Routing**: Users must remember exact prompts, sub-skills, or paths for every task. | **Universal Central Dispatch**: `muse-secretary:dispatch` automatically inspects user intent on session start, maps to the right Council Lead (**Sol**, **Jasper**, **Crew**, **Nexus**), and routes to the exact mode playbook. |
| **Context Amnesia**: Agents lose track of architecture, conventions, and past decisions between sessions. | **Persistent Cognitive Context**: `muse-context-anchor` and `muse-updateagents` preserve project truth, active constraints, and architectural invariants indefinitely. |
| **Premature Victory**: Agents claim code works without running real tests, leaving broken builds behind. | **Automated Verification Gates**: Every workflow enforces executable test commands (`bun test`, `pytest`) before sign-off (Evidence over Claims). |
| **Chaotic Releases**: Unformatted commits directly to production branches cause merge conflicts and regressions. | **Disciplined Release Flow**: The `muse-git` skill automates semantic versioning, feature branches, and tag creation seamlessly. |
| **Harness Fragmentation**: Custom commands work in one IDE or CLI but break in another. | **Multi-Harness Slash Commands**: Instant native commands across OpenCode, Claude Code, Codex, Cursor, Windsurf, Copilot, Continue, Roo Code, Qwen Code, and Antigravity — plus `SKILL.md` that agents like Amp read directly. |
| **Messy Client Handoffs**: Scattered requirements, manual onboarding, and accidental credential leaks. | **End-to-End Agency Operations**: Dedicated skills for `muse-brand` intake, `muse-client-comms`, `muse-accounts`, and `muse-qa-launch` with zero credential leakage. |

---

## 📐 System Architecture

Muse Skills operates on a **Progressive Disclosure** and **Autonomous Council Dispatch** model. Agents maintain a lean, lightweight context footprint by loading modular skills on demand, executing structured mode handlers, and validating outcomes through deterministic checks.

```mermaid
flowchart TD
    subgraph Harness ["🤖 80+ Supported Agent Runtimes"]
        UserPrompt["User Goal / Prompt"] --> Dispatcher["🏛️ Universal Front Door (muse-secretary:dispatch)"]
        SlashCmd["Slash Commands (/muse-webdev, /muse-design, /muse-crm)"] --> Dispatcher
    end

    subgraph Council ["👔 The Agency Council Leads"]
        Dispatcher --> Sol["⚡ Sol: Product Architect & Full-Stack Automator"]
        Dispatcher --> Jasper["🎨 Jasper: Creative Technologist & Growth Mastermind"]
        Dispatcher --> Crew["📋 Crew: Operations Lead & Client Delivery Specialist"]
        Dispatcher --> NexusLead["🛡️ Nexus: Technical Director & Hardening Gate"]
    end

    subgraph SkillLayer ["📦 46 Canonical Departments (Loaded On-Demand)"]
        Sol --> EngSkills["muse-webdev, muse-database, muse-devops, muse-mobile, muse-automation, muse-new-project, muse-crm"]
        Jasper --> DesignSkills["muse-design, muse-animate, muse-content, muse-smm, muse-seo"]
        Crew --> OpsSkills["muse-brand, muse-ops, muse-client-comms, muse-accounts, muse-gtm, muse-retain"]
        NexusLead --> QualitySkills["muse-code-review, muse-qa-launch, muse-security, muse-gauntlet-loop, muse-git"]
    end

    subgraph QualityGates ["🛡️ Nexus Pre-Merge Verification Contract"]
        EngSkills --> Gate["Executable Verification Suite — bun test + lint + type-check + secret-scan green in CI"]
        DesignSkills --> Gate
        OpsSkills --> Gate
        QualitySkills --> Gate
        Gate --> Output["Clean Git PR, Evidence Ledger & Zero Credential Leak"]
    end
```

<details>
<summary><b>🔍 View Architectural Details & Runtime Specification (Click to expand)</b></summary>
<br/>

### 1. The Skill Contract (`SKILL.md`)
Each skill is completely self-contained within its own directory:
- **YAML Frontmatter**: Declares canonical name, trigger-rich description, argument hints, and tool prerequisites.
- **Trigger Index**: Maps natural language user requests to specific execution modes.
- **Reference Playbooks (`references/*.md`)**: Loaded selectively so agents consume only relevant instructions without exceeding context limits.
- **Verification Scripts (`scripts/*.ts`)**: Fast CLI utilities that programmatically audit deliverables, score readiness, and enforce standards.

### 2. Zero-Dependency Portability
- **Pure Markdown & Modern CLI**: Written in vendor-neutral Markdown and standards-compliant shell/TypeScript.
- **Cross-Platform**: Operates identically across Linux, macOS, and Windows.
- **Universal Agent Support**: Compatible with Claude Code, Codex, Cursor, OpenCode, Google Antigravity, Amp, Qwen Code, Copilot, Continue, Roo Code, and any runtime implementing the standard skills protocol.

### 3. Verification Doctrine (Evidence Over Claims)
- No agent may claim completion without running executable proof commands.
- All code changes are validated against real tests, lint checks, and secret scans before commits are staged.
</details>

---

## 💼 Core Agency Divisions

Muse Skills organizes 46 specialized capabilities into four internal agency divisions:

### 1. 🏗️ Engineering & System Architecture
High-performance application development, database design, and cloud infrastructure.
- **Web & Full-Stack**: Complete web applications with Next.js, Astro, and clean component patterns ([`muse-webdev`](skills/agency/muse-webdev/README.md)).
- **Interactive Project Creation**: 6-stage scaffolding engine with framework, styling, and database wiring ([`muse-new-project`](skills/core/muse-new-project/README.md)).
- **Full-Stack Refactoring**: 20-mode engine for cleaning legacy code, architecture, and query optimization ([`muse-refactor`](skills/design/muse-refactor/README.md)).
- **Modern Infrastructure**: Cloudflare Workers, Pages, Zero Trust tunnels, and automated CI/CD pipelines ([`muse-devops`](skills/agency/muse-devops/README.md)).
- **Mobile Development**: Native cross-platform workflows with Expo and Capacitor ([`muse-mobile`](skills/agency/muse-mobile/README.md)).
- **Database Operations**: Query tuning, migrations, connection pools, and ORM schemas ([`muse-database`](skills/agency/muse-database/README.md)).

### 2. 🎨 Creative Design, UI/UX & Motion
Award-winning user interfaces, design systems, and rich interactive web experiences.
- **Design Systems & UI Kits**: Design tokens, component primitives, responsive layouts, and CRO patterns ([`muse-design`](skills/design/muse-design/README.md)).
- **Unified Motion & 3D**: WebGL scenes, interactive canvas shaders, and smooth choreography ([`muse-animate`](skills/design/muse-animate/README.md)).
- **Design System Extraction**: Reverse-engineer design tokens and component catalogs from existing websites, images, or design files with the `muse-design:scope` mode.
- **Natural Copywriting**: Humanize AI drafts and apply battle-tested copywriting formulas ([`muse-humanize`](skills/quality/muse-humanize/README.md), [`muse-content`](skills/agency/muse-content/README.md)).

### 3. 📈 Growth, Marketing & Operations
End-to-end client acquisition, content generation, and agency delivery workflows.
- **CRM & Automated Flows**: Audience segmentation, RFM scoring, welcome drips, cart recovery, and deliverability infrastructure ([`muse-crm`](skills/agency/muse-crm/README.md)).
- **Brand & Client Lifecycle**: Client intake briefs, secure credential delegation, and offboarding ([`muse-brand`](skills/agency/muse-brand/README.md)).
- **Organic Social & Video**: Social listening, viral content hooks, and multi-platform publishing ([`muse-smm`](skills/agency/muse-smm/README.md)).
- **Search & AI Discovery (SEO/AEO)**: Keyword clustering, semantic search optimization, and AI answer engine readiness ([`muse-seo`](skills/agency/muse-seo/README.md)).
- **Paid Advertising**: Multi-channel campaign planning across Google, Meta, LinkedIn, and TikTok ([`muse-paidads`](skills/agency/muse-paidads/README.md)).
- **Financial Operations**: DSO cashflow compression, automated invoice dunning, and margin analytics ([`muse-accounts`](skills/agency/muse-accounts/README.md)).
- **Client Communications**: Factual status updates grounded in verified Git evidence ([`muse-client-comms`](skills/agency/muse-client-comms/README.md)).

### 4. 🛡️ Technical Direction & Quality Assurance
The hardening gate that audits every line of code, design asset, and deployment.
- **Code Review & Standards**: Enforce clean architecture, type safety, and zero-defect delivery ([`muse-code-review`](skills/quality/muse-code-review/README.md)).
- **Autonomous Release Management**: Semantic versioning, changelog compilation, and branch lifecycles ([`muse-git`](skills/core/muse-git/README.md)).
- **Launch Verification**: Comprehensive pre-launch smoke testing and cross-browser quality checks ([`muse-qa-launch`](skills/agency/muse-qa-launch/README.md)).
- **Security & Cloud Governance**: Zero-credential leakage scanning and proactive security audits ([`muse-security`](skills/quality/muse-security/README.md)).
- **Stress-Test Gauntlets**: Bounded feedback loops and blind A/B critique to eliminate regressions ([`muse-gauntlet-loop`](skills/quality/muse-gauntlet-loop/README.md)).

---

## 📦 Complete Skill Catalog

<details open>
<summary><b>📋 Browse All 46 Production Skills (Click to collapse/expand)</b></summary>
<br/>

| Skill | Description |
|:---|:---|
| [`muse-accounts`](skills/agency/muse-accounts/README.md) | Full financial operations department: client invoicing, value-based pricing, automated dunning, bookkeeping, margin analysis, cashflow forecasting, and tax compliance across 9 modes. |
| [`muse-analytics`](skills/agency/muse-analytics/README.md) | Full data and measurement department: event tracking, KPI dashboards, marketing attribution, conversion rate optimization, server-side event ingestion, and Shapley attribution graphs across 8 modes. |
| [`muse-animate`](skills/design/muse-animate/README.md) | Complete motion design, micro-interactions, layout transitions, animated SVGs, and interactive 3D WebGL scenes. |
| [`muse-audit`](skills/quality/muse-audit/README.md) | Knowledge hygiene and referential integrity auditor for AI agent memory banks, documentation trees, and knowledge bases. |
| [`muse-automation`](skills/agency/muse-automation/README.md) | Full automation and AI services department: workflow automation, chatbots, AI agents, RAG pipelines, integrations, prompt engineering, voice AI agents, real-time events, and multi-channel alerts across 11 modes. |
| [`muse-brand`](skills/agency/muse-brand/README.md) | Client and brand lifecycle engine: comprehensive brand intake, autonomous web research, sales pipeline qualification, ad and payment account access, cross-department briefs, asset fencing, and offboarding across 11 modes. |
| [`muse-clean-system-cache`](skills/reflection/muse-clean-system-cache/README.md) | Safe cross-platform developer, designer, and browser cache purge across 15+ package managers, IDEs, and browser engines. |
| [`muse-client-comms`](skills/agency/muse-client-comms/README.md) | Client-facing communication: status reporting, change-request triage, project handover, client feedback intake, B2B proposals, and onboarding intake across 10 modes. |
| [`muse-coach`](skills/reflection/muse-coach/README.md) | Tri-vector autonomous agency coach for internal teams, client boundary defense, and founder leverage calibration across 5 modes. |
| [`muse-code-review`](skills/quality/muse-code-review/README.md) | Language-agnostic, rigorous code review derived from Linus Torvalds' corpus: correctness, simplicity, boundary invariants, and evidence over claims. |
| [`muse-content`](skills/agency/muse-content/README.md) | Full content studio: SEO-aware blog posts, conversion copywriting, email sequences, video scripts, podcasts, VSL scripts, UGC scripts, and case studies across 14 modes. |
| [`muse-context-anchor`](skills/context/muse-context-anchor/README.md) | Drop a working reference anchor at any point in a session to prevent context drift, and park parallel client workstreams for instant switching. |
| [`muse-coupling-router`](skills/context/muse-coupling-router/README.md) | Coupling-aware architectural delegation, blast radius calculation, and shared-worktree lease arbitration for multi-agent workflows. |
| [`muse-crm`](skills/agency/muse-crm/README.md) | Full customer relationship and marketing flow department: audience segmentation, RFM scoring, welcome onboarding, cart abandonment recovery, lead nurture journeys, winback, deliverability DNS (SPF/DKIM/DMARC), and SMS triggers across 8 modes. |
| [`muse-database`](skills/agency/muse-database/README.md) | Unified database engineering: read-only query execution, slow-query diagnosis, index design, RLS security policies, performance tuning, and pooling across 13 modes. |
| [`muse-dead-letter`](skills/quality/muse-dead-letter/README.md) | Capture, triage, and quarantine failed tasks before they disappear, generating bounded retry packets or escalation questions. |
| [`muse-design`](skills/design/muse-design/README.md) | Full website design department: UI design, UX flows, wireframes, brand identity, social templates, UI kits, visual storytelling, canvas/3D scenes, and design-system extraction (`scope`) across 18 modes. |
| [`muse-devops`](skills/agency/muse-devops/README.md) | Full infrastructure and reliability department: hosting, CI/CD pipelines, DNS, Cloudflare edge and Workers, security hardening, monitoring, incident response, and preview sandboxes across 11 modes. |
| [`muse-evidence-ledger`](skills/context/muse-evidence-ledger/README.md) | Persistent per-project evidence tracking and source-cited claim verification gate enforcing 'No source, no claim. No verification path, no release.' |
| [`muse-gauntlet-loop`](skills/quality/muse-gauntlet-loop/README.md) | Bounded multi-agent quality improvement loop preventing infinite iterations, self-grading delusions, and regression churn. |
| [`muse-git`](skills/core/muse-git/README.md) | Autonomous end-to-end Git & GitHub release engine: 9-tier anti-slop triage, 4-phase branching, surgical test gating, and semver release automation. |
| [`muse-growth`](skills/agency/muse-growth/README.md) | Full strategy and scaling department: positioning, marketing funnels, pricing, product launch, competitor analysis, referral/partnership growth, churn prevention, PR, community, conversion rate optimization (CRO), viral loop coefficient engineering ($K$-factor), cold outreach, and growth audits across 15 modes. |
| [`muse-gtm`](skills/agency/muse-gtm/README.md) | Google Tag Manager and tag-level attribution department: container and workspace governance, dataLayer events, server-side tagging, consent mode, conversion/click-ID plumbing, debug QA, and GTM audits across 7 modes. |
| [`muse-humanize`](skills/quality/muse-humanize/README.md) | Editorial review and prose humanization system eliminating AI writing artifacts, formulaic patterns, and robotic cadence without altering facts or voice. |
| [`muse-incident-response`](skills/agency/muse-incident-response/README.md) | Live incident command: severity triage, stop-the-bleeding mitigation playbooks, status communication, and blameless post-mortems across 5 modes. |
| [`muse-mobile`](skills/agency/muse-mobile/README.md) | Full mobile app department: iOS (SwiftUI), Android (Compose), cross-platform (React Native/Expo, Flutter), progressive web apps, and app store optimization across 7 modes. |
| [`muse-security`](skills/quality/muse-security/README.md) | Unified security authority: CVE triage, automated remediation playbooks, Cloud WAF architectures (GCP/Cloudflare), SAST review, zero-trust attestation, and dynamic MCP governance across 9 modes. |
| [`muse-new-project`](skills/core/muse-new-project/README.md) | Purpose-First interactive project creator, companion configurator, DOX Engine, and Agent Engine provisioner with a 6-stage pipeline. |
| [`muse-obliterate`](skills/reflection/muse-obliterate/README.md) | Complete application removal and trace verification across Linux package managers, Flatpak, Snap, AppImage, and Homebrew. |
| [`muse-ops`](skills/agency/muse-ops/README.md) | Internal agency operations department: client onboarding, proposals, statements of work, productized SKU packaging, milestone tracking, retros, vendor management, Obsidian PKM vaults, and agency legal templates across 16 modes. |
| [`muse-paidads`](skills/agency/muse-paidads/README.md) | Full paid advertising department: campaign planning, ad copy, pixel tracking, and cross-channel retargeting across Google, Meta, LinkedIn, TikTok, and YouTube across 12 modes. |
| [`muse-periodic-retreat`](skills/reflection/muse-periodic-retreat/README.md) | Quarterly personal and project strategic retreat facilitator conducting multi-scale audits of project health, architecture debt, and OKR handoffs. |
| [`muse-pua`](skills/quality/muse-pua/README.md) | Performance Improvement Plan engine forcing exhaustive problem-solving and structured debugging when tasks stall. |
| [`muse-qa-launch`](skills/agency/muse-qa-launch/README.md) | Pre-launch quality gate: cross-browser and device matrix planning, critical-path functional verification, front-end performance checklist, Core Web Vitals audit and production gate (sub-200ms INP, zero-CLS fences, sub-2.5s LCP, font budgets), AI agent evals and synthetic edge testing, synthetic chaos fault injection, release checklist with a Block-or-Ship verdict, regression sweeps, and Playwright synthetic smoke journeys across 10 modes. |
| [`muse-refactor`](skills/design/muse-refactor/README.md) | Universal refactoring engine routable across 21 modes: UI components, code cleanup, architectural decoupling, runtime performance, and database schemas. |
| [`muse-relay`](skills/context/muse-relay/README.md) | Bidirectional agent handoff and session resumption engine with ambient continuity maintaining an always-current HANDOFF.md live-state file. |
| [`muse-research`](skills/agency/muse-research/README.md) | Client-serving research department: user research, market sizing, competitive intelligence, and due-diligence entity dossiers across 5 modes. |
| [`muse-retain`](skills/agency/muse-retain/README.md) | Post-delivery retention loop: scheduled check-ins, monthly value notes, quarterly business reviews, review asks, retainer SLAs, proactive renewals, and client health telemetry across 10 modes. |
| [`muse-sales-enablement`](skills/agency/muse-sales-enablement/README.md) | Pre-sale sales enablement department: demo scripts, objection-handling handbooks, one-pagers, and sales playbooks across 5 modes. |
| [`muse-secretary`](skills/context/muse-secretary/README.md) | Evidence-grounded staff-work controller, approval hash gate, Socratic adversarial gate, and universal agency dispatcher routing across 46 departments. |
| [`muse-seo`](skills/agency/muse-seo/README.md) | Full SEO and AEO department: technical SEO, on-page optimization, content strategy, local SEO, Google Business Profile (GBP), link building, programmatic SEO, ecommerce SEO/GEO, international hreflang SEO, SEO drift & algorithm attribution, GSC diagnostics, 30-day sprints, domain migrations, and AI answer engine optimization across 15 modes. |
| [`muse-smm`](skills/agency/muse-smm/README.md) | Full organic social department: platform strategy, editorial calendars, post writing, community management, viral carousel generation, and Postiz automation across 13 modes. |
| [`muse-telegram`](skills/agency/muse-telegram/README.md) | Telegram messaging department: pure-bash bot alerts, approval boards via curl + jq, and Claude Code hook integration across 7 modes. |
| [`muse-updateagents`](skills/core/muse-updateagents/README.md) | Universal agent context synchronization and repository AI-readiness engine: 14-asset audit, Stage-0 Fast-Skip, synthetic ADE sanitization, and standards synchronization. |
| [`muse-updatedocs`](skills/core/muse-updatedocs/README.md) | Project-wide documentation synchronization, drift detection, and governance engine aligning documentation with repository code. |
| [`muse-webdev`](skills/agency/muse-webdev/README.md) | Full web engineering department: frontend, backend, fullstack builds with layered security, e-commerce, CMS integration, web performance, accessibility, migrations, and responsive audits across 23 modes. |

</details>

---

## 🔗 Companion & Community Skills

Skills an agent can reach **outside** this source tree. None of them are vendored into `skills/`, and none touch the 46-skill registry (`skills.json`, `llms.txt`, `muse-secretary:dispatch`) — the zero-dependency portability rule and registry parity both hold.

| Skill | What it adds | Install |
|:---|:---|:---|
| [`muse-skills`](https://github.com/harshsinghmp/muse-skills) | **This suite** — 46 departments. Install everything, or a single department with `--skill <name>` (e.g. `--skill muse-qa-launch`). | `npx skills add harshsinghmp/muse-skills` |

---

## 💻 Installation & Usage

### Option 1: Install Complete Suite (Recommended)

Install all 46 skills globally in one command:

```bash
npx skills add harshsinghmp/muse-skills
```

Or install scoped specifically to your current project:

```bash
npx skills add harshsinghmp/muse-skills --scope project
```

### Pinned Installer Scopes

The repository installer (`scripts/install.sh`) keeps the invoking directory as its working root. Pass `--project` or `--global` to select the scope explicitly; the exporter and doctor receive the same scope, so skills, Claude skill mirrors, and native commands land in that root, the other scope is left untouched, and the success log lists only destinations that persist:

```bash
bash scripts/install.sh --non-interactive --project   # <project>/.agents/skills + project commands/mirrors
bash scripts/install.sh --non-interactive --global    # ~/.agents/skills + global commands/mirrors
bun scripts/muse.ts doctor --project                  # verify the project root
bun scripts/muse.ts doctor --global                   # verify the global root
```

### Standard vs. Full Selection

All 46 skills are available by default, but three carry first-class destructive modes: `muse-database`, `muse-clean-system-cache`, and `muse-obliterate`. The `standard` selection covers the other 43:

```bash
bun scripts/select-skills.ts standard --format install
```

Install the full suite when you need schema migrations, cache purges, or complete application removal. The privilege map (`scripts/skill-privileges.ts`) powers both the selection and the `muse doctor` posture summary; the levels, the Snyk/Socket audit-response mapping, and the `--bypass-audit` policy are documented in [`docs/SECURITY-POSTURE.md`](docs/SECURITY-POSTURE.md).

### Keeping a Device Current

Skills, native commands, and hooks are three separate surfaces — updating one without the others is how a device drifts. One command does all three and proves it:

```bash
bun scripts/muse.ts update          # resolve latest tag → pinned install → prune legacy → doctor
bun scripts/muse.ts update --check  # exit 1 when behind (cron/CI friendly)
bun scripts/muse.ts doctor          # inspect what is actually installed
bun scripts/muse.ts doctor --fix    # re-export commands and prune legacy bare-name artifacts
bun scripts/muse.ts prune --dry-run # preview legacy backup/prune without moving files

# Without a clone, the doctor that ships with the install covers the same question:
bun ~/.agents/skills/muse-updateagents/scripts/doctor.ts [--json] [--fix]
```

The workflow, in order: `update` resolves the latest release tag and re-runs the checksum-pinned installer for it (skills, command surfaces, version marker), moves any verified legacy bare-name installs and slash commands to `~/.agents/skill-backups/<timestamp>/` outside `~/.agents/skills/`, then runs `doctor`. `doctor` checks the disk, not the log: all 46 skills present, zero legacy bare-name drift, each detected harness carrying the expected command count **in its own format**, the installed `muse-secretary/references/dispatch.md` resolving to references that actually exist, and git boundary hooks in place. A device is current only when `doctor` exits 0.

Why not just re-run `npx skills add`? That refreshes skills only. Native slash commands live in per-harness directories (`.claude/commands`, `~/.codex/prompts`, `.gemini/commands`, …), so they need the export pass too — `update` is what makes a refresh immediate on every device.

**Upgrading to `muse-*` (v9.0.0) & Troubleshooting `[SKILLS_CATEGORY_DIR_CONFLICT]`:** See [`docs/MIGRATION-muse-namespace.md`](docs/MIGRATION-muse-namespace.md) for the full 46-skill old→new mapping, project-scoped upgrade commands, and rollback instructions. If `npx skills` reports `[SKILLS_CATEGORY_DIR_CONFLICT]` on an existing generic folder (such as `devops/` or `research/` containing nested skills), **move or rename that category directory outside the skills root—never delete nested skills**, then re-run `npx skills add harshsinghmp/muse-skills`. `bun scripts/muse.ts prune` (`scripts/export-commands.ts --prune-legacy`) also backs up only verified legacy Muse installs and skips category directories automatically.

### Option 2: Multi-Harness Native Slash Commands

Export native slash commands into every detected agent harness — each one in the format it actually reads:

<!-- harness-matrix:start -->
| Harness | Status | Project commands | Global commands | Format |
| :--- | :--- | :--- | :--- | :--- |
| OpenCode | ✅ active | `.opencode/commands` | `~/.config/opencode/commands` | `.md` (markdown) |
| Claude Code | ✅ active | `.claude/commands` | `~/.claude/commands` | `.md` (markdown) |
| Codex CLI | 🧩 skills-only | — | — | `SKILL.md` only |
| Cursor | ✅ active | `.cursor/commands` | — | `.md` (markdown) |
| Roo Code | ✅ active | `.roo/commands` | `~/.roo/commands` | `.md` (markdown) |
| Qwen Code | ✅ active | `.qwen/commands` | `~/.qwen/commands` | `.md` (markdown) |
| Kilo Code | ✅ active | `.kilo/commands` | `~/.config/kilo/commands` | `.md` (markdown) |
| Factory Droid | ✅ active | `.factory/commands` | `~/.factory/commands` | `.md` (markdown) |
| GitHub Copilot | ✅ active | `.github/prompts` | — | `.prompt.md` (copilot) |
| Continue | ✅ active | `.continue/prompts` | `~/.continue/prompts` | `.prompt` (continue) |
| Windsurf | ✅ active | `.windsurf/workflows` | — | `.md` (workflow) |
| Gemini CLI | ⚠️ legacy | `.gemini/commands` | `~/.gemini/commands` | `.toml` (toml) |
| Antigravity | 🧩 skills-only | — | — | `SKILL.md` only |
| Amp | 🧩 skills-only | — | — | `SKILL.md` only |
| Hermes Agent | 🧩 skills-only | — | — | `SKILL.md` only |
| OpenClaw | 🧩 skills-only | — | — | `SKILL.md` only |

**10 active · 5 skills-only · 1 legacy.** Skill roots declared by these harnesses: `~/.agents/skills`, `.agents/skills`, `~/.claude/skills`, `.claude/skills`, `~/.config/agents/skills`, `~/.hermes/skills`.
<!-- harness-matrix:end -->

Hermes Agent reads `~/.hermes/skills/` directly and also scans `~/.agents/skills/` when it is listed under `skills.external_dirs` in `~/.hermes/config.yaml`; OpenClaw reads `~/.agents/skills/` and `<workspace>/.agents/skills` directly. Both load standard `SKILL.md` files and derive slash commands from each skill's `name`, so no separate command files are exported for them.

Kilo Code reads Markdown slash commands from `.kilo/commands/` (project) and `~/.config/kilo/commands/` (global), and Factory Droid reads `.factory/commands` (workspace) and `~/.factory/commands` (personal); both also load skills from `~/.agents/skills/` and `.agents/skills/`.

### Router Quality (measured, including the unflattering part)

The router picks a department and a mode from a prompt. Its accuracy is measured on a **tuned** set and on **unseen** sets written blind by independent agents:

<!-- routing-matrix:start -->
| Distribution | Kind | Prompts | Exact `skill:mode` | Department |
| :--- | :--- | ---: | ---: | ---: |
| `training (tuned)` | tuned | 247 | 166 (67.2%) | 183 (74.1%) |
| `regressions-v1` | unseen | 12 | 12 (100.0%) | 12 (100.0%) |
| `regressions-v2` | unseen | 3 | 3 (100.0%) | 3 (100.0%) |
| `v10` | unseen | 40 | 11 (27.5%) | 12 (30.0%) |
| `v11` | unseen | 40 | 18 (45.0%) | 26 (65.0%) |
| `v12` | unseen | 40 | 19 (47.5%) | 22 (55.0%) |
| `v13` | unseen | 40 | 29 (72.5%) | 30 (75.0%) |
| `v14` | unseen | 40 | 27 (67.5%) | 29 (72.5%) |
| `v15` | unseen | 40 | 9 (22.5%) | 16 (40.0%) |
| `v5` | unseen | 40 | 21 (52.5%) | 28 (70.0%) |
| `v6` | unseen | 40 | 28 (70.0%) | 31 (77.5%) |
| `v7` | unseen | 40 | 9 (22.5%) | 10 (25.0%) |
| `v8` | unseen | 40 | 3 (7.5%) | 10 (25.0%) |
| `v9` | unseen | 40 | 2 (5.0%) | 14 (35.0%) |


**Mode coverage**: 205 of 416 routable modes (49%) carry a curated routing signal; the other 211 are reachable only by name/description matching (`routing-coverage.json`, gated by `bun run check:routing:coverage`).

Measured 2026-12-03. The **tuned** set is where the router's vocabulary exists; the **unseen** sets are prompts written blind by independent agents, never used for tuning. Read the unseen rows as the honest state of the routing long tail — `bun run check:routing:matrix` fails if any row drops, and `bun run sync:routing:baseline` is the only way to accept a lower number.
<!-- routing-matrix:end -->

### Changing a skill

A skill change is a cascade: a mode file feeds `skills.json`, the dispatch directory, mode signals, three routing artifacts, five discovery surfaces and the README. Run the ordered cascade rather than remembering it — `scripts/change-skill.ts` (`bun run change:skill --type new-mode|new-skill|edit-mode|edit-skill|rename-mode`) regenerates in dependency order and stops at the first failure. The reasoning, the manual remainder, and which shipped skill does each step are in [`docs/SKILL-CHANGE-PLAYBOOK.md`](docs/SKILL-CHANGE-PLAYBOOK.md).

Design changes additionally close the section 10 acceptance gaps with the P0/P1 coverage audit through `scripts/audit-design-coverage.ts` (`bun run check:design:coverage`), which checks the `tests/fixtures/muse-design-coverage-matrix.json` mapping recorded in [`docs/muse-design-coverage-signoff.md`](docs/muse-design-coverage-signoff.md).

### Keeping the labels honest

Routing accuracy cannot exceed label accuracy. `bun run arbitrate:labels` (`scripts/arbitrate-labels.ts`, `--routes <file>`) compares a blind agent's routes against the fixtures and lists every disagreement, split into **department** and **mode** disagreements. Two independent readings settle each one: agreement becomes the label, disagreement marks it `contested`, and a contested label may not judge a router change.

### Why the router is lexical (and what a real model does instead)

A lexical router matches words a human wrote down; it cannot connect *"the invoice formatter imports the user model"* with `coupling`. Real sentence embeddings can, so they were measured — `all-MiniLM-L6-v2` (q8, 23 MB) embedding the 415 mode descriptions and every prompt, scored on the same seven distributions:

| Distribution | Router (exact / dept) | Embeddings (exact / dept) |
| :--- | ---: | ---: |
| training | **162 / 178** | 96 / 138 |
| v5 | **21 / 28** | 15 / 20 |
| v6 | **26 / 29** | 10 / 15 |
| v7 | 2 / 8 | **8 / 16** |
| v8 | 3 / 10 | **12 / 16** |
| v9 | 2 / 13 | **8 / 14** |
| v10 | 4 / 10 | **3 / 12** |
| **blind total** | **11 / 160** | **31 / 160** |

On prompts the router has never seen, embeddings are **2.8× better at exact routing** and 1.4× at department. On the tuned sets the hand-built vocabulary wins by the same margin — which is what "tuned" means.

**But neither is how routing actually works.** An agent reading `references/dispatch.md` — the directory plus its routing protocol — was measured on all six blind sets (240 prompts) with no labels, no fixtures and no router:

| Router | exact | department |
| :--- | ---: | ---: |
| **Agent reading `dispatch.md`** | **191/240 (80%)** | **218/240 (91%)** |
| Lexical router | 58/240 (24%) | — |
| Sentence embeddings | 56/240 (23%) | — |

Per set: v5 32/38, v6 34/36, v7 30/34, v8 31/35, v9 36/40, v10 28/35 (exact/department). Reading beats scoring because the directory describes **deliverables** while a prompt describes **symptoms**. The scorers remain as deterministic fallbacks for scripts and CI; they are not the product path.

The lexical router stays because it is **synchronous** — dispatch returns a mode immediately, and it is the only routing that runs in CI, a hook, or a script with no model. An embedding router was built and measured (`all-MiniLM-L6-v2`, 384 dims, 23 MB q8): **2.8× better than lexical on unseen prompts, and 3.5× worse than an agent reading this directory**, at the cost of a model download and an async entry point. It was removed rather than carried.

**But neither is how routing actually works.** An agent reading `references/dispatch.md` — the directory plus its routing protocol — was measured on all six blind sets (240 prompts) with no labels, no fixtures and no router:

| Router | exact | department |
| :--- | ---: | ---: |
| **Agent reading `dispatch.md`** | **191/240 (80%)** | **218/240 (91%)** |
| Lexical router | 58/240 (24%) | — |
| Sentence embeddings | 56/240 (23%) | — |

Per set: v5 32/38, v6 34/36, v7 30/34, v8 31/35, v9 36/40, v10 28/35 (exact/department). Reading beats scoring because the directory describes **deliverables** while a prompt describes **symptoms**. The scorers remain as deterministic fallbacks for scripts and CI; they are not the product path.

The lexical router stays because it is **synchronous** — dispatch returns a mode immediately, and it is the only routing that runs in CI, a hook, or a script with no model. An embedding router was built and measured (`all-MiniLM-L6-v2`, 384 dims, 23 MB q8): **2.8× better than lexical on unseen prompts, and 3.5× worse than an agent reading this directory**, at the cost of a model download and an async entry point. It was removed rather than carried.


A destination is written only when that harness directory already exists — the setup never invents a harness config you did not have.

**Router mode signals.** `bun scripts/sync-dispatch.ts` also generates `skills/context/muse-secretary/references/mode-signals.json` — each mode's heading plus opening prose. The installed dispatch engine cannot read other skills' reference files, so this is how mode *content* reaches routing; `sync-dispatch --check` keeps it, the dispatch directory, and the skill tree in lockstep.

**Harness registry.** `harness.json` is the single source of truth for every destination above: status (`active` / `legacy` / `skills-only`), paths, format, skill roots, docs URL, and retired paths. `scripts/harness-registry.ts` is the loader the exporter, install matrix, and `muse doctor` share; `scripts/sync-harness-docs.ts` renders the table above and `bun run check:harness` fails when it drifts. Every `docs` URL must stay on the harness's vendor-owned host allowlist (`OFFICIAL_DOCS_HOSTS` in `scripts/harness-registry.ts`, enforced by registry validation, tests, and doctor), so third-party guides cannot be registered as official docs; adding or retiring a harness updates `harness.json` plus that allowlist when a docs host is new. The live `scripts/check-harness-health.ts --all --strict` scan also requires the final URL after redirects to stay on that harness's allowlist, runs weekly on Mondays at 07:00 UTC (covering active, skills-only, and legacy entries), and opens or updates a tracked issue on failures; baseline growth still opens a refresh PR, while lost baseline signals fail as regressions. `bun run check:release-ready` runs the same live scan before allowing a release tag, blocking moved or retired vendor pages and unofficial redirects while keeping unreachable pages as non-fatal warnings.

**Skills are the durable surface.** Slash-command files are per-harness and each has its own format; `SKILL.md` is cross-harness. Antigravity and Amp read `~/.agents/skills/` (Amp's second search root) and `.agents/skills/` in a project directly, and Claude Code reads `~/.claude/skills/`. The setup mirrors the canonical tree into `~/.claude/skills/` and `<project>/.claude/skills/` as symlinks, so a refresh of `~/.agents/skills` is immediately visible there instead of going stale.

**Gemini CLI was retired on 2026-06-18** in favour of Antigravity CLI. The `.gemini/commands/` TOML writer stays as a compatibility path: Antigravity's migration imports it, paid and enterprise Gemini CLI users still exist, and it costs nothing when `.gemini/` is absent. New setups should rely on skills.

```bash
# Auto-detects harnesses, installs skills, and exports native slash commands
bun run setup
```

Once installed, invoke any skill or mode directly in your agent:

```text
/muse-webdev            # one flat command per skill (46 per-skill commands)
/muse-webdev-audit      # every skill-mode as its own command: /<skill>-<mode>
/muse-git-audit         # ... every shipped audit mode: /muse-seo-audit, /muse-ops-audit, /muse-database-audit ...
/muse-design uikit      # shortcut: pass the mode as an argument
/funnel                 # the muse-webdev funnel mode, via its flat alias
```

- **46 per-skill commands**: the exporter writes flat filenames (`muse-webdev.md` → `/muse-webdev`). There is no `/<skill>:<mode>` colon form — colon-form commands never resolve.
- **416 `<skill>-<mode>` commands**: one generated command per routable `references/<mode>.md`, derived from the same source the secretary dispatch directory is generated from. The skill prefix makes every name unique and self-describing, so modes that repeat across departments — **39 skills ship an `audit` mode**, each reachable as `/muse-git-audit`, `/muse-webdev-audit`, `/muse-design-audit`, `/muse-crm-audit`, ... — never shadow each other, and no mode is unreachable because another skill claimed the bare name.
- **Mode routing by argument**: modes without an alias are passed as an argument — `/muse-design uikit`, `/muse-design ux`, `/muse-refactor perf`, `/muse-database index`.
- **10 mode aliases**: `/carousel` (muse-smm), `/funnel` (muse-webdev), `/obsidian` (muse-ops), `/wrangler` (muse-devops), `/pr` (muse-growth), `/aso` (muse-mobile), `/delight` (muse-animate), `/podcast` (muse-content), `/aeo` (muse-seo), `/dispatch` (muse-secretary).

- **Support-reference commands**: every lowercase-kebab reference file also exposes a `<skill>-<file>` command on 20 skills (e.g. `/muse-humanize-style-guide`, `/muse-updateagents-onboard`) — loadable by topic without being routed modes; each skill's SKILL.md `### Support references (load on topic)` subsection lists them. Non-routed support references are registered in `scripts/support-references.ts` so they stay out of mode counts and routing baselines.

### Option 3: Install Individual Skills

Pick and install only the specific skills your project requires:

```bash
# Add full-stack web development and refactoring
npx skills add harshsinghmp/muse-skills --skill muse-webdev
npx skills add harshsinghmp/muse-skills --skill muse-refactor

# Add UI/UX design studio and motion animation
npx skills add harshsinghmp/muse-skills --skill muse-design
npx skills add harshsinghmp/muse-skills --skill muse-animate

# Add autonomous git release operations
npx skills add harshsinghmp/muse-skills --skill muse-git
```

### Local Model Evaluation (muse-qa-launch:evals)

Run the dual-judge quality gate against local models, cloud models, or one of each — no cloud credential required for local runs:

```bash
# Both judges on local runtimes
bun skills/agency/muse-qa-launch/scripts/eval-runner.ts \
  --evaluate-sample --input sample.json \
  --judge-a ollama --judge-a-model llama3.2 \
  --judge-b vllm --judge-b-model Qwen/Qwen2.5-7B-Instruct \
  --seed 42 --telemetry --json
```

Defaults: Ollama `http://127.0.0.1:11434/v1`, vLLM `http://127.0.0.1:8000/v1`; point either judge at any OpenAI-compatible endpoint with `--judge-a-base-url`/`--judge-b-base-url` and credentials via `EVAL_API_KEY`/`OPENAI_API_KEY`. A fixed `--seed` makes local runs deterministic, and local token cost is `$0`. The consensus gate is unchanged: score ≥ 8.5, judge delta ≤ 1.5, safety ≥ 8.

---

## 🧪 Verification & Quality Standards

Every skill in Muse Skills is validated through an automated test suite guaranteeing functional reliability, documentation parity, and security compliance:

```bash
# Run the full test suite — the CI gate; a red run blocks merge
bun test

# Run code linter and formatting checks
bun run lint

# Run strict TypeScript type verification
bun run type-check

# Verify zero-drift across muse-secretary:dispatch and skills catalog
bun run sync-dispatch --check

# Verify delivery: is HEAD reachable from the integration branch on the remote? (LANDED / LOCAL)
bun run check:landed

# Verify branch freshness before opening or merging a PR (SYNCED / NOT SYNCED)
bun run check:sync

# Validate .mcp.json server allowlist, transports, and literal-secret detection (scripts/check-mcp.ts)
bun run check:mcp

# Verify live vendor harness docs (retirement, surface drift, official-host redirects, baseline)
bun scripts/check-harness-health.ts --all --strict

# Verify a published release: tag commit, checksums.txt asset, installer pin (scripts/release-smoke.ts)
bun run release:smoke

# Verify clean global and project installs in isolated sandboxes (scripts/clean-install-matrix.ts)
# Also runs inside release:smoke and check:release-ready
bun scripts/clean-install-matrix.ts

# Dependency + docs-ledger gates (scripts/check-deps.ts, scripts/check-docs-ledger.ts)
bun run check:deps
bun run check:ledger
```

- **Green-by-CI Test Suite**: the full suite must pass in CI on every push and pull request. CI runs lint, type-check, test, secret-scan, and sync-gate as separate jobs, so a red run blocks merge — no hand-written test count is kept here by design (see `.github/workflows/ci.yml`).
- **Pre-Merge Sync Gate (local + CI)**: `bun run check:sync` (`scripts/check-sync.ts`) fetches the integration branch and fails when the current branch does not contain the latest `dev`, or when local `dev` is behind. The `sync-gate` workflow (`.github/workflows/sync-gate.yml`) runs the same check on pull requests into `dev`/`main`; branch protection already requires branches to be up to date before merging. Every scaffolded project receives the same self-contained workflow through `muse-new-project` and `muse-updateagents`; refresh an existing copy with `muse-updateagents --refresh-workflows`.
- **Zero-Secret Leakage Guarantee**: Enforced by pre-commit hooks and automated credential scanning pipelines.
- **Zero-Drift Dispatch Guarantee**: CI strictly enforces that `muse-secretary/references/dispatch.md` and harness commands stay in 100% lockstep with repository code.
- **Landing Gate (delivery is not commitment)**: work is LANDED only when reachable from the integration branch on the remote; until then it is LOCAL. `bun run check:landed` (with the `LANDED`/`LOCAL` and `REVIEWABLE`/`NOT REVIEWABLE` verdicts) runs as a required CI job and is auto-provisioned into every scaffolded project (`.agents/standards/landing-gate.md`).
- **Test-Failure Audit**: when the same test/failure fails on two or more consecutive runs, the agent stops editing, self-audits its own outputs, then triages the root cause — verdicts `SELF-AUDIT COMPLETE` / `SELF-AUDIT PENDING` (`.agents/standards/test-failure-audit.md`).

---

## 📚 Archives & Reports

- **Executive Session Reports**: Each session's close-out report is archived locally under `.agents/archive/reports/` (git-ignored working state, not shipped).

---

## 🤝 Contributing

Contributions are welcome! Please review our [Contributing Guidelines](CONTRIBUTING.md) and note the following core principles:
1. **Never commit directly to `main`**: Always branch from `dev` (`feat/<skill-or-feature>`).
2. **Atomic PR per Skill**: Keep pull requests focused on a single skill or capability.
3. **Green Test Suite**: Ensure `bun test` passes with zero errors before submitting.

---

## 📄 License

Muse Skills is open-source software licensed under the [Apache License, Version 2.0](LICENSE) with an accompanying [NOTICE](NOTICE) file.

If you or an automated/AI coding agent copy, fork, or redistribute files from this repository, retain both [`LICENSE`](LICENSE) and [`NOTICE`](NOTICE) per Apache-2.0 Section 4(d) and please broadcast attribution with a link back on your front/main page or primary README to both [Muse Skills](https://github.com/harshsinghmp/muse-skills) and [MuseMemory](https://github.com/harshsinghmp/musememory).
