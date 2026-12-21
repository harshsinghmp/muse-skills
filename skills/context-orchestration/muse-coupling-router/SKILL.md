---
name: muse-coupling-router
aliases: ["task-router","skill-router","coupling-analysis","worktree-lease","coupling-router"]
description: "Coupling-aware architectural delegation and skill-stack compatibility router for multi-agent workflows. Evaluates routing plans against a pre-execution gate (spec alignment, verifiable acceptance criteria, DAG integrity, scope overlap, evidence-backed assumptions) with multi-perspective review for plans of 5+ tasks, analyzes task dependency graphs, shared mutable state, type definitions, and active skill interactions to deterministically route tasks to sequential builders or parallel fan-out workers, and manages multi-tenant worktree federation and lease arbitration across concurrent subagent fleets. Completion claims require verification receipts. Use when asked to route multi-agent work, plan task DAGs, or arbitrate worktree leases."
argument-hint: "[coupling-matrix|skill-compatibility-matrix|worktree-lease-protocol|federation|swarm|mesh]"
user-invocable: true
version: 2.0.0
author: Harsh Singh
license: LicenseRef-MITNC-1.0
platforms: [macos, linux, windows]
category: context-orchestration
metadata:
  skill_orchestration:
    post: ["muse-relay"]
    optional: ["muse-secretary", "muse-gauntlet-loop"]
  category: context-orchestration
  priority: 12
  aliases: ["task-router","skill-router","coupling-analysis","worktree-lease","coupling-router"]
  suggested_skills: ["muse-relay","muse-context-anchor","muse-secretary","muse-gauntlet-loop","muse-updateagents"]
  hermes:
    tags: [coupling, task-routing, subagents, orchestration, multi-agent, architecture, concurrency, skill-compatibility, token-optimization]
    related_skills: [muse-relay, muse-context-anchor, muse-secretary, muse-gauntlet-loop, muse-updateagents]
    suggested_skills: [muse-relay, muse-context-anchor, muse-secretary, muse-gauntlet-loop, muse-updateagents]
    requires_tools: [bash, view_file, grep, glob]
  openclaw:
    category: context-orchestration
    suggested_skills: [muse-relay, muse-context-anchor, muse-secretary, muse-gauntlet-loop, muse-updateagents]
    primary_triggers: ["route tasks","analyze task coupling","audit skill compatibility","optimize token budget","shared worktree","two sessions one checkout","worktree lease"]
    requires_tools: [bash, view_file, grep, glob]
  compatibility: [hermes, openclaw, claude-code, codex, cursor, gemini-cli, opencode]
---

# 🔀 Coupling Router — Architectural Delegation, Skill-Stack & Concurrency Router

> Evaluates the topological coupling of a task breakdown and audits active skill stacks before dispatching subagents. Deterministically routes tightly coupled tasks (shared types, schema migrations, rendering pipelines) to a single sequential builder, dispatches truly orthogonal tasks (isolated test suites, independent docs, separate microservices) to parallel fan-out subagents, and audits installed skills to enforce a Minimal Viable Skill Set (MVSS) that eliminates prompt contradictions and token bloat.

---

## Modes

Every invocation resolves to exactly one mode. Load **only** the matched reference:

| Mode | Trigger phrases | Behavior | Reference |
| :--- | :--- | :--- | :--- |
| **`coupling-matrix`** | "coupling-router coupling-matrix", "coupling-matrix" | Coupling Analysis Matrix Reference | [references/coupling-matrix.md](references/coupling-matrix.md) |
| **`skill-compatibility-matrix`** | "coupling-router skill-compatibility-matrix", "skill-compatibility-matrix" | Skill Compatibility & Conflict Matrix Reference | [references/skill-compatibility-matrix.md](references/skill-compatibility-matrix.md) |
| **`worktree-lease-protocol`** | "coupling-router worktree-lease-protocol", "worktree-lease-protocol" | Worktree Lease Protocol | [references/worktree-lease-protocol.md](references/worktree-lease-protocol.md) |
| **`federation`** | "worktree federation", "federate worktrees", "worktree fleet", "spawn worktree", "sweep worktrees" | Multi-tenant worktree federation, zero-collision fleet management, and automated stale sweeper | [references/federation.md](references/federation.md) |
| **`swarm`** | "swarm dispatcher", "agent swarm", "byzantine consensus", "dag wave", "swarm consensus", "token budget arbiter", "multi-agent quorum" | Multi-agent DAG wave dispatcher, Byzantine consensus quorum, token budget arbiter, and cascade pruning | [references/swarm.md](references/swarm.md) |
| **`mesh`** | "swarm mesh", "node identity", "task claim", "claim a task", "lease heartbeat", "stale heartbeat failover", "ledger reconciliation", "multi-process swarm simulation" | Node identity, atomic task claim, lease heartbeat and stale failover, ledger reconciliation, and deterministic local multi-process simulation | [references/mesh.md](references/mesh.md) |

## When to Use

### Trigger Conditions
Execute this skill when:
1. **Planning Multi-Agent Delegation**: You have a task list or project plan with 2 or more subtasks.
2. **Auditing Skill-Stack Compatibility**: Multiple agent skills are installed or active, risking prompt contradictions, overlapping triggers, or token budget exhaustion.
3. **Enforcing Minimal Viable Skill Set (MVSS)**: Trimming secondary/redundant skills when a primary dominant skill (e.g., `updateagents`, `git`, `refactor-ui`, `code-review`) already covers the execution scope.
4. **Preventing Merge Collisions**: Multiple files or modules share mutable state, type contracts, or lifecycle flows.
5. **Deciding Concurrency Strategy**: Resolving whether to spawn subagents concurrently in parallel or pipeline them sequentially.
6. **Complex Refactors**: Multi-layer changes spanning database schemas, API controllers, and frontend clients.
7. **Shared Checkout, Multiple Sessions** (`/worktree-lease`): Another agent session (or a human) may be working in the same git clone — acquire or respect the worktree lease before switching branches, touching stashes, or staging shared files.

### Anti-Triggers
Do NOT use this skill when:
- Executing a single atomic task in the current conversation without subagents.
- Running simple batch queries or file searches across unrelated directories where only one skill is needed.

---

## Quick Reference

### Coupling Decision Matrix

```
                        ┌───────────────────────────────┐
                        │   Task Graph Dependency &     │
                        │    Skill Stack Pre-Flight     │
                        └──────────────┬────────────────┘
                                       │
                ┌──────────────────────┴──────────────────────┐
                ▼                                             ▼
     ┌──────────────────────┐                      ┌──────────────────────┐
     │    HIGH COUPLING     │                      │     LOW COUPLING     │
     │ - Shared type defs   │                      │ - Independent files  │
     │ - DB schema updates  │                      │ - Separate docs/libs │
     │ - Pipeline state     │                      │ - Isolated unit tests│
     └──────────┬───────────┘                      └──────────┬───────────┘
                │                                             │
                ▼                                             ▼
     ┌──────────────────────┐                      ┌──────────────────────┐
     │ SEQUENTIAL PIPELINE  │                      │   PARALLEL FAN-OUT   │
     │ Single builder agent │                      │ Concurrent subagents │
     │ with linear commits  │                      │ with disjoint scopes │
     └──────────────────────┘                      └──────────────────────┘
```

### Coupling Classification Rubric

| Level | Characteristics | Recommended Execution Strategy |
| :--- | :--- | :--- |
| **High Coupling ($C \ge 0.6$)** | Tasks touch the same files, share database models, or depend on intermediate outputs | **Strict Sequential**: Single agent runs steps linearly |
| **Medium Coupling ($0.3 \le C < 0.6$)** | Tasks share read-only interfaces but write to separate modules | **Staged Pipelining**: Step 1 locks interfaces $\rightarrow$ Steps 2a/2b fan out |
| **Low Coupling ($C < 0.3$)** | Zero overlapping write paths, separate namespaces, zero shared mutable state | **Parallel Fan-Out**: Spawn independent concurrent subagents |

### Skill Compatibility & Conflict Matrix

| Active Skill Candidate | Co-Active Candidate | Interaction | Conflict / Overlap Description | Deterministic Resolution |
| :--- | :--- | :--- | :--- | :--- |
| **`updateagents`** | `new-project` | Synergistic | `updateagents` audits and synchronizes context; `new-project` provisions stack code. | **Sequential**: Run `updateagents` to audit/prepare context before or after scaffolding. |
| **`code-review`** | Generic Refactor Skills | Conflicting | Generic refactor prompts encourage speculative code reorganization, whereas Linus/Karpathy demands surgical, minimal diffs. | **Override with Linus**: Linus/Karpathy surgical diff rule dominates. Disallow broad refactoring outside stated task scope. |
| **`git`** | Ad-Hoc VCS Prompts | Conflicting | Ad-hoc git prompts may attempt direct commits to `master` or unstructured messages. `git` enforces strict dev-branch staging and Conventional Commits. | **Suppress Ad-Hoc**: Route all VCS actions strictly through `git` lifecycle. Silence conflicting direct-commit instructions. |
| **`refactor-ui`** | Generic CSS / Styling Skills | Conflicting / Redundant | Generic UI prompts introduce decorative border clutter and arbitrary hex colors, violating Refactoring UI heuristics. | **Suppress Generic UI**: Enforce `refactor-ui` 11 heuristics and 5-state anti-slop coverage. |
| **`gauntlet-loop`** | Single-Shot Test Prompts | Synergistic | Single-shot tests provide early unit signals; `gauntlet-loop` provides bounded regression cycling. | **Pipeline**: Run fast unit checks locally; invoke `gauntlet-loop` at milestone hardening gate. |
| **`secretary`** | Autonomous Execution Skills | Synergistic / Supervisory | Autonomous skills move fast; `secretary` holds SHA-256 evidence approvals and dissent preservation. | **Supervisor Role**: `secretary` acts as quality gatekeeper. Tasks pass through secretary approval before merging. |

### Skill Precedence Hierarchy

```
Tier 1: Governance & Verification (secretary, evidence-ledger, gauntlet-loop)
   └── Tier 2: Review & Correctness Doctrine (code-review / Karpathy)
         └── Tier 3: Architecture & Context Engines (coupling-router, updateagents, new-project)
               └── Tier 4: Domain Implementation Specialists (refactor-ui, design, updatedocs, git)
                     └── Tier 5: Ad-Hoc / Generic Prompts (Suppressed when higher tiers active)
```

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

### Step 0 — Worktree Lease Gate (shared checkouts)

Before any git mutation (branch switch, stash push/pop, `git checkout --`, commit, branch force-update) in a clone that another session may share:

1. **Probe** `.agents/artifacts/WORKTREE-LEASE.md`. Absent → acquire (write owner/branch/heartbeat/scope/notes, ≤20 lines). Present with a fresh heartbeat (≤30 min) → you are the second session: take a separate `git worktree add` directory (preferred), stay read-only, or wait — never mutate shared git state. Present with a stale heartbeat → takeover: append a takeover line, preserve any WIP recorded in the lease `notes` as foreign.
   - One-command gate: `bun <skill-dir>/coupling-router/scripts/worktree-lease.ts probe --owner <id> --scope "<paths>"` (exit 0 = clear to mutate, exit 1 = defer; also `hold` and `release` subcommands).
2. **Re-probe before each mutation**; stage explicit paths only; never pop a stash you did not create; audit shared-surface diffs hunk-by-hunk (skills.json, llms.txt, README, CHANGELOG).
3. **Release at close**: fold state into `HANDOFF.md`, delete the lease, leave a residual-state note for whatever stays in the worktree.

Full contract, takeover rules, and the collision repair ladder: `references/worktree-lease-protocol.md`.

### Step 1 — Skill-Stack Compatibility & Conflict Audit
1. **Inventory Candidate Skills**: Identify all installed or triggered skills requested for the workflow.
2. **Pairwise Conflict Check**: Consult `references/skill-compatibility-matrix.md` to evaluate interactions between candidate skills.
3. **Resolve Contradictory Directives**:
   - If an instruction contradiction exists (e.g. broad speculative refactoring vs surgical diff discipline), enforce the higher precedence tier and silence the subordinate rule.
4. **Select Minimal Viable Skill Set (MVSS)**:
   - Suppress redundant secondary skills (e.g., suppress `new-project` Stage 0 if `updateagents --audit` is active; suppress generic styling if `refactor-ui` is active).
5. **Enforce Token Budget Gate**:
   - Ensure the total active skill prompt footprint remains $\le 6,000$ tokens ($\le 3$ active skills per subagent context).
   - Prune auxiliary skills into staged sequential handoffs if the token budget is exceeded.
6. **Co-Load + Disambiguate (family-agnostic orchestrator surface)** (source: `samber/cc-skills-golang` `golang-how-to`, MIT — generalized: intents below are placeholders, each skill family ships its own intent→primary+secondary table):
   - For each task load the **primary skill plus all applicable secondaries together at start** — a task rarely belongs to one skill (e.g. build-API loads design + testing + error-handling; debug-panic loads troubleshooting + safety).
   - When two candidate skills overlap, show the **boundary table first** (one owner per cluster: measure vs optimize vs root-cause; concepts vs tool-specific; internal-bug vs external-threat) and load the owner, not both.
   - Optional always-load directive: must-always-apply skills get one line in the project agent-config so routing never forgets them.
7. **Interactive Selection Surface** (source: `alirezarezvani/command-guide` v1.0.0, signed SLSA L2 — generalized cross-runtime; no `/plan`/`/tdd`/`/compact` names):
   - Request-type → workflow flowchart: new feature → spec/plan → tests-first → implement → review; bug → reproducer test → fix → review; review request → reviewer skill; build/test failure → fixer → verify → review; context pressure → handover/compact at milestone boundary; docs → docs skill.
   - Parallel-vs-sequential rule: independent review axes (quality, security, e2e) fan out; dependency chains (plan → implement → review) stay sequential.
   - Auto-triggers (no user request needed): code written → review; build fails → fixer; auth/sensitive-data touched → security review; complex feature → planner.

### Step 2 — Plan-Evaluation Gate (pre-execution)

Before any dispatch, evaluate the routing plan itself against five checks. A plan that fails any check is **rejected and reworked** — not dispatched with caveats:

| # | Check | Reject When |
| :--- | :--- | :--- |
| 1 | **Spec alignment** | Every task must trace to a declared spec/source requirement; unclaimed work is cut or the spec is amended first |
| 2 | **Verifiable acceptance criteria** | A task without testable done-criteria cannot be dispatched — it produces unverifiable completion claims |
| 3 | **DAG integrity** | Dependency graph has cycles, or tasks reference dependencies not in the plan |
| 4 | **Scope overlap with completed work** | A task reimplements what an earlier task already delivered |
| 5 | **Evidence-backed assumptions** | Estimates and premises cite an artifact (measurement, doc, receipt) — not speculation |

The primary verdict is spec alignment: a plan missing spec alignment is rejected as primary, before the other checks are even consulted.

**Sizing + checkpoint gate** (source: `addyosmani/agent-skills` `planning-and-task-breakdown`): size every task XS (1 file) / S (1–2) / M (3–5) / L (5–8) / XL (8+ = split further); split on "and" in title or >3 acceptance criteria; dependency-graph-first ordering (foundations first); checkpoint every 2–3 tasks (tests pass, build clean, review before proceeding).

**Phase-0 capability map** (source: `addyosmani/agent-skills` `spec-driven-development`): before any module spec is written, emit stable kebab-case module ids, a one-way dependency direction, and the build order; no `SPEC-<id>.md` is written until the map gates it.

**Monorepo family — turbo-core portable** (source: `wshobson/agents` `monorepo-management` + `turborepo-caching`): pnpm workspaces, pipeline `dependsOn: ["^build"]` + declared outputs, persistent dev tasks, remote cache, affected-gate (build/test only what changed), cache-miss triage. Nx legs (tags + affected + library types feature/ui/data-access/util/shell) and Bazel legs (fine-grained targets + remote execution) gated on adoption — turbo only unless trivial.

**Multi-perspective review (plans with ≥5 tasks):** a large plan is reviewed through more than one lens before dispatch — at minimum three, in sequence: (1) **spec/devil's-advocate lens** — does each task trace to the spec, and what premise could invalidate it; (2) **coupling lens** — write-overlap matrix, interface locks, wave structure (the checks of Steps 3–4); (3) **failure lens** — for each wave, what happens when it fails: recovery owner, dead-letter route, dependent-skip policy. Findings from each lens are recorded against the plan; unresolved findings reject the plan. Single-lens review is acceptable only below 5 tasks.

### Step 3 — Dependency & Artifact Overlap Audit
1. List all planned subtasks: $T_1, T_2, \dots, T_n$.
2. For each task, list intended **Input Dependencies** and **Target Write Files**.
3. Calculate the Write-Overlap Matrix:
   - If two tasks write to the same file or package interface $\rightarrow$ **HIGH COUPLING ($C \ge 0.6$)**.
   - If Task $B$ reads the output of Task $A$ before starting $\rightarrow$ **SEQUENTIAL DEPENDENCY**.

### Step 4 — Interface Invariant Check
Audit whether shared types, API schemas, or configuration contracts are already established and locked:
- **Unlocked Interfaces**: Must be assigned to a single precursor task before any downstream work begins.
- **Locked Interfaces**: Downstream implementations can safely parallelize.

### Step 5 — Emit Routing Plan (`ROUTING_PLAN.md`)
Output structured routing instructions:
- **Skill Stack Allocation**: Active Minimal Viable Skill Set (MVSS) and explicitly suppressed skills.
- **Execution Strategy**: `SEQUENTIAL` | `STAGED_PIPELINE` | `PARALLEL_FAN_OUT`.
- **Task Ordering Graph**: Mermaid DAG showing execution phases, barriers, and subagent assignments.
- **Context Allocation**: Explicit scope and file boundaries for each assigned agent.
- **Lease Handshake** (shared checkouts): every git-mutating task spec embeds the one-command lease probe (`scripts/worktree-lease.ts probe --owner <task-id> --scope "<paths>"`) as its first step; tasks whose scopes overlap on one checkout are never dispatched concurrently.
- **Implementation-Existence Clause**: every task marked complete in the plan carries a verification receipt — the test run, file path, or command output proving the work exists and passes. A completion claim without a receipt reopens the task.

### Step 6 — Swarm Mesh Claim & Reconciliation (multi-node execution)

Once the DAG is dispatched, workers claim work through the mesh instead of assuming an assignment:

1. **Register + claim**: `bun <skill-dir>/coupling-router/scripts/swarm-mesh.ts claim --state <dir> --node <id>` — a claim is an `O_EXCL` file creation, so two nodes can never own the same task. Verdicts: `CLAIMED`, `ALREADY_HELD`, `STALE_TAKEOVER`, `RECLAIMED`, `NO_TASK`.
2. **Heartbeat at milestones**: `beat --state <dir> --node <id> --task <id>`. A `CLAIMED` task whose heartbeat exceeds the TTL is stale and takeover-eligible; the `attempt` number fences the previous holder out of `complete`.
3. **Reconcile before accepting the run**: `reconcile --state <dir>` must exit `0` with an empty anomaly list. `UNCLAIMED_TASK`, `ORPHAN_CLAIM`, `STALE_CLAIM`, `PLAN_DRIFT`, and `UNKNOWN_NODE` each name the exact task and node that disagree.
4. **Prove the protocol locally**: `simulate --state <dir> --workers N` spawns real processes against one state directory. Do not expose a network control plane until that simulation is deterministic and green.

Full contract, state layout, and failure modes: `references/mesh.md`.

---

## Pitfalls

- **Skill Token Bloat**: Loading 5+ skills simultaneously, exhausting 30–50% of the context window with redundant instructions before reading user code.
- **Contradictory Mandates**: Running un-audited skills where one demands "speculative architectural refactoring" and another demands "surgical, minimal diffs".
- **False Parallelism**: Spawning 3 parallel agents to write client, server, and shared types simultaneously guarantees merge conflicts and divergent interfaces.
- **Premature Concurrency**: Parallelizing tasks before the database schema or shared interfaces are committed and tested.
- **Dispatching an Unverified Plan**: Skipping the Plan-Evaluation Gate because the plan "looks right" — spec-misaligned or unverifiable tasks produce rework that exceeds the gate's cost by an order of magnitude.
- **Unverified Completion Claims**: Accepting "done" from a subagent without a verification receipt — premature completion is the #1 multi-agent failure mode.
- **Over-Serialization**: Forcing documentation, standalone unit tests, and independent CSS styling into sequential bottlenecks when they share zero files.
- **Blind Staging in a Shared Checkout**: `git add .` in a clone where another session left WIP sweeps their hunks into your commit; a branch switch behind their back orphans their uncommitted work onto the wrong branch. Probe the lease first; stage explicit paths only.

---

## Verification

Before executing subagent delegation:
1. [ ] Plan-Evaluation Gate passed: spec alignment, verifiable acceptance criteria, DAG integrity, no overlap with completed work, evidence-backed assumptions.
2. [ ] Active skills audited for trigger collisions and contradictory instructions against the Precedence Hierarchy.
3. [ ] Minimal Viable Skill Set (MVSS) selected; redundant secondary skills marked as `SUPPRESSED`.
4. [ ] Combined skill instruction token footprint verified within budget ($\le 6,000$ tokens).
5. [ ] No two parallel tasks have overlapping target write file paths.
6. [ ] Shared types and database schemas are fully committed before fan-out begins.
7. [ ] Output `ROUTING_PLAN.md` provides unambiguous subagent assignments, skill stacks, isolation boundaries, and verification receipts for every completion claim.
8. [ ] Worktree lease probed (and held, if mutating) before every branch switch, stash operation, or shared-surface staging; foreign WIP untouched.
9. [ ] Phase-0 capability map emitted (module ids, one-way deps, build order) before any module spec.
10. [ ] Mesh claims reconciled: every dispatched task resolves to exactly one `DONE` claim and `scripts/swarm-mesh.ts reconcile` exits `0` with no anomalies.
