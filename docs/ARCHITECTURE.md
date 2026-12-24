# Architecture & System Design

## Overview

**Muse Skills** (`@harshsinghmp/muse-skills`) is an enterprise-grade agent skill repository and governance toolkit within the **Muse** ecosystem. It provides autonomous AI agents with structured operational capabilities for Project Operating System provisioning, workspace memory synchronization, PIP performance enforcement, subagent coordination, error triage, and context anchoring.

All skills follow a dual-layer architecture:
1. **Universal Metadata Layer**: Extended YAML frontmatter (with Hermes metadata, tools, and platform requirements) parsed natively by `npx skills`, Claude Code, Cursor, and Hermes.
2. **Deterministic Markdown Execution Engine**: Standard RFC sections (`When to Use`, `Quick Reference`, `Procedure`, `Pitfalls`, `Verification`) ensuring zero-hallucination execution across all LLM models.

---

## Technical Stack

| Layer | Technology | Specification / Standard |
| :--- | :--- | :--- |
| **Package Runtime** | Node.js / Bun | ECMAScript Modules (`"type": "module"`) |
| **Skill Protocol** | RFC Agent Skills Standard | YAML Frontmatter + Markdown Body |
| **Metadata Engine** | Hermes Metadata Schema | `metadata.hermes` namespace with tags, dependencies, and tools |
| **CLI & Registry** | `npx skills` / `skills.sh` | Global repository discovery & tree installation |
| **Scaffolding Tooling** | TypeScript / Bun | Strict-mode project OS generation (`new-project.ts`) |
| **Validation Suite** | Bash & Node.js | Memory file assertion & JSON schema validation |
| **Version Control** | Git + Meaningful Commit Protocol | Semantic versioning (`v10.0.0`) with structured changelog |

---

## Directory Structure

```
muse-skills/
├── docs/                           # Canonical technical documentation
│   ├── ARCHITECTURE.md             # System architecture & data flow
│   ├── CHANGELOG.md                # Historical archive (frozen at v7.8.0; canonical is ../CHANGELOG.md)
│   └── SKILL_SPECIFICATION.md      # RFC skill authoring standard
│
│   # All 46 skills live under skills/{core-engine,quality-review,
│   # context-orchestration,reflection-maintenance,design-interface,agency-delivery}/
│
├── muse-updatedocs/               # Documentation sync & drift detection (Priority #1)
│   ├── agents/openai.yaml          # Agent tool definition
│   ├── examples/sample-sync-report.md # Sample sync report
│   ├── references/                 # 16 drift rules, ledger & doc policies
│   ├── scripts/updatedocs.ts       # Documentation sync & ledger CLI
│   ├── README.md                   # Child documentation
│   └── SKILL.md                    # Core operational procedure
│
├── muse-new-project/               # Project OS & governance scaffolder (Priority #5)
│   ├── agents/openai.yaml          # Agent tool definition
│   ├── references/                 # 7 architecture, CLI & onboarding docs
│   ├── scripts/new-project.ts      # Scaffolding engine
│   ├── README.md                   # Child documentation
│   └── SKILL.md                    # Core operational procedure
│
├── muse-updateagents/              # Agent Context Synchronization & AI-Readiness Engine (Priority #2)
│   ├── agents/openai.yaml          # Agent tool definition
│   ├── examples/before-after.md    # Synthesis examples
│   ├── references/                 # 14-Asset matrix, fast-skip protocol & priority tables
│   ├── scripts/                    # updateagents, doctor, github-scaffold, instruction-migration, terrain-audit, tool-audit, agents-template, validate-memory-file.sh
│   ├── templates/                  # Canonical Agent Engine DOX templates (.agents/, AGENTS.md, etc.)
│   ├── README.md                   # Child documentation
│   └── SKILL.md                    # Core operational procedure
│
├── muse-git/                       # Autonomous Git & GitHub release engine (Priority #3)
│   ├── agents/openai.yaml          # Agent tool definition
│   ├── references/                 # 15 branching, triage & troubleshooting guides
│   ├── scripts/                    # git-preflight, gitignore-audit, pr-convention-miner
│   ├── RELEASE-NOTES.md            # Tiered release-notes template
│   ├── README.md                   # Child documentation
│   └── SKILL.md                    # Core operational procedure
│
├── muse-pua/                       # PIP performance & structured debugging
│   ├── agents/openai.yaml          # Agent tool definition
│   ├── examples/sample-pip-report.md # Real-world diagnostic report
│   ├── references/                 # 3 audit, flavor-pack & receipt guides
│   ├── README.md                   # Child documentation
│   └── SKILL.md                    # Core operational procedure
│
├── muse-context-anchor/            # Working reference snapshot generator
│   ├── agents/openai.yaml          # Agent tool definition
│   ├── examples/                   # Sample single & workstream anchors
│   ├── references/                 # 7 pinning, layering & recovery guides
│   ├── scripts/anchor.ts           # Anchor helper CLI
│   ├── README.md                   # Child documentation
│   └── SKILL.md                    # Core operational procedure
│
├── muse-dead-letter/               # Failed/blocked task triage & capture
│   ├── agents/openai.yaml          # Agent tool definition
│   ├── examples/                   # Sample dead-letter & repro pack
│   ├── references/                 # 3 circuit-breaker, schema & sweep guides
│   ├── README.md                   # Child documentation
│   └── SKILL.md                    # Core operational procedure
│
├── muse-code-review/               # Linus Torvalds style code review & Karpathy doctrine
│   ├── agents/openai.yaml          # Agent tool definition
│   ├── examples/sample-review.md   # Review verdict example
│   ├── references/                 # 19 review, coupling & security guides
│   ├── scripts/code-review.ts      # Code-review helper CLI
│   ├── README.md                   # Child documentation
│   └── SKILL.md                    # Core operational procedure
│
├── muse-refactor/                  # Universal full-stack refactoring engine (21 modes: ui, code, architecture, perf, db, sweep, polish, etc.)
│   ├── agents/openai.yaml          # Agent tool definition
│   ├── examples/sample-5-state-refactor.md # 5-state refactor example
│   ├── references/                 # 10 mode guides & 11 UI heuristic references
│   ├── scripts/                    # audit-ui.ts & check-contrast.ts
│   ├── README.md                   # Child documentation
│   └── SKILL.md                    # Core operational procedure
│
├── muse-gauntlet-loop/             # Bounded multi-agent quality improvement loop
│   ├── agents/openai.yaml          # Agent tool definition
│   ├── examples/sample-gauntlet-run.md # Real-world gauntlet run
│   ├── references/                 # 3 critique, gauntlet & visual-gate guides
│   ├── scripts/anti-drift.ts       # Anti-drift check helper
│   ├── README.md                   # Child documentation
│   └── SKILL.md                    # Core operational procedure
│
├── muse-secretary/                 # Evidence-grounded staff-work controller & approval gate
│   ├── agents/openai.yaml          # Agent tool definition
│   ├── examples/sample-approval-packet.md # Hash approval packet
│   ├── references/                 # dispatch, routing/mode signals & staff-work doctrine (7 files)
│   ├── scripts/                    # secretary.ts & routing-defaults.ts
│   ├── README.md                   # Child documentation
│   └── SKILL.md                    # Core operational procedure
│
├── muse-coupling-router/           # Coupling-aware architectural delegation router
│   ├── agents/openai.yaml          # Agent tool definition
│   ├── examples/sample-routing-decision.md # Task DAG plan
│   ├── references/                 # 6 coupling, federation & lease guides
│   ├── scripts/                    # swarm-dispatcher, swarm-mesh, worktree-federation, worktree-lease
│   ├── README.md                   # Child documentation
│   └── SKILL.md                    # Core operational procedure
│
├── muse-evidence-ledger/           # Source-cited claim verification gate
│   ├── agents/openai.yaml          # Agent tool definition
│   ├── examples/                   # Sample claim ledger, brief & ledger entries
│   ├── references/                 # 6 citation, taxonomy & staleness guides
│   ├── scripts/commitment-sweep.ts # Commitment sweep helper
│   ├── README.md                   # Child documentation
│   └── SKILL.md                    # Core operational procedure
│
├── muse-coach/                     # Daily reflective check-in & effort scorecard
│   ├── agents/openai.yaml          # Agent tool definition
│   ├── examples/sample-standup-log.md # Daily log example
│   ├── references/                 # 5 effort-rubric & coaching guides
│   ├── scripts/                    # coach.ts & wisdom-updater.ts
│   ├── README.md                   # Child documentation
│   └── SKILL.md                    # Core operational procedure
│
├── muse-periodic-retreat/          # Quarterly strategic retreat facilitator
│   ├── agents/openai.yaml          # Agent tool definition
│   ├── examples/sample-quarterly-review.md # Quarterly review artifact
│   ├── references/                 # 3 retreat framework & protocol guides
│   ├── scripts/wisdom-updater.ts   # Wisdom updater helper
│   ├── README.md                   # Child documentation
│   └── SKILL.md                    # Core operational procedure
│
├── muse-audit/                     # Knowledge hygiene & referential integrity auditor
│   ├── agents/openai.yaml          # Agent tool definition
│   ├── examples/sample-audit-report.md # Hygiene report artifact
│   ├── references/                 # hygiene-rules.md & remediation-matrix.md
│   ├── README.md                   # Child documentation
│   └── SKILL.md                    # Core operational procedure
│
├── muse-obliterate/                # Complete app/package removal & trace verification (3 modes: remove, audit, verify)
│   ├── agents/openai.yaml          # Agent tool definition
│   ├── references/                 # 3 mode guides + pacman-orphans.md support ref
│   ├── README.md                   # Child documentation
│   └── SKILL.md                    # Core operational procedure
│
├── muse-clean-system-cache/        # Cross-platform development & design cache cleaner (Priority #20)
│   ├── agents/openai.yaml          # Agent tool definition
│   ├── references/                 # audit.md & candidate-catalog.md
│   ├── scripts/                    # clean-cache.sh, clean-cache.cmd, discover-projects.ps1, host-vitals.ts
│   ├── README.md                   # Child documentation
│   └── SKILL.md                    # Core operational procedure
│
├── muse-humanize/                  # Editorial review & prose humanization engine (Priority #21)
│   ├── agents/openai.yaml          # Agent tool definition
│   ├── references/                 # 5 patterns, style guide & verification rubrics
│   ├── README.md                   # Child documentation
│   └── SKILL.md                    # Core operational procedure
│
├── muse-animate/                   # UI motion & animation: 9-mode router, Three.js WebGL & moving SVGs (Priority #22)
│   ├── agents/openai.yaml          # Agent tool definition
│   ├── examples/micro-interaction.md # Micro-interaction example
│   ├── references/                 # 13 motion, Three.js, easing & accessibility guides
│   ├── README.md                   # Child documentation
│   └── SKILL.md                    # Core operational procedure
│
├── muse-design/                    # Website design department head (18 modes: ui, ux, wireframe, logo, brand, dashboard, ux-writing, etc.)
├── muse-paidads/                   # Paid advertising department head (12 modes: google, meta, linkedin, etc.)
├── muse-seo/                       # Search & AEO department head (14 modes: technical, onpage, content, local, links, aeo, programmatic, ecommerce, international, drift, gsc, sprint, migration, audit)
├── muse-webdev/                    # Web engineering department head (23 modes: frontend, backend, fullstack, accessibility, etc.)
├── muse-mobile/                    # Mobile app engineering department head (7 modes: ios, android, cross, expo, pwa, aso, audit)
├── muse-smm/                       # Organic social media department head (13 modes: strategy, content, creator-vetting, etc.)
├── muse-content/                   # Content studio department head (14 modes: blog, copy, email, video, podcast, etc.)
├── muse-analytics/                 # Data & analytics department head (8 modes: tracking, dashboards, attribution, cro, etc.)
├── muse-automation/                # Automation & AI services department head (11 modes: workflow, chatbot, agents, rag, etc.)
├── muse-devops/                    # Infrastructure & reliability department head (11 modes: hosting, cloudflare, security, etc.)
├── muse-ops/                       # Agency operations department head (16 modes: onboarding, proposal, contracts, etc.)
├── muse-growth/                    # Strategy & scaling department head (14 modes: positioning, pricing, launch, referrals, etc.)
├── muse-qa-launch/                 # Pre-launch quality gate (10 modes: matrix, functional, gate, regression, etc.)
├── muse-client-comms/              # Client communications & triage (10 modes: status, change, handover, feedback, etc.)
├── muse-gtm/                       # Google Tag Manager & tag-level attribution department (7 modes: setup, events, server, consent, conversions, debug, audit)
├── muse-incident-response/         # Live incident command (5 modes: triage, mitigate, communicate, retro, audit)
├── muse-database/                  # Unified database department (13 modes: query, diagnose, index, guard, operate, etc.)
├── muse-telegram/                  # Telegram messaging department (7 modes: notify, approve, hook, route, setup, webhook, audit)
├── muse-research/                  # Client research department head (5 modes: user-research, market-pulse, entity-dossier, etc.)
├── muse-sales-enablement/          # Pre-sale sales enablement department head (5 modes: demo, objection, playbook, etc.)
├── muse-retain/                    # Post-delivery retention loop head (10 modes: check-in, value-note, qbr, review-ask, etc.)
├── muse-security/                  # Unified external security workflows & Cloud WAF audit (9 modes)
├── muse-accounts/                  # Financial operations engine & multi-gateway reconciliation (9 modes)
├── muse-brand/                     # Client lifecycle & brand governance department head (11 modes + 50-pt intake audit)
├── muse-crm/                       # Customer relationship management & email/SMS flows (8 modes)
│
├── tests/                          # Automated TDD test suite
│   ├── skills.test.ts              # Catalog, schema, and RFC assertions
│   ├── agent-engine.test.ts        # Agent-engine sandbox conformance
│   ├── doc-sync.test.ts            # Doc drift detection
│   ├── extract-skill.test.ts       # Skill extraction gates
│   └── hardening.test.ts           # Drift pins: parity, lease gate, CI perms
│
├── CHANGELOG.md                    # Canonical semantic version changelog
├── CONTRIBUTING.md                 # Meaningful Git Commit Protocol
├── LICENSE                         # Apache License, Version 2.0
├── NOTICE                          # Attribution notice (Muse Skills + MuseMemory)
├── llms.txt                        # Machine-readable LLM documentation index
├── package.json                    # Package metadata & keywords
├── README.md                       # Main repository overview
├── scripts/                        # Repository gates, exporters & sync tooling
└── skills.json                     # Skill catalog registry
```

---

## Core Execution Flows

### Flow 1: Skill Discovery & Universal Ingestion

```mermaid
sequenceDiagram
    participant User as Developer / Agent
    participant CLI as npx skills CLI
    participant Registry as skills.json
    participant Target as Local Workspace (.agents/skills)

    User->>CLI: npx skills add harshsinghmp/muse-skills --skill <name>
    CLI->>Registry: Fetch skills.json catalog
    Registry-->>CLI: Return skill path & tool dependencies
    CLI->>Target: Copy skill bundle (<name>/SKILL.md, README.md, agents/)
    Target-->>User: Skill ready for Claude / Hermes / Codex / Cursor
```

### Flow 2: Project OS Provisioning (`muse-new-project`)

```mermaid
graph TD
    Trigger([User triggers /muse-new-project]) --> Scaffolder[bun new-project.ts]
    Scaffolder --> Tree["Stages 1-2: Identity & Hierarchical Decision Tree"]
    Tree --> Wiring["Stage 3: Official Packages & Companion Wiring"]
    Wiring --> Tokens["Stage 4: OKLCH / BEM Tokens & Styles"]
    Tokens --> Intake["Stages 5-6: Client Onboarding, Intake Docs & Brand"]
    Intake --> Closeout["Stage 7: AGENTS.md / .agents/context/ Closeout"]
    Closeout --> Ready([Project OS Initialized])
```

### Flow 3: Subagent Handoff & Failure Recovery (`muse-relay` ➔ `muse-dead-letter` ➔ `muse-pua`)

```mermaid
graph LR
    Orchestrator[👑 Muse Orchestrator] -->|1. Generate Handoff Packet| HO[🤝 muse-relay]
    HO -->|2. Dispatch Context| Worker[⚡ Subagent Worker]
    Worker -->|3a. Task Succeeds| Done([✅ Verifiable Receipt])
    Worker -->|3b. Task Fails / Blocks| DL[📮 muse-dead-letter]
    DL -->|4a. Mechanical Fix| Retry([🔄 Retry Packet])
    DL -->|4b. Judgment Escalation| Escalate([🚨 Council Escalation])
    DL -->|4c. Complex Stall / Deflection| PUA[🛡️ muse-pua PIP Enforcement]
    PUA -->|5. 7-Pt Checklist & PoC| Solved([🎯 Deep Resolution])
```

---

## Configuration & Governance

1. **`skills.json`**: Primary catalog registry consumed by skill discovery engines. Requires `name`, `description`, `path`, `version`, `tools`, and `tags`.
2. **`package.json`**: Defines package metadata, validation scripts (`bun run validate`), and keyword tags.
3. **`CONTRIBUTING.md`**: Enforces the **Meaningful Git Commit Protocol** across all changes.
4. **Vibeguard Protocol**: Zero-credential exposure invariant applied across all scripts, documentation, and transcripts.
