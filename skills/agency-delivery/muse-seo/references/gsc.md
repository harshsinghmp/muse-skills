# gsc — Free Google Search Console diagnostics: striking distance, CTR leaks, cannibalization, and breakouts.

## Intake

- Google Search Console access or CSV exports (`Performance` → `Pages` & `Queries`, 28-day and 90-day windows).
- Optional: Bing Webmaster Tools (imported directly from GSC) for Copilot/Bing AI Performance telemetry.
- Known priority money URLs (1–3 revenue-driving pages) and brand terms (excluded from non-brand filters).
- Default stack: follow the **4-Step Tool Selection Ladder** in [audit.md](audit.md) — Step 0 (GSC UI) → Step 1 (`$0` GSC CSV + Bing Webmaster Tools + Google Looker Studio + local Bun scripts + optional `open-seo`) → Step 2 (user's existing paid subscriptions, e.g., `looker.so`) → Step 3 (recommend purchase only with 1-line gap + cap).

## Deliverable

A decision-ready GSC action queue sorted by revenue tier (`FATAL → REVENUE → COMPOUNDING`): exact URL × query tables for striking-distance upgrades, CTR-leak title/meta rewrites, cannibalization consolidations, breakout-query sections, and unindexed URL fixes.

## Procedure

1. **Striking-Distance Push (pos `5–30`)**:
   - Export 28-day `query × page` rows. Filter non-brand `position 5–30` with `impressions >= 100` (`>= 30` on small sites).
   - Run a second pass with a regex matching **6+ word natural-language AI fan-out queries** (`^\S+(\s+\S+){5,}`, `>= 20` impressions).
   - Group rows by URL and upgrade the **existing ranking URL** (`onpage` / `content` refresh) — never publish a second competing URL.
2. **CTR Leak Audit (pos `1–8`)**:
   - Filter 28-day non-brand `position <= 8` and `impressions >= 200`.
   - Flag URLs trailing position CTR floors:
     - Pos `1.0–1.5`: `< 14%` · Pos `1.6–2.5`: `< 7%` · Pos `2.6–3.5`: `< 4.5%` · Pos `3.6–5.5`: `< 2.5%` · Pos `5.6–8.0`: `< 1.2%`
   - Check the live SERP for ad, shopping, or AI Overview distortion first; then rewrite `<title>` (`40–55` chars, primary query near front + concrete modifier: year, price, count, or benefit) and meta description (`135–155` chars).
3. **Cannibalization Audit (90-day window)**:
   - Use 90-day `query × page` data to ignore short Google testing flickers.
   - **Winner protection**: skip any query where 1 URL holds `position <= 2.5` and `>= 85%` of clicks.
   - Flag queries (`>= 100` impressions) where 2+ URLs each take `>= 15%` of impressions at avg `position >= 4`.
   - Resolve via 1-hop `301` merge (preferred when intent matches), canonical fix, or retargeting the weaker page to a distinct sub-intent.
4. **Breakout Query Mining**:
   - Diff two consecutive 28-day windows (offset 3 days backward for GSC reporting lag).
   - Surface newly appearing queries (`>= 50` impressions) and `3x+` impression spikes (`>= 75` impressions).
   - Ship dedicated Q&A `<h2>` blocks on existing hubs or new standalone routes before competitors notice.
5. **Index Coverage & `"Crawled, currently not indexed"` Triage**:
   - Export `Indexing → Pages` exclusions and route non-200 / `noindex` / canonical errors to `technical`.
   - For `"Crawled, currently not indexed"` on valid money pages, follow the 5-step ladder in [technical.md](technical.md) (contextual internal links from top indexed pages first, organic community sharing, verify sitemap/crawl budget — zero paid bot-indexer assumptions).
6. **Zero-Cost Rank & Experiment Log**:
   - Record every page edit with `date`, `url`, `change`, `baseline_pos_28d`, `baseline_ctr_28d`, and `recheck_date` (`+14d` / `+28d`) in a project CSV or `.agents/artifacts/seo/`.
   - **Rule**: Never manipulate clicks or run proxy CTR campaigns; judge winners strictly from real GSC clicks, impressions, and conversions.
   - **Post-`num=100` impression shift**: GSC impression totals shifted markedly (~`10x` lower on broad rank-tracking datasets) after Google deprecated `num=100`. Never compare raw impression totals across the cut without annotation — pair clicks/conversions with `muse-analytics` (`attribution` mode) for AI-channel ROI.

## Quality gate

- [ ] Brand queries separated from non-brand discovery queries.
- [ ] All 4 diagnostic tables grounded in real GSC exports (no estimated/fabricated rows).
- [ ] Winning URLs (`pos <= 2.5`, `>= 85%` clicks) protected from destructive rewrites or merges.
- [ ] CTR leaks checked against live SERP features before rewriting titles.
- [ ] Every recommended action maps to an exact URL and an owning mode (`onpage`, `content`, `technical`, `sprint`, or `migration`).

## Routing

- Structural rewrites & internal links → `onpage`; monthly refresh & briefs → `content`; single-money-page 30-day push → `sprint`; crawl/indexing bugs → `technical`; post-release/algorithm drops → `drift`; `301` domain moves → `migration`.

## Sources

- Revenue-first GSC diagnostic thresholds synthesized from operator breakdowns (Sections 2–3, zero paid upsells) and first-party Google Search Console / Bing Webmaster Tools reporting.
