# 🔎 muse-seo — Search & Answer Engine Optimization Department

The search department head: one skill, fifteen modes — technical, onpage, content, local, gbp, links, aeo, programmatic, ecommerce, international, drift, gsc, sprint, migration, audit. Covers classic SEO, GBP/Map Pack optimization, local Service × City pages, GSC diagnostics, 30-day ranking sprints, clean domain migrations, universal ecommerce/international SEO, deploy drift & algorithm attribution, programmatic page scaling, and AEO/GEO for AI answer engines.

## Install

```bash
npx skills add harshsinghmp/muse-skills --skill muse-seo
```

## Use

Describe the task in plain language; the frontmatter triggers discovery:

```text
Our organic traffic is flat — run a full SEO audit and give me a 90-day plan.
```

```text
Make our competitor comparison page citable by ChatGPT and Perplexity.
```

## Modes

| Mode | Request it with | Deliverable |
|:---|:---|:---|
| **technical** | technical crawl/index/render health | Technical SEO: crawl, render, index, canonical, sitemap, robots, hreflang, trailing-slash normalizer, breadcrumb schema. |
| **onpage** | optimize a specific page or template | On-page: titles, meta, headings, internal links, structured data, snippet quality. |
| **content** | keyword research and ranking content briefs | Content strategy: keyword universe, topic clusters, briefs handed to content. |
| **local** | citations, NAP & local pages | Local SEO: citations, NAP consistency, Service × City pages, local schema, Local AI stack. |
| **gbp** | Google Business Profile & Map Pack | GBP: profile optimization, Ask Maps, 13-point landing-page audit, review machine, map embeds, geo-grids. |
| **links** | link profile work and acquisition | Links: profile analysis, earned-link acquisition, toxic-link triage. |
| **aeo** | AI answer engine visibility (AEO/GEO) | AEO/GEO: entity clarity, extractable facts, and AI-citability testing. |
| **programmatic** | programmatic SEO & directory scaling | Programmatic SEO: dataset-driven landing pages, anti-thin content invariants, and dynamic schema. |
| **ecommerce** | ecommerce SEO/GEO & product feeds | Universal ecommerce: handles, facet canonicals, raw-HTML prices, review schema, UCP & 9-field product feeds. |
| **international** | multi-region & multilingual SEO | International SEO: subfolder/ccTLD choice, 7-check hreflang, localization, regional search & AI engines. |
| **drift** | deploy regression & algorithm updates | Drift monitoring: baseline snapshots, deploy diffs, Dec 2026 Core/Spam attribution, and recovery. |
| **gsc** | Search Console diagnostics | Free GSC workflows: striking distance (pos 5–30 + AI fan-out), CTR floors (pos 1–8), 90d cannibalization, 28d breakouts. |
| **sprint** | 30-day single-money-page push | Blitz sprint: Day 1 rewrite, Days 2–30 white-hat ritual, day 14–20 UX-hold check, GSC rank log. |
| **migration** | domain moves & expired-domain DD | Migration: 1-hop 301/308 map, penalty-transfer guard, cutover snapshots, 12-month monitoring. |
| **audit** | full search-health audit | Full audit: technical + onpage + links + AEO synthesized into one prioritized plan. |

## How it works

1. **Intake** — the department gate in SKILL.md Quick Reference.
2. **Mode resolution** — fifteen modes; only the matched reference loads per run (token-efficient).
3. **Execute** — the mode playbook in `references/`.
4. **Gate** — verification checklist before delivery.

## CLI tools

All scripts live in `skills/agency/muse-seo/scripts/` and run locally on Bun with no API keys required.

| Script | Purpose | Key flags |
| :--- | :--- | :--- |
| `aeo-audit.ts` | Citability, `robots.txt` AI crawlers, and live-domain AEO readiness (`HTMLRewriter`, stack detection, SSRF-pinned fetch, `429` backoff) | `--audit <path> [--extract-quotables]`, `--robots-check <file>`, `--live <url> [--pricing /path] [--crawl 20] [--fast] [--out file]`, `--json` |
| `aeo-workflow.ts` | Harness-independent OpenAEO + OneGlanse workflow: upstream checklist sync, clean-room paste-pack, calibrated GEO scoring | `--sync-upstream [--out dir] [--strict]`, `--init --brand <name> --domain <host> [--competitors "A:a.com"] [--market US] [--devtool]`, `--paste-pack <dir>`, `--score <dir> [--answers dir] [--compare file] [--out file]`, `--json` |
| `og-audit.ts` | OpenGraph and social-card audit plus metadata generator | `--audit [dir\|file] [--strict] [--json]`, `--generate-meta --title "..." --desc "..." --url "..." --image "..."` |
| `breadcrumb-schema.ts` | Trailing-slash URL normalizer and `BreadcrumbList` JSON-LD generator | `--breadcrumb <url> [--home-name text]`, `--normalize <url> [--trailing-slash\|--no-trailing-slash] [--strip-query]`, `--audit <file>`, `--json` |
| `seo-drift.ts` | Baseline snapshots and post-release SEO regression diffs | `--snapshot <site-check.json> --out <baseline.json>`, `--diff <baseline.json> <current.json> [--json]` |
| `seo-report.ts` | Offline, self-contained HTML client report (`<80 KB`) | `--site <site-check.json> [--aeo <results.json>] --out <report.html>` |
| `seo-upstream-sync.ts` | DNS-pinned SHA drift checker for `upstream-lock.json` | `--check-only [--source all\|open-seo\|...] [--update-lock] [--lock path] [--markdown] [--json]` |

Run a fast live site check and render an offline report using `aeo-audit.ts` and `seo-report.ts`.

```bash
bun skills/agency/muse-seo/scripts/aeo-audit.ts \
  --live example.com --fast --out site-check.json
bun skills/agency/muse-seo/scripts/seo-report.ts \
  --site site-check.json --out report.html
```

## Tool Selection Ladder & Cost Policy (BYO secrets)

Users bring their own credentials on their own systems; this repository ships no secrets, never embeds competitor agency-service upsells, and never triggers paid API calls automatically.

- **Step 0 — Do we need a tool at all?**: Check local/native evidence first (`curl`, raw SSR HTML, `HTMLRewriter`, repo grep, GSC/Bing UI). Skip external tools whenever direct inspection already answers the question.
- **Step 1 — Free, open-source, or free-tier first (`$0`)**: Local Bun CLI tools above, free Google Search Console / Bing AI Performance / GA4 / server-log exports, **Google Looker Studio** (`$0` free tier, native GSC/GA4/BigQuery connectors — distinct from `looker.so`), clean-room paste-packs, optional self-hosted `every-app/open-seo` and `karust/openserp` (`127.0.0.1:7000`), and optional free-tier URL indexers (`SpeedyIndex`: 100 free signup tokens, pay-for-result w/ 7-day refund; `IndexChex`: freemium/credit packs, crawl-only guarantee) only after crawlability and internal linking pass.
- **Step 2 — Existing paid subscriptions (BYO, never assumed)**: Confirm what the user already owns (via env/MCP or asking once) before running — e.g., **`looker.so`** (white-label agency SEO reporting/rank tracking on BYOK DataForSEO), Ahrefs, Semrush, DataForSEO, or NeuronWriter — and check 30-day cached logs first.
- **Step 3 — Recommend purchasing only when it genuinely helps (gated)**: State a one-line gap explaining why Steps 0–2 cannot do the job, quote exact scope/cost/`maxCostUsd` cap (for metered APIs like DataForSEO), and let the user decide or pick the best alternative tool. Never promote done-for-you competitor agency services.

## Upstream watch & algorithm timeline

- **Pinned reference repos**: `upstream-lock.json` tracks commit SHAs for six MIT/Apache-2.0 reference repositories (`every-app/open-seo`, `every-app/seo-party-skills`, `wespreadjam/openaeo`, `AgriciDaniel/claude-seo`, `everyinfra/seo-skills`, `coreyhaines31/marketingskills`). `.github/workflows/seo-upstream-watch.yml` runs a daily SHA-only check and a weekly Monday digest issue — remote prompt text is never auto-merged or executed.
- **Algorithm timeline**: `data/algorithm-updates.json` records official Google Search and AI-platform events through `2026-12-24` (INP replacing FID, May–Aug 2026 FAQ rich-result removal, Nov 2026 Businesses in ChatGPT, Dec 2–18 Core Update, Dec 8–9 Spam Update, and the Jan 2027 Core Update pre-announced 2026-12-16) for attribution in `drift` mode.

## License

[Apache-2.0](../../../LICENSE) ([NOTICE](../../../NOTICE))
