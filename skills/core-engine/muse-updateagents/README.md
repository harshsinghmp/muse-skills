# 🧠 `updateagents` Skill

> Project Agent Context Synchronization & DOX Architecture Maintenance.

Synchronize AI-agent instructions and project context with the **actual current state of the workspace**.

This skill is not merely an `AGENTS.md` updater. It determines what project information has changed, identifies which agent-facing instruction files are authoritative, updates only necessary content, preserves intentional human-authored material, and validates the resulting context.

---

## ⚡ Core Principles & Features

- **🎯 Agent-Relevant Knowledge**: Captures actionable commands, architecture boundaries, and sources of truth. Strictly avoids full file dumps, debug output, and transient noise.
- **🔒 HARD BOUNDARY — MuseMemory (`.memory/**`)**: The `.memory/` directory is exclusively owned and managed by MuseMemory. `updateagents` **never** reads, writes, modifies, deletes, or validates `.memory/**`.
- **🌐 Workspace-Scoped**: Operates strictly within the current working directory. Never traverses above the workspace.
- **🛠️ Smart DOX Retrofit**: If a workspace lacks the Progressive Disclosure DOX architecture, `updateagents` safely provisions the 9-folder `.agents/` container, migrates existing facts into `.agents/context/`, and archives legacy instruction files.
- **🔄 Single Source of Truth**: Houses the master DOX templates (`updateagents/templates/`), synchronizing all 22 modular rulebooks (including modern WordPress, fintech gateways, boundary governance, client reporting, motion diagrams, negative anti-patterns, and visual inspection) and brand baselines with **zero duplicate templates**.
- **📊 14-Asset AI Readiness Audit**: Evaluates repo maturity with Stage-0 Fast-Skip and CI gating (`--fail-under N`).
- **🏛️ Autonomous Secretary Dispatch**: Automatically ensures that the root `AGENTS.md` carries the Secretary Protocol router (`secretary:dispatch`), guaranteeing autonomous triage across all 46 departments on first run or session start.
- **🛡️ Synthetic Artifact Sanitization**: Strips proprietary IDE wrappers (`[[ORCA_RICH_MD]]`, Cursor markers) automatically via `--sanitize`.
- **🛡️ Legacy-Write Promotion Interceptor**: Intercepts attempts to write or update foreign-harness instruction files (`CLAUDE.md`, `GEMINI.md`, `CODEX.md`, `.cursorrules`, etc.), classifies the content into `.agents/standards/` (rule-like) or `.agents/context/` (facts), deduplicates on whitespace normalization, captures provenance, archives original bytes, and resyncs `AGENTS.md` via `--promote <path>`.
- **📚 Documentation-Point Backlog Bridge**: Consumes `.docs-ledger.json` from the last agent watermark to the latest point whose agent-facing docs are complete, appends an idempotent block to `.agents/context/current.md`, and stops at the first pending point so agent context never claims a change it has not learned. Forgotten sessions recover from the ledger instead of Git archaeology (`--docs-backlog`).
- **🧹 Harness Hygiene & Clean Root**: Detects IDE/ADE/CLI artifacts at the project root, skips the currently running harness so nothing breaks mid-session, archives and consolidates the rest under `.agents/<category>/`, and installs local-only `.git/info/exclude` patterns so agent state never reaches a public remote (`--hygiene`, `--install-excludes`, `--hygiene --check-public`).
- **⚖️ Global Invariant Atom Table Telemetry**: Audits active global invariant atoms against the $\le 20$ atom attention cap to prevent model instruction fatigue and context bloat.
- **📏 Compact Size Control**: Enforces concise instruction files (<8KB preferred, 12KB hard ceiling).

---

## 💻 Usage

### Agent Prompt Cues
```
"update agents.md"
"sync project agent context"
"make repo AI-ready"
"audit repository readiness"
"retrofit this project with the DOX architecture"
"refresh agent rules and standards"
"promote legacy CLAUDE.md into DOX standards"
```

### Direct CLI Execution
```bash
# Run context synchronization in current working directory
bun skills/core-engine/muse-updateagents/scripts/updateagents.ts

# Intercept and promote a foreign-harness instruction write into .agents/
bun skills/core-engine/muse-updateagents/scripts/updateagents.ts --promote CLAUDE.md

# Promote explicit content string into .agents/
bun skills/core-engine/muse-updateagents/scripts/updateagents.ts --promote .cursorrules --content "Always run bun test before pushing."

# Audit 14 tracked assets for repository AI-readiness
bun skills/core-engine/muse-updateagents/scripts/updateagents.ts --audit

# Gate CI on minimum readiness score (exits 1 if score < 12)
bun skills/core-engine/muse-updateagents/scripts/updateagents.ts --audit --fail-under 12

# Scan and sanitize synthetic ADE/IDE artifacts
bun skills/core-engine/muse-updateagents/scripts/updateagents.ts --sanitize

# Directly scaffold missing Agent Engine assets
bun skills/core-engine/muse-updateagents/scripts/updateagents.ts --scaffold

# Explicitly confirm GitHub hosting when no remote/package metadata is set
bun skills/core-engine/muse-updateagents/scripts/updateagents.ts --scaffold --github

# Confirm a non-GitHub host; workflow files are removed only with a second explicit confirmation
bun skills/core-engine/muse-updateagents/scripts/updateagents.ts --scaffold --no-github --confirm-remove-github-workflows

# Remove existing GitHub workflows only after confirming a non-GitHub project
bun skills/core-engine/muse-updateagents/scripts/updateagents.ts --scaffold --confirm-remove-github-workflows

# Context Token-Budget & Decay Health Meter
bun skills/core-engine/muse-updateagents/scripts/updateagents.ts --budget

# Install Git Pre-Commit Hook (Stack Guard + Freshness Check)
bun skills/core-engine/muse-updateagents/scripts/updateagents.ts --install-hook

# Provision Monorepo Sub-App Context
bun skills/core-engine/muse-updateagents/scripts/updateagents.ts --subapp <name>

# Lint Context Markdown Links & @-imports
bun skills/core-engine/muse-updateagents/scripts/updateagents.ts --lint-context

# Compile standards into .cursor/rules/*.mdc and .github/copilot-instructions.md
bun skills/core-engine/muse-updateagents/scripts/updateagents.ts --sync-ide

# Validate standards against installed package.json dependencies
bun skills/core-engine/muse-updateagents/scripts/updateagents.ts --lint-rules

# Archive completed historical milestones (>14d) into .agents/archive/milestones/
bun skills/core-engine/muse-updateagents/scripts/updateagents.ts --archive-sprints

# Consume documented points since the last agent watermark into .agents/context/current.md
bun skills/core-engine/muse-updateagents/scripts/updateagents.ts --docs-backlog
bun skills/core-engine/muse-updateagents/scripts/updateagents.ts --docs-backlog --docs-backlog-limit 20

# Clean the project root (active harness is always skipped)
bun skills/core-engine/muse-updateagents/scripts/updateagents.ts . --hygiene
bun skills/core-engine/muse-updateagents/scripts/updateagents.ts . --hygiene --consolidate
bun skills/core-engine/muse-updateagents/scripts/updateagents.ts . --hygiene --check-public

# Keep agent state internal via .git/info/exclude (never committed .gitignore)
bun skills/core-engine/muse-updateagents/scripts/updateagents.ts . --install-excludes

# Canon-drift check: compare .agents/standards/ against master canon (no writes; exits 1 on drift)
bun skills/core-engine/muse-updateagents/scripts/updateagents.ts --check-canon

# Selectively adopt the master-canon version of one standard (or "all")
bun skills/core-engine/muse-updateagents/scripts/updateagents.ts --refresh <name>   # e.g. git-workflow.md
bun skills/core-engine/muse-updateagents/scripts/updateagents.ts --refresh all

# Run in simulation mode without writing files
bun skills/core-engine/muse-updateagents/scripts/updateagents.ts --dry-run
```

---

## 📋 The 17-Step Synchronization Procedure

```
Project State
      ↓
Change Detection (git diff, status)
      ↓
Impact Analysis (NEW | CHANGED | OBSOLETE)
      ↓
Source-of-Truth Resolution (package.json, configs)
      ↓
Agent Context Delta
      ↓
Scoped Synchronization & DOX Retrofit
      ↓
Validation & Size Check (<8KB, .memory untouched)
      ↓
Updated Agent Context
```

1. **Establish Workspace Context**: Verifies `cwd` and excludes `.memory/**`.
2. **Discover Agent Context**: Finds supported runtime instruction files, nested rule sets, and Markdown/text files inside generic agent/rule/instruction/prompt directories; snapshots exact originals, imports scoped rules into `.agents/context/imported-agent-instructions.md`, and installs lightweight adapters to the shared `AGENTS.md` engine. Only runtime instruction files are adapted: files under `references/` or `templates/` are content, never instruction sources, so rules ported into a reference playbook stay there.
3. **Inspect Project State**: Reads canonical sources (`package.json`, build/test configs).
4. **Context Integrations**: Utilizes `codegraph`, `rtk`, or `ponytail` if present.
5. **Build Context Delta**: Categorizes changes into `NEW`, `CHANGED`, `OBSOLETE`, `CONFLICTING`.
6. **Determine Targets**: Targets smallest correct scope.
7. **Preserve Existing Knowledge**: Protects intentional human notes and ADRs.
8. **DOX Scaffolding & Context Placement**: Scaffolds if absent; otherwise preserves every supported instruction source, migrates its complete contents with provenance, and adapts each runtime without silently losing rules. **An existing root `AGENTS.md` is never regenerated** — its content is preserved verbatim and only the shared routers are merged in.
9. **Standards Synchronization**: Syncs all 22 rulebooks from `updateagents/templates/` (including modern WordPress, fintech gateways, boundary governance, client reporting, motion diagrams, negative anti-patterns, and visual inspection) and displays the Invariant Atom Table telemetry.
10. **Capture Commands**: Verifies commands against actual package scripts.
11. **Capture Architecture**: Documents system boundaries and data flows.
12. **Capture Sources of Truth**: Explicitly records authoritative files.
13. **Capture Agent Rules**: Records operational invariants and Vibeguard policies.
14. **Downstream Synchronization**: Propagates changes affecting types or tests.
15. **Size & Noise Control**: Validates instruction file sizes (<8KB target).
16. **Validate**: Runs `validate-memory-file.sh` to confirm invariants.
17. **Report**: Generates a structured change summary.
