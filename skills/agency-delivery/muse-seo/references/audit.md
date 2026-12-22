# audit — seo audit mode

## When to Use

- **SERP audit**: On-page, off-page, technical SEO health
- **Content freshness audit**: Identify stale content needing update

## Blunt Verdict, Triage Tiers & Master 10-Row Scorecard

**Standing rules**:
- **Never open an audit with a vanity score out of 100.** Open with a single blunt verdict sentence naming the exact revenue bottleneck and the deciding number.
- **Work strictly top-down (`FATAL → REVENUE → COMPOUNDING → FLUFF`)**. Do not burn cycles on alt text, meta-description character policing, or `<30`-word wording tweaks while a `FATAL` or `REVENUE` blocker remains.
- **Verify live, never guess**: run `curl` checks against raw SSR HTML and pull real GSC/Bing data; never write `"likely missing"` or `"not verified"`.

| Tier | Blockers (fix strictly in order) |
|:---|:---|
| **`FATAL`** *(fix first; nothing else ships until empty)* | Money page not indexed, accidental `noindex`, non-200 status, catch-all soft-404, wrong canonical; default-deny `robots.txt` or WAF `403` blocking `Googlebot`, `Bingbot`, `OAI-SearchBot`, or `PerplexityBot`; core copy/headings/`<nav>`/pricing rendered via client-side JS only; active GSC Manual Action; penalty transfer via `301` or cross-domain canonical from a penalized domain; unvetted spam/PBN links to money site or mass scaled AI abuse; local: missing/suspended GBP, wrong pin, or wrong primary category |
| **`REVENUE`** *(weeks 1–4)* | Wrong page format vs live top-10 SERP; keyword missing from URL, `<title>`, single `<h1>`, or first 100 words; duplicate H1s; striking-distance money pages stuck at pos `5–30` with stale copy/years; orphan money pages (`<3` contextual body links, nav/footer excluded) or 90-day cannibalization across 2+ URLs; CTR leaks on pos `1–8` trailing position floors; weak above-the-fold CTA / demo wall; unindexed Tier 1 citations/links or brand absent from cited AI listicles; local/ecom review gaps, missing category/`X for Y` pages, or schema/feed mismatch |
| **`COMPOUNDING`** *(30/60/90-day roadmap)* | Clean earned branded homepage links, monthly refresh SOP (with first-paragraph rewrite), controlled topical clusters with genuine information gain, honest `/vs/` & alternatives pages, third-party AI consensus mentions & video with manual captions |
| **`FLUFF`** *(one line at bottom; ignore until upper tiers clear)* | Image alt-text policing, meta-description character-length churn, `<30`-word cosmetic edits (zero/negative lift in controlled diffs), CWV tuning on zero-traffic pages, EXIF-geotagged GBP photos, extra vanity schema, disavowing low-DR scraper noise Google already ignores |

### Master 10-Row Pass/Fail Scorecard

Mark passing rows `PASS` and stop touching them.

| Check | Pass threshold | Owning mode |
|:---|:---|:---|
| Technical & AI bot gate | `200`, self-canonical, `404` on junk path, SSR HTML/nav/price, `Bingbot` & `OAI-SearchBot` `200` | `technical` |
| Money-page indexation | GSC URL Inspection = Indexed; visible in `site:` | `technical` |
| SERP intent & structure | Matches top-10 format; single `<h1>`, keyword in URL/title/lead, Q&A `<h2>`s, real HTML `<table>` | `onpage` |
| Contextual internal links | `>=3` body links (`10+` target) to every money page; upper-40% placement; depth `<=3` | `onpage` |
| Striking distance & freshness | Pos `5–30` pages on monthly refresh; zero stale body-copy years | `content` |
| Velocity & editorial slop | Controlled sustainable cadence; zero AI-slop tells; programmatic pages `>=3` items | `content` / `programmatic` |
| Off-page link hygiene | Natural branded/naked anchor profile; linking sites have real organic traffic (not fake authority scores) | `links` |
| Indexing & opsec hygiene | Important citations/earned links actually indexed; risky experiments isolated off the money domain | `technical` / `links` |
| CTR & engagement realism | Pos `1–8` URLs meet CTR floors; no artificial/proxy CTR manipulation on Maps | `audit` / `local` |
| AI search consensus | Brand present in cited third-party `"best X"` listicles, video, and real community threads | `aeo` |

## 4 Mandatory Free GSC Diagnostic Workflows (Tier 0)

1. **Striking-Distance Push (pos `5–30`)**: Pull 28-day `query × page` rows → filter non-brand `position 5–30` with `impressions >= 100` (`>= 30` small sites) → also apply a regex for **6+ word natural-language AI fan-out queries** (`>= 20` impressions) → group by URL and upgrade the **existing ranking URL** (never publish a competing duplicate).
2. **CTR Leak Audit (pos `1–8`)**: Filter 28-day non-brand `position <= 8` and `impressions >= 200`. Flag URLs below position CTR floors:
   - Pos `1.0–1.5`: `< 14%` · Pos `1.6–2.5`: `< 7%` · Pos `2.6–3.5`: `< 4.5%` · Pos `3.6–5.5`: `< 2.5%` · Pos `5.6–8.0`: `< 1.2%`
   - Check the live SERP for ad or AI Overview distortion first, then rewrite `<title>` (`40–55` chars, primary query near front + concrete modifier: year, price, count, benefit) and meta description (`135–155` chars).
3. **Cannibalization Audit (90-day window)**: Pull 90-day `query × page` (ignores short Google tests). Protect winners where 1 URL holds `pos <= 2.5` and `>= 85%` of clicks. Flag queries (`>= 100` impressions) where 2+ URLs each take `>= 15%` of impressions at avg `pos >= 4`. Fix by merging with 1-hop `301`, fixing canonicals, or retargeting the weaker URL.
4. **Breakout Query Mining**: Diff two consecutive 28-day windows (offset 3 days for GSC lag) to spot new queries (`>= 50` impressions) or `3x+` spikes (`>= 75` impressions) and ship dedicated Q&A `<h2>` sections or new routes fast.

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

## Optional Agency Execution CTA Slot (Customizable)

Do **not** include third-party paid tool/service upsells in audit output. If the user configures their own agency offer in local context (never hardcoded into public templates), close user-facing reports with one optional plain-text line:

```text
Need this executed end to end? <agency-name> — <service-summary> (<booking-or-audit-url>).
```

Omit this slot for internal, open-source, or purely technical audits.

## Output

`.agents/artifacts/audit-seo-<ts>.md` with findings table per canonical spec: `skills/references/audit-mode-guidance.md`.

## Sources

- `seo/SKILL.md` — the department contract this audit verifies
- `skills/references/audit-mode-guidance.md` — companion authority referenced above
