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
   - Before any redesign, migration, CMS upgrade, or pre-announced core update (e.g., **January 2027 Core Update**, pre-announced **2026-12-16**), run:
     `bun skills/agency-delivery/muse-seo/scripts/seo-drift.ts --snapshot <site-check.json> --out .agents/artifacts/seo/drift-baseline.json`
2. **Diff Against Post-Deploy State (`--diff`)**:
   - After deploy or weekly check-in, run `aeo-audit.ts --live <domain> --crawl 20 --out site-check-now.json`, then:
     `bun skills/agency-delivery/muse-seo/scripts/seo-drift.ts --diff .agents/artifacts/seo/drift-baseline.json site-check-now.json [--json]`
   - Flag **critical regressions** immediately: HTTP `200 → 4xx/5xx`, `noindex` added, canonical changed/removed, JSON-LD types dropped, `<title>`/`<h1>` lost, or raw HTML text dropped >40% (classic accidental client-only render regression!).
3. **Algorithm-Update Attribution (`data/algorithm-updates.json`)**:
   - Overlay GSC click/impression shifts against official rollouts in `skills/agency-delivery/muse-seo/data/algorithm-updates.json`:
     - **Dec 2–18, 2026 Broad Core Update** (`#December2026CoreUpdate`; pre-announced Nov 24, rollout acknowledged Dec 16, completed Dec 18 02:10 PT / 10:10 UTC after ~16 days across all locations and languages). It fully overlapped the Dec 8–9 spam update: compare against the week before **Dec 2**, and wait until after **Dec 25** (official lower bound one week; use 10–14 days) before assessing damage, avoiding holiday noise.
     - **Dec 8–9, 2026 Spam Update** (5th spam update of 2026; scaled AI content / AIO manipulation).
     - **Jan 2027 Core Update** (pre-announced **2026-12-16**, incident `fU879N8NogSGvAqh2dqp`; focus on content quality/freshness, especially longer complex questions; all locations and languages; status `preannounced`, `end: null`). Keep clean baselines ready and **exclude it from attribution until Google announces rollout start**.
   - Use the official Google Search Status Dashboard incidents as the source of record (`https://status.search.google.com/incidents.json`).
   - Separate **deploy/technical regression** (sudden step-change on exact deploy date, visible in `--diff`) from **algorithmic shift** (gradual/broad movement overlapping an update window) from **seasonality/holiday distortion**.
4. **Diagnose Truth First, Manual Action Reconsideration & Algorithmic Recovery Ladder**:
   - **Check GSC & Analytics BEFORE rank trackers** (Google regularly breaks rank-tracker scrapers). If only ad revenue dropped, inspect `ads.txt` and ad-crawler `robots.txt` rules first.
   - **Check GSC Manual Actions & Security Issues first**: note exact scope (whole domain vs `/blogs/` subfolder).
   - **No manual action? Wait `1–2` weeks before touching templates**: if a drop overlaps an active Core/Spam rollout, **sit on your hands for `1–2` weeks** until rollout completes — untouched sites frequently rebound, while panic HTML edits trigger fresh re-evaluation. If a single URL dropped immediately after an aggressive campaign, halt that change immediately.
   - **Manual action reconsideration SOP**: remove the entire offending content layer (unreviewed AI spam, spun posts, sold guest-post spam, thin commercial spam on brand blogs), file reconsideration documenting removed URLs (`~8` days per review round), and expect a lingering trust shadow even after revocation (`~3`-year window) while maintaining legitimate substantive updates.
   - **Algorithmic recovery & portfolio discipline**: avoid expensive `"recovery audits"` (`$5k–$10k` scare offers). Prune zero-traffic deadwood after spam updates, keep steady monthly refreshes running, earn clean branded homepage links (`~5/mo` on established sites climbing back), and never submit blind disavow files without documented evidence. For sitewide unrecoverable hits where a clean rebuild is chosen, never `301`-forward penalized baggage onto a new money site. **Portfolio rule**: keep any single site, client, or traffic channel at **`<= 50%` of revenue**.
5. **Project-Local Playbook, Deny-List & Client Account Isolation**:
   - Record durable client preferences (e.g., *"every comparison page gets a pricing table"*, *"no Reddit outreach"*) inside `.agents/seo-playbook/` so future audits respect them without modifying `muse-seo` itself.
   - **Client isolation & confidentiality**: never attach unrelated personal or experimental properties to a client's GSC account, and never expose private client URLs, GBP links, or internal research docs publicly.
6. **Upstream Skill Drift Check (`seo-upstream-sync.ts`)**:
   - Check tracked upstream SEO/AEO repos weekly (or automatically via `.github/workflows/seo-upstream-watch.yml`):
     `bun skills/agency-delivery/muse-seo/scripts/seo-upstream-sync.ts --check-only`

## Quality gate

- [ ] Baseline snapshot saved with timestamp before major deploys/migrations.
- [ ] Every traffic shift cross-checked against both deploy `--diff` and `data/algorithm-updates.json`.
- [ ] Holiday/seasonality distortion explicitly called out before attributing cause.
- [ ] Pre-announced updates excluded from attribution until rollout starts; update overlap and timing caveats (baseline week before Dec 2, post-Dec 25) applied.
- [ ] Critical regressions (`noindex`, `5xx`, dropped canonical/schema, >40% HTML text drop) routed to immediate rollback or `technical`.
- [ ] Upstream `muse-seo` lockfile drift reviewed manually (never auto-merged blindly).

## Routing

- Broken deploys/canonicals/SSR fixes → `technical`; thin-content/scaled-AI cleanup → `programmatic` / `content`; full client synthesis report → `audit` (`scripts/seo-report.ts`).

## Sources

- Synthesized from `everyinfra/seo-skills` (Apache-2.0, commit `99e25837f0`), `AgriciDaniel/claude-seo` (MIT), and official Google Search Status Dashboard records through `2026-12-24` — [December 2026 core update](https://status.search.google.com/incidents/AXrqxXXdtSjj3672ux7X) (rollout acknowledged Dec 16, completed Dec 18) and [January 2027 core update pre-announcement](https://status.search.google.com/incidents/fU879N8NogSGvAqh2dqp) (Dec 16).
