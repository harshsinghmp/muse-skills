# audit — seo audit mode

## When to Use

- **SERP audit**: On-page, off-page, technical SEO health
- **Content freshness audit**: Identify stale content needing update

## Blunt Verdict, Triage Tiers & Master 10-Row Scorecard

**Standing rules**:
- **Never open an audit with a vanity score out of 100.** Open with a two-sentence blunt verdict: first name the revenue bottleneck and the change to make, then give the observation that decides it. Keep supporting figures in Facts or the plan.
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
2. **Lead with 1–3 moves + runner-up defense**: Output Verdict (two short sentences: name the first change, then give the observation that makes it worthwhile; keep supporting figures in Facts or the plan) → 1–3 Moves (Facts with 2–3 figures, verb-first `Do this` naming exact URLs/drafts, `Why` with benefit + uncertainty, optional table only when rows change the action) → **"What else we checked"** table starting with the runner-up and why the leader beat it.
3. **Devil's advocate self-review**: Before finalizing, argue the case for the strongest rejected candidate, confirm every material diagnosis survived, verify dates/geography/rank conventions, and separate **measured / estimated / hypothetical** numbers. Never invent conversion rates or revenue; retrieval date ≠ observation date; missing data ≠ penalty.
4. **Make it easy to understand**: Four-step editing pass: (1) read the heading and `Do this` alone; (2) separate the work from the proof; (3) aim for about 12 words per sentence, and split at 20 when a second thought appears; (4) use everyday words and explain any technical term on first use. Write for a business owner who knows the business and has never done SEO.
5. **4-rung "Clean the copy" ladder — cut only the part that fails**: Check each line in order and cut only what fails the rung: (1) Would the reader ever wonder this unprompted? (2) Does the heading or column already say it? (3) Is it hedging, pre-empting something the reader would never have to consider, or describing internal tool mechanics instead of findings? (4) Is it a dead clause? Delete only the offending part; delete the whole element only if nothing remains. What survives: real consequence, scope fact, empty-result meaning, units/scale. Gloss jargon on first use.
6. **Verify before saving**: Read the edited steps without the evidence and restore any missing detail. Check the verdict, first move, summary, and chat agree; compare numbers, units, dates, and links against the research; keep material uncertainty.
7. **Algorithm-update caution**: Cross-check traffic drops against `data/algorithm-updates.json` (Dec 2–18, 2026 Core Update; Dec 8–9, 2026 Spam Update; pre-announced Jan 2027 Core Update). The Dec 2026 core actually ran Dec 2–18 and fully overlapped the Dec 8–9 spam update, so compare against the week before Dec 2 and wait until after **Dec 25** (official lower bound one week; preferably 10–14 days) before assessing damage and avoiding holiday distortion. The Jan 2027 core was pre-announced Dec 16, 2026: keep a baseline snapshot and exclude it from attribution until Google announces rollout start.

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

## Prioritized 30 / 60 / 90-Day Execution Playbooks

Use the matching track after passing the `FATAL → REVENUE` audit (all tool choices follow the **4-Step Tool Selection Ladder** above; no third-party agency upsells):

- **Track A — SaaS / B2B / Publisher / Content Site**:
  - **Days 1–30**: Pass the 7-check `curl` gate (`technical`) → run the 4 free GSC workflows (`gsc`) + set up reporting (Google Looker Studio `$0`, or existing Step 2 `looker.so`) → upgrade top-3 money pages (`onpage`) → wire reverse internal linking (top 20 GSC posts → orphan money pages, upper 40%) → refresh top 5–10 pos `5–30` pages (`content`) → start foundation citations/profiles and `2–5/mo` clean branded homepage links (`links`) → log fixed AI prompts (`aeo`).
  - **Days 31–60**: Ship competitor gap routes, honest `/vs/` pages, and 4–6 micro-persona listicles (`<= 1/day`, Unslop `0 hits`, linked on publish) → earn relevant `1k+` traffic homepage mentions + independent third-party listicles → publish & embed YouTube `"Best X"`/`"X vs Y"` videos → participate honestly in unlocked Reddit/FB threads (`content`).
  - **Days 61–90**: Run a **30-day Blitz Sprint** (`sprint`) on the #1 pos `5–20` money page → run monthly substantive refreshes (no date-only bumps) → audit anchor cap (`<= 5%` exact) & link indexation (optional free-tier `SpeedyIndex`/`IndexChex` if valid pages stay unindexed) → report real GSC clicks, prompt share, and GA4 conversions.
- **Track B — Local Business (Maps + Local Organic + Local AI)**:
  - **Days 1–30**: Save open-hours baseline geo-grid + `"Exact Phone Number"` sizing (`gbp` / `local`) → optimize GBP (visible central pin, leader primary category, services + starting prices, fresh photos, holiday hours, weekly post, Ask Maps) + launch staff-incentivized Review Machine (`10–30/mo`, service+city prompts, 100% replies within 8h) (`gbp`) → ship GBP landing page + core service pages → submit core citations + HTML `"Find Us on the Web"` page (re-check indexation at weeks 4 and 8) (`local`).
  - **Days 31–60**: Ship `Service x City` hub-and-spoke matrix (`<= 30%` boilerplate) + practitioner bios → claim **BBB + Yelp + Chamber + Bing Places** → earn local guest posts (`1–5/mo` with NAP block) and pursue independent `"Best [Service] in [City]"` listicles.
  - **Days 61–90**: Publish monthly city PR (press privacy rule in `muse-growth` `pr` mode) + FB group/YouTube/podcast AI seeding → rescan same-weekday open-hours geo-grid & incognito AI prompts (zero proxy CTR on Maps).
- **Track C — E-Commerce Store (DTC + Marketplace)**:
  - **Days 1–30**: Pass `curl` gate (SSR price, AI bots, facets `noindex`-before-`Disallow`, canonicals) → align homepage `<h1>` to head term, strip logo `<h1>`s, trim app bloat → ship top 5–10 missing `"X for Y"` collections (`800–1,000`w below-grid copy + HTML `<table>` + FAQ on pos `5–30`) → sync `Product`/`Offer`/`AggregateRating` JSON-LD with SSR HTML & Merchant Center → wire blog-to-money silos → start age-phased branded homepage links (`ecommerce`).
  - **Days 31–60**: Ship BOFU `"best X for Y"` buyer guides + honest `/vs/` pages + TOFU care/how-to (`<= 1/day`) → rewrite unique copy for targeted SKU variants → refresh buyer guides → earn third-party listicles + YouTube reviews for ChatGPT Shopping → optimize Page-1 Amazon/Etsy `/dp/` listings (exact front-loaded title; never rename mid-campaign).
  - **Days 61–90**: Ship 1 checkout/bundle CRO test → audit anchors (`<= 5%` exact), clean link gap, and GSC CTR leaks → let qualifying marketplace listings simmer `2–3` months → track real store/GA4 revenue (Google Looker Studio `$0` or existing Step 2 `looker.so`).

## Critical 2025–2026 Recency Overrides

| Outdated Tactic (2022–2024) | Modern 2025–2026 Standard | Why It Changed |
|:---|:---|:---|
| Topical authority barely matters next to links | **Specialization is back AND domain authority breaks ties** | Dec 2025 core penalized generalists; AI commoditized generic prose |
| Publish 100–2,000 AI posts/month | **Max `~1` edited post/day** (`~1/wk` on new sites) | Mass AI spikes briefly then triggers sitewide classifiers |
| Expensive wrapper AI writers + `$400–500/mo` SEO suites | **Configured frontier LLM + Step 0–3 Tool Ladder** | Equal or better quality without unnecessary recurring bloat |
| Own-site `"best X"` listicles win AI answers | **Independent third-party consensus listicles win** | Late-Nov 2025 shifts reduced weight of self-promotional lists |
| `"best X"` always means a blog listicle | **Check live top-10 SERP: collections often beat publishers** | Commercial `"best of"` intent shifted toward specialist stores |
| `80/20` early inner links & `10%` exact anchors | **`100%` homepage branded/naked Months 1–9 (`80/20` after); exact `<= 5%`** | Early inner-page & exact-match spikes drive link penalties |
| Always-on proxy CTR on Search & Maps | **Zero proxy CTR on Maps** (real customer engagement only) | Proxy CTR stopped moving Maps and triggers suspensions |
| Citations alone rank 90% of Maps | **Reviews (`#1`: 30-day velocity + keywords) lead; citations are foundation** | Fresh 30-day review profiles outrank larger stale counts |
| Organic-only Rank & Rent is effortless | **Organic-only RnR is `~90%` suppressed without Maps; use legit GBP or directories** | Map Pack (`~60–70%`) + ads (`~25%`) absorb most local clicks |
| Immediate Reddit upvotes + affiliate links | **Zero URLs/affiliate links; honest disclosed replies + natural pacing** | Aggressive moderation deletes promotional/spam comments |
| Marketplace-on-Google = ignore on-page | **Qualify Page-1 `/dp/`, front-load title (never rename), earned mentions + `2–3` mo simmer** | Slug changes reset Google rankings; delayed pops are common |
| Raw Google Indexing API for regular pages | **Internal links + sitemaps + GSC/Bing first; optional free-tier `SpeedyIndex`/`IndexChex`** | Sept 2024 Indexing API crackdown |
| Panic-edit everything during a core update | **Wait `1–2` weeks until rollout completes** | Untouched sites often rebound; panic edits trigger re-evaluation |

## Ready-to-Paste Harness-Independent Audit Prompt

```text
Audit <domain> using this SEO Playbook (follow the 4-Step Tool Selection Ladder: local -> free/free-tier -> existing BYO subscriptions -> recommend purchase only with 1-line gap + cap).
Inspect live HTML with curl (robots.txt, AI bot 200s, soft 404, canonicals, single H1, SSR pricing/nav);
NEVER write "likely" or "not verified".
Deliver:
1. Two-sentence blunt verdict (first change + deciding observation; no /100 score).
2. 10-row Scorecard (Check | Status | Action).
3. FATAL / REVENUE / COMPOUNDING / FLUFF triage tables ordered by revenue impact.
4. Keyword-to-page-type map + missing collections/service-area/vs routes.
5. Top 10 striking-distance & internal-linking fixes (upper 40% placement).
6. 30/60/90-day age-phased link velocity, indexing, and AI Search (ChatGPT/AIO) placement plan.
```

## Master Done Checklist (Verify Before Closing Any Engagement)

- [ ] Opened with a blunt verdict (zero vanity `/100` scores); `FATAL` tier completely empty.
- [ ] All live `curl` technical checks passed (`200`, self-canonical, `404` soft-404, 1-hop `301`/`308`, SSR HTML/nav/price, `Bingbot`/`OAI-SearchBot` `200`).
- [ ] Every money keyword mapped 1:1 to its SERP-matched page type with strictly ONE `<h1>`.
- [ ] Structural upgrades shipped (`40–120`w lead, Q&A `<h2>`s, real SSR `<table>`, visible Q&A, Unslop `0` hits).
- [ ] Contextual internal links wired from top traffic pages (upper 40% body, `>= 3` inbound per money page via `internal-link-graph.mjs`).
- [ ] Link plan obeys age phase (`100%` homepage months `1–9` → `80/20` after), `<= 5%` exact cap, `1k+` traffic real sites, and verified indexation.
- [ ] AI Search layer active (tracked prompts, independent third-party listicles, YouTube w/ manual captions, unlocked Reddit/FB threads, consistent schema/feed).
- [ ] Local engagements: visible central GBP, `10–30/mo` review machine (staff incentives only), same-weekday open-hours grid (zero proxy CTR) (`gbp`); indexed citations + HTML `"Find Us on the Web"` page (re-checked weeks 4 and 8) + `Service x City` matrix (`local`).
- [ ] Ecom engagements: facet `noindex`-before-`Disallow`, 3-SKU programmatic gate, Merchant Center/JSON-LD/SSR sync, Amazon/Etsy Page-1 qualification checked.
- [ ] Verification dates booked (`18h–6d` indexing, days on-page, `2–4 wks` links, `2 wks` AI) and starting ranks logged (Google Looker Studio `$0` or existing Step 2 `looker.so`).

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
- Report-format, plain-language, and copy-ladder conventions adapted from `every-app/open-seo` (MIT, Copyright (c) 2026 Ben Senescu, commit `96899fa9ce`); algorithm timing adapted from `everyinfra/seo-skills` (Apache-2.0, commit `99e25837f0`) and Google Search Status Dashboard records through 2026-12-24.
