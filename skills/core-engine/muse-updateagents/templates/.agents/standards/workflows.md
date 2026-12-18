# 🔄 Agent Development Workflows & Phase Gates

> **Lifecycle Doctrine**: Every engineering task moves through deterministic phases scaled to its classification tier. Bypassing quality gates is strictly prohibited.

---

## 1. Scaled Task Classification Tiers

To balance velocity with rigor, overhead is strictly proportional to task risk:

| Classification | Scope & Criteria | Required Phases & Gates |
| :--- | :--- | :--- |
| **`tiny-fix`** | < 3 files, typo, CSS token tweak, no semantic/logic change | Direct edit + 1-line verification check. Skips heavy planning. |
| **`quick-win`** | < 1 module, localized bug fix, small feature enhancement | Scoping → Implement → Targeted Test & Review. |
| **`feature`** | Multi-file additions, new endpoints, stateful UI flows | Full 5-Phase Pipeline (Scoping → Plan → Implement → Review → Ship). |
| **`architecture-change`** | Core schemas, database migrations, auth, global router/build refactors | Full 5-Phase Pipeline + Architecture Decision Record (ADR) + Hardening Quality Gate. |

---

## 2. The 5-Phase Execution Pipeline

```
[ 📋 1. Scoping & Intake ] ──► [ 📐 2. Plan ] ──► [ ⚡ 3. Implement ] ──► [ 🛡️ 4. Review & Hardening ] ──► [ 🚢 5. Ship & Archive ]
```

### Phase 1: 📋 Scoping & Intake (Orchestrator)
- **Decomposition Gate**: For multi-feature requests, decompose the input into a structured Feature Inventory before writing individual specifications.
- **Classification Freeze**: Lock task classification (`tiny-fix`, `quick-win`, `feature`, `architecture-change`). Silent scope expansion mid-implementation is prohibited. If scope grows, pause and notify the user.
- Identify the target tech direction (Astro / Instatic / Payload + Next.js).
- Load active constraints from `./.agents/context/` (and via the project's memory tooling or CLI if a memory system is configured; fallback: load from `./.memory` if present).

### Phase 2: 📐 Plan & Design
- For `feature` and `architecture-change` tasks, generate an implementation plan inside `.agents/artifacts/`.
- Satisfy the **Task Start Gate**:
  1. **Goal**: What exact outcome is required?
  2. **Mechanism**: What is the root cause / structural design?
  3. **Proof**: What exact automated or visual observation proves success?

### Phase 3: ⚡ Implement (Architect / Creative)
- Apply **The Confidence Gate** (<80% Stop, 80-90% State Assumption, >90% Proceed).
- Apply **Read-Before-Write**: Inspect target files, imported types, and callers before modifying code.
- Apply **Preparatory Refactoring**: Restructure cleanly before introducing functional changes.
- Respect code limits (pure UI components < 200 lines, custom hooks `use<Feature><Action>`).

### Phase 4: 🛡️ Review & Hardening (Quality Gate)
- Run targeted automated tests (`bun test` / `vitest`).
- Run the environment secret scan (e.g., `gitleaks detect` or local audit tool).
- Verify WCAG 2.2 AA accessibility and responsive mobile breakpoints.

### Phase 5: 🚢 Ship & Archive (Operations)
- Create structured Conventional Commits following the Git standard.
- **Archive Work Artifacts**: Move completed plans or temporary scratchpads into `.agents/archive/` using the timestamped format `[title]-[YYYYMMDD-HHMMSS].md`.
- **DOX Pass**: Update `./.agents/context/current.md` and the nearest owning `AGENTS.md`.
- **Workspace Cleanup**: after the DOX pass, run the post-merge/post-release sweep with explicit paths only and record the reclaimed space in the closeout. See [Workspace Cleanup](./workspace-cleanup.md).
- **Memory Update**: Record session state only through the project's memory tooling or CLI, never by editing store files directly, and skip the step entirely where the project has no memory system (fallback to `./.memory` via tooling or CLI).

---

## 3. Evidence & Verification Protocol

### A. The Validation Tagging Rule
- Any claim in `./.agents/context/product.md` regarding user demand, pain points, willingness to pay, or ICP must carry an explicit inline tag:
  - `[validated]`: Verified through direct interaction with a real paying/active user (not a friend, team member, or hypothetical persona).
  - `[assumption]`: A working hypothesis or founder best-guess that must be tested via customer discovery (`gtm:discovery`) before building load-bearing features or marketing campaigns.
- Never convert `[assumption]` to `[validated]` without citing real user evidence or an entry in `evidence-ledger.md`.

### B. The Anti-Puffery Standard
- In all public documentation, README files, and landing page copy, unprovable superlatives are banned:
  - Prohibited: *"powerful"*, *"seamless"*, *"next-gen"*, *"revolutionary"*, *"best-in-class"*, *"game-changing"*.
  - Required: Concrete, quantified, and verifiable metrics (e.g., *"sub-15ms p99 latency"*, *"1-command setup"*, *"100% test pass rate"*).

### C. Universal Industry Vertical Alignment Standard
- Every client project MUST declare its **Industry Vertical** in `.agents/context/product.md`:
  - `developer_tools`: APIs, CLIs, SDKs, open-source libraries, dev infrastructure, AI agent harnesses.
  - `b2b_saas`: Enterprise software, internal ops, HR, CRM, financial management, team collaboration.
  - `ecommerce_retail`: D2C retail, physical consumer products, apparel, marketplace shops.
  - `professional_services`: Legal, accounting, marketing/design agencies, consulting firms.
  - `local_healthcare`: Dental/medical practices, local contractors, fitness gyms, hospitality.
  - `creator_media`: Newsletters, podcasts, education courses, paid communities.
- **Strict Anti-Mismatch Guard**:
  - All downstream agents (`design`, `webdev`, `smm`, `content`, `paidads`, `seo`) MUST inspect the project's vertical before selecting templates, layouts, components, or copy.
  - NEVER apply developer-first components (terminal boxes, code grids, API tabs, GitHub star badges) to retail, services, local business, or non-technical SaaS clients. Mismatching industry archetypes is classified as a P0 deliverable defect.

