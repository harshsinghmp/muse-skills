# AGENTS.md - muse-skills

Curated suite of forty-six universal AI agent skills. Apache-2.0 (see LICENSE and NOTICE — credit Muse Skills and MuseMemory when copying files). Install via `npx skills add harshsinghmp/muse-skills`.

## Read before working

Durable truth lives in `.agents/context/` (local, untracked); working artifacts belong in `.agents/artifacts/<topic>/` — never the repo tree, never `.memory/` (musememory owns it). Read `.agents/context/index.md` first, then only what your task needs. Code and skill frontmatter are canonical when docs drift.

## Working rules

- Skills are the product. Read the exact `SKILL.md` before editing one.
- Keep YAML frontmatter valid (`name` + trigger-rich `description`); it is the discovery surface for all runtimes.
- Adding/removing a skill requires updating in the same change: README badges + tables + structure tree, `skills.json`, `llms.txt`.
- Commits and branch/release lifecycle follow `CONTRIBUTING.md` (Meaningful Git Commit Protocol): never commit to `main`; cut `feat/*` from `dev`.
- Atomic PR per skill: separate `feat/*` branch and PR per change; never batch multi-skill work into one PR.
- No secrets or personal environment values in any shipped file.
- URL Intake: for any URL, classify → fetch → stash raw source in `.agents/dump/<category>/<descriptive-file-name>` → route to the owning department/mode (`.agents/workflows/url-intake.md`). Never put dumps in the repo tree or `.memory/`.
- Canonical aliases: "Agent Engine" and "DOX Engine" = `muse-new-project` Progressive Disclosure DOX scaffolding engine.
- Modern Tool Primacy: call installed modern CLI binaries modern-first with `|| legacy` fallback (`rg` > `grep`, `fd` > `find`, `bat`/`eza` > `cat`/`ls`, `sd`/`zoxide` > `sed`/`cd`, `delta` > `diff`); subshells have no `.bashrc` aliases. Never mandate uninstalled tools.
- Synthetic ADE/IDE Artifact Sanitization: never accept or commit synthetic placeholders (`ORCA_RICH_MD`, Cursor, Windsurf, Claude artifacts); unwrap to raw content and backtick template variables (`<issue-id>`).
- Clean Package Syntax: in `<owner>/<repo>#<ref>`, never append raw commit hashes; keep install commands clean (`npx skills add <owner>/<repo>`).
- Universal Copywriting & SEO/AEO Mandate: every agency copy piece must follow `muse-content:copy` (`muse-content/references/copy.md`). Public-facing content must optimize for SEO and AI Engine Optimization (AEO: Perplexity, ChatGPT Search, Gemini AI Overviews, Claude) with CORE-EEAT, the 18-token quotability rule, answer-first density, and semantic markup.
- Test gate: `bun test` must pass before any merge.
- Test-Failure Audit (core invariant): after 2+ consecutive runs with the same failure, stop editing, self-audit own outputs, triage root cause, then apply a targeted fix and re-run the full suite. Verdicts: SELF-AUDIT COMPLETE / SELF-AUDIT PENDING (`.agents/standards/test-failure-audit.md`).
- Landing Gate (core invariant): a commit is not a delivery. Work is LANDED only when reachable from `origin/dev`; until then it is LOCAL. Use landed/shipped/merged/released/deployed/"verified on <branch>" only after `bun run check:landed` exits 0. Verdicts: LANDED/LOCAL, REVIEWABLE/NOT REVIEWABLE (`.agents/standards/landing-gate.md`).
- Post-merge & post-release cleanup (core invariant): after every merge to `dev` (once Landing Gate passes) and every release cut, sweep regenerable build/test/scratch leftovers with explicit paths and record reclaimed space. Never `git clean -fdx`; never touch source, tracked files, `.memory/**`, durable `.agents/` docs, secrets, or live/global dependencies (`.agents/standards/workspace-cleanup.md`).
- Pre-merge sync (core invariant): run `bun run check:sync` before opening, updating, or merging a PR. Never merge a stale branch; rebase first. CI enforces `sync-gate` alongside server-side "Require branches to be up to date before merging" (`CONTRIBUTING.md`).

## Session Report Protocol

User-facing work ends with the technical report, then an additive **Layman Report** appendix (one plain bullet per file/skill/task touched, group by area when >8, no jargon, no code). For highly technical work (code, debugging, architecture, security, infrastructure, dependencies, releases), append **Next 3** after the Layman Report: the three most valuable follow-ups, most important first, one line each with why it matters (do not pad). Suppress both in agent-to-agent, subagent, and internal tool flows; when unsure, ask once before appending.

## Verification

- `bun run lint` → `biome check .` + `ruff check scripts/`
- `bun run type-check` → `tsc --noEmit`
- CI runs lint, type-check, test, secret-scan, and sync-gate as separate jobs

## Infrastructure

- **Hooks** (15 shell hooks): `bash scripts/hooks/install-hooks.sh` (detects runtimes, installs into existing dirs only)
- **CI/CD**: push/PR → `bun test` + lint + secret-scan; tag push → GitHub release (no npm publish). Jobs cache/pin Bun (`1.4.4`) with one cold-start retry.
- **Import safety**: `muse-updateagents` is entry-point gated (`import.meta.main`), so importing never syncs or rewrites standards.
- **Audit modes**: 39 skills ship `audit` mode with `references/audit.md` (`skills/references/audit-mode-guidance.md`).
- **Evidence ledger**: `.agents/context/evidence-ledger.md` · **Session reports**: `.agents/archive/reports/` (auto-archived)

## Skill Conventions Checklist (enforced by bun test)

- Valid frontmatter (`name`, trigger-rich `description`, `argument-hint`, `user-invocable`) + byte-parity across `SKILL.md`/`skills.json`/`llms.txt`
- One `SKILL.md` per dir + `README.md` + `agents/openai.yaml`; agency-delivery heads carry a Modes table with one `references/<mode>.md` per mode
- Modern-tool primacy (installed set only), tool-independent mechanisms with Default-stack lines, no secrets or personal values in shipped files

[//]: # (muse-secretary-router:start)
## Secretary Protocol

At the first prompt and every new task, activate `muse-secretary:dispatch` by reading `~/.agents/skills/muse-secretary/references/dispatch.md` (or the project copy at `.agents/skills/muse-secretary/references/dispatch.md`). Triage the request, select the department and mode, read the selected skill's `SKILL.md` and mode reference, then act. Route through configured Council roles. Secretary dispatches by instruction; it is not a background process.

Route Coach when its coaching modes fit; it is not a background process and does not replace task closeout.
[//]: # (muse-secretary-router:end)

[//]: # (updateagents:imported-instructions-router:start)
## Imported Agent Instructions

Read `.agents/context/imported-agent-instructions.md` before every task when present. It preserves user-authored rules from earlier agent systems with source-path provenance; apply each within its recorded scope and ask the user about conflicts.
[//]: # (updateagents:imported-instructions-router:end)
