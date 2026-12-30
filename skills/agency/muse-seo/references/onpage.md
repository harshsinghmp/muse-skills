# onpage — On-page: titles, meta, headings, internal links, structured data, snippet quality.

## Intake

- Target page(s) and their target queries
- Current rankings and snippet appearance
- SERP shape for each query (what's ranking and why)
- Content authority of the page (depth, uniqueness)
- Default stack: follow the **4-Step Tool Selection Ladder** in [audit.md](audit.md) — Step 0 (local HTML / repo grep / `internal-link-graph.mjs`) → Step 1 (`$0` `open-seo`, GSC/Bing) → Step 2 (user's existing paid suite) → Step 3 (recommend purchase only with 1-line gap + cap).

## Deliverable

Per-page optimization spec: title (≤ 60 chars, front-loaded), meta description (≤ 155, CTA-shaped), H-structure, entity/keyword mapping, internal-link additions with anchors, and schema markup validated per schema.org.

### Unified Structural Page Blueprint (Google + AI Search)

`SSR HTML → <title> (40–55 chars) → Single <h1> (verified commercial term, never "Welcome") → 40–120w Direct Lead → Query-Aligned Q&A <h2>s → Real SSR HTML <table> (upper half) → Visible Q&A`

Controlled before/after diffs show **structural upgrades** (Q&A `<h2>`s + real HTML `<table>` + substantive expansion) drive meaningful click gains, while `<30`-word cosmetic wording edits produce zero/negative lift.

## Procedure

1. Check the live SERP: what formats rank (PAA, video, listicles) — match the winning shape.
2. Title: primary query front-loaded, brand at end if it fits, `40–55` chars (hard cap `≤ 60`).
3. Meta description: benefit + proof + CTA; `≤ 155` chars (treat as CTR asset, not monthly rewrite churn).
4. H-structure: strictly **one `<h1>`** = commercial page promise (verify search demand; keep homepage `<h2>`s to ~3–4, rest `<h3>`); convert vague headings (`Overview`, `Details`, `Final Thoughts`) into exact buyer questions followed by a 1–2 sentence quotable direct answer; answer in the first `40–120` words (on listicles, name and link your `#1` pick in the opening paragraph).
5. Real SSR HTML `<table>` in the upper half: use `<thead>` and `<th scope="col">` for pricing, tiers, specs, or comparisons (never CSS card grids or `<dl>` lists where tabular data fits). Update every **body-copy** year mention and automate title years with a dynamic `[year]` token — never rename a ranking URL slug just for a year.
6. Kill demo walls & giant hero maps: inspect money pages at `1366×768` and `390×844`. Never block value behind `"Book a Demo"` or a 60%-viewport hero/map with zero visible items; put an instant calculator, lookup, sample report, or product grid above the fold, and render card attributes as plain text (`"2 bedrooms, 1 bath"`), never icon-only SVGs.
7. Map entities/keywords to sections — full coverage, zero stuffing.
8. **Reverse internal linking (traffic-to-money routing)**:
   - *Free 4-step discovery*: pick a money page at pos `5–30` → run `site:domain.com [head term]` (without `"best"`) → open the top 4–5 pages search engines already trust → add contextual links **high in the body** from your top 20 informational posts by 90-day GSC clicks.
   - *Hard link-graph thresholds (nav & footer excluded)*: `< 3` contextual inbound links = **ORPHAN (fix first)** · `3–9` = underlinked · `10+` = healthy · click depth `<= 3` from homepage.
   - *Upper 40% Rule*: place `>= 1` new money link in the **upper 40%** of the body; `2–4` money links/post; max `1` inline text link per target URL/post; all `dofollow`; `3–7` word descriptive anchors; `>= 5` distinct anchors/target; max `3` exact anchor reuses sitewide.
   - Add 1 crawlable inline `<a href>` callout box directly after explaining the problem (before the manual fix) linking to the matching tool, collection, `/vs/`, or `/pricing`.
   - Quick upper-40% check on MDX/Markdown posts:
     ```bash
     bun -e 'const fs=require("fs");for(const f of process.argv.slice(1)){const b=fs.readFileSync(f,"utf8").replace(/^---\n[\s\S]*?\n---\n/,"");const i=b.search(/(\]\(|href=["\x27{`]+)\/(pricing|collections|products|use-cases|vs|alternatives|tools)\b/);console.log(i<0?"NONE":Math.round(i/b.length*100)+"%",i>=0&&i/b.length<=0.4?"PASS":"FAIL",f)}' content/blog/*.mdx
     ```
   - **Internal Link Graph & Orphan Money Page Scanner** (`SITE=https://example.com bun scripts/internal-link-graph.mjs > seo/internal-link-graph.json` or `node`): counts **contextual body links only**, excluding sitewide nav/header/footer/sidebar chrome:
     ```js
     #!/usr/bin/env node
     import { readFileSync, readdirSync, statSync } from 'node:fs'
     import { join, sep } from 'node:path'

     const ROOTS = ['app', 'pages', 'content', 'src', 'components']
     const EXT = /\.(mdx?|[jt]sx?|astro)$/
     const CHROME = /(layout\.[jt]sx?$|(nav|header|footer|sidebar)[^/]*\.[jt]sx?$)/i
     const MONEY = /^\/(pricing|collections|products|use-cases|vs|alternatives|tools|features|services)(\/|$)|-alternative$/
     const SITE = (process.env.SITE ?? '').replace(/\/+$/, '')

     const walk = (dir, out = []) => {
       let names; try { names = readdirSync(dir) } catch { return out }
       for (const n of names) {
         if (n === 'node_modules' || n.startsWith('.')) continue
         const p = join(dir, n)
         if (statSync(p).isDirectory()) walk(p, out)
         else if (EXT.test(n)) out.push(p)
       }
       return out
     }
     const norm = (p) => (p.length > 1 ? p.replace(/\/+$/, '') : p)
     function routeOf(file) {
       const f = file.split(sep).join('/')
       let m
       if ((m = f.match(/^(?:src\/)?content\/(.+)\.mdx?$/))) return norm('/' + m[1].replace(/(^|\/)index$/, ''))
       if ((m = f.match(/^(?:src\/)?app\/(?:(.*)\/)?page\.[jt]sx?$/))) {
         const r = (m[1] ?? '').replace(/\([^)]*\)\/?/g, '')
         return r.includes('[') ? null : norm('/' + r)
       }
       if ((m = f.match(/^(?:src\/)?pages\/(.+)\.(?:[jt]sx?|astro|mdx?)$/))) {
         if (/^(_|api\/)/.test(m[1]) || m[1].includes('[')) return null
         return norm('/' + m[1].replace(/(^|\/)index$/, ''))
       }
       return null
     }

     const pages = new Map(), inbound = new Map(), sitewide = new Set()
     for (const file of [...new Set(ROOTS.flatMap((r) => walk(r)))]) {
       let text = readFileSync(file, 'utf8')
       if (SITE) text = text.split(SITE).join('')
       const links = new Set()
       for (const re of [/\]\((\/[^)\s"'#?]*)/g, /href=\{?\s*["'`](\/[^"'`#?\s]*)/g])
         for (const m of text.matchAll(re)) if (!m[1].includes('${')) links.add(norm(m[1]))
       if (CHROME.test(file)) { links.forEach((l) => sitewide.add(l)); continue }
       const route = routeOf(file)
       if (!route) continue
       pages.set(route, file)
       for (const l of links) if (l !== route) (inbound.get(l) ?? inbound.set(l, new Set()).get(l)).add(route)
     }
     const rows = [...pages].map(([route, file]) => ({
       route, file,
       contextualInbound: inbound.get(route)?.size ?? 0,
       inNavOrFooter: sitewide.has(route),
       money: MONEY.test(route),
     })).sort((a, b) => a.contextualInbound - b.contextualInbound)
     console.log(JSON.stringify({
       orphanMoneyPages: rows.filter((r) => r.money && r.contextualInbound < 3).map((r) => r.route),
       pages: rows,
     }, null, 2))
     ```
9. Schema: choose active type(s) (`Article`, `Product`, `SoftwareApplication`, `Organization`, `BreadcrumbList`) and validate. Note: Google deprecated `HowTo` rich results (2023) and removed FAQ rich results for all sites (including gov/health, May 2026), followed by Rich Results Test support (June 2026) and Search Console API reporting (August 2026) — keep `FAQPage` only where genuine Q&A exists as a semantic/AI extraction signal, validated via Schema.org validator.
10. Combine multiple types on one page with a single JSON-LD `@graph` (escaping `<` as `\u003c` before injecting into HTML); validate in order — Rich Results Test (for active rich-result types), then Schema.org validator (required for `FAQPage`/entity types), then GSC Enhancements after deploy. Dates ISO 8601, URLs fully qualified, markup matching visible content exactly.
11. Re-check snippet after deploy (CTR is the on-page KPI, not vibes); include `<meta name="robots" content="max-image-preview:large">` on eligible editorial/product pages for Google Discover and AI Overview visual cards.
12. Image audit by role tier: alt-text classes per role, file-size thresholds by role, modern-format ladder; never lazy-load the hero, set fetchpriority on the LCP image, and check CLS.
13. Page-type mismatch check first: classify the SERP's dominant page type (strong consensus >60%, mixed 40-60%, fragmented <40%) — a technically perfect page of the wrong type never ranks; on mismatch, build the matching page type instead of optimizing.
14. Product-page specifics: breadcrumb trail (Home > Category > Product), unique description (200+ words, never manufacturer copy) plus specs table plus on-page reviews, 3+ images (800px+, descriptive filenames, `<picture>` AVIF → WebP → JPEG), keyword-rich filenames, and og:image tags with dimensions/alt.
15. **Templated Metadata & Programmatic Clutter Audit**:
    - Audit bulk-generated title tags and meta descriptions for robotic boilerplate patterns (e.g. `{City} {Service} - Best {Service} in {City} Reviews`). Formulaic metadata lacking page-specific value triggers algorithmic unhelpful-content suppression.
    - Require programmatic pages to inject dynamic, entity-grounded differentiating parameters (e.g. specific local inventory counts, verified pricing ranges, unique local customer verbatims) rather than static Mad-Libs text strings.
16. **OpenGraph & Social Share Preview Invariant**:
    - Every public-facing page must declare complete OpenGraph and Twitter card metadata: `og:title`, `og:description`, `og:url` (canonical production URL), `og:image` (1200x630px aspect ratio 1.91:1, absolute URL, <300kB), `og:image:width`, `og:image:height`, `og:image:alt`, and `twitter:card` set to `summary_large_image`.
    - Strictly ban any `og:image` pointing to unverified placeholder URLs (`example.com`, `placeholder.png`, `localhost`).
17. **SXO (Search Experience Optimization), C2PA & Winner-Protection Rule**:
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
