# ecommerce — Universal ecommerce SEO & GEO: catalogs, product schema, feeds, and agentic commerce.

## Intake

- Store platform & stack (Shopify, WooCommerce, Medusa, Saleor, Magento, BigCommerce, Stripe Checkout, or custom SSR/MVC/headless storefront).
- Primary markets, currencies (`$`, `€`, `£`, `₹`, `Rs.`), and shipping/return policies.
- Product/collection sitemap URLs and sample top-selling + underperforming product URLs.
- Default stack: **Tier 0 local (`$0`)** — `aeo-audit.ts --live --pricing /collections/all` + GSC/Merchant Center exports. **Tier 1 optional**: self-hosted OpenSEO / `karust/openserp`. **Tier 2 gated**: DataForSEO only with explicit approval + cost cap.

## Deliverable

An ecommerce SEO/GEO execution plan covering product/collection architecture, variant/facet canonicals, `Product`/`Offer`/`MerchantReturnPolicy`/`OfferShippingDetails` & verified review schema, agentic-commerce feed readiness (`/.well-known/ucp`, 9-field ChatGPT product feed, Google Merchant feed), and prioritized store fixes.

## Procedure

1. **Crawl & Rate-Limit Hygiene**:
   - Run `bun skills/agency-delivery/muse-seo/scripts/aeo-audit.ts --live <domain> --pricing <collection-or-catalog-path> --crawl 20`.
   - Never treat `/pricing` `404` as a defect on stores without a SaaS pricing page — point `--pricing` at a collection/product index.
   - Separate edge `429` bursts from real broken products; apply platform-specific crawler access only when detected (e.g., Shopify Crawler Access signature valid up to 3 months; WAF rules on Cloudflare/Fastly; cache/rate-limit exceptions on custom backends).
2. **Product Handles, Canonicals & Facet Crawl Traps**:
   - Ensure descriptive, keyword-aligned product handles (never garbled slugs like `/products/qzw`). When renaming, **always** create a permanent `301` redirect from the old URL.
   - Canonicalize color/size/sort/filter variants (`?variant=`, `?sort_by=`, `?page=`) cleanly to the primary product or collection URL; `noindex` or disallow low-value infinite filter combinations.
   - Handle out-of-stock products cleanly: temporary OOS keeps `200` + `OutOfStock` schema + notify/alternatives; permanently discontinued items `301` to the nearest category or replacement (`410` only when truly gone with zero links).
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
6. **Collection & Category Copy**:
   - Add concise buyer-facing intros and comparison/sizing tables above/below product grids, targeting commercial category intent (`<material> <product>`, `<product> under <budget>`, `<product> for <occasion>`).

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
