# technical — Technical SEO: crawl, render, index, canonical, sitemap, robots, hreflang.

## Intake

- Domain(s) and staging vs production URLs
- Search Console (or equivalent) access/export
- Platform (server, CMS, framework) — determines fix path
- Known symptoms (pages not indexed, wrong URLs ranking)
- Default stack: follow the **4-Step Tool Selection Ladder** in [audit.md](audit.md) — Step 0 (`curl`/local HTML), Step 1 (`$0` Screaming Frog free, `open-seo`, `openserp`, RustySEO, PageSpeed Insights, GSC/Bing), Step 2 (user's existing paid crawler/reporting suite), Step 3 (recommend purchase only with 1-line gap + cap).

## Deliverable

Technical findings doc: crawl report, index-coverage issues with causes, canonical/robots/sitemap corrections, redirect map, hreflang matrix (if multi-locale), and a prioritized fix list with impact × effort.

## Procedure

1. Crawl the site (crawler of choice); note redirect chains, broken links, orphan pages.
2. Check robots.txt and meta robots per template — find noindex/nofollow accidents.
3. **Mandatory 7-Check `curl` Technical Gate** (run against live production or local SSR build before deploy):
   ```bash
   # 1. robots.txt: default-allow; never block build assets (/_next/, /static/), CSS/JS, Bingbot, or AI search bots
   curl -s https://example.com/robots.txt
   # 2. Search + AI crawlers must receive 200 (Bing index powers ChatGPT search & Copilot)
   for UA in Googlebot Bingbot OAI-SearchBot PerplexityBot Claude-SearchBot; do
     echo "$UA: $(curl -s -A "$UA" -o /dev/null -w '%{http_code}' https://example.com/pricing)"
   done
   # 3. Catch-all soft-404 check (MUST print 404; 200 = fatal dynamic catch-all bug)
   curl -s -o /dev/null -w '%{http_code}\n' https://example.com/no-such-page-xyz
   # 4. Redirect hop check (max 1 hop 301/308; zero chains)
   curl -sI https://example.com/money-page | grep -iE 'HTTP/|location:'
   # 5. Canonical, X-Robots-Tag header, and stray noindex check on raw SSR HTML
   curl -sI https://example.com/money-page | grep -i 'x-robots-tag'
   curl -s https://example.com/money-page | grep -iE 'rel="canonical"|noindex'
   # 6. SSR <nav> links & plain-HTML pricing check (strip <script> tags first)
   curl -s https://example.com/ | grep -o 'href="/pricing"'
   curl -s -A "OAI-SearchBot" https://example.com/pricing | sed 's/<script[^>]*>.*<\/script>//g' | grep -oE '(\$|€|£|₹)[0-9][0-9,.]*' | sort -u
   # 7. Single <h1> check (MUST print 1)
   curl -s https://example.com/money-page | grep -oi '<h1\b' | wc -l
   ```
   - **`noindex` BEFORE `Disallow`**: For parameter bloat (`?q=`, `?sort=`, `?page=`, `?via=`), emit `noindex, follow` first and add `Disallow:` in `robots.txt` **only after** search engines drop those URLs from the index — a disallowed URL cannot be recrawled to see `noindex`.
   - **SafeSearch isolation**: Compare `site:domain.com` counts with SafeSearch on vs off. Isolate borderline UGC behind auth/`noindex` or `<meta name="rating" content="adult">` on adult pages only so clean head-term pages are not filtered sitewide.
   - **Redesign freeze & post-deploy crawl**: Avoid risky full redesigns during peak revenue quarters (e.g. Q4 for retail); immediately crawl after any template/theme change for accidental `noindex` tags or dropped `<nav>` links.
4. Verify index coverage in GSC: submitted vs indexed; identify pattern (section? parameter? rendering?).
5. Canonical audit: self-referencing norms, duplicates (www/http/params), pagination handling.
6. Sitemap: complete, canonical-only URLs, submitted and fetchable.
7. Rendering check: is content server-rendered or JS-gated for crawlers? JS-gated = fix or SSR/SSG.
8. Core Web Vitals pass: LCP/INP/CLS from field data; fix only failing templates.
9. Write the fix list prioritized by impact × effort with owner-ready specs.
10. Hreflang seven-check order: valid language-region codes, self-referencing tags, return tags present, canonical alignment, one URL per locale, x-default set, no conflicting signals.
11. Sitemap health: lastmod staleness and fake-date detection, canonical-only URLs, no conflicts with robots/noindex/canonical.
12. Redirects: flatten chains to single-hop, verify each target live, log every mapping, snapshot pre-change state with rollback behind an approval gate.
13. Robots bot-split, `Content-Signal` & IndexNow: separate training vs. retrieval vs. user-triggered bots — OpenAI (`GPTBot` training vs. `OAI-SearchBot` search vs. `ChatGPT-User` live fetch), Anthropic (`ClaudeBot` training vs. `Claude-SearchBot` search vs. `Claude-User` live fetch; `Claude-Web`/`anthropic-ai` are legacy), Perplexity (`PerplexityBot` search vs. `Perplexity-User` live fetch), Google (`Google-Extended` controls Gemini app / Vertex grounding & training ONLY — Google Search AI Overviews & AI Mode depend on `Googlebot`, `max-snippet`/`data-nosnippet`/`nosnippet`, and Search Console Generative AI controls). Note that `ChatGPT-User` and `Perplexity-User` may bypass `robots.txt` (enforce WAF/CDN rules if blocking is required). Emit Cloudflare/IETF `Content-Signal: search=yes, ai-input=yes, ai-train=no` declarations where supported, and ping IndexNow for fast Bing/Copilot discovery (monitor Bing Webmaster Tools AI Performance report).
14. i18n edge cases (source: marketingskills `seo-audit` SKILL.md): Next.js `alternates.languages` can miss the self-reference — verify the self-ref tag explicitly; full-hreflang sitemaps hit the 50MB bottleneck around 2–5K URLs (split sitemaps before that); Bing supplements hreflang with `<html lang>` — keep it correct; thin-locale policy: never create a locale you cannot make genuinely helpful.
15. Deliver IA as artifacts, not advice (source: marketingskills `site-architecture` SKILL.md): an ASCII tree of the proposed structure, a Mermaid nav-zone sitemap, a URL-pattern table (incl. `/compare/`, `/alternatives/` conventions), breadcrumb↔URL alignment check, hub-and-spoke internal linking at 5–10 links per 1k words.
16. **Crawler URL Safety & Anti-SSRF Defense**:
    - When executing automated site audits (`aeo-audit.ts --live`) and link extraction, enforce strict IP and protocol allowlists plus manual redirect re-validation and bounded response reads to prevent Server-Side Request Forgery (SSRF), memory exhaustion, and private cloud boundary leakage:
      - Refuse RFC 1918 private ranges (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), loopback (`127.0.0.1` / `::1`), link-local metadata (`169.254.169.254`), and RFC 6598 carrier-grade NAT space (`100.64.0.0/10`), plus IPv6 ULA/link-local and IPv4-mapped IPv6 addresses.
      - Sanitize all crawl cache paths against directory traversal attempts (`../`), and validate outbound HTTP proxy endpoints before dispatch.

17. **Trailing-Slash Normalization & BreadcrumbList Schema**:
    - Enforce strict trailing-slash consistency across sitemaps, internal links, and canonical tags to eliminate split link equity and duplicate content penalties.
    - Audit directory URLs with `bun skills/agency-delivery/muse-seo/scripts/breadcrumb-schema.ts --audit <file>` and normalize incoming links via `--normalize`.
    - Automatically provision Schema.org `BreadcrumbList` JSON-LD mirroring the URL path hierarchy (`bun skills/agency-delivery/muse-seo/scripts/breadcrumb-schema.ts --breadcrumb <url>`).

18. **Universal Issue Taxonomy, Multi-Stack Hints & Agentic Discovery (`aeo-audit.ts --live`)**:
    - Separate genuine site defects (`server-error`, `broken-page`, `canonical-mismatch`, `noindex-page`, `duplicate-title`, `duplicate-meta-description`, `missing-h1`, `javascript-rendering-suspected`) from access friction (`blocked-page` `403`/challenge, `rate-limited-page` `429`, `crawl-rate-limited` early-stop guard) — never report blocked or rate-limited URLs as broken.
    - Passive `stackDetected[]` detection attaches framework-specific hints only (Next.js/Nuxt/Astro/SvelteKit/Remix, React/Vue SPAs, Rails/Django/Laravel, WordPress/WooCommerce/Webflow/Framer/Wix/Ghost, Shopify/Magento/Medusa, Cloudflare/Vercel/Netlify/Fastly) while keeping all audit checks universal.
    - Check agentic-discovery signals: `/.well-known/ucp` (Universal Commerce Protocol), `sitemap_agentic_discovery.xml`, `/llms.txt` (advisory), WebMCP hints, and markdown-for-agents negotiation (`Vary: Accept` + `text/markdown`).
    - Use server-log analysis (`OAI-SearchBot|ChatGPT-User|PerplexityBot|Perplexity-User|Claude-SearchBot|Claude-User|Googlebot`) to measure verified real bot visits separately from spoofed UA checks.
    - **Domain migration / expired-domain DD**: moved to dedicated [`migration`](migration.md) mode (1-hop `301`/`308` mapping, penalty-transfer guard, pre/post `seo-drift.ts` diffs).
    - **Indexing Hygiene & 5-Step `"Crawled, currently not indexed"` Ladder** (free-first; optional free-tier indexers only after basics pass):
      - Import verified properties directly from **GSC → Bing Webmaster Tools** (Bing powers ChatGPT Search & Copilot).
      - Remember an unindexed third-party citation or link passes **zero** authority. Publish a clean human-readable HTML `"Find Us on the Web"` / profiles page (if useful to buyers) linking legitimate verified profiles, and rely on XML sitemaps + internal crawl paths first.
      - When a valid money page sits in `"Crawled, currently not indexed"`: (0) confirm `200`, self-canonical, no `noindex`, in sitemap, not soft-`404`; (1) add **contextual internal links from your highest-traffic indexed pages** (homepage + top blog post — free `#1` fix); (2) share genuinely on relevant indexed communities (`X`, `Reddit`, partner newsletters); (3) verify Bing/IndexNow discovery; (4) upgrade substantive uniqueness/information gain and resubmit in GSC; (5) only after steps 0–4, optionally submit stubborn valid URLs or legitimate citations through a free-tier indexer (`SpeedyIndex`: 100 free signup tokens, pay-for-result w/ 7-day auto-refund; `IndexChex`: freemium/credit packs, crawl-only guarantee) — then re-evaluate after `2–3` months if a zero-brand domain still fails to gain trust.

## Quality gate

- [ ] Crawl and index state measured, not assumed.
- [ ] JS-off HTML confirmed on key templates; header-level `X-Robots-Tag` checked — no staging `noindex` leak.
- [ ] Every finding names its evidence (URL, GSC report line).
- [ ] Canonical/robots/sitemap corrections are exact (not 'review this').
- [ ] Redirects are single-hop, loop-free.
- [ ] Fix list is impact × effort ranked.
 - [ ] Hreflang passes the seven-check order.
 - [ ] i18n edges covered (self-ref verified, sitemap split before 50MB, `<html lang>` correct, no thin locales); IA delivered as tree + nav-zone map + URL-pattern table with breadcrumb alignment.
- [ ] Sitemap passes health (honest lastmod, canonical-only, no conflicts).
- [ ] Redirects flattened, verified, logged, with rollback snapshot approved.
- [ ] Trailing slash policy strictly consistent across canonicals, sitemaps, and internal links.
- [ ] Schema.org BreadcrumbList JSON-LD validated on all deep pages.
- [ ] Access friction (`403`/`429`/early-stop) reported separately from broken pages; agentic discovery (`ucp`, `llms.txt`, `Content-Signal`, `Vary: Accept`) and server-log bot activity checked when applicable.

## Render-verify via real browser (optional — dev-browser CLI, new tool, OSS, never assumed)

Reuse: step 7 asks whether content is JS-gated for crawlers; a real-browser goto + snapshot answers it against the step-3 JS-off baseline.

- [ ] `goto` key template → `waitForLoad` → `snapshot`; diff visible text vs the JS-off HTML from step 3.
- [ ] In snapshot but missing JS-off = JS-gated → fix or SSR/SSG per step 7.
- [ ] Re-snapshot after every navigation (refs reset); record headless vs headed profile.

## Routing

- Flagged cost/perf routes (platform bill, function invocations, failing CWV templates beyond quick wins) route to `webdev` performance mode for the metrics-first audit and ranked cost+perf report; `seo` technical mode verifies the result. Source: `vercel-labs/agent-skills` (`skills/vercel-optimize/SKILL.md`).

## Sources

Reference URLs provided for this mode are listed here. When a cited source conflicts with a default above, the source wins — record the override and why.
