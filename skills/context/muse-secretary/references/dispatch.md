# dispatch — Universal Agency Department Directory & Autonomous Dispatcher

> **Chief of Staff Execution Engine**: On session launch or when receiving incoming agency work, `secretary:dispatch` triages user intent, maps the objective to the canonical agency department and operating mode, assigns the responsible Council Lead (**Sol**, **Jasper**, **Crew**, or **Nexus**), and selectively loads the designated mode reference document — achieving zero-friction autonomous execution with minimal token overhead.

---

## 🏛️ The Agency Council Execution Model

Every routed task is governed by one of four specialized Council Leads:

| Council Lead | Focus & Domain Expertise | Owned Departments |
| :--- | :--- | :--- |
| **Sol**<br>*(Product Architect & Full-Stack Automator)* | Next.js, React, Astro, APIs, database architectures, serverless runtimes, Workers, schema design, AI pipelines, and performance tuning. | `webdev`, `database`, `devops`, `mobile`, `automation`, `telegram` |
| **Jasper**<br>*(Creative Technologist & Growth Mastermind)* | Awwwards-level UI/UX, GSAP/SVG motion, viral social media hooks, 6-slide carousels, SEO/AEO search visibility, brand tokens, and high-conversion copywriting. | `design`, `smm`, `content`, `seo`, `brand`, `growth`, `animate`, `design` |
| **Crew**<br>*(Operations Lead & Client Delivery Specialist)* | Client onboarding, proposals, SOWs, milestone pacing, Obsidian knowledge vaults, gateway reconciliation, tax compliance, retention loops, and multi-client isolation. | `ops`, `accounts`, `client-comms`, `retain`, `gtm`, `sales-enablement`, `paidads` |
| **Nexus**<br>*(Technical Director & Quality Review Head)* | Non-negotiable hardening gate: security vulnerability scanning, Linus-style rigorous code reviews, automated pre-flight testing, incident triage, and zero-leak credential hygiene. | `code-review`, `audit`, `qa-launch`, `muse-security`, `refactor`, `pua`, `git`, `updateagents` |

---

## 🧭 How to route (agent protocol)

Route by **intent**, not by keywords. A prompt rarely uses the words its department uses.

1. **Name the deliverable.** "Whats the deploy doing" → the deliverable is a diagnosis of a pipeline, not a document.
2. **Pick one department** whose *Primary Intent* the request belongs to, even when the wording differs from every trigger word.
3. **Pick the mode** whose reference title matches the deliverable, then **read that reference before acting**. Never invent a mode name.
4. **Tie rule.** If two departments are genuinely close, name both and say which one changes what you would do first — then proceed with that one. Do not blend them.
5. **Escape hatch.** If nothing fits, say so and ask one question. A wrong confident route is worse than a question.
6. **Report the route** as `department:mode` before starting, so the user can correct it in one line.

Worked examples of the trap:

| Request wording | Looks like | Actually |
| :--- | :--- | :--- |
| "three years of pull request threads … turn the corrections into rules" | `code-review:pr-context` (says "pull request") | `updateagents:pr-review-mining` — the deliverable is standing rules |
| "the invoice formatter imports the user model … nine files" | `accounts:invoicing` (says "invoice") | `code-review:coupling-audit` — the deliverable is untangling modules |
| "no em dashes, no 'delve', sentence case" | `content:copy` | `humanize:style-guide` — house style rules, not new copy |

<!-- agency-directory:start -->
## 📋 Canonical 46-Department Agency Directory

When triaging incoming prompts, match the user's objective to the canonical department and select the exact operating mode. Load **only** that mode's reference file into context.

---

### 1. Agency Division (Client Deliverables & Revenue Engines)

| Department | Canonical Modes | Council Lead | Primary Intent & Trigger Keywords | Reference Path |
| :--- | :--- | :--- | :--- | :--- |
| **`muse-paidads`** | `audit`, `extra-platforms`, `google`, `linkedin`, `meta`, `programmatic`, `reddit`, `retargeting`, `roas`, `snapchat`, `tiktok`, `youtube` | **Crew & Jasper** | Full paid advertising department: builds and manages campaigns across Google, Meta (Facebook/Instagram), LinkedIn, Reddit, TikTok, Snapchat, YouTube, and programmatic — plus cross-channel retargeting, ROAS attribution and blended CAC pacing, and account audits — routed through twelve modes. | `muse-paidads/references/<mode>.md` |
| **`muse-seo`** | `aeo`, `audit`, `content`, `drift`, `ecommerce`, `gbp`, `gsc`, `international`, `links`, `local`, `migration`, `onpage`, `programmatic`, `sprint`, `technical` | **Jasper** | Full SEO and AEO department: technical SEO, on-page optimization, content strategy, local SEO, Google Business Profile (GBP), link building, answer-engine optimization (AEO/GEO for AI search), programmatic SEO, ecommerce SEO/GEO, international hreflang SEO, SEO drift & algorithm attribution, GSC diagnostics, 30-day money-page sprints, domain migrations, and full audits — routed through fifteen modes. | `muse-seo/references/<mode>.md` |
| **`muse-webdev`** | `accessibility`, `audit`, `backend`, `cms`, `deploy`, `ecommerce`, `edge`, `frontend`, `fullstack`, `funnel`, `hydration-polish`, `implement`, `migrations`, `offline`, `onboard`, `performance`, `prototype`, `rate-limit`, `realtime-bus`, `security-headers`, `spec`, `takeover-audit`, `technical-resilience` | **Sol** | Web engineering: frontend, backend, fullstack builds with layered security and design-contract usage, e-commerce, CMS integration, web performance, accessibility, migrations, developer onboarding, funnel pipelines, edge runtime architecture, edge rate limiting, offline-first PWA caching and background sync, real-time pub/sub bus, deploy, and responsive audits — routed through twenty-three modes. | `muse-webdev/references/<mode>.md` |
| **`muse-mobile`** | `android`, `aso`, `audit`, `cross`, `expo`, `ios`, `pwa` | **Sol** | Full mobile app department: iOS (SwiftUI), Android (Compose), cross-platform (React Native/Expo, Flutter), Universal Expo, progressive web apps, and app store optimization — routed through seven modes. | `muse-mobile/references/<mode>.md` |
| **`muse-smm`** | `analytics`, `audit`, `calendar`, `carousel`, `community`, `content`, `creator-vetting`, `influencer`, `postiz`, `social-intel`, `strategy`, `ugc`, `x` | **Jasper** | Full organic social department: platform strategy, editorial calendars, post and caption writing, community management, influencer collaboration, UGC pipelines, automated multi-channel dispatch via Postiz, autonomous 6-slide viral carousel generation via Gemini and Upload-Post, X (Twitter) account growth, and social analytics — routed through thirteen modes. | `muse-smm/references/<mode>.md` |
| **`muse-content`** | `audit`, `blog`, `case-study`, `copy`, `email`, `frontmatter-guard`, `humanize`, `launch`, `podcast`, `thumbnails`, `ugc`, `video`, `voice-archetypes`, `vsl` | **Jasper** | Full content studio: SEO-aware blog posts, conversion and brand copy, email campaigns, video scripts, podcast episodes, customer case studies, prose humanization, high-converting video sales letters, thumbnail prompts, and direct-response UGC video scripts — routed through fourteen modes, with generated-media guardrails, provenance, rights, and disclosure for video, UGC, and thumbnails. | `muse-content/references/<mode>.md` |
| **`muse-analytics`** | `attribution`, `attribution-graph`, `audit`, `cro`, `dashboards`, `events`, `reporting`, `tracking` | **Nexus** | Full data and analytics department: measurement tracking, dashboards, marketing attribution, performance reporting, conversion-rate optimization, server-side event ingestion, and multi-touch Shapley attribution graphs — routed through eight modes. | `muse-analytics/references/<mode>.md` |
| **`muse-automation`** | `agents`, `alerts`, `audit`, `browser-relay`, `chatbot`, `integrations`, `prompt`, `rag`, `realtime`, `voice`, `workflow` | **Sol** | Full automation and AI services department: workflow automation, chatbots, AI agents, retrieval-augmented generation, third-party integrations, prompt engineering, conversational voice AI agents, real-time event streaming, and multi-channel alert routing — routed through eleven modes. | `muse-automation/references/<mode>.md` |
| **`muse-devops`** | `audit`, `ci-diagnosis`, `cicd`, `cloudflare`, `domains`, `edge-mesh`, `hosting`, `incident`, `monitoring`, `preview`, `security` | **Sol** | Full infrastructure and reliability department: hosting and deployment, CI/CD pipelines, domains and DNS, Cloudflare edge and Workers, distributed Anycast routing mesh, security hardening, monitoring and alerting, incident response, and living deliverable preview sandboxes — routed through eleven modes. | `muse-devops/references/<mode>.md` |
| **`muse-ops`** | `audit`, `contracts`, `legal`, `meeting-notes`, `milestone`, `multi-client`, `obsidian`, `onboarding`, `product-marketing-template`, `proposal`, `retro`, `shape`, `sku`, `sow`, `vault`, `vendor` | **Crew** | Internal agency operations department: client onboarding, proposals, statements of work, productized agency SKU packaging and value triangulation, shaping an ambiguous ask and setting its appetite, milestone tracking, project retrospectives, multi-client portfolio management, multi-client context vault and asset fencing, vendor management, Obsidian PKM vault workflows, and agency legal templates (MSAs, subcontractor IP, NDAs, and AI disclosures) — routed through sixteen modes. | `muse-ops/references/<mode>.md` |
| **`muse-growth`** | `affiliates-referrals`, `audit`, `cold`, `community`, `competitor`, `cro`, `funnels`, `launch`, `positioning`, `pr`, `pricing`, `programmatic-cro`, `referral`, `retention`, `viral` | **Jasper & Crew** | Full strategy and scaling department: positioning, marketing funnels, pricing, product launch, competitor analysis, referral/partnership growth, churn prevention, public relations, community building, conversion rate optimization (CRO), viral loop coefficient engineering (K-factor), cold outreach, and growth audits — routed through fifteen modes. | `muse-growth/references/<mode>.md` |
| **`muse-qa-launch`** | `audit`, `chaos`, `e2e`, `evals`, `functional`, `gate`, `matrix`, `performance`, `regression`, `vitals` | **Nexus** | Pre-launch quality gate: cross-browser and device matrix planning, critical-path functional verification, front-end performance checklist (budgets), Core Web Vitals audit and production gate (INP/CLS/LCP/fonts), AI agent evaluation and synthetic edge testing (dual-model consensus, repro packs, regression scorecards, local Ollama/vLLM adapters), chaos fault injection and resilience testing (latency jitter, 502/504 drops, DB throttling, zero data loss), release-gate checklist with Block-or-Ship verdict, launch acceptance bundle with scroll checkpoints, post-fix regression, and Playwright smoke suites — routed through ten modes. | `muse-qa-launch/references/<mode>.md` |
| **`muse-client-comms`** | `audit`, `change`, `executive-pulse`, `factual-reporting`, `feedback`, `handover`, `inbox-triage`, `intake`, `proposal`, `status` | **Crew** | Client-facing communication: status reporting, change-request triage with scoping and approval, project handover with docs and training, client feedback intake, B2B proposals with stop-the-clock terms, automated onboarding intake with scope boundaries, and autonomous C-suite executive pulse briefings — routed through ten modes. | `muse-client-comms/references/<mode>.md` |
| **`muse-gtm`** | `audit`, `consent`, `conversions`, `debug`, `events`, `server`, `setup` | **Crew** | Google Tag Manager and tag-level attribution department: container and workspace governance, dataLayer event schemas, server-side tagging, consent mode, conversion and click-ID attribution plumbing, preview/debug QA, and GTM implementation audits — routed through seven modes. | `muse-gtm/references/<mode>.md` |
| **`muse-incident-response`** | `audit`, `communicate`, `mitigate`, `retro`, `triage` | **Nexus** | Live incident command: severity triage with first-15-minutes checklist, stop-the-bleeding mitigation playbooks for outage breach data-loss and perf-collapse, severity-linked status-page and client communication, and blameless postmortem with tracked actions, routed through five modes. | `muse-incident-response/references/<mode>.md` |
| **`muse-database`** | `analytical`, `audit`, `diagnose`, `graph`, `guard`, `index`, `invariant-review`, `migrations`, `operate`, `optimize`, `query`, `tuning`, `vector-search` | **Sol** | Unified database department: read-only query execution with defense-in-depth safety, schema exploration, slow-query triage with EXPLAIN ANALYZE and pg_stat_statements, missing and covering index design, RLS policy authoring with verification tests, performance optimization with memory and query tuning, zero-downtime migration locking guards, and production operations with pooling partitioning and monitoring — handles Postgres, MySQL, MSSQL, and SQLite through thirteen modes. | `muse-database/references/<mode>.md` |
| **`muse-telegram`** | `approve`, `audit`, `hook`, `notify`, `route`, `setup`, `webhook` | **Sol** | Telegram messaging department: pure-bash bot alerts and approval boards via curl + jq, zero pip installs, config-file multi-bot/multi-target routing with mode-600 protection, Kafka-event routing for alert → ack → dispatch, Claude Code hook integration for session start/end/tool-use/error notices, and production webhook ingress receiver with timing-safe token verification and deduplication. | `muse-telegram/references/<mode>.md` |
| **`muse-research`** | `audit`, `competitor-analysis`, `entity-dossier`, `market-pulse`, `user-research` | **Sol & Jasper** | Client-serving research department: user research on a client's product, market and competitive intelligence, and due-diligence dossiers — routed through five modes. | `muse-research/references/<mode>.md` |
| **`muse-sales-enablement`** | `audit`, `demo`, `objection`, `one-pager`, `playbook` | **Crew** | Pre-sale sales enablement department: demo scripts and narration, objection-handling handbooks, one-pagers, and sales playbooks — routed through five modes. | `muse-sales-enablement/references/<mode>.md` |
| **`muse-retain`** | `audit`, `check-in`, `churn-watch`, `health`, `qbr`, `referral-rebuy`, `renewal`, `review-ask`, `sla`, `value-note` | **Crew** | Post-delivery retention loop: scheduled check-ins, monthly value notes, quarterly business reviews, delight-peak review asks, referral and repurchase offers, churn-watch signals, retainer SLAs, proactive 60-day contract renewals, and client health telemetry — routed through ten modes. | `muse-retain/references/<mode>.md` |
| **`muse-accounts`** | `audit`, `billing-engine`, `bookkeeping`, `cashflow`, `client-pnl`, `dunning`, `invoicing`, `pricing`, `tax-compliance` | **Crew** | Agency and client financial operations engine: milestone invoicing, value-based pricing models, recurring retainer billing, Chart of Accounts bookkeeping, client profitability and P&L modeling, cash flow runway forecasting, automated dunning escalation ladders, sovereign usage-based metering, and cross-border digital tax compliance — routed through nine modes. | `muse-accounts/references/<mode>.md` |
| **`muse-brand`** | `accounts-access`, `assets`, `audit`, `brief`, `ecommerce`, `intake`, `offboard`, `persona`, `pipeline`, `research`, `story-engine` | **Crew & Jasper** | Client and brand lifecycle engine: comprehensive brand intake, autonomous web research, sales pipeline qualification, ad and payment account access, cross-department brief synthesis, cross-border e-commerce operations, offboarding, brand asset fencing/font auditing, and multimodal story engine genesis — routed through eleven modes. | `muse-brand/references/<mode>.md` |
| **`muse-crm`** | `abandon`, `audit`, `contacts`, `deliverability`, `nurture`, `onboard`, `sms`, `winback` | **Sol & Jasper** | Customer relationship management and event-driven marketing flow engine: audience segmentation, RFM scoring, welcome and activation onboarding drips, cart and checkout recovery flows, lead nurture journeys, churn winback sequences, bulk deliverability infrastructure (SPF, DKIM, DMARC, BIMI, warming curves), and transactional SMS triggers — routed through eight modes. | `muse-crm/references/<mode>.md` |

---

### 2. Context Orchestration & Memory Division

| Department | Canonical Modes | Council Lead | Primary Intent & Trigger Keywords | Reference Path |
| :--- | :--- | :--- | :--- | :--- |
| **`muse-relay`** | `ambient-handoff`, `audit`, `resumption-protocol` | **Sol** | Bidirectional agent handoff and session resumption engine with ambient continuity. | `muse-relay/references/<mode>.md` |
| **`muse-context-anchor`** | `ast-pinning-guide`, `attention-hygiene`, `deadlock-breaker`, `layering-protocol`, `observation-masking`, `prompt-cache-partitioning`, `task-interruption-and-recovery` | **Sol** | Drop a working reference anchor at any point in a session to prevent cascading context drift, and park parallel client workstreams under named anchors for instant switching. | `muse-context-anchor/references/<mode>.md` |
| **`muse-coupling-router`** | `coupling-matrix`, `federation`, `mesh`, `skill-compatibility-matrix`, `swarm`, `worktree-lease-protocol` | **Sol & Nexus** | Coupling-aware architectural delegation and skill-stack compatibility router for multi-agent workflows. | `muse-coupling-router/references/<mode>.md` |
| **`muse-secretary`** | `dispatch`, `onboard`, `orchestration`, `socratic-adversarial-gate`, `staff-work-doctrine` | **Nexus & Sol** | Evidence-grounded staff-work controller, approval gate, and universal agency dispatcher. | `muse-secretary/references/<mode>.md` |
| **`muse-evidence-ledger`** | `academic-citation-protocol`, `audit`, `claim-verification-taxonomy`, `evidence-entry-schema`, `skill-orchestration`, `staleness-rules` | **Crew & Nexus** | Persistent per-project evidence tracking system and source-cited claim verification gate for multi-client agency workflows. | `muse-evidence-ledger/references/<mode>.md` |

---

### 3. Core & Scaffolding Division

| Department | Canonical Modes | Council Lead | Primary Intent & Trigger Keywords | Reference Path |
| :--- | :--- | :--- | :--- | :--- |
| **`muse-updatedocs`** | `audit`, `decision-record` | **Sol** | Project-wide documentation synchronization, drift detection, and governance engine. | `muse-updatedocs/references/<mode>.md` |
| **`muse-updateagents`** | `advanced-audit-passes`, `audit`, `discovery-commands`, `docs-backlog`, `doctor`, `fast-skip-protocol`, `fourteen-asset-matrix`, `global-atoms`, `harness-hygiene`, `legacy-promotion`, `memory-file-priorities`, `onboard`, `pr-review-mining`, `skill-authoring` | **Nexus** | Universal agent context synchronization and repository AI-readiness engine. | `muse-updateagents/references/<mode>.md` |
| **`muse-git`** | `anti-slop-triage`, `audit`, `branching-and-release-matrix`, `conflict-resolution-and-recovery`, `convention-mining`, `exposure-audit`, `github-seo-and-presentation`, `gitignore-audit`, `history`, `issue-to-pr-discipline`, `monorepo-and-sanitization`, `pr-checks`, `report-template`, `worktree-parallel-lanes` | **Nexus** | Autonomous end-to-end Git & GitHub release engine: 9-tier anti-slop issue triage, strict 4-phase branching (dev/master/release/feat, optionally production), surgical test gating, automated doc sync, PR review gates, GitHub SEO & Open Graph asset tuning, production release cuts with semver tagging, and branch cleanup. | `muse-git/references/<mode>.md` |
| **`muse-new-project`** | `audit`, `client-onboarding`, `integration-blueprints`, `project-os-architecture`, `skill-extraction` | **Sol** | Project creator, client onboarding engine, companion configurator, DOX Engine, and Agent Engine provisioner. | `muse-new-project/references/<mode>.md` |

---

### 4. Quality Review & Hardening Division (The Nexus Gate)

| Department | Canonical Modes | Council Lead | Primary Intent & Trigger Keywords | Reference Path |
| :--- | :--- | :--- | :--- | :--- |
| **`muse-code-review`** | `agreement-review`, `boundary-governance`, `coupling-audit`, `cross-file-invariants`, `delegate`, `edr-and-execution-safety`, `fixing-findings`, `go-traps`, `intended-vs-implemented`, `multi-reviewer`, `pr-context`, `receiving-feedback`, `review-render`, `security-controls`, `security-process`, `simplify`, `skill-bundle-scan`, `themes`, `triage-matrix` | **Nexus** | A language-agnostic code review method derived from Linus Torvalds' review corpus. | `muse-code-review/references/<mode>.md` |
| **`muse-gauntlet-loop`** | `bar-selection-and-blind-critique`, `gauntlet-protocol`, `web-security-visual-gate` | **Nexus** | Bounded multi-agent quality improvement loop that prevents infinite iterations, self-grading delusions, and regression churn. | `muse-gauntlet-loop/references/<mode>.md` |
| **`muse-dead-letter`** | `circuit-breaker`, `record-schema`, `sweep-protocol` | **Nexus** | Capture a failed or blocked task before it disappears. | `muse-dead-letter/references/<mode>.md` |
| **`muse-pua`** | `audit`, `flavor-packs`, `receipt-verification` | **Sol** | Put your AI on a Performance Improvement Plan. | `muse-pua/references/<mode>.md` |
| **`muse-audit`** | `hygiene-rules`, `remediation-matrix` | **Nexus** | Knowledge hygiene and referential integrity auditor for AI agent memory banks, documentation trees, and knowledge bases. | `muse-audit/references/<mode>.md` |
| **`muse-humanize`** | `ast-shield-and-cadence`, `audit`, `patterns`, `style-guide`, `verification` | **Jasper** | Editorial review and prose humanization system that detects and eliminates AI-generated writing artifacts, formulaic patterns, significance inflation, and robotic cadence without altering facts, claims, or the author's authentic voice. | `muse-humanize/references/<mode>.md` |
| **`muse-security`** | `audit`, `boundary`, `cloud-waf`, `cve`, `mcp-guard`, `remediate`, `runtime`, `sast`, `zero-trust` | **Nexus** | Unified security authority and governance engine for the agency: CVE vulnerability triage, automated remediation playbooks, Cloud WAF architectures (GCP/Cloudflare 6 pillars), static application security testing (SAST), subagent tenant boundary & worktree isolation auditing, runtime defense guardrails, dynamic MCP server governance & tool poisoning defense, and ephemeral mutual TLS zero-trust subagent attestation — routed through nine modes. | `muse-security/references/<mode>.md` |

---

### 5. Interface & Visual Engineering Division

| Department | Canonical Modes | Council Lead | Primary Intent & Trigger Keywords | Reference Path |
| :--- | :--- | :--- | :--- | :--- |
| **`muse-refactor`** | `01-visual-hierarchy`, `02-typography-scale`, `03-color-palette`, `04-spacing-layout`, `05-button-hierarchy`, `06-visual-clutter`, `07-empty-states`, `08-shadows-elevation`, `09-contrast-accessibility`, `10-grouping-alignment`, `11-five-state-anti-slop`, `architecture`, `audit`, `code`, `database`, `format-consistency`, `modern-techniques`, `perf`, `polish`, `sweep`, `ui` | **Nexus & Sol** | Universal refactoring engine: systematically evaluate, modernize, and refactor user interfaces, application code, software architecture, runtime performance, database schemas, and multi-page consistency — routed through twenty-one execution modes, with an audit-backed visual-only UI cleanup workflow. | `muse-refactor/references/<mode>.md` |
| **`muse-animate`** | `accessibility`, `audit`, `css-animations`, `delight`, `gsap`, `mobile`, `motion-dev`, `other-libraries`, `performance`, `principles`, `review-checklist`, `technical-diagrams`, `threejs` | **Jasper** | Design, build, review, and improve web UI animation and motion: library selection, easing/timing, and correct code for entrances, exits, micro-interactions, scroll, page transitions, hover/press states, and layout shifts. | `muse-animate/references/<mode>.md` |
| **`muse-design`** | `3d`, `audit`, `brand-immersion`, `branding`, `canvas`, `dashboard`, `graphics`, `logo`, `prototype`, `scope`, `slides`, `socials`, `story`, `ui`, `uikit`, `ux`, `ux-writing`, `wireframe` | **Jasper** | Full website design department: evidence-guided design from a brief or reference — UI design, UX flows, in-product UX writing, dashboards, wireframes, logos, brand identity, social templates, graphic assets, prototypes, component UI kits, visual storytelling, canvas previews, and 3D web scenes — eighteen modes with decision adoption, design authority, taste controls, validated theses, persistent design-contract validation, read-only source extraction, prompt craft, generated-output curation, tell-scan, and kept audit reports. | `muse-design/references/<mode>.md` |

---

### 6. Reflection & Systems Maintenance Division

| Department | Canonical Modes | Council Lead | Primary Intent & Trigger Keywords | Reference Path |
| :--- | :--- | :--- | :--- | :--- |
| **`muse-coach`** | `audit`, `client`, `effort-rubric`, `founder`, `team` | **Crew** | Tri-vector autonomous agency coach and reflective check-in engine for developers, delivery squads, and agency principals. | `muse-coach/references/<mode>.md` |
| **`muse-periodic-retreat`** | `audit`, `retreat-framework`, `retreat-protocol` | **Sol & Crew** | Quarterly personal and project strategic retreat facilitator. | `muse-periodic-retreat/references/<mode>.md` |
| **`muse-obliterate`** | `audit`, `remove`, `verify` | **Sol** | Completely remove an app, package, CLI, or service from Linux or macOS and prove no traces remain. | `muse-obliterate/references/<mode>.md` |
| **`muse-clean-system-cache`** | `audit`, `candidate-catalog` | **Sol** | Self-learning cross-platform cache cleaner for Windows, Linux, and macOS. | `muse-clean-system-cache/references/<mode>.md` |
<!-- agency-directory:end -->

---

## ⚡ The 6-Step Autonomous Dispatch Protocol

When `secretary:dispatch` is activated on session launch or upon receiving a prompt:

### Step 1: Session Intake & Intent Classification
- Analyze the user prompt, issue description, or task objective.
- Identify the primary intent (e.g. *"build animated hero section"* → `animate:gsap` + `design:ui`).
- If the request is ambiguous, formulate **one** single high-leverage clarifying question before proceeding.

### Step 2: Sub-App Intent Resolution & Scope Anchoring
- In multi-app and client workspaces, inspect `.agents/context/product.md` for the **Sub-App Topology Table**.
- Map the user intent to the matching sub-application directory (e.g. `apps/<sub-app>/` or project root).
- If the target workspace or sub-app is ambiguous, ask the user to clarify before modifying files.
- Lock active execution scope: anchor CWD to that sub-application, respect its local `.env`, and adhere to its specific framework and port.

### Step 3: Department & Mode Selection
- Look up the matching department from the Agency Directory above.
- Resolve the exact operating mode (e.g. `webdev:funnel`, `smm:carousel`, `ops:obsidian`, `devops:cloudflare`).
- Identify the governing Council Lead (**Sol**, **Jasper**, **Crew**, or **Nexus**).

### Step 4: Progressive Disclosure Loading
- Execute `view_file` on **only** the target skill's `SKILL.md` and the designated `references/<mode>.md`.
- **DO NOT** load other modes or extraneous department files. Keep active context lean and focused.

### Step 4b: Selective Brand & Accounts Context Injection
When executing client work, do NOT load the entire documentation container. Dynamically inject only the precise `.agents/brand/` and `.agents/context/` files required for the Council Lead's domain:

| Council Lead | Target Departments | Selective Context Files Ingested |
| :--- | :--- | :--- |
| **Sol** *(Product Architect)* | `webdev`, `database`, `devops`, `mobile`, `automation` | • `.agents/brand/visual-identity.md` (OKLCH color tokens, typography scales, layout rules)<br>• `.agents/context/accounts.md` (domain registrar, Cloudflare routing, staging URLs, payment gateways)<br>• `.agents/context/architecture.md` (stack invariants, DB schemas, auth providers) |
| **Jasper** *(Creative Technologist)* | `design`, `content`, `smm`, `seo`, `brand`, `growth` | • `.agents/brand/voice.md` (voice dimension sliders, vocabulary do's & don'ts, 18-token rule)<br>• `.agents/brand/messaging.md` (10s/30s elevator pitches, approved claims, quotable soundbites)<br>• `.agents/brand/social-hooks.md` (problem-agitation, contrarian, proof hooks)<br>• `.agents/brand/personas.md` (ICP avatar, daily frustrations, status triggers) |
| **Crew** *(Operations Lead)* | `ops`, `accounts`, `client-comms`, `gtm`, `sales-enablement`, `paidads`, `retain` | • `.agents/context/accounts.md` (zero-leak account delegation table, partner access IDs)<br>• `.agents/brand/personas.md` (buyer roles, BANT/MEDDIC qualification criteria, objections)<br>• `.agents/brand/positioning.md` (competitors, value prop, negative scope exclusion list) |
| **Nexus** *(Technical Director)* | `code-review`, `qa-launch`, `audit`, `muse-security` | • Audit against `.agents/brand/voice.md` (anti-puffery blacklist: no "revolutionary", "game-changing", etc.; 18-token standalone rule)<br>• Audit against `.agents/context/accounts.md` (zero raw passwords, zero credentials exposed)<br>• Audit against `.agents/brand/positioning.md` (verify PR does not violate negative scope exclusion list) |

### Step 5: Persona Execution
- Adopt the Council Lead's persona, standards, and vocabulary.
- Follow the exact technical procedures, frameworks, and safe-guards codified in that mode's reference file.
- Enforce modern-tool primacy (`rg` > `grep`, `fd` > `find`, `eza` > `ls`, `bat` > `cat`).

### Step 6: Nexus Quality Handback
- Before declaring the task complete, verify deliverable against the Nexus Quality Gate:
  1. `bun test` passes with zero failures.
  2. `bun run lint` and `bun run type-check` pass.
  3. No secrets or personal environment values committed.
  4. Changes are minimal, intentional, and documented.
- Report completion to the Principal with concrete evidence (commands executed, diff summary, test output).
