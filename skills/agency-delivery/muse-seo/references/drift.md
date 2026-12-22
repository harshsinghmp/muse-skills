# drift — SEO drift monitoring, deploy regression diffs, algorithm attribution, and penalty recovery.

## Intake

- Baseline snapshot (`drift-baseline.json` created by `scripts/seo-drift.ts --snapshot`) or `site-check.json` from before a deploy/migration/core update.
- Traffic/impression export (GSC date-series CSV or optional self-hosted `open-seo`).
- Optional project-local playbook rules (e.g., `.agents/seo-playbook/rules.json` deny-list: *"stop suggesting Reddit links"*).
- Default stack: follow the **4-Step Tool Selection Ladder** in [audit.md](audit.md) — Step 0 (GSC UI/diff) → Step 1 (`$0` `scripts/seo-drift.ts` + `data/algorithm-updates.json` + GSC/Bing/Looker Studio + optional `open-seo`) → Step 2 (user's existing paid reporting/rank tool, e.g., `looker.so`) → Step 3 (recommend purchase only with 1-line gap + cap).

## Deliverable

A dated drift & attribution report showing exact deploy/SEO regressions (status, `<title>`, meta description, canonical, `noindex`, `<h1>`, JSON-LD types, raw HTML length, `robots.txt` changes), matched algorithm-update windows (with holiday distortion warnings), and prioritized recovery/rollback steps.

## Procedure

1. **Capture Baseline Snapshots (`--snapshot`)**:
   - Before any redesign, migration, CMS upgrade, or pre-announced core update (e.g., **January 2027 Core Update**), run:
     `bun skills/agency-delivery/muse-seo/scripts/seo-drift.ts --snapshot <site-check.json> --out .agents/artifacts/seo/drift-baseline.json`
2. **Diff Against Post-Deploy State (`--diff`)**:
   - After deploy or weekly check-in, run `aeo-audit.ts --live <domain> --crawl 20 --out site-check-now.json`, then:
     `bun skills/agency-delivery/muse-seo/scripts/seo-drift.ts --diff .agents/artifacts/seo/drift-baseline.json site-check-now.json [--json]`
   - Flag **critical regressions** immediately: HTTP `200 → 4xx/5xx`, `noindex` added, canonical changed/removed, JSON-LD types dropped, `<title>`/`<h1>` lost, or raw HTML text dropped >40% (classic accidental client-only render regression!).
3. **Algorithm-Update Attribution (`data/algorithm-updates.json`)**:
   - Overlay GSC click/impression shifts against official rollouts in `skills/agency-delivery/muse-seo/data/algorithm-updates.json`:
     - **Dec 2–18, 2026 Broad Core Update** (`#December2026CoreUpdate`; wait until **Dec 25** for a clean comparative week avoiding holiday noise).
     - **Dec 8–9, 2026 Spam Update** (5th spam update of 2026 — scaled AI content / AIO manipulation).
     - **Jan 2027 Core Update** (pre-announced — keep clean baselines ready).
   - Separate **deploy/technical regression** (sudden step-change on exact deploy date, visible in `--diff`) from **algorithmic shift** (gradual/broad movement overlapping an update window) from **seasonality/holiday distortion**.
4. **Penalty & Manual-Action Recovery**:
   - Check GSC Manual Actions and Security Issues first.
   - For spam/scaled-content hits: prune/consolidate thin templated cohorts, add original information gain and named authors, verify clean `robots`/canonical state, and track recovery over 1–2 update cycles (never submit blind disavow files without documented evidence).
5. **Project-Local Playbook / Deny-List**:
   - Record durable client preferences (e.g., *"every comparison page gets a pricing table"*, *"no Reddit outreach"*) inside `.agents/seo-playbook/` so future audits respect them without modifying `muse-seo` itself.
6. **Upstream Skill Drift Check (`seo-upstream-sync.ts`)**:
   - Check tracked upstream SEO/AEO repos weekly (or automatically via `.github/workflows/seo-upstream-watch.yml`):
     `bun skills/agency-delivery/muse-seo/scripts/seo-upstream-sync.ts --check-only`

## Quality gate

- [ ] Baseline snapshot saved with timestamp before major deploys/migrations.
- [ ] Every traffic shift cross-checked against both deploy `--diff` and `data/algorithm-updates.json`.
- [ ] Holiday/seasonality distortion explicitly called out before attributing cause.
- [ ] Critical regressions (`noindex`, `5xx`, dropped canonical/schema, >40% HTML text drop) routed to immediate rollback or `technical`.
- [ ] Upstream `muse-seo` lockfile drift reviewed manually (never auto-merged blindly).

## Routing

- Broken deploys/canonicals/SSR fixes → `technical`; thin-content/scaled-AI cleanup → `programmatic` / `content`; full client synthesis report → `audit` (`scripts/seo-report.ts`).

## Sources

- Synthesized from `everyinfra/seo-skills` (Apache-2.0), `AgriciDaniel/claude-seo` (MIT), and official Google Search Status Dashboard records through `2026-12-20`.
