# AGENTS.md - muse-skills

Curated suite of forty-six universal AI agent skills. Apache-2.0 (see LICENSE and NOTICE — credit Muse Skills and MuseMemory when copying files). Install via
`npx skills add harshsinghmp/muse-skills`.

## Read before working

Durable truth lives in `.agents/context/` (local, untracked); working artifacts
belong in `.agents/artifacts/<topic>/` — never the repo tree, never `.memory/`
(musememory owns it). Read `.agents/context/index.md` first, then only what your
task needs. Code and skill frontmatter are canonical when docs drift.

## Working rules

- Skills are the product. Read the exact `SKILL.md` before editing one.
- Keep YAML frontmatter valid (`name` + trigger-rich `description`); it
  is the discovery surface for all runtimes.
- Adding/removing a skill requires updating in the same change: README
  badges + tables + structure tree, `skills.json`, `llms.txt`.
- Commits follow `CONTRIBUTING.md` (Meaningful Git Commit Protocol).
- Branch and release lifecycle lives in `CONTRIBUTING.md` as well:
  never commit to `main`; cut `feat/*` from `dev`.
- Atomic PR per skill: separate `feat/*` branch and PR per change; never batch
  multi-skill work into one PR.
- No secrets or personal environment values in any shipped file.
- URL Intake: when the user drops any URL (skill page, repo, direct/raw file,
  blog/article, docs, design reference), classify → fetch → stash the raw
  source in `.agents/dump/<category>/<descriptive-file-name>` → route to the
  owning department/mode. Full workflow: `.agents/workflows/url-intake.md`.
  Never put dumps in the repo tree or `.memory/`.
- Canonical aliases: "Agent Engine" and "DOX Engine" = `muse-new-project`
  Progressive Disclosure DOX scaffolding engine.
- Modern Tool Primacy: call installed modern CLI tools by binary name,
  modern-first with `|| legacy` fallback (`rg` > `grep`, `fd` > `find`,
  `bat`/`eza` > `cat`/`ls`, `sd`/`zoxide` > `sed`/`cd`, `delta` > `diff`);
  agent subshells have no `.bashrc` aliases. Never mandate tools outside the
  installed set.
- Synthetic ADE/IDE Artifact Sanitization: never accept or commit
  synthetic placeholders (`ORCA_RICH_MD`, Cursor, Windsurf, Claude
  artifacts); unwrap to raw content, backtick template variables
  (`<issue-id>`).
- Clean Package Syntax: in `<owner>/<repo>#<ref>` specs, never append
  raw commit hashes; keep install commands clean (`npx skills add
  <owner>/<repo>`).
- Universal Copywriting & SEO/AEO Mandate: every piece of agency copy (social, email, lifecycle, newsletter, blog, landing, VSL, sales collateral) must follow the formula selector and frameworks in `muse-content:copy` (`muse-content/references/copy.md`). All public-facing content must also optimize for both Search Engine Optimization (SEO) and modern AI Engine Optimization (AEO: Perplexity, ChatGPT Search, Gemini AI Overviews, Claude) enforcing CORE-EEAT, the 18-token standalone quotability rule, answer-first density under headers, and structured semantic markup.
- Test gate: `bun test` must pass before any merge.
- Test-Failure Audit (core invariant): when the same test/failure fails on 2+ consecutive runs, stop editing, self-audit own outputs (did edit land? test exercising it? pre-existing on clean tree? flaky/env?), triage root cause, then apply targeted fix and re-run full suite. Verdicts: SELF-AUDIT COMPLETE / SELF-AUDIT PENDING. Full standard: `.agents/standards/test-failure-audit.md`.
- Landing Gate (core invariant): a commit is not a delivery. Work is LANDED only when reachable from the integration branch (`dev`) on the remote; until then it is LOCAL. Forbidden words (landed/shipped/merged/released/deployed/"verified on <branch>") only after the gate exits 0. Verdicts: LANDED/LOCAL, REVIEWABLE/NOT REVIEWABLE. Full standard: `.agents/standards/landing-gate.md`. Gate: `bun run check:landed`.
- Post-merge & post-release cleanup (core invariant): after every merge to `dev` (once the Landing Gate passes) and every release cut, sweep regenerable build/test/scratch leftovers with explicit paths and record the reclaimed space. Never `git clean -fdx`; never touch source, tracked files, `.memory/**`, durable `.agents/` docs, secrets, or anything a live process or global install depends on. The Destructive Command Gate applies. Full standard: `.agents/standards/workspace-cleanup.md`.
- Pre-merge sync (core invariant): before opening, updating, or merging a PR, run `bun run check:sync`. It fetches the integration branch and fails when the branch does not contain the latest `origin/dev`, or when local `dev` is behind its remote. Never merge a stale branch; rebase first. CI enforces the same check as `sync-gate`; the server-side "Require branches to be up to date before merging" setting is the durable guarantee. Full procedure: `CONTRIBUTING.md`.
- Session Report Protocol: user-facing work ends with two reports — the technical report, then a **Layman Report** appendix (one plain-language bullet per file/skill/task touched, what changed + why, no jargon, no code). For highly technical work (code, debugging, architecture, security, infrastructure, dependencies, releases), append a **Next 3** block after the Layman Report: the three most valuable follow-ups in priority order, most important first. Suppressed entirely in agent-to-agent communication, subagent results, and internal tool flows. When unsure, ask once after the technical report before appending. Additive; never replaces the technical report.

## Session Report Protocol
User-facing work ends with a technical report, then a **Layman Report** appendix:
one plain bullet per file/task touched (group by area when >8), no jargon. It is
additive and never replaces the technical report; suppress it in agent-to-agent,
subagent, internal, and automated flows.

For highly technical work, append **Next 3** after the Layman Report: the three
most valuable follow-up actions, most important first, one line each with why it
matters. Keep them concrete; do not pad to three with filler.

## Verification

### Lint + type-check (local runs)
- `bun run lint` → `biome check .` + `ruff check scripts/`
- `bun run type-check` → `tsc --noEmit`
- CI runs lint, type-check, test, secret-scan, and sync-gate as separate jobs

## Infrastructure

- **Hooks** (15 shell hooks): `bash scripts/hooks/install-hooks.sh` — detects agent runtimes, installs into existing dirs only
- **CI/CD**: push/PR → `bun test` + lint + secret-scan; tag push → GitHub release (npx skills add fetches from GitHub — no npm publish). Jobs cache and pin the Bun runtime (`1.4.4`) and avoid downloading each release asset on a warm cache; one cold-start retry remains.
- **Import safety**: `muse-updateagents` is entry-point gated (`import.meta.main`), so importing the module never runs a sync or rewrites curated standards.
- **Audit modes**: 39 skills have a dedicated `audit` mode with `references/audit.md`; canonical spec at `skills/references/audit-mode-guidance.md`
- **Evidence ledger**: `.agents/context/evidence-ledger.md` — persistent decision/commitment/claim tracking
- **Session reports**: `.agents/archive/reports/` — auto-archived via `gen-repo-report-on-close.sh` or startup safety net

## Skill Conventions Checklist (enforced by bun test)
- Valid frontmatter (name + trigger-rich description + argument-hint + user-invocable)
- Description/version byte-parity across SKILL.md/skills.json/llms.txt
- One SKILL.md per dir + README.md + agents/openai.yaml
- Agency-delivery heads carry a Modes table with one references/<mode>.md per mode; load only the resolved mode
- Modern-tool primacy (installed set only, never mandate outside it)
- Tool-independent mechanisms with Default-stack lines where a stack was chosen
- No secrets or personal values in shipped files

[//]: # (muse-secretary-router:start)
## Secretary Protocol

At the first prompt and every new task, activate `muse-secretary:dispatch` by reading `~/.agents/skills/muse-secretary/references/dispatch.md` (or the project copy at `.agents/skills/muse-secretary/references/dispatch.md`). Triage the request, select the department and mode, read the selected skill's `SKILL.md` and mode reference, then act. Route through configured Council roles. Secretary dispatches by instruction; it is not a background process.

Route Coach when its coaching modes fit; it is not a background process and does not replace task closeout.
[//]: # (muse-secretary-router:end)

[//]: # (updateagents:imported-instructions-router:start)
## Imported Agent Instructions

Read `.agents/context/imported-agent-instructions.md` before every task when present. It preserves user-authored rules from earlier agent systems with source-path provenance; apply each within its recorded scope and ask the user about conflicts.
[//]: # (updateagents:imported-instructions-router:end)
