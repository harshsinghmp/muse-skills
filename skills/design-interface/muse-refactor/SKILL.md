---
name: muse-refactor
aliases: ["refactor-ui", "refactoring", "code-refactor", "ui-polish", "ui-audit", "architecture-refactor", "perf-refactor", "database-refactor", "refactor-anything", "refactor"]
description: "Universal refactoring engine: systematically evaluate, modernize, and refactor user interfaces, application code, software architecture, runtime performance, database schemas, and multi-page consistency — routed through twenty-one execution modes, with an audit-backed visual-only UI cleanup workflow. Use when asked to refactor UI components or layouts, clean up this UI, apply design-audit fixes, clean up code smells and reduce cyclomatic complexity, decouple architectural modules and boundaries, optimize runtime performance and bundle sizes, refactor database schemas with zero downtime, sweep consistency across an entire app, or run a pre-release polish pass. Not for novel feature creation from scratch (new-project/webdev) or full security vulnerability exploitation (muse-security)."
argument-hint: "[ui|code|architecture|perf|database|sweep|polish|audit|01-visual-hierarchy|02-typography-scale|03-color-palette|04-spacing-layout|05-button-hierarchy|06-visual-clutter|07-empty-states|08-shadows-elevation|09-contrast-accessibility|10-grouping-alignment|11-five-state-anti-slop|modern-techniques|format-consistency]"
user-invocable: true
version: 2.1.0
author: Harsh Singh
license: Apache-2.0
platforms: [macos, linux, windows]
category: design-interface
metadata:
  skill_orchestration:
    pre: ["muse-design"]
    post: ["muse-code-review"]
    optional: ["muse-animate", "muse-gauntlet-loop"]
  category: design-interface
  priority: 10
  aliases: ["refactor-ui", "refactoring", "code-refactor", "ui-polish", "ui-audit", "architecture-refactor", "perf-refactor", "database-refactor", "refactor-anything", "refactor"]
  suggested_skills: ["muse-design", "muse-gauntlet-loop", "muse-code-review", "muse-animate", "muse-database"]
  hermes:
    tags: ["refactor", "refactor-ui", "code-refactoring", "architecture", "performance", "database-refactoring", "ui-design", "tailwind", "typography", "color-palette", "visual-hierarchy", "accessibility", "clean-code", "wcag-2.2", "container-queries", "ui-sweep", "polish", "ui-cleanup", "cleanup-plan", "keep-protection"]
    related_skills: ["muse-design", "muse-gauntlet-loop", "muse-code-review", "muse-animate", "muse-database"]
    suggested_skills: ["muse-design", "muse-gauntlet-loop", "muse-code-review", "muse-animate", "muse-database"]
    requires_tools: ["view_file", "replace_file_content", "write_to_file", "run_command"]
  openclaw:
    category: design-interface
    suggested_skills: ["muse-design", "muse-gauntlet-loop", "muse-code-review", "muse-animate", "muse-database"]
    primary_triggers: ["refactor this UI", "clean up this UI", "refactor this function", "clean up this code", "refactor architecture", "optimize performance", "refactor schema", "make pages consistent", "final polish before launch"]
    requires_tools: ["view_file", "replace_file_content", "write_to_file", "run_command"]
  compatibility: [hermes, openclaw, claude-code, codex, cursor, gemini-cli, opencode]
---

# 🪄 refactor — Universal Refactoring Engine

One unified department for systematic software refactoring across all layers of the stack. Transforms legacy, messy, or inconsistent code and interfaces into clean, maintainable, and high-performance production assets without altering external behavior.

---

## Modes

Every invocation resolves to exactly **one** mode. Match the request, then load only the matched reference:

| Mode | Trigger phrases | Behavior | Reference |
|:---|:---|:---|:---|
| **ui** | "refactor this UI", "clean up this UI", "UI cleanup", "apply design audit findings", "make this look professional", "improve design", "fix contrast", "refactoring-ui", "ui polish" | Visual and interface refactoring: 10 Refactoring UI atomic heuristics, spacing ladders, modern container queries, typography hierarchy, WCAG 2.2 contrast parity, and audit-backed visual-only UI cleanup workflow | [references/ui.md](references/ui.md) |
| **code** | "refactor this function", "clean up this code", "reduce complexity", "make this DRY", "extract method" | Code-level refactoring: cyclomatic complexity reduction, SOLID principles, eliminating dead code, function extraction, and TypeScript strict typing | [references/code.md](references/code.md) |
| **architecture** | "refactor codebase structure", "decouple modules", "clean architecture", "break circular dependency", "modularize" | Structural refactoring: modular boundaries, separating business logic from UI/framework, domain-driven organization, and dependency inversion | [references/architecture.md](references/architecture.md) |
| **perf** | "optimize performance", "refactor for speed", "reduce bundle size", "fix memory leak", "perf refactor" | Runtime & build refactoring: algorithmic efficiency ($O(n^2) \rightarrow O(n)$), tree-shaking, component memoization, dynamic imports, and Core Web Vitals optimization | [references/perf.md](references/perf.md) |
| **database** | "refactor schema", "zero-downtime migration", "normalize tables", "fix N+1 queries", "db refactor" | Data layer refactoring: non-breaking column migrations, query optimization, indexing strategy, and ORM query batching | [references/database.md](references/database.md) |
| **sweep** | "sweep consistency", "unify all pages", "standardize components across app", "design consistency" | Multi-page consistency refactoring (strictly on-demand, never runs automatically): sweeping duplicate components into single sources of truth, aligning button styles, cards, and patterns across the app | [references/sweep.md](references/sweep.md) |
| **polish** | "final polish before release", "clean up deprecated code", "pre-merge polish", "ship readiness" | Pre-launch refactoring pass: dead-letter triage, deprecated API cleanup, lint/formatting sweep, and edge-case hardening | [references/polish.md](references/polish.md) |
| **`audit`** | "pre-refactor audit", "audit codebase health", "refactor scope audit" | Measured pain, test-covered seams, blast radius, surgical-diff and rollback discipline — before code moves. | [references/audit.md](references/audit.md) |
| **01-visual-hierarchy** | "01-visual-hierarchy" | Establish Visual Hierarchy | [references/01-visual-hierarchy.md](references/01-visual-hierarchy.md) |
| **02-typography-scale** | "02-typography-scale" | Apply a Stepped Typography Scale | [references/02-typography-scale.md](references/02-typography-scale.md) |
| **03-color-palette** | "03-color-palette" | Build a Functional Color System | [references/03-color-palette.md](references/03-color-palette.md) |
| **04-spacing-layout** | "04-spacing-layout" | Apply a Consistent Spacing Grid | [references/04-spacing-layout.md](references/04-spacing-layout.md) |
| **05-button-hierarchy** | "05-button-hierarchy" | Design Button Hierarchy | [references/05-button-hierarchy.md](references/05-button-hierarchy.md) |
| **06-visual-clutter** | "06-visual-clutter" | Eliminate Visual Clutter | [references/06-visual-clutter.md](references/06-visual-clutter.md) |
| **07-empty-states** | "07-empty-states" | Design High-Value Empty States | [references/07-empty-states.md](references/07-empty-states.md) |
| **08-shadows-elevation** | "08-shadows-elevation" | Shadows and Elevation | [references/08-shadows-elevation.md](references/08-shadows-elevation.md) |
| **09-contrast-accessibility** | "09-contrast-accessibility" | Color Contrast and Accessibility | [references/09-contrast-accessibility.md](references/09-contrast-accessibility.md) |
| **10-grouping-alignment** | "10-grouping-alignment" | Grouping, Proximity, and Alignment | [references/10-grouping-alignment.md](references/10-grouping-alignment.md) |
| **11-five-state-anti-slop** | "11-five-state-anti-slop" | The 5-State Anti-Slop Coverage Gate | [references/11-five-state-anti-slop.md](references/11-five-state-anti-slop.md) |
| **modern-techniques** | "modern-techniques" | v1.1.0 additions from corpus research | [references/modern-techniques.md](references/modern-techniques.md) |
| **format-consistency** | "format-consistency" | Value-Format Consistency | [references/format-consistency.md](references/format-consistency.md) |

Only the resolved mode's reference is loaded — the rest stay on disk, saving tokens on every run. Note: `sweep` mode carries codebase-wide blast radius and is strictly on-demand; automated agents must never run it automatically without explicit user direction.

---


### Support references (load on topic)

Loadable by topic; also routable as `/refactor-<file>` commands (not separate routed modes):

- [06-visual-clutter.md](references/06-visual-clutter.md)
- [11-five-state-anti-slop.md](references/11-five-state-anti-slop.md)
- [08-shadows-elevation.md](references/08-shadows-elevation.md)
- [03-color-palette.md](references/03-color-palette.md)
- [04-spacing-layout.md](references/04-spacing-layout.md)
- [05-button-hierarchy.md](references/05-button-hierarchy.md)
- [modern-techniques.md](references/modern-techniques.md)
- [02-typography-scale.md](references/02-typography-scale.md)
- [09-contrast-accessibility.md](references/09-contrast-accessibility.md)
- [07-empty-states.md](references/07-empty-states.md)
- [01-visual-hierarchy.md](references/01-visual-hierarchy.md)
- [10-grouping-alignment.md](references/10-grouping-alignment.md)

## When to Use

- Refactoring a UI component, screen, or dashboard using the 10 atomic *Refactoring UI* heuristics.
- Cleaning up an existing interface from a design audit and design contract (`templates/ui-cleanup.md`).
- Simplifying complex functions, reducing cyclomatic complexity, or cleaning up messy procedural code.
- Decoupling monolithic modules, breaking circular dependencies, or enforcing clean architecture boundaries.
- Diagnosing and refactoring performance bottlenecks, memory leaks, and oversized bundles.
- Migrating database tables or columns with zero production downtime using the expand/contract pattern.
- Sweeping duplicate UI components or hardcoded tokens across an entire multi-page application.
- Conducting a final pre-merge or pre-launch technical polish pass.

---

### Anti-Triggers
Not for new feature construction (webdev), original visual design (design), or motion work (animate).

## Quick Reference & Atomic UI Heuristics

When executing the `ui` or `sweep` mode, adhere strictly to the 10 atomic heuristics:

| # | Heuristic Domain | Core Problem Solved | Primary Technique |
|:---|:---|:---|:---|
| **01** | **Visual Hierarchy** | Everything competing for attention | Primary focal point + aggressive de-emphasis of secondary elements |
| **02** | **Typography Scale** | Inconsistent, uncalibrated font sizes | Modular type scale (12, 14, 16, 20, 24, 32, 48px) with optical weights |
| **03** | **Color Palette** | Saturated, garish, or arbitrary colors | 9-step neutrals + primary brand hue + functional status semantics |
| **04** | **Spacing Grid** | Arbitrary margins and cramped layouts | Strict 4px/8px ramp; generous whitespace before adding borders |
| **05** | **Button Hierarchy** | Competing CTAs of equal visual weight | Solid primary, neutral secondary, ghost/link tertiary |
| **06** | **Visual Clutter** | Border soup, redundant divider lines | Surface contrast, directional spacing, removing self-evident labels |
| **07** | **Empty States** | Blank screens that confuse users | Action-oriented guidance, illustrative placeholder, instant CTA |
| **08** | **Shadows & Depth** | Flat cards, muddy drop-shadows | Layered diffuse shadows; shadows = depth, borders = structure |
| **09** | **Color Contrast** | Low-contrast text failing accessibility | WCAG 2.2 AA ($\ge 4.5:1$ text, $\ge 3:1$ UI/large) |
| **10** | **Grouping & Proximity** | Related items drifting apart | Inter-group gap $\ge 2\times$ intra-group; space before surfaces before lines |
| **11** | **Anti-Slop 5-State Gate**| Happy-path only components break in prod | Explicit Empty, Loading, Error, Success, and Overflow states |

---

## Automated Tooling

Ships zero-dependency Bun scripts under `scripts/`:
- **Anti-Pattern Scanner**: `bun skills/design-interface/muse-refactor/scripts/audit-ui.ts <file_or_dir>`
- **WCAG Contrast Checker**: `bun skills/design-interface/muse-refactor/scripts/check-contrast.ts "#3b82f6" "#ffffff" [--large|--ui] [--aaa]`
- **UI Cleanup Plan Validator**: `bun skills/design-interface/muse-refactor/scripts/cleanup-plan.ts check <plan.json> [--json] [--strict] [--out <file>]`

### UI cleanup workflow (`templates/ui-cleanup.md`, `scripts/cleanup-plan.ts`)

When the request is to clean up or tidy an existing interface, apply design-audit findings, or align an app to its design system without redesigning it, stay in `ui` mode and follow `templates/ui-cleanup.md`:

- **Authority and inputs**: read `.agents/brand/design-contract.json` and validate it with `muse-design/scripts/design-contract.ts validate`; read the latest kept report at `.agents/audits/<artifact>-audit.md` (copy finding IDs; never overwrite it); honor project taste controls (`Bans`/`Keep`/`Off`) with `Keep` items recorded and preserved.
- **Visual-only boundary**: cleanup changes tokens, spacing, borders, type hierarchy, and visual states; it never adds features, changes behavior, rewrites copy claims, or invents a new direction. Route design decisions to `muse-design`, behavior/code changes to `muse-webdev` or a separate feature PR.
- **Baseline and after evidence**: capture receipts at 1440, 390, and 320 mandatory plus 768, 1280, and 1920 for claimed-responsive pages; run `muse-design/scripts/tell-scan.ts check` before/after; measure contrast with `check-contrast.ts`; use `design-contract.ts diff` on token/contract changes and `rendered-motion.ts check` for scroll/motion touches.
- **Plan validator**: write the plan JSON from `templates/ui-cleanup.md` and run `scripts/cleanup-plan.ts check <plan.json>`; it validates baseline/after views (prefixed viewport labels such as `desktop-1440` accepted), requires a contract path plus validation/diff receipts, audit finding mapping, `Keep` protection, visual-only scope, tell-scan receipt, and explicit statuses.
- **Honest labels**: `PASS / FAIL / NOT RUN / N/A` with `Verified / Not tested / Inferred / Blocked`; the offline validator never launches a browser, captures pixels, edits UI, or judges visual/accessibility/CWV results, and always reports the tool boundary `NOT RUN`.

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

1. **Intake & Scope**:
   - Identify the exact layer requiring refactoring (UI, code, architecture, performance, database, or cross-page sweep).
   - Resolve to exactly one execution mode.
2. **Safety Baseline**:
   - Ensure existing tests pass (`bun test`). Never refactor on broken tests.
   - For database refactoring, confirm a staging replica and rollback path exist.
3. **Execute Atomic Transformations**:
   - Make small, incremental changes. Rerun tests after each atomic step.
   - Never combine refactoring with behavioral feature additions.
4. **Verification**:
   - For `ui`: check 5-state gate and run `check-contrast.ts`; for cleanup, follow `templates/ui-cleanup.md` and validate the plan with `cleanup-plan.ts check`.
   - For `code`: check complexity reduction and clean linting (`bun run lint`).
   - For `architecture`: verify dependency acyclicity.
   - For `perf`: confirm benchmark delta.
   - For `database`: verify zero locks held >100ms.
   - For `sweep` & `polish`: verify zero regressions and type-check passing.

---

## Pitfalls

- **Refactoring without tests**: Blindly refactoring complex logic without automated regression tests causes subtle bugs. Write a characterization test first if tests are missing.
- **Scope creep**: Adding "just one quick feature" while refactoring breaks the refactoring discipline.
- **Over-abstraction**: Introducing 5 layers of design patterns for a simple 20-line utility function. Keep it lean and pragmatic.
- **Pixel drift in tokens mode**: When centralizing design tokens, pixel values must remain visually identical.
- **Cleanup without evidence or boundaries**: cleaning up a UI without a validated contract, audit finding IDs, before/after view receipts, `Keep`-item protection, or a contract diff; smuggling a behavior or copy change into a visual cleanup; or presenting tell-scan/text checks as visual or accessibility proof.

---

## Verification

Run before reporting completion:
- [ ] Target files verified and exist.
- [ ] No secrets in output artifacts.
- [ ] WCAG 2.2 AA contrast verified for any color or typography change.
- [ ] `bun test` passes with zero behavioral regressions.
- [ ] `bun run lint` and `bun run type-check` pass cleanly.
- [ ] Release verdict emitted (`SHIP READY` or `BLOCK`).
- [ ] For UI cleanup: contract validated, audit findings mapped, `Keep` items preserved, before/after evidence at 1440/390/320 (plus claimed views), contract diff clean, tell-scan receipt recorded, and `cleanup-plan.ts check` verdict `PASS` with unrun rendered/a11y/CWV checks marked `NOT RUN`.
