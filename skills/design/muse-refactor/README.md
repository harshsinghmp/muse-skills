# 🪄 muse-refactor — Universal Refactoring Engine

**Universal Refactoring Engine: Systematically evaluate, modernize, and refactor UI, code, architecture, performance, database schemas, and multi-page consistency.**

`refactor` provides coding agents with a deterministic, engineering-grade refactoring engine spanning twenty-one specialized modes. Transforms legacy, messy, or inconsistent code and interfaces into clean, maintainable, and high-performance production assets without altering external behavior.

---

## ⚡ Install

```bash
# Install this skill
npx skills add harshsinghmp/muse-skills --skill muse-refactor

```

---

## 🎯 Modes — Pick a mode, say the words

| Say | Mode | What you get |
|:---|:---|:---|
| *"Refactor this UI / clean up this UI / make it look professional"* | **ui** | 10 Refactoring UI atomic heuristics, spacing ladders, container queries, WCAG 2.2 contrast parity, and the audit-backed visual-only UI cleanup workflow (`templates/ui-cleanup.md`). |
| *"Refactor this function / reduce complexity"* | **code** | Cyclomatic complexity reduction, SOLID principles, dead code elimination, and TypeScript strict typing. |
| *"Refactor codebase structure / decouple modules"* | **architecture** | Structural decoupling, modular boundary enforcement, and breaking circular dependencies. |
| *"Optimize performance / fix memory leak"* | **perf** | Runtime bottlenecks, memory leak prevention, bundle size trimming, and virtualization. |
| *"Refactor schema / zero-downtime migration"* | **database** | Expand/contract migrations, non-breaking schema evolution, index tuning, and N+1 query batching. |
| *"Make all pages consistent / sweep components"* | **sweep** | Multi-page consistency matrix, token centralizations, and component variant unification. |
| *"Final polish before release / pre-merge pass"* | **polish** | Pre-release debt cleanup, deprecated API modernization, lint sanitization, and release verdict. |

---

## 🔍 Built-in Scripts & Tools

Zero-dependency Bun verification scripts:
- **Anti-Pattern Scanner**: `bun skills/design/muse-refactor/scripts/audit-ui.ts <file_or_dir>`
- **WCAG Contrast Checker**: `bun skills/design/muse-refactor/scripts/check-contrast.ts "#3b82f6" "#ffffff" [--large|--ui] [--aaa]`
- **UI Cleanup Plan Validator**: `bun skills/design/muse-refactor/scripts/cleanup-plan.ts check <plan.json> [--json] [--strict] [--out <file>]`

---

## UI Cleanup Workflow

For visual-only cleanup of an existing interface, follow `templates/ui-cleanup.md`:

- Validate `.agents/brand/design-contract.json` with `muse-design/scripts/design-contract.ts validate`, read the kept audit report at `.agents/audits/<artifact>-audit.md`, and protect every `Keep` item with evidence.
- Capture baseline and after receipts at 1440, 390, and 320 (plus 768, 1280, 1920 for claimed-responsive pages), rerun `muse-design/scripts/tell-scan.ts check`, and diff the contract before/after cleanup.
- Validate the written plan with `scripts/cleanup-plan.ts check <plan.json> [--strict]`; it requires a contract path plus validation/diff receipts, prefixed viewport labels such as `desktop-1440` accepted, evidence, views, audit mapping, `Keep` protection, visual-only scope, and explicit `NOT RUN` boundaries; it never captures pixels or edits UI.

---

## License

[Apache-2.0](../../../LICENSE) ([NOTICE](../../../NOTICE))
