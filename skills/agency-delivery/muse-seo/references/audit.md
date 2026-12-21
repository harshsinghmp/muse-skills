# audit — seo audit mode

## When to Use

- **SERP audit**: On-page, off-page, technical SEO health
- **Content freshness audit**: Identify stale content needing update

## Checklist

- [ ] Title tags ≤60 chars, unique per page
- [ ] Meta descriptions ≤155 chars, unique
- [ ] Heading hierarchy logical (h1→h2→h3, no skips)
- [ ] All images have alt text
- [ ] Canonical URLs set for duplicate content
- [ ] Sitemap.xml present and valid
- [ ] robots.txt not blocking indexable pages
- [ ] Core Web Vitals within thresholds (LCP ≤2.5s, INP ≤200ms, CLS ≤0.1) — FID was replaced by INP in March 2024
- [ ] Internal links use descriptive anchor text
- [ ] No broken internal links (404 detection)
 - [ ] Content refreshed within documented cadence
- [ ] Schema verdicts never rest on static fetch alone: `web_fetch`/`curl` strip `<script>` and miss JS-injected JSON-LD — confirm "no schema" via browser DOM query, Rich Results Test, or Screaming Frog before reporting (source: marketingskills `seo-audit` SKILL.md).
- [ ] First-party AI search telemetry reviewed: Google Search Console Generative AI performance report (AI Query Groups, AI Search Impression Share, AI clicks/CTR/impressions) and Bing Webmaster Tools AI Performance suite (Intents, Topics Portfolio, Top Opportunity Queries, Citation Share & Compare).
- [ ] Lifecycle stage × maturity diagnosed (idea, pre-launch, launched, growth, mature, migration) and matched to site-type playbook (SaaS, ecommerce, media, local, docs, tools, marketplace, YMYL).

## 3-Tier Cost & Tooling Escalation Gate

- **Tier 0 (default, `$0`)**: Local Bun suite (`aeo-audit.ts --live` with `HTMLRewriter`, `aeo-workflow.ts`, `seo-drift.ts`, `seo-report.ts`), free GSC / Bing AI Performance / GA4 / server logs, clean-room real-UI paste-pack.
- **Tier 1 (optional self-hosted, `$0` API)**: Self-hosted OpenSEO (Docker/Coolify/Portainer/Cloudflare) for shared project context, 30-day research log, GSC/GA4 reads, and report hosting — plus optional lightweight **`karust/openserp`** (`docker run -p 127.0.0.1:7000:7000 karust/openserp serve`, Go + headless Chrome, ~300–500 MB RAM) for free multi-engine live SERP checks.
- **Tier 2 (last resort, strictly gated — DataForSEO / paid OpenSEO calls)**: **Never** called automatically or per instance. Before any Tier 2 call: (1) check the 30-day research log/cache, (2) state in one line why Tier 0/1 evidence is insufficient, (3) quote exact scope + cost cap (`maxCostUsd`), (4) wait for explicit user approval and log the result so it is never re-bought.

## Report Discipline, Shortlist & Copy-Cleaning Ladder

1. **Shortlist first**: Record 5–10 candidate opportunities (drawn from ≥3 distinct problem types) before selecting recommendations. Never rewrite a page that already ranks near the top for its target query.
2. **Lead with 1–3 moves + runner-up defense**: Output Verdict (one sentence with the deciding number) → 1–3 Moves (Facts, verb-first `Do this` naming exact URLs/drafts, `Why` with benefit + uncertainty) → **"What else we checked"** table starting with the runner-up and why the leader beat it.
3. **Devil's advocate self-review**: Before finalizing, argue the case for the strongest rejected candidate, confirm every material diagnosis survived, verify dates/geography/rank conventions, and separate **measured / estimated / hypothetical** numbers. Never invent conversion rates or revenue; retrieval date ≠ observation date; missing data ≠ penalty.
4. **4-rung "Clean the copy" deletion ladder**: Walk every report line in order and delete at the first match: (1) Would the reader ever wonder this unprompted? (2) Does the heading/column already say it? (3) Is it hedging or describing internal tool mechanics instead of findings? (4) Remove dead clauses instead of shortening stubs. Gloss jargon on first use.
5. **Algorithm-update caution**: Cross-check traffic drops against `data/algorithm-updates.json` (Dec 2–18, 2026 Core Update; Dec 8–9, 2026 Spam Update; pre-announced Jan 2027 Core Update). Wait until **Dec 25** for a clean comparative GSC week after the Dec 2026 Core Update (avoid holiday distortion).

## Severity & routing

| Severity | Action | Route to |
|:---|:---|:---|
| Broken internal link | `AUTO-REPAIR` | update link or add redirect |
| Missing meta description | `AUTO-REPAIR` | `content` (generate) |
| Core Web Vitals fail | `REPORT-ONLY` | `webdev` (perf fix) |
| Stale content (>12mo unupdated) | `REPORT-ONLY` | `content` (refresh) |
| Duplicate title tags | `AUTO-REPAIR` | `seo` (differentiate) |

## AI-answer prompt audit (citation-gap)

Classic SERP/technical SEO covers where you rank, not what generative engines say about you. This is the measurement layer over the aeo mode's multi-engine prompt testing — audit treatment per engine/query, then route citation gaps to `aeo`.

- [ ] Build a brand prompt set: the named-product, category, solution, and "best <x>" queries users actually run against generative engines (reuse the aeo mode prompt set).
- [ ] Capture what generative engines actually answer per query/engine — presence (do you appear at all), stake-claim accuracy (is what they say about you correct), and whether a cited source is you vs a competitor.
- [ ] Score per-query × per-engine (present/absent, correct/incorrect claim, cited self/competitor/uncited) on a consistent rubric.
- [ ] Deliver a **query-by-engine citation table**: rows = queries, columns = engines, cells = presence + citation source; gaps surfaced explicitly.
- [ ] Route uncovered/incorrect/non-cited answers to the `aeo` mode for mitigation — this audit reports the gaps; `aeo` fixes them.

## Output

`.agents/artifacts/audit-seo-<ts>.md` with findings table per canonical spec: `skills/references/audit-mode-guidance.md`.

## Sources

- `seo/SKILL.md` — the department contract this audit verifies
- `skills/references/audit-mode-guidance.md` — companion authority referenced above
