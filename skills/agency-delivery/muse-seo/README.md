# 🔎 seo

The search department head: one skill, eleven modes — technical, onpage, content, local, links, aeo, programmatic, ecommerce, international, drift, audit. Covers classic SEO, universal ecommerce/international SEO, deploy drift & algorithm attribution, programmatic page scaling, and AEO/GEO for AI answer engines.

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
| **local** | local/maps visibility work | Local SEO: GBP optimization, citations, NAP consistency, local pages. |
| **links** | link profile work and acquisition | Links: profile analysis, earned-link acquisition, toxic-link triage. |
| **aeo** | AI answer engine visibility (AEO/GEO) | AEO/GEO: entity clarity, extractable facts, and AI-citability testing. |
| **programmatic** | programmatic SEO & directory scaling | Programmatic SEO: dataset-driven landing pages, anti-thin content invariants, and dynamic schema. |
| **ecommerce** | ecommerce SEO/GEO & product feeds | Universal ecommerce: handles, facet canonicals, raw-HTML prices, review schema, UCP & 9-field product feeds. |
| **international** | multi-region & multilingual SEO | International SEO: subfolder/ccTLD choice, 7-check hreflang, localization, regional search & AI engines. |
| **drift** | deploy regression & algorithm updates | Drift monitoring: baseline snapshots, deploy diffs, Dec 2026 Core/Spam attribution, and recovery. |
| **audit** | full search-health audit | Full audit: technical + onpage + links + AEO synthesized into one prioritized plan. |

## How it works

1. **Intake** — the department gate in SKILL.md Quick Reference.
2. **Mode resolution** — eleven modes; only the matched reference loads per run (token-efficient).
3. **Execute** — the mode playbook in `references/`.
4. **Gate** — verification checklist before delivery.

## License

[MIT](../../../LICENSE)
