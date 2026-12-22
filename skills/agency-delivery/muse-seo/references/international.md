# international — Multi-region & multi-language SEO: hreflang, URL architecture, localization, and regional engines.

## Intake

- Target countries, languages, and currencies (primary market vs expansion markets).
- Current URL strategy (ccTLD, subdomain, subfolder, query param, or single-locale).
- Translation workflow (human/transcreation vs reviewed MT vs unreviewed MT).
- Default stack: follow the **4-Step Tool Selection Ladder** in [audit.md](audit.md) — Step 0 (`curl`/HTML `hreflang`) → Step 1 (`$0` `aeo-audit.ts --live`, GSC International/Country filters, Bing Webmaster Tools, optional `open-seo`/`openserp`) → Step 2 (user's existing paid tools, e.g., `looker.so`, Ahrefs, Semrush, DataForSEO) → Step 3 (recommend purchase only with 1-line gap + cap).

## Deliverable

An international SEO architecture & validation spec: URL topology decision matrix, verified `hreflang` + `x-default` map, localization checklist (currency/units/legal/search intent), sitemap partitioning plan, and regional search/AI engine coverage notes.

## Procedure

1. **Choose URL Architecture (Subfolder Default)**:
   - **Subfolder** (`/en-us/`, `/en-in/`, `/de-de/`): default — consolidates domain authority and simplifies ops across Next.js, Nuxt, Astro, Rails, Django, Laravel, and WordPress.
   - **ccTLD** (`.in`, `.de`, `.co.uk`): strongest local trust signal when legal entity, ops, and independent link budgets justify separate domains.
   - **Subdomain** (`in.example.com`): use only when infrastructure forces separate hosts.
   - Never use `?lang=` params or auto-IP redirects that block crawlers from accessing alternate locales (use a dismissible banner instead).
2. **Validate `hreflang` Seven-Check Order**:
   - Valid ISO 639-1 language (`en`, `hi`, `de`) + optional ISO 3166-1 region (`en-IN`, `en-US`, `en-GB`).
   - Self-referencing `hreflang` on every localized URL (watch Next.js `alternates.languages` — verify self-ref explicitly!).
   - Bidirectional return tags (`A → B` requires `B → A`).
   - Canonical points to self (never cross-locale canonicals between distinct translated pages).
   - Exactly one URL per locale/region combination.
   - `x-default` set to the global selector or primary English fallback.
   - Consistent HTML `<link>`, HTTP `Link`, and XML sitemap signals + matching `<html lang="...">` (required by Bing).
3. **Sitemap Scaling, Locale Sprawl Gate & Thin-Locale Guard**:
   - Split full-hreflang sitemaps before hitting the 50 MB / 50k URL cap (typically around 2–5k multi-locale URLs).
   - **Locale sprawl gate**: keep a non-default language subfolder (e.g. `/de/`, `/fr/`) **only** if it generates **`>= 5%`** of default-locale clicks **and** 100% of template strings are translated with reciprocal `hreflang` + `x-default`. Drop half-translated or low-performing locale trees via `noindex` or 2-rule 1-hop `301`s (`/fr → /` and `/fr/:path+ → /:path+`).
   - **Thin-locale policy**: never publish empty, half-translated, or unreviewed machine-translated locales (triggers scaled-content suppression under Google's spam policies).
4. **True Localization (Beyond Translation)**:
   - Localize currency, payment methods, shipping/delivery promises, dates, units, sizing, phone formats, tax/compliance notices, and buyer vocabulary (e.g., `"trainers"` vs `"sneakers"`, `"jhumka"` / `"oxidized silver"` in India).
   - Re-research local intent rather than translating head keywords word-for-word.
5. **Regional Search, AI Platforms & Foreign-Language Arbitrage**:
   - Cover non-Google markets where relevant: **Bing/Copilot** (IndexNow + AI Performance), **Yandex** (RU/CIS), **Baidu** (CN — ICP/mobile/JS rules), **Naver** (KR), **DuckDuckGo/Ecosia** (EU privacy-focused), plus regional AI answer engines in separate `answers-<locale>/` runs (`aeo-workflow.ts`) without mixing into the primary scoreboard.
   - **Foreign-language competition**: non-English markets (and `CA`/`UK`/`AU` relative to `US`) are often less saturated. Use subfolders (`/de/`), prefer human-reviewed neural/LLM translation (never raw unedited machine translation), and when earning English links into a foreign-language site, use **branded homepage anchors only** (never foreign keyword anchors embedded inside English prose).

## Quality gate

- [ ] URL structure chosen deliberately with zero forced IP-redirects blocking crawlers.
- [ ] All 7 `hreflang` checks pass (including self-ref, return tags, `x-default`, and `<html lang>`).
- [ ] Sitemaps split before 50 MB / 50k URL limits.
- [ ] Zero unreviewed thin/machine-translated locales shipped.
- [ ] Locale-specific pricing, units, terminology, and regional engine priorities documented.

## Routing

- Crawl/canonical/redirect wiring → `technical`; ecommerce multi-currency feeds → `ecommerce`; separate locale AI visibility runs → `aeo`; post-launch regression checks → `drift`.

## Sources

- Synthesized from `AgriciDaniel/claude-seo` (MIT), `everyinfra/seo-skills` (Apache-2.0), and `coreyhaines31/marketingskills` (MIT).
