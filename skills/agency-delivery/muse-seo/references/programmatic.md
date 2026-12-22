# programmatic — Programmatic SEO Engine: Dataset-driven Landing Pages, Dynamic Schema, and Indexation Scaling

Large-scale, dataset-driven search landing page generation, programmatic schema automation, and crawl budget preservation for directories, SaaS comparisons, location hubs, and integration catalogs. Enforces strict anti-thin content invariants, Google Search Quality Rater Guidelines (QRG) defense, and hub-and-spoke internal linking.

---

## Scope

- **Programmatic Page Archetypes**:
  - *Comparison & Alternatives*: `[Tool A] vs [Tool B]`, `[Tool A] Alternatives for [Persona]`.
  - *Directory & Marketplace*: `Best [Service] in [City]`, `Top [Category] for [Platform]`.
  - *Integration & API Hubs*: `How to connect [App X] with [App Y]`, `[Platform] Webhook Guides`.
  - *Data & Calculators*: `[Industry] Salary Benchmark`, `[Metric] ROI Calculator`.
- **The 4 Anti-Thin Content Invariants**:
  - Minimum 30% unique, non-templated data density per page (benchmarks, verified reviews, pricing matrices).
  - Search intent differentiation (blocking keyword cannibalization across near-identical queries).
  - Dynamic FAQ generation tailored to dataset attributes.
  - Zero filler prose or repetitive AI fluff.
- **Dynamic Structured Data**:
  - Automated `BreadcrumbList`, `FAQPage`, `SoftwareApplication`, `Product`, and `Table` JSON-LD schema generation.
- **Internal Linking & Crawl Architecture**:
  - Hierarchical hub-and-spoke clustering with contextual sibling cross-links.
  - Sitemap partitioning (`<sitemapindex>` with ≤ 10,000 URLs per file) and phased indexation pacing.

---

## 🏛️ Programmatic Architecture & Page Blueprint

```
                      ┌──────────────────────────┐
                      │ Structured Dataset (JSON/│
                      │ CSV / Postgres / Supabase│
                      └─────────────┬────────────┘
                                    │
                                    ▼
                      ┌──────────────────────────┐
                      │ Intent & Entity Validator│
                      │ (Filters thin/empty rows)│
                      └─────────────┬────────────┘
                                    │
            ┌───────────────────────┴───────────────────────┐
            ▼                                               ▼
┌───────────────────────────┐                   ┌───────────────────────────┐
│ Dynamic Page Component    │                   │ Dynamic Metadata & Schema │
│ (Astro / Next.js SSR/SSG) │                   │ (JSON-LD Structured Data) │
├───────────────────────────┤                   ├───────────────────────────┤
│ • Canonical Hero & Verdict│                   │ • BreadcrumbList          │
│ • Real Benchmark Matrix   │                   │ • SoftwareApplication     │
│ • Feature Comparison Grid │                   │ • FAQPage with Schema     │
│ • Sibling Links Cluster   │                   │ • Canonical OpenGraph Tag │
└───────────────────────────┘                   └───────────────────────────┘
```

---

## 🛡️ The 4 Anti-Thin Content Invariants

Google's Helpful Content System penalizes mass-generated pages with repetitive copy. All programmatic pipelines must enforce these 4 invariants:

### 1. The 30% Unique Data Density Rule (PSE-001)
At least 30% of rendered DOM content must derive from unique data fields specific to that record (e.g. actual pricing tiers, benchmark latencies, verified user ratings, API endpoints). If a row in the dataset lacks unique metrics, **do not generate or index the page**.

### 2. Search Intent Differentiation (PSE-002)
Never generate distinct URLs for keywords that share identical search intent (e.g., `/best-crm-for-real-estate/` vs `/top-crm-for-realtors/`). Merge synonymous queries into a single authoritative entity page with canonical tags.

### 3. Dynamic Contextual FAQ Engine (PSE-003)
Where underlying entity records support genuine Q&A, include 3–5 programmatic FAQ items marked up with `FAQPage` schema strictly as a semantic/AI-extraction signal (Google removed FAQ rich results for all sites in May 2026, dropped Rich Results Test FAQ support in June 2026, and retired Search Console API FAQ reporting in August 2026 — validate via Schema.org validator, never promise SERP expansion):
- *"Does [Tool A] support native SSO?"* → Answer dynamically populated from `record.features.sso`.
- *"What is the starting price for [Tool A] vs [Tool B]?"* → Direct numerical comparison table.

### 4. Intent-First Layout Hierarchy (PSE-004)
Place the primary answer, comparison table, or calculator above the fold (within 600px vertical). Never force the user to scroll through 400 words of background history before answering the core search query.

---

## 📦 Dynamic Schema.org Generator Blueprint

```typescript
export interface ProgrammaticPageData {
  slug: string;
  title: string;
  description: string;
  category: string;
  itemA: { name: string; price?: number; rating?: number; ratingCount?: number };
  itemB?: { name: string; price?: number; rating?: number; ratingCount?: number };
  faqs: Array<{ question: string; answer: string }>;
}

export function generateProgrammaticSchema(data: ProgrammaticPageData, canonicalUrl: string): string {
  const origin = new URL(canonicalUrl).origin;
  const categorySlug = data.category
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const graph: Record<string, unknown>[] = [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${origin}/` },
        {
          "@type": "ListItem",
          position: 2,
          name: data.category,
          item: `${origin}/${categorySlug}/`,
        },
        { "@type": "ListItem", position: 3, name: data.title, item: canonicalUrl },
      ],
    },
  ];

  if (data.faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: data.faqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: f.answer,
        },
      })),
    });
  }

  if (data.itemA) {
    const appNode: Record<string, unknown> = {
      "@type": "SoftwareApplication",
      name: data.itemA.name,
      applicationCategory: data.category,
    };
    // Only emit aggregateRating from verified real counts (never hardcode fabricated ratingCount)
    if (typeof data.itemA.rating === "number" && typeof data.itemA.ratingCount === "number" && data.itemA.ratingCount > 0) {
      appNode.aggregateRating = {
        "@type": "AggregateRating",
        ratingValue: data.itemA.rating,
        bestRating: 5,
        ratingCount: data.itemA.ratingCount,
      };
    }
    if (typeof data.itemA.price === "number") {
      appNode.offers = {
        "@type": "Offer",
        price: data.itemA.price,
        priceCurrency: "USD",
      };
    }
    graph.push(appNode);
  }

  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}
```

---

## 🔗 Hub-and-Spoke Internal Linking Cluster

Programmatic pages must never exist as orphaned leaves:
1. **Hub Page**: Categorical parent index (`/alternatives/email-marketing/`) linking to all child comparison pages.
2. **Sibling Cross-Links**: Each page includes a dynamic `"Similar Comparisons"` grid linking to 4–6 related siblings sharing the same sub-category.
3. **Breadcrumb Trail**: Standard semantic `<nav aria-label="Breadcrumb">` markup on every page reflecting the taxonomy tree.

---

## 🗺️ Sitemap Partitioning & Indexation Strategy

- **New-Directory Hub-First Launch**: Launch new directories with **category and location hub pages only** first; add individual listing detail pages only after hubs rank (new domains start with minimal crawl budget).
- **Thin Dynamic Page Gate (`< 3` items)**: Emit `noindex, follow` and exclude from the XML sitemap whenever a dynamic page renders fewer than **`3`** matching items.
- **Slug & Single Count Constant**: Slugify entity names (never opaque IDs like `/tools/a7f3`), include transactional nouns (`for-rent`, `for-sale`, `pricing`, `free`), and share one source-of-truth count constant (`ITEMS.length`) across `<h1>`, FAQ, and dynamic `llms.txt` so numbers never contradict.
- **Boilerplate FAQ Gate (`> 30%`)**: If identical boilerplate FAQ text repeats on more than **`30%`** of programmatic child pages, inject entity-specific variables (count, price range, top pick) or delete the FAQ block.
- **Sitemap Limits**: Split large programmatic catalogs into segmented XML files with ≤ 10,000 URLs each (`sitemap-comparisons-1.xml`, `sitemap-comparisons-2.xml`).
- **Phased Indexation Pacing**:
  - *Phase 1 (Proof of Indexation)*: Publish initial 100 pages. Monitor Google Search Console for crawl velocity and index status for 14 days.
  - *Phase 2 (Cohort Scaling)*: Once indexation rate > 80% without "Crawled - currently not indexed" warnings, release subsequent 500-page cohorts weekly.

---

## Quality Gate

- [ ] Every generated page satisfies the 30% unique data density threshold (PSE-001).
- [ ] No duplicate search intents or cannibalizing URLs generated (PSE-002).
- [ ] Where genuine Q&A exists, dynamic FAQ block emitted with valid `FAQPage` JSON-LD as a semantic/AI-extraction signal only (PSE-003; omit when `data.faqs` is empty).
- [ ] Primary comparison or data table rendered above the fold (PSE-004).
- [ ] Hub-and-spoke breadcrumbs and sibling links render cleanly.
- [ ] Sitemap partitioned into clean ≤ 10k URL segments with valid `<lastmod>` timestamps.
- [ ] Dec 2026 Spam Update scaled-content gate passed: every cohort passes entity-grounded unique data density, human spot-check, and phased 100-page proof-of-indexation before scaling.

---

## Routing

- Traditional on-page optimization for single landing pages → `seo:onpage`.
- Technical crawlability, robots.txt, and canonical header audit → `seo:technical`.
- Long-form manual SEO content and editorial briefs → `seo:content` / `content:seo`.
- Answer-engine citability and LLM visibility → `seo:aeo`.
