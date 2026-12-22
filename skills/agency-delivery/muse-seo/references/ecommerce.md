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
   - **Unique SKU copy (duplicate description split)**: rewrite unique feature-specific copy (e.g., `"rated 10,000mm waterproof"`) for **actively targeted color/material variants**. Copied marketplace boilerplate on Shopify/store PDPs is **low priority** — rewrite only after `FATAL`/`REVENUE` fixes ship, starting with page-2 PDPs.
3. **Raw-HTML Price & Policy Extractability**:
   - Verify exact prices, currency codes, shipping thresholds, and return windows appear in **server-rendered HTML** (never JS-only widgets or unlabelled theme placeholders such as `₹9.99INR`).
   - Cross-check shipping/return policies across header/cart bars, product pages, policy pages, and schema so AI engines and shoppers never see contradictory claims.
4. **Structured Data Sync (`@graph`, escaped `\u003c`) & Merchant Center Parity**:
   - Ship `Product`, `Offer`, `Brand`, `BreadcrumbList`, `MerchantReturnPolicy`, `OfferShippingDetails`, and `QuantitativeValue` on every PDP — **never** emit single-product schema on Collection pages.
   - **Price, currency, stock availability, and specs must match 100% identically** across SSR HTML, JSON-LD, and Google Merchant Center feeds (mismatches break ChatGPT Shopping and AI citation trust).
   - Emit `AggregateRating` and `Review` **only** when backed by verified, published customer reviews (never fabricate counts or gate negative reviews).
   ```json
   {
     "@context": "https://schema.org",
     "@type": "Product",
     "name": "Men's Waterproof Hiking Boots - Brown Leather",
     "sku": "WHB-BRN-10",
     "brand": { "@type": "Brand", "name": "BrandName" },
     "offers": {
       "@type": "Offer",
       "url": "https://store.com/products/mens-waterproof-hiking-boots-brown",
       "priceCurrency": "USD",
       "price": "189.00",
       "availability": "https://schema.org/InStock"
     },
     "aggregateRating": {
       "@type": "AggregateRating",
       "ratingValue": "4.8",
       "reviewCount": "214"
     }
   }
   ```
5. **Agentic Commerce, Business Hub & Product Feeds**:
   - Check `/.well-known/ucp` (Universal Commerce Protocol), `sitemap_agentic_discovery.xml`, `/llms.txt`, and `sitemap_products_*.xml` `<lastmod>` freshness.
   - Prepare a **9-field ChatGPT product feed** (via platform integration or CSV) alongside Google Merchant Center feeds, ensuring consistent title, description, availability, price, currency, canonical URL, image URL, brand, and GTIN/MPN where applicable.
   - **Businesses in ChatGPT / Business Hub (`CLAIM` / `CORRECT`, Nov 2026 beta)**: audit factual disagreements across site pages, prepare profile copy (description, category, shipping/return policy — excluding volatile prices/hours), verify ownership (DNS TXT, email, phone, or platform integration), pair with the 9-field product feed, and draft Business Agent test questions grounded in real customer searches. (Physical locations also align with `local`.)
   - Check **marketplace visibility** (Amazon, Flipkart, Etsy, Shopee, Allegro, MercadoLibre, bol, Trendyol) where the brand also sells so pricing and entity naming align across channels.
6. **Collection & Category Copy + Programmatic 3-SKU Gate**:
   - Place core money collections at **click depth 1** in SSR `<header><nav>`. Layout: `<h1>` collection keyword → 1–2 sentence intro → `<h2>` explore grid → `<h3>` product titles.
   - For collections stuck at pos `5–30`, add **`~800–1,000` words** of buyer-focused copy + HTML comparison `<table>` + visible FAQ **below** the product grid/pagination (draft directly from live top-10 SERP structure — paid NLP editors optional in Step 2), then request indexing in GSC.
   - **Programmatic 3-SKU gate**: create attribute collections only when real search demand exists **AND `>= 3` active SKUs** match (`< 3` → `noindex, follow` and remove from sitemap).
7. **BOFU vs. TOFU, Internal Silos, Store Link Rules, ChatGPT Shopping & Ecom CRO**:
   - **Never run TOFU-only blogs** (`$0` direct revenue): pair BOFU collections, `"best X for Y"` buyer guides, and honest `/vs/` pages with TOFU care/how-to posts (`<= 1` edited post/day, refresh `"best X"` every **`~2` months**, launch **Black Friday / seasonal** pages by **September** ahead of November ecom core lifts).
   - **Blog-to-money anchor routing (upper 40% of body)**: head term → **Homepage**; gender/feature modifier → **Collection**; color/material → **Variant PDP**.
   - **Store link rules**: follow the age-phased calendar in [links.md](links.md) (`90/10` homepage/inner months `1–9` → `80/20` after; `<= 5%` exact-match anchors; relevant editorial links on `1k+` traffic sites; target-country citations months `1–2`; Digital PR once `DR50+`; **zero PBNs** pointed at the store; avoid third-party affiliate partnerships on client stores due to manual Site Reputation Abuse risk).
   - **ChatGPT Shopping checklist**: sync Merchant Center/product feed, JSON-LD, and SSR HTML prices → keep `OAI-SearchBot` and `Bingbot` unblocked → earn independent third-party `"best X"` listicle inclusion → publish & embed YouTube review videos + transparent unlocked Reddit participation.
   - **Ecom CRO reality**: high-AOV DTC stores typically convert `~0.5%–1%` vs `10%–15%` on Amazon. Lift revenue per visitor with checkout UX tests, 3-pack free-shipping bundles, `$30–$40` entry SKUs with `$80–$100` upsells, and clear buy buttons directly beneath buyer-guide visuals.
8. **Marketplace Listings on Google — Amazon & Etsy (White-Hat SOP)**:
   - Host diversity typically allows **1 Amazon `/dp/` slot** per head-term SERP (Etsy listings follow the same structure).
   - **Qualify first**: the listing must already sit on **Page 1 of Amazon/Etsy** for the target query (otherwise it lacks marketplace engagement signals). Highest odds when an individual `/dp/` listing already sits on Google Page 1; medium odds when an Amazon `/s?k=` search page ranks.
   - **Listing on-page**: place the exact target keyword at the **very front of the title** (drives Google `<title>` and slug; **never rename the title mid-campaign** or the URL slug changes and resets rankings). Optimize the first `"About this item"` bullet, add concise FAQs and descriptive copy in the lower product description (optional Step 2 NLP check), and **never alter official listing images**.
   - **Off-page & Simmer Rule**: earn relevant editorial, review, and creator mentions pointing to the `/dp/` URL with varied descriptive anchors (never PBNs or automated blast tools — spikes and drops). If a competing listing has minimal links and yours has not popped after outreach, **stop spending and let it simmer `2–3` months** (delayed pops are common).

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
