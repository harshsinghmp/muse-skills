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
| **`REVENUE`** *(weeks 1–4)* | Wrong page format vs live top-10 SERP; keyword missing from URL, `<title>`, single `<h1>`, or first 100 words; duplicate H1s; striking-distance money pages stuck at pos `5–30` with stale copy/years; orphan money pages (`<3` contextual body links, nav/footer excluded) or 90-day cannibalization across 2+ URLs; CTR leaks on pos `1–8` trailing position floors; weak above-the-fold CTA / demo wall; unindexed high-priority citations/links or brand absent from cited AI listicles; local/ecom review gaps, missing category/`X for Y` pages, or schema/feed mismatch |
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

## 4 Mandatory Free GSC Diagnostic Workflows (Step 1 Free)

Full CSV export procedures, lag offsets, and tracking templates live in dedicated [`gsc`](gsc.md) mode; quick summary for combined audits:

1. **Striking-Distance Push (pos `5–30`)**: 28-day non-brand `query × page` (`impressions >= 100`, `>= 30` small sites) + 6+ word AI fan-out regex (`>= 20` impressions) → upgrade existing ranking URL.
2. **CTR Leak Audit (pos `1–8`)**: `impressions >= 200` trailing floors (`1.0–1.5: <14%` · `1.6–2.5: <7%` · `2.6–3.5: <4.5%` · `3.6–5.5: <2.5%` · `5.6–8.0: <1.2%`) → check SERP distortion before rewriting title/meta.
3. **Cannibalization Audit (90-day window)**: protect `pos <= 2.5` & `>= 85%` click winners; merge/canonicalize/retarget `2+` URLs sharing `>= 15%` impressions at avg `pos >= 4`.
4. **Breakout Query Mining**: diff two consecutive 28-day windows (3-day lag offset) for new queries (`>= 50` imp) or `3x+` spikes (`>= 75` imp).

*(Focused single-page 30-day execution → [`sprint`](sprint.md) mode; domain moves & expired-domain DD → [`migration`](migration.md) mode.)*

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

## 4-Step Tool Selection Ladder (No Unnecessary Paid Spend)

Run these steps strictly in order on every task. **Never** call paid APIs automatically and **never** embed done-for-you competitor agency-service upsells (guest-post, PBN, blast, review, or academy packages).

- **Step 0 — Do we need an external tool at all?**: Check whether native/local inspection already answers the question (`curl`, raw SSR HTML, `HTMLRewriter`, repo grep, GSC/Bing UI). Skip external tools whenever direct evidence suffices.
- **Step 1 — Free, open-source, or free-tier first (`$0`)**:
  - Local Bun suite (`aeo-audit.ts --live`, `aeo-workflow.ts`, `og-audit.ts`, `breadcrumb-schema.ts`, `seo-drift.ts`, `seo-report.ts`, `seo-upstream-sync.ts`), free GSC / Bing AI Performance / GA4 / server logs, and clean-room UI paste-packs.
  - **Reporting**: **Google Looker Studio** (`$0` free tier with native GSC/GA4/BigQuery connectors — distinct from `looker.so`).
  - **Optional self-hosted (`$0` API)**: `every-app/open-seo` (Docker/Coolify/Portainer/Cloudflare) for shared project context, 30-day research log, GSC/GA4 reads, and report hosting — plus optional lightweight **`karust/openserp`** (`docker run -p 127.0.0.1:7000:7000 karust/openserp serve`, Go + headless Chrome, ~300–500 MB RAM) for free multi-engine live SERP checks.
  - **Optional free-tier URL indexing helpers** (use only after internal links, sitemaps, and indexability pass; never substitute for crawlability): **`SpeedyIndex`** (100 free tokens on registration, no card; pay-for-result, auto-refunds unindexed tokens after 7 days; one-time packs from `$5` / `5,000` tokens) and **`IndexChex`** (freemium / credit packs; crawl-only guarantee — no refund when Google declines to index).
- **Step 2 — Check existing paid subscriptions the user already owns (BYO, never assumed)**: Confirm configured env/MCP keys or ask the user once before using paid tools — e.g., **`looker.so`** (white-label agency SEO reporting & rank tracking on BYOK `DataForSEO`), Ahrefs, Semrush, DataForSEO, or NeuronWriter. Check the 30-day research cache first so data is never re-bought.
- **Step 3 — Recommend purchasing only when it genuinely helps (gated)**: State in one line why Steps 0–2 fall short, quote exact scope + cost cap (`maxCostUsd` for metered APIs like DataForSEO), and let the user decide — or propose the best alternative tool for the job.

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
