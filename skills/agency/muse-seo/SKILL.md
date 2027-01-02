---
name: muse-seo
aliases: ["search-engine-optimization", "seo-department", "aeo", "geo", "organic-search", "link-building", "local-seo", "seo"]
description: "Full SEO and AEO department: technical SEO, on-page optimization, content strategy, local SEO, Google Business Profile (GBP), link building, answer-engine optimization (AEO/GEO for AI search), programmatic SEO, ecommerce SEO/GEO, international hreflang SEO, SEO drift & algorithm attribution, GSC diagnostics, 30-day money-page sprints, domain migrations, and full audits — routed through fifteen modes. Use when asked to improve organic search visibility, run GSC striking-distance or CTR-leak diagnostics, execute a 30-day ranking sprint, plan a domain migration, optimize ecommerce catalogs or product feeds, configure multi-region hreflang SEO, diff SEO regressions across releases, generate programmatic comparison or directory pages, fix crawlability or indexing issues, optimize pages or content for search, build or disavow links, optimize a Google Business Profile or Map Pack rankings, optimize for local/maps visibility, or make a site citable by AI answer engines (ChatGPT, Perplexity, AI Overviews). Not for paid ads (paidads) or analytics setup (analytics)."
argument-hint: "[technical|onpage|content|local|gbp|links|aeo|programmatic|ecommerce|international|drift|gsc|sprint|migration|audit]"
user-invocable: true
version: 2.0.0
author: Harsh Singh
license: Apache-2.0
platforms: [macos, linux, windows]
category: agency
metadata:
  category: agency
  priority: 25
  aliases: ["search-engine-optimization", "seo-department", "aeo", "geo", "organic-search", "link-building", "local-seo", "breadcrumbs", "url-normalizer", "seo"]
  suggested_skills: ["muse-content", "muse-analytics", "muse-webdev", "muse-evidence-ledger"]
  hermes:
    tags: ["seo", "aeo", "geo", "answer-engine-optimization", "organic-search", "technical-seo", "on-page", "local-seo", "link-building", "backlinks", "crawlability", "indexing", "sitemap", "robots", "structured-data", "schema-org", "ai-search", "llm-citations", "e-e-a-t", "serp", "breadcrumbs", "trailing-slash"]
    related_skills: ["muse-content", "muse-analytics", "muse-webdev", "muse-evidence-ledger"]
    suggested_skills: ["muse-content", "muse-analytics", "muse-webdev", "muse-evidence-ledger"]
    requires_tools: ["bash", "view_file", "write_to_file", "replace_file_content", "grep_search", "web_fetch"]
  openclaw:
    category: agency
    suggested_skills: ["muse-content", "muse-analytics", "muse-webdev", "muse-evidence-ledger"]
    primary_triggers: ["improve seo", "technical seo", "on-page optimization", "local seo", "link building", "answer engine optimization", "aeo", "geo", "rank on google", "site audit", "indexing issues", "ai overviews", "chatgpt visibility", "perplexity", "breadcrumb schema", "trailing slash normalizer", "breadcrumb json-ld"]
    requires_tools: ["bash", "view_file", "write_to_file", "replace_file_content", "grep_search", "web_fetch"]
  compatibility: [hermes, openclaw, claude-code, codex, cursor, gemini-cli, opencode]
---

# 🔎 muse-seo — Search & Answer Engine Optimization Department

One head skill for the search department. Organic visibility is earned through a crawlable, fast, indexable site (technical), pages structured for relevance (on-page), content worth citing (content + AEO), and authority (links + local). Every mode outputs prioritized, evidence-cited work.

---

## Modes

Every invocation resolves to exactly **one** mode. Match the request, then load only the matched reference:

| Mode | Trigger phrases | Behavior | Reference |
|:---|:---|:---|:---|
| **technical** | "technical seo", "crawlability", "indexing issues", "site architecture", "trailing slash", "breadcrumbs" | Crawl, render, index, canonical, sitemap, robots, hreflang, trailing-slash normalizer, breadcrumb schema | [references/technical.md](references/technical.md) |
| **onpage** | "on-page seo", "optimize this page", "title tags", "internal linking" | Title/meta/H-structure, internal links, schema, snippet optimization | [references/onpage.md](references/onpage.md) |
| **content** | "seo content strategy", "keyword research", "topic clusters", "content brief" | Keyword/topic universe → clusters → briefs (content writes them) | [references/content.md](references/content.md) |
| **local** | "local seo", "citations", "nap consistency", "city pages", "service area pages" | Citations, NAP consistency, Service × City pages, local schema, Local AI stack | [references/local.md](references/local.md) |
| **gbp** | "google business profile", "gbp", "maps ranking", "map pack", "ask maps", "geo-grid" | GBP optimization, Ask Maps, 13-point landing page audit, review machine, map embeds, geo-grids | [references/gbp.md](references/gbp.md) |
| **links** | "link building", "backlinks", "disavow", "digital pr" | Link profile analysis, acquisition (earned), toxic-link handling | [references/links.md](references/links.md) |
| **aeo** | "aeo", "geo", "ai overviews", "chatgpt visibility", "perplexity citations", "llm seo" | Answer-engine citability: OpenAEO + OneGlanse calibrated audits, live crawler/CDN checks, clean-room prompt scoring | [references/aeo.md](references/aeo.md) |
| **programmatic** | "programmatic seo", "pseo", "dataset landing pages", "scale comparison pages", "directory seo", "sitemap splitting" | Large-scale dataset-driven landing pages, anti-thin content invariants, dynamic schema, and hub-and-spoke clusters | [references/programmatic.md](references/programmatic.md) |
| **ecommerce** | "ecommerce seo", "shopify seo", "woocommerce seo", "product schema", "product feed", "variant canonicals", "merchant center" | Universal ecommerce SEO/GEO: handles, facets, raw-HTML prices, verified review schema, UCP & 9-field product feeds | [references/ecommerce.md](references/ecommerce.md) |
| **international** | "international seo", "hreflang", "multilingual seo", "multi-region seo", "x-default", "regional search" | Multi-region/multi-language SEO: subfolder vs ccTLD, 7-check hreflang, localization, regional search & AI engines | [references/international.md](references/international.md) |
| **drift** | "seo drift", "release regression", "algorithm update", "core update drop", "spam update", "penalty recovery" | Baseline snapshots, post-release regression diffs, Dec 2026 Core/Spam attribution, and project-local deny-list rules | [references/drift.md](references/drift.md) |
| **gsc** | "gsc diagnostics", "search console audit", "striking distance", "ctr leak", "cannibalization audit", "breakout queries" | 4 free GSC diagnostic workflows (pos 5-30 + AI fan-out, pos 1-8 CTR floors, 90d cannibalization, 28d breakouts) and index triage | [references/gsc.md](references/gsc.md) |
| **sprint** | "30-day blitz", "money page sprint", "push page 2 to top 3", "ranking sprint" | Focused 30-day single-money-page execution plan, daily white-hat ritual, day 14-20 UX-hold check, and GSC rank log | [references/sprint.md](references/sprint.md) |
| **migration** | "domain migration", "301 redirect map", "expired domain dd", "rebrand seo", "penalty transfer check" | 1-hop 301/308 redirect mapping, expired-domain due diligence, penalty-transfer guard, cutover snapshots, and 12-month monitoring | [references/migration.md](references/migration.md) |
| **audit** | "full seo audit", "site audit", "why did traffic drop", "search health check" | Full search-health audit: all modes synthesized | [references/audit.md](references/audit.md) |

Only the resolved mode's reference is loaded — the rest stay on disk, saving tokens on every run.

---

## When to Use

- Improving organic rankings or visibility for a site or page.
- Diagnosing crawlability, indexing, or canonicalization issues.
- Optimizing existing pages (titles, structure, internal linking, schema).
- Planning content that should rank or be cited by AI engines.
- Local/maps visibility, GBP, and NAP consistency work.
- Building, evaluating, or disavowing links.
- Running a full search-health audit (SEO + AEO together).

### Anti-Triggers

- Paid search or shopping → `paidads` (google mode).
- GA4/GTM/dashboards setup → `analytics`.
- Site speed as a build task → `webdev` (performance mode); `seo` technical mode verifies the result.
- Writing the actual long-form article → `content` (blog mode); `seo` content mode defines the brief.

---

## Quick Reference

### Baseline-first doctrine

Every mode starts from measured state, not assumed state:

| Input | Source |
|:---|:---|
| Index coverage / crawl state | Search Console (or equivalent) |
| Query & page performance | Search Console + GA4 |
| Current SERP shape | live SERP check per target query |
| AI engine visibility | manual/automated prompt set across ChatGPT, Perplexity, AI Overviews |

No baseline → gather it first. Proposing changes without one is guessing.

### Revenue-first ranking & triage doctrine

Never open an audit with a vanity score out of 100. Open with a blunt two-sentence verdict: first name the revenue bottleneck and the change to make, then give the deciding observation separately (keep supporting figures in Facts or the plan). Then work strictly top-down: **`FATAL → REVENUE → COMPOUNDING → FLUFF`** (details and 10-row pass/fail scorecard in [references/audit.md](references/audit.md)). Never spend cycles on alt text, meta-description character policing, or `<30`-word wording tweaks while a `FATAL` or `REVENUE` blocker remains.

### Asset-type routing

| Target asset | Primary mode(s) |
|:---|:---|
| Local business / service area / Google Maps 3-pack / GBP | `local` + `technical`, `onpage`, `links`, `aeo` |
| Online store / collections / PDPs / product feeds / AI Shopping | `ecommerce` + `technical`, `onpage`, `links`, `aeo` |
| Hybrid (physical locations + online catalog) | `local` (per location) + `ecommerce` (catalog) |
| SaaS, B2B, publisher, directory, migration, or drop recovery | `technical`, `onpage`, `content`, `programmatic`, `links`, `aeo`, `gsc`, `sprint`, `migration`, `drift`, `audit` |

### Priority order (multi-problem sites)

1. `FATAL` — indexability, SSR HTML, AI/search crawler access, active penalties, or toxic link/scaled-content blockers.
2. `REVENUE` — wrong SERP format, missing title/H1/lead terms, striking-distance money pages (pos 5–30), orphan/cannibalized URLs, CTR leaks (pos 1–8), weak above-the-fold CTA/demo walls.
3. `COMPOUNDING` — monthly refreshes, reverse internal linking, clean earned authority, third-party AI consensus.
4. `FLUFF` — one closing line only; do not touch while `FATAL` or `REVENUE` items exist.

### Optional agency execution slot (zero third-party upsells)

Never embed third-party paid service upsells in audits or reports. When configured in local project context (`.agents/context/brand.md` or user request), append one optional closing line offering your own agency's execution using placeholders only: `<agency-name> — <offer-summary> (<booking-or-audit-url>)`. Omit it in internal, open-source, or technical-only runs.

### Entity-first AEO principle

AI engines cite what they can parse as entities and facts: clear entity definitions (about-page, schema, consistent naming), extractable claims with sources, and quotable stat-blocks beat keyword density every time.

### Suite contracts

- UTM/organic segmentation: follow the `analytics` measurement contract.
- Content briefs for ranking pages: hand to `content` (blog mode) for drafting; `seo` defines the brief.

### OpenGraph & Social Preview Tooling

- **Audit OpenGraph & Social Cards**: `bun skills/agency/muse-seo/scripts/og-audit.ts --audit [dir|file] [--json]`
- **Generate OpenGraph Tags**: `bun skills/agency/muse-seo/scripts/og-audit.ts --generate-meta [--title "..." --desc "..." --url "..." --image "..."]`

### AEO & AI Crawler Citability Tooling

- **Audit Content Citability**: `bun skills/agency/muse-seo/scripts/aeo-audit.ts --audit <file|dir> [--extract-quotables] [--json]`
- **Audit Robots.txt for AI Search Retrieval**: `bun skills/agency/muse-seo/scripts/aeo-audit.ts --robots-check <robots.txt> [--json]`
- **Audit Live Domain AEO Readiness**: `bun skills/agency/muse-seo/scripts/aeo-audit.ts --live <domain|url> [--pricing /pricing] [--crawl 20] [--fast] [--json]`
- **Sync Upstream OpenAEO & Score Clean-Room Answers**: `bun skills/agency/muse-seo/scripts/aeo-workflow.ts [--sync-upstream | --init | --paste-pack <dir> | --score <dir>]`
- **Check Upstream SEO/AEO Lockfile Drift**: `bun skills/agency/muse-seo/scripts/seo-upstream-sync.ts --check-only [--source all|open-seo|...] [--json]`
- **SEO Drift Snapshots & Deploy Diffs**: `bun skills/agency/muse-seo/scripts/seo-drift.ts --snapshot <site-check.json> --out <baseline.json> | --diff <baseline.json> <current.json>`
- **Offline HTML Client Report**: `bun skills/agency/muse-seo/scripts/seo-report.ts --site <site-check.json> [--aeo <results.json>] --out <report.html>`

---

## Operational Safety

Before any write, delete, remote, or history-rewriting action, follow the shared
contract in [secure operations](../../references/secure-operations.md)
(`skills/references/secure-operations.md`): state the blast radius, dry-run when
possible, snapshot, get explicit approval, verify, and keep the rollback ready.
Never echo a credential, even partially: print `[REDACTED] <sha256:8>`. Never hide
a mutation failure with `|| true` or `2>/dev/null`.

---

## Procedure

1. **Intake.** pull the Search Console / analytics baseline before proposing changes — no baseline, no diagnosis.
2. **Resolve the mode.** Match the request against the mode table; exactly one mode. Ambiguous → ask one question, then proceed.
3. **Execute the mode playbook.** Load `references/<mode>.md` and follow its Intake → Deliverable → Procedure → Quality gate in order.
4. **Gate and deliver.** Pass this file's Verification checklist plus the mode's quality gate, then deliver the artifact where the client expects it.

---

## Pitfalls

- Proposing changes without a Search Console/analytics baseline — guessing.
- Fixing relevance when the page isn't even indexed — indexability first.
- Chasing Core Web Vitals as a trophy when it's only a tie-breaker threshold.
- Keyword-stuffing titles/H1s — write for the SERP snippet and the user, not the crawler.
- Buying links without vetting — one PBN penalty outweighs a year of white-hat work.
- Treating AEO as magic prompts — it's entity clarity + extractable facts + structured data.
- NAP inconsistency across local citations — silently kills maps rankings.
- Disavowing without a manual action or clear toxicity evidence — usually unnecessary and risky.

---

## Verification

- [ ] Baseline captured before recommendations; every finding cites measured evidence.
- [ ] Priority order respected (indexability before relevance before authority).
- [ ] Every recommendation is prioritized with impact × effort.
- [ ] Structured-data changes validate against the schema.org type being used.
- [ ] Local work includes NAP consistency check across the citation set.
- [ ] AEO claims are testable (prompt-set visibility check before/after).
