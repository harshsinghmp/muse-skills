# 🔎 seo

The search department head: one skill, eight modes — technical, onpage, content, local, links, aeo, programmatic, audit. Covers classic SEO, programmatic page scaling, and AEO/GEO for AI answer engines.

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
| **audit** | full search-health audit | Full audit: technical + onpage + links + AEO synthesized into one prioritized plan. |

## How it works

1. **Intake** — the department gate in SKILL.md Quick Reference.
2. **Mode resolution** — eight mode per run; only its reference loads (token-efficient).
3. **Execute** — the mode playbook in `references/`.
4. **Gate** — verification checklist before delivery.

## License

[MIT](../../../LICENSE)
