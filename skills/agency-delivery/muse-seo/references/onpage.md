# onpage — On-page: titles, meta, headings, internal links, structured data, snippet quality.

## Intake

- Target page(s) and their target queries
- Current rankings and snippet appearance
- SERP shape for each query (what's ranking and why)
- Content authority of the page (depth, uniqueness)
- Default stack: open-seo tools (or proprietary equivalent).

## Deliverable

Per-page optimization spec: title (≤ 60 chars, front-loaded), meta description (≤ 155, CTA-shaped), H-structure, entity/keyword mapping, internal-link additions with anchors, and schema markup validated per schema.org.

## Procedure

1. Check the live SERP: what formats rank (PAA, video, listicles) — match the winning shape.
2. Title: primary query front-loaded, brand at end if it fits, ≤ 60 chars.
3. Meta description: benefit + proof + CTA; ≤ 155 chars.
4. H-structure: one H1 = page promise; H2s = sub-promises; no skip levels.
5. Map entities/keywords to sections — full coverage, zero stuffing.
6. Internal links: 3–5 contextual additions from relevant authority pages, descriptive anchors.
7. Schema: choose active type(s) (`Article`, `Product`, `SoftwareApplication`, `Organization`, `BreadcrumbList`) and validate. Note: Google deprecated `HowTo` rich results (2023) and removed FAQ rich results for all sites (including gov/health, May 2026), followed by Rich Results Test support (June 2026) and Search Console API reporting (August 2026) — keep `FAQPage` only where genuine Q&A exists as a semantic/AI extraction signal, validated via Schema.org validator.
8. Combine multiple types on one page with a single JSON-LD `@graph` (escaping `<` as `\u003c` before injecting into HTML); validate in order — Rich Results Test (for active rich-result types), then Schema.org validator (required for `FAQPage`/entity types), then GSC Enhancements after deploy. Dates ISO 8601, URLs fully qualified, markup matching visible content exactly.
9. Re-check snippet after deploy (CTR is the on-page KPI, not vibes); include `<meta name="robots" content="max-image-preview:large">` on eligible editorial/product pages for Google Discover and AI Overview visual cards.
10. Image audit by role tier: alt-text classes per role, file-size thresholds by role, modern-format ladder; never lazy-load the hero, set fetchpriority on the LCP image, and check CLS.
11. Page-type mismatch check first: classify the SERP's dominant page type (strong consensus >60%, mixed 40-60%, fragmented <40%) — a technically perfect page of the wrong type never ranks; on mismatch, build the matching page type instead of optimizing.
12. Product-page specifics: breadcrumb trail (Home > Category > Product), unique description (200+ words, never manufacturer copy) plus specs table plus on-page reviews, 3+ images (800px+, descriptive filenames, `<picture>` AVIF → WebP → JPEG), keyword-rich filenames, and og:image tags with dimensions/alt.
13. **Templated Metadata & Programmatic Clutter Audit**:
    - Audit bulk-generated title tags and meta descriptions for robotic boilerplate patterns (e.g. `{City} {Service} - Best {Service} in {City} Reviews`). Formulaic metadata lacking page-specific value triggers algorithmic unhelpful-content suppression.
    - Require programmatic pages to inject dynamic, entity-grounded differentiating parameters (e.g. specific local inventory counts, verified pricing ranges, unique local customer verbatims) rather than static Mad-Libs text strings.
14. **OpenGraph & Social Share Preview Invariant**:
    - Every public-facing page must declare complete OpenGraph and Twitter card metadata: `og:title`, `og:description`, `og:url` (canonical production URL), `og:image` (1200x630px aspect ratio 1.91:1, absolute URL, <300kB), `og:image:width`, `og:image:height`, `og:image:alt`, and `twitter:card` set to `summary_large_image`.
    - Strictly ban any `og:image` pointing to unverified placeholder URLs (`example.com`, `placeholder.png`, `localhost`).
15. **SXO (Search Experience Optimization), C2PA & Winner-Protection Rule**:
    - Never rewrite a page that already holds top-3 / winning rankings for its primary query — protect and incrementally refresh it instead.
    - Match persona × intent × page layout above the fold (pricing/spec table for evaluators, interactive demo/tool for doers, answer-first summary for learners).
    - Where editorial/original imagery or media backs factual claims, preserve **C2PA content credentials** (provenance metadata) to strengthen trust signals for search and AI citations.

## Quality gate

- [ ] Title/description within limits and query-matched.
- [ ] Programmatic pages audited for boilerplate spam: templated metadata check passed with page-unique entity parameters.
- [ ] SERP-shape matched (format follows what ranks).
- [ ] One H1; logical H2/H3 depth.
- [ ] Internal links added from real authority pages.
- [ ] Schema validates for its type.
- [ ] Multi-type pages use one `@graph`; validation order honored (Rich Results → Schema.org → GSC Enhancements); dates/URLs exact, markup matches visible content.
- [ ] Images pass role-tiered audit (alt classes, size thresholds, modern formats; hero eager + fetchpriority, CLS clean).
- [ ] Entity and topic completeness verified (query fan-out sub-questions covered, natural semantic variations present, zero keyword stuffing — replace legacy keyword-density targets).

## Sources

Reference URLs provided for this mode are listed here. When a cited source conflicts with a default above, the source wins — record the override and why.
