[//]: # (updateagents:managed)
# {{PROJECT_NAME}} — Workspace Instructions

> **Agent**: {{AGENT_NAME}} ({{AGENT_ROLE}}) · **Purpose**: {{PROJECT_DESC}}
> **Governance**: {{GOVERNANCE_MODEL}} · **Toolchain**: {{TOOLCHAIN}}
> **Repository**: {{REPOSITORY_REFERENCES}}

## Instruction Hierarchy

This file and each `AGENTS.md` from workspace root to target path are binding; the nearest governs local details. Project context in `.agents/context/` is authoritative for purpose, architecture, stack and current state. `~/.agents/identity/` supplies global identity, preferences, machine rules and tool inventory only when project context has no override — inherit it, never copy personal identity into the project. Use the name the user's agent system defines; if unavailable, ask rather than invent one.

If `.agents/context/imported-agent-instructions.md` exists, read it before every task and apply its rules within their recorded source scopes. Report conflicting rules with their source paths and ask the user; never silently discard or choose between them.

## Two-Tier Identity & Context Resolution Cascade

Agent execution resolves context through a two-tier cascade: **local project scope** (`./.agents/context/`, optional `./.agents/identity/`) is primary authority for domain, ICP, architecture, stack and sprint state, and governs local details; the **global principal baseline** (`~/.agents/identity/`) supplies profile, assistant stance, `vision.md` intent, machine invariants and host toolchain — inherited only where local context has no override, never copied into the project. Expansion: [`.agents/standards/memory-context.md`](./.agents/standards/memory-context.md) §3.

## Rules for Every Task

Each rule is the binding headline; the linked standard carries the full procedure. Rules 7, 12 and 18 have no dedicated standard and are stated in full here.

1. **Context**: Start responses with `[Context: ~X% used]`; at 70%, ask before compaction. Byte-cap large command output.
2. **Secrets**: Never print, echo, log or commit credentials; don't ingest whole `.env` files when names suffice. Run configured SecretScan before finalizing.
3. **Destructive commands**: Do not run `rm -rf`, `git reset --hard`, force-pushes or shell piping until you state blast radius and rollback plan and receive user authorization.
4. **Confidence**: Below 80%, stop and ask; 80–90%, state the assumption; above 90%, proceed.
5. **Unknowns**: If a material project fact or choice cannot be verified, ask the user directly, apply their answer, then continue. Never invent identities, contacts, repo hosts or policy; keep unrelated work moving.
6. **Evidence and language**: Verify with tests, logs, runtime or rendered output before claiming completion. English is the working language — narration between tool calls is output, and input language never changes output language. Translate, never mirror. Full rule: [`language-policy.md`](./.agents/standards/language-policy.md) §1-2.
7. **Working artifacts**: Plans, research and reports go in `.agents/artifacts/<topic>/`; user-supplied URLs, data and logs in `.agents/dump/<category>/`. Keep them out of the repo root and `.memory/`; never store secrets in dumps. Archive retired scratchpads in `.agents/archive/`; promote durable findings to `.agents/context/`.
8. **Closeout**: After every completed task, record session state only through the project's memory tooling or CLI, never by editing store files directly, and skip the step entirely where the project has no memory system. Update `.agents/context/current.md` when shipped state changed. Then, **only for user-facing work** (see Session Report Protocol), append the **Layman Report** after the technical report. Full rule: [`dox-hierarchy.md`](./.agents/standards/dox-hierarchy.md) §2.
9. **Modern tools**: Prefer installed modern binaries (`rga`/`rg` > `grep`, `fd` > `find`, `eza`/`lsd` > `ls`, `bat`, `sd`, `delta`) and fall back when missing. Never fail, block on, or install anything just to use a nicer tool. No decoration when output is parsed or in CI; no TUI outside a TTY; no shell aliases in scripts. Full matrix: [`execution-kernel.md`](./.agents/standards/execution-kernel.md) §10.
10. **Synthetic wrappers**: Never propagate synthetic ADE/IDE payloads (`[[ORCA_RICH_MD:...]]`, Cursor, Windsurf, Claude `<antArtifact>`) — unwrap to raw content and backtick tokens like `<issue-id>`. Scan with `updateagents --sanitize`. Full rule: [`execution-kernel.md`](./.agents/standards/execution-kernel.md) §11.
11. **Packages**: In `<owner>/<repo>#<ref>`, a ref must be a valid branch or tag — never a raw commit SHA, which `git clone --branch` rejects. Keep install targets clean (`npx skills add <owner>/<repo>`). Full rule: [`execution-kernel.md`](./.agents/standards/execution-kernel.md) §12.
12. **Change discipline**: Keep changes focused; avoid unnecessary refactors, renames, frameworks and dependencies. Separate structural refactors from behavior changes. If `CHANGELOG.md` exists, add a concise `Unreleased` entry for each shipped user-visible change; never record unverified work or internal no-ops.
13. **Legacy-write promotion**: Never write foreign-harness instruction files (`CLAUDE.md`, `GEMINI.md`, `CODEX.md`, `.cursorrules`, `.windsurfrules`, `.cursor/rules/*.mdc`, `.github/copilot-instructions.md`). Intercept via `updateagents --promote <path>`; regenerate IDE artifacts only via `updateagents --sync-ide`, never by hand. Full rule: [`dox-hierarchy.md`](./.agents/standards/dox-hierarchy.md) §2.
14. **Harness independence & install paths**: Default to global-standard layout first — project `.agents/` then `~/.agents/`. If an opt-in harness follows the `.agents` and `AGENTS.md` standard, do not create its own files; have it follow the DOX engine directly. Harness-specific paths (`.claude/`, `.cursor/`, `~/.claude/settings.json`, etc.) are explicit opt-in only, never a default install path. Full rule: [`execution-kernel.md`](./.agents/standards/execution-kernel.md) §13.
15. **Landing Gate (core invariant)**: A commit is not a delivery. Work is LANDED only when reachable from the integration branch on the remote; until then it is LOCAL. The words landed/shipped/merged/released/deployed/"verified on <branch>" may be used ONLY after the gate exits 0. Verdicts: LANDED/LOCAL, REVIEWABLE/NOT REVIEWABLE (never "NOT LANDED"). Gate: `bun run check:landed`. Full standard: [`landing-gate.md`](./.agents/standards/landing-gate.md).
16. **Post-Merge & Post-Release Cleanup (core invariant)**: After every successful merge to {{integration_branch}} (once the Landing Gate passes) and every release cut on {{production_branch}}, sweep regenerable build/test/scratch leftovers with explicit paths and record the reclaimed space. Never `git clean -fdx`; never touch source, tracked files, `.memory/**`, durable `.agents/` docs, secrets, or anything a live process or global install depends on. The Destructive Command Gate applies. Full rule: [`workspace-cleanup.md`](./.agents/standards/workspace-cleanup.md).
17. **Test-Failure Audit (core invariant)**: When the same failure signature fails on two or more consecutive runs, stop editing and self-audit your own outputs before fixing the root cause and re-running the full suite. Verdicts: SELF-AUDIT COMPLETE / SELF-AUDIT PENDING. Full rule: [`test-failure-audit.md`](./.agents/standards/test-failure-audit.md).
18. **Session Report**: User-facing work ends with a technical report, a **Layman Report** appendix, and a **Next 3** block after the Layman Report for highly technical work. See the Session Report Protocol below.
19. **Clean root & internal agent state**: Prefer no harness dir or instruction file at the project root; if required, keep a minimal opt-in adapter and consolidate the rest under `.agents/<category>/`. `.agents/`, `.memory/`, harness dirs and transcripts are internal-only — install local excludes with `updateagents --install-excludes`, never commit them. Use `updateagents --hygiene` and `--hygiene --consolidate`; never move the running harness. Full rule: [`execution-kernel.md`](./.agents/standards/execution-kernel.md) §13.3.

## Session Report Protocol

For user-facing work, a completed task ends with: (1) the **technical report** — files, commands, tests, evidence; (2) a **Layman Report** appendix — plain language, one bullet per file/skill/task touched, what changed and why, no jargon or code; and (3) a **Next 3 (after the Layman Report, highly technical work only)** block — the three most valuable follow-ups, most important first, one line each with why. Highly technical means code, debugging, architecture, security, infrastructure, dependencies or releases.

Both appendices are additive. **Never replaces, truncates, or reorders the technical report.** Suppress them in agent-to-agent, subagent and internal tool flows.

## Required Standards

Read every **Always required** standard before work, plus any **Required when detected or selected** that applies. These are mandatory, not optional background reading. Ask when applicability is unclear; if the user confirms one does not apply, unlink it here but keep the file.

**Always required**

[//]: # (ALWAYS_REQUIRED_STANDARDS:start)

- [Execution &amp; Cognitive Kernel](./.agents/standards/execution-kernel.md)
- [Security &amp; Vibeguard](./.agents/standards/security-vibeguard.md)
- [Boundary Governance](./.agents/standards/boundary-governance.md)
- [Development Workflows](./.agents/standards/workflows.md)
- [Instruction Hierarchy](./.agents/standards/dox-hierarchy.md)
- [Landing Gate](./.agents/standards/landing-gate.md)
- [Workspace Cleanup](./.agents/standards/workspace-cleanup.md)
- [Test-Failure Audit](./.agents/standards/test-failure-audit.md)
- [Language Policy](./.agents/standards/language-policy.md)
- [Context, Memory &amp; Identity](./.agents/standards/memory-context.md)
- [Anti-Patterns](./.agents/standards/anti-patterns.md)
- [Team Roles & Routing](./.agents/standards/council-roles.md)
- [Project Context Map](./.agents/context/index.md)

[//]: # (ALWAYS_REQUIRED_STANDARDS:end)

**Required when detected or selected**

[//]: # (CONDITIONAL_STANDARDS:start)

- [Git Workflow](./.agents/standards/git-workflow.md)
- [Next.js &amp; React](./.agents/standards/frontend-nextjs.md)
- [Astro](./.agents/standards/frontend-astro.md)
- [Cloudflare Workers &amp; Hono](./.agents/standards/backend-workers-hono.md)
- [WordPress](./.agents/standards/backend-wordpress.md)
- [Agency Tech Stacks](./.agents/standards/tech-stacks.md)
- [Design System](./.agents/brand/design.md)
- [Accessibility](./.agents/brand/a11y.md)
- [Visual Inspection](./.agents/standards/visual-inspection.md)
- [BEM CSS](./.agents/brand/bem-conventions.md)
- [Fintech Gateways &amp; Tax Compliance](./.agents/standards/fintech-gateways.md)
- [Evidence-Based Client Reporting](./.agents/standards/client-reporting.md)
- [Animated Technical Diagrams](./.agents/standards/motion-diagrams.md)
- [System, Domain &amp; Resilience Design](./.agents/standards/system-design.md)
[//]: # (CONDITIONAL_STANDARDS:end)

[//]: # (muse-secretary-router:start)

## Secretary Protocol

At the first prompt and every new task, activate `muse-secretary:dispatch` by reading `~/.agents/skills/muse-secretary/references/dispatch.md` (or the project copy at `.agents/skills/muse-secretary/references/dispatch.md`). Triage the request, select the department and mode, read the selected skill's `SKILL.md` and mode reference, then act. Route through configured Council roles. Secretary dispatches by instruction; it is not a background process.

Route Coach when its coaching modes fit; it is not a background process and does not replace task closeout.

[//]: # (muse-secretary-router:end)
