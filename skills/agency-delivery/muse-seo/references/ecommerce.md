# ecommerce — Universal ecommerce SEO & GEO: catalogs, product schema, feeds, and agentic commerce.

## Intake

- Store platform & stack (Shopify, WooCommerce, Medusa, Saleor, Magento, BigCommerce, Stripe Checkout, or custom SSR/MVC/headless storefront).
- Primary markets, currencies (`$`, `€`, `£`, `₹`, `Rs.`), and shipping/return policies.
- Product/collection sitemap URLs and sample top-selling + underperforming product URLs.
- Default stack: follow the **4-Step Tool Selection Ladder** in [audit.md](audit.md) — Step 0 (`curl`/local HTML) → Step 1 (`$0` `aeo-audit.ts --live --pricing /collections/all` + GSC/Merchant Center/Looker Studio + optional self-hosted `open-seo`/`openserp` + optional free-tier `SpeedyIndex`/`IndexChex`) → Step 2 (user's existing paid subscriptions, e.g., `looker.so`, Ahrefs, Semrush, DataForSEO) → Step 3 (recommend purchase only with 1-line gap + `maxCostUsd` cap).

## Deliverable

An ecommerce SEO/GEO execution plan covering product/collection architecture, variant/facet canonicals, `Product`/`Offer`/`MerchantReturnPolicy`/`OfferShippingDetails` & verified review schema, agentic-commerce feed readiness (`/.well-known/ucp`, 9-field ChatGPT product feed, Google Merchant feed), and prioritized store fixes.

## Procedure

1. **Crawl & Rate-Limit Hygiene**:
   - Run `bun skills/agency-delivery/muse-seo/scripts/aeo-audit.ts --live <domain> --pricing <collection-or-catalog-path> --crawl 20`.
   - Never treat `/pricing` `404` as a defect on stores without a SaaS pricing page — point `--pricing` at a collection/product index.
   - Separate edge `429` bursts from real broken products; apply platform-specific crawler access only when detected (e.g., Shopify Crawler Access signature valid up to 3 months; WAF rules on Cloudflare/Fastly; cache/rate-limit exceptions on custom backends).
2. **Keyword-to-Page-Type Decision Tree & Multi-Stack Fixes**:
   ```text
   Store Keyword
   ├── Core commercial head term ("waterproof hiking boots") -> HOMEPAGE (single H1 + title + 80-90% of links)
   ├── Attribute / Audience modifier ("hiking boots for men") -> COLLECTION PAGE
   ├── SKU variant (color, size, material: "brown hiking boots for men") -> PRODUCT / VARIANT PAGE (unique copy)
   ├── "best X" / "best X for Y" -> Check live top 10!
   │   ├── Mostly brand/category/catalog pages -> COLLECTION PAGE (Dec 2025 core shift)
   │   └── Mostly publisher listicles -> BLOG BUYER GUIDE (own product #1 + disclosure; rivals unlinked)
   ├── "[Brand] vs [Competitor]" -> Honest /vs/ landing page with spec/price table & switching triggers
   ├── Informational care/how-to -> BLOG POST routing contextual links into Home, Collection, and Variant
   └── Broad multi-brand term ("laptops") on single-brand DTC -> SKIP (target narrow sub-categories)
   ```
   - **Single `<h1>` & theme bloat**: strip `<h1>` from theme/header logos across Shopify, WooCommerce, and custom templates so homepage, collections, and PDPs emit **strictly one `<h1>`**. Trim unused store apps and leftover scripts; mount editorial blogs at `/blog` subfolder via reverse proxy where feasible (beats subdomain blogs).
   - **Headless canonicals (Hydrogen / Next.js / Nuxt / SvelteKit)**: inspect `<link rel="canonical">` on a **hard full-page reload** (client-side routing frequently leaves stale canonicals).
   - **Handles & redirects**: ensure descriptive, keyword-aligned product handles (never garbled slugs like `/products/qzw`). When renaming, **always** create a permanent `301` redirect from the old URL.
   - **Faceted navigation & canonical ordering**: promote high-demand facets (`black leather boots`) to static collections; emit **`noindex, follow` BEFORE `Disallow`** on `?sort_by=`, `?page=`, `?q=`, `?variant=`, and tracking params (a disallowed URL cannot be recrawled to see `noindex`); canonicalize `/collections/X/products/Y` cleanly to `/products/Y`.
   - **Out-of-stock / discontinued**: temporary OOS keeps `200` + `OutOfStock` schema + notify/alternatives; permanently discontinued items `301` to the nearest category or replacement (`410` only when truly gone with zero links).
   - **Unique SKU copy (partial note)**: write unique feature-specific copy (e.g., `"rated 10,000mm waterproof"`) per distinct SKU rather than duplicating boilerplate manufacturer descriptions.
3. **Raw-HTML Price & Policy Extractability**:
   - Verify exact prices, currency codes, shipping thresholds, and return windows appear in **server-rendered HTML** (never JS-only widgets or unlabelled theme placeholders such as `₹9.99INR`).
   - Cross-check shipping/return policies across header/cart bars, product pages, policy pages, and schema so AI engines and shoppers never see contradictory claims.
4. **Structured Data Sync (`@graph`, escaped `\u003c`)**:
   - Emit `Product`, `Offer`, `Brand`, `BreadcrumbList`, `MerchantReturnPolicy`, `OfferShippingDetails`, and `QuantitativeValue` strictly matching visible page data.
   - Emit `AggregateRating` and `Review` **only** when backed by verified, published customer reviews (never fabricate counts or gate negative reviews).
5. **Agentic Commerce & Product Feeds**:
   - Check `/.well-known/ucp` (Universal Commerce Protocol), `sitemap_agentic_discovery.xml`, `/llms.txt`, and `sitemap_products_*.xml` `<lastmod>` freshness.
   - Prepare a **9-field ChatGPT product feed** (via platform integration or CSV) alongside Google Merchant Center feeds, ensuring consistent title, description, availability, price, currency, canonical URL, image URL, brand, and GTIN/MPN where applicable.
   - Check **marketplace visibility** (Amazon, Flipkart, Etsy, Shopee, Allegro, MercadoLibre, bol, Trendyol) where the brand also sells so pricing and entity naming align across channels.
6. **Collection & Category Copy + Programmatic 3-SKU Gate**:
   - Place core money collections at **click depth 1** in SSR `<header><nav>`. Layout: `<h1>` collection keyword → 1–2 sentence intro → `<h2>` explore grid → `<h3>` product titles.
   - For collections stuck at pos `5–30`, add **`~800–1,000` words** of buyer-focused copy + HTML comparison `<table>` + visible FAQ **below** the product grid/pagination (draft directly from live top-10 SERP structure — paid NLP editors optional in Step 2), then request indexing in GSC.
   - **Programmatic 3-SKU gate**: create attribute collections only when real search demand exists **AND `>= 3` active SKUs** match (`< 3` → `noindex, follow` and remove from sitemap).

## Quality gate

- [ ] No garbled product handles; all renames have verified `301` redirects.
- [ ] Variant/filter parameters canonicalized with zero infinite crawl traps.
- [ ] Plain-text prices, currency symbols, and shipping/return thresholds match across visible UI, policy pages, and JSON-LD.
- [ ] `AggregateRating`/`Review` emitted only from verified reviews; `OutOfStock`/discontinued handling documented.
- [ ] Agentic-commerce readiness checked (`/.well-known/ucp`, product feed, `sitemap_products`, `llms.txt`).

## Routing

- Crawl/redirect/SSR infrastructure → `technical`; meta/image/C2PA polish → `onpage`; multi-country/multi-currency catalogs → `international`; AI answer testing & Business Hub → `aeo`.

## Sources

- Synthesized from `every-app/open-seo` (MIT), `every-app/seo-party-skills` (MIT), `AgriciDaniel/claude-seo` (MIT), and `everyinfra/seo-skills` (Apache-2.0).
