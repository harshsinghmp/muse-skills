# 🛠️ Internal Engineering & Reporting Tooling

A curated suite of development utilities, synchronization scripts, and interactive HTML report generators supporting the `muse-skills` ecosystem.

---

## 📊 1. Agency Report Generation

Report generation is owned by the `muse-git` skill, not this directory. The formatting contract and HTML delivery standards live in
[`skills/core-engine/muse-git/references/report-template.md`](../skills/core-engine/muse-git/references/report-template.md).

> Historical one-off `gen-*.ts` report generators were removed: they hardcoded dates and versions from a single past release, nothing in `package.json` or CI invoked them, and they wrote only to the gitignored `.agents/reports/` scratch directory. `scripts/gen-banner.ts` is retained — it is the source of truth for `assets/banner.svg`, which the README renders.

---

## ⚙️ 2. Core Repository Utilities

| Script | Purpose | Execution Command |
|:---|:---|:---|
| `export-commands.ts` | Exports slash commands to OpenCode, Antigravity, Windsurf, and Cursor | `bun scripts/export-commands.ts` |
| `sync-dispatch.ts` | Synchronizes `muse-secretary/references/dispatch.md` with `skills.json` | `bun scripts/sync-dispatch.ts` |
| `secret-scan.ts` | Scans workspace for potential credential leaks and raw tokens | `bun scripts/secret-scan.ts` |
| `extract-skill.ts` | Extracts and packages modular skills according to RFC standards | `bun scripts/extract-skill.ts` |
