# local — Local SEO: citations, NAP consistency, Service × City pages, local schema, and Local AI stack.

> **GBP Profile Boundary**: All Google Business Profile (GBP) workings — categories, services/starting prices, Ask Maps readiness, weekly posts, review machine, Yelp split, 13-point GBP landing-page audit, native map embed rules, SAB tradeoffs, multi-location chains, sparse-SERP guard, rank-grid SVG, and geo-grid hygiene — live in **`muse-seo:gbp`** ([references/gbp.md](gbp.md)). Route there whenever GBP profile work is in scope; this mode owns the **website, citations, NAP, local page architecture, schema, and Local AI stack** layers.

## Intake

Collect once before planning; if anything is missing, ask once and continue with clearly marked `[bracketed]` blanks:

- Business name and staffed location address(es) **exactly as on the GBP** (profile audit lives in `muse-seo:gbp`), plus phone and website/platform
- Page each GBP links to (homepage for single location; dedicated location page per multi-location profile)
- Most profitable service, all services really offered, and starting prices
- Towns, suburbs, or neighborhoods really served — with real recent jobs/enquiries in each
- Team members, roles, public licenses (for practitioner pages)
- Main competitors in Google Maps and organic results
- Existing service/city pages (URLs or sitemap)
- Current citation set (Apple, Bing, Yelp, industry directories)
- Default stack: follow the **4-Step Tool Selection Ladder** in [audit.md](audit.md) — Step 0 (manual Maps/SERP checks) → Step 1 (`$0` GSC/Bing Places/Google Looker Studio + optional free-tier `SpeedyIndex`/`IndexChex` for stuck valid citations) → Step 2 (user's existing paid local stack, e.g., Whitespark/BrightLocal, Yext, or `looker.so`) → Step 3 (recommend purchase only with 1-line gap + cap).

**Non-negotiable authoring rules:**
- **Never invent** an address, office, staff member, review, job, price, license, or statistic. Leave a `[bracketed]` blank and ask.
- If there is no real local proof for a page, **do not write the page** — list what is missing.
- **Never batch-produce pages by swapping the city name.**
- Write finished copy when drafting pages, not generic advice about copy.

**Core sequence:** fix the GBP profile & landing page first (`muse-seo:gbp`) → list real services → list areas really served → cut the matrix down to pages that pass the doorway test → draft with unique local proof → link hubs and spokes → add schema and map embed (`muse-seo:gbp`) → build indexed citations → measure before adding the next batch.

## Deliverable

Local plan: NAP audit across the citation set with corrections and 6-week staged citation cadence, Service × City matrix with build/merge/wait decisions, finished local/practitioner page copy (only where real proof exists), hub-and-spoke link map, `LocalBusiness`/`Service`/`FAQPage` schema specs, Local AI Stack plan, launch schedule, and structured audit report (pairing with `muse-seo:gbp` for profile/review/grid deliverables).

## Procedure

1. **Delegate GBP profile & landing-page audit to `muse-seo:gbp`** ([references/gbp.md](gbp.md)): optimize categories, services/prices, Ask Maps, reviews, holiday hours, SAB pin, map embed, multi-location snapshots, geo-grid hygiene, and fix the 13-point GBP landing page **before** building any new pages.
2. **Competition Sizing, Master NAP Block & Cross-Platform NAP**:
   - Size competition by Googling the #1 leader's **`"Exact Phone Number"`** in quotes as a rough indexed-citation proxy (`<100k` town: `50–100`; standard metro: `300–500`; heavy metro: `600–700` + earned local links/PR).
   - Lock one verbatim Master NAP block (`name`, `street`, `phone`, canonical `https://` URL) matching GBP exactly — verify across Maps/SERP plus **Bing, Apple, and OSM** listings, not just top directories.
   - Paste across clean target-country directories (overwhelm stale duplicates instead of chasing old logins), link legitimate profiles from an optional HTML `"Find Us on the Web"` page, and emit the block + native GBP map embed (rules in `muse-seo:gbp`) + `LocalBusiness` JSON-LD on location pages:
     ```html
     <section class="nap-block">
       <h3>[Exact GBP Business Name]</h3>
       <p>[Street Address], [City], [State/Prov] [ZIP], [Country]</p>
       <p>Phone: [Local Phone] | Website: https://yourdomain.com/</p>
       <iframe src="https://www.google.com/maps/embed?pb=[NATIVE_GBP_EMBED_ID]" width="600" height="350" style="border:0;" loading="lazy"></iframe>
     </section>
     <script type="application/ld+json">
     {
       "@context": "https://schema.org",
       "@type": "LocalBusiness",
       "@id": "https://yourdomain.com/#business",
       "name": "[Exact GBP Business Name]",
       "url": "https://yourdomain.com/",
       "telephone": "+1-555-555-5555",
       "image": "https://yourdomain.com/[photo].jpg",
       "priceRange": "$$",
       "address": {
         "@type": "PostalAddress",
         "streetAddress": "[Street Address]",
         "addressLocality": "[City]",
         "addressRegion": "[State/Prov]",
         "postalCode": "[ZIP]",
         "addressCountry": "US"
       },
       "openingHoursSpecification": [
         {
           "@type": "OpeningHoursSpecification",
           "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
           "opens": "[08:00]",
           "closes": "[17:00]"
         }
       ],
       "areaServed": ["[City]", "[Area 1]", "[Area 2]"],
       "sameAs": ["[Google Maps URL]", "[Yelp URL]", "[Facebook URL]"]
     }
     </script>
     ```
3. **Staged 6-Week Citation Cadence & Indexation Re-Check**:
   - Pace `~2` weeks between waves: core directories → secondary directories (Yelp/Foursquare class) → earned local guest posts/PR (`"Best [Service] in [City]"` title, press privacy rule in `muse-growth` `pr` mode).
   - **Never** use PBN citations or automated tier blasts against money sites or raw GBP CID URLs.
   - **Re-check citation indexation at weeks 4 and 8** (unindexed citations pass zero weight; use internal/profile links first, then optional free-tier `SpeedyIndex`/`IndexChex` if valid citations remain unindexed).
4. **Service Pages & Merge Test**:
   - Every real service with distinct demand and distinct search results gets its own page with the city in the title.
   - Run the **merge test**: search both terms from the same location — if top results overlap heavily, merge into one page; otherwise build two.
   - Record in: `Service | Real demand (calls/jobs per mo) | Same results as | Own page? (yes / merge) | Parent service`.
5. **Service × City Matrix Math & 6-Point Doorway Page Test**:
   - GBP visibility drops sharply past **`~9` miles** (`muse-seo:gbp`); area pages help **organic and AI-answer** rankings beyond that radius — they do **not** put you in the Map Pack of a town with no physical location.
   - Choose suburbs (large metro) or neighborhoods (smaller city) passing both **reality** (real travel/visit) and **demand** (jobs/enquiries) tests:
     `services × areas − merged services − areas without proof = pages to build`
   - Google prohibits both doorway abuse (city-swapped pages funneling to one destination) and scaled content abuse (mass-produced low-value pages). Every service × area page must pass **all six**:
     1. **Real service** performed in that area today.
     2. **Different search** (distinct SERP vs. existing pages; else merge).
     3. **Local proof** — at least **3 true items** appearing on no other page.
     4. **Complete** — visitor can decide and book here without hunting elsewhere.
     5. **Findable** via menu/hub navigation (never sitemap-only/orphan).
     6. **Swap test** — replacing the city name makes the page false or broken.
   - *Proof that counts*: real local job (problem, fix, duration, photos), permissioned local customer review, travel time/call-out fee/visiting days, local price differences & why, local conditions (old pipes, hard water, building age, parking, permits), assigned team member, driving directions to your location, or a real question local customers ask.
   - *Proof that does NOT count*: population figures, town history, ZIP-code lists, weather summaries, or AI-reworded duplicate text.
   - Failing pages fall back to a stronger area hub covering several services, or a section on the parent service page, until proof exists. Record every decision in: `Service | Area | Real jobs there | Same results as | Local proof (3+) | Decision (build / merge / wait) | URL`.
6. **Service × Area Page Standards & Template**:
   - Title `[Service] in [Area], [State] - [Brand]` and H1 naming the **exact primary service and area** in natural words (prefer exact search in both title and H1; avoid outdated "2nd variant H1" dogma).
   - Coverage target: **~20% more *relevant* content** than the average competing page — **never pad** to hit a word count.
   - Say **"serving [area]"** or **"near [area]"** when no office exists there; never imply a fake location.
   - Fold real long-tail AI-search scenarios (from call transcripts, emails, chat logs, quote requests — PII scrubbed) onto the matching service/area page instead of spinning separate pages per wording.
   - Template:
     ```text
     URL: /[area]/[service]/
     TITLE: [Service] in [Area], [State] - [Brand]
     H1: [Service] in [Area]

     [Brand] provides [service] in [area] for [type of customer]. [Local fact: travel time, visiting days, or call-out fee.]
     [Button: Call [phone]]  [Button: Book online]

     H2: [Service] for [local situation / problem]
     H2: How it works (1. Contact & response time → 2. Visit → 3. Work → 4. Follow-up/guarantee)
     H2: A recent [service] job in [area] (problem, fix, duration, real photos)
     H2: Who does the work ([Name], [role], [license], link to practitioner page)
     H2: What [service] costs in [area] (from [price]; factors that change it)
     H2: What customers say ("[Real review]" — first name, area, source)
     H2: Questions about [service] in [area] (real call questions; 2–4 sentence direct answers)
     H2: More from [Brand] (parent service, area hub, related service in area, same service nearby)
     ```
7. **Hub-and-Spoke Internal Linking**:
   ```text
   Homepage
   ├── [City] hub (main location)
   │   ├── [Service A] in [City]
   │   ├── [Service B] in [City]
   │   └── [Area 1] hub → [Service A/B] in [Area 1]
   ├── Services → [Service A/B] (parent)
   └── Team → [Practitioner]
   ```
   - **Single-city rule**: the homepage often doubles as the city hub and `[Service] in [City]` doubles as the parent service page — never create duplicates of both.
   - **Link matrix**: Homepage → location hubs, main services, team · City hub → its services & area hubs · Area hub (substantive page with jobs/coverage/booking, never a bare link list) → all area service pages + city hub · Parent service → areas with own page · Service × area → parent service, area hub, related services in area, same service nearby · Practitioner → services performed + location · Blog post → matching service page on **first mention** (not homepage).
   - Add breadcrumbs (`Home > [Area] > [Service]`), keep hubs in main menu/footer, never dump hundreds of city links in the footer, and keep zero orphan pages.
8. **Practitioner & Team Bio Pages**:
   - Build one per customer-facing specialist (clinics, salons, law firms, etc.) with permission, current licenses, and redirect/update on departure:
     ```text
     TITLE: [Name], [Role] in [City] - [Brand]
     H1: [Name], [Role]
     [Photo] · [Two sentences: who they help and with what]
     Qualifications: [license, degree, public registration #] · Focus: [service links]
     Languages: [languages] · Works at: [location, days] · [Book with [Name]]
     [Real reviews mentioning them] · [3 real questions clients ask them]
     ```
9. **Local Schema (`LocalBusiness`, `Service`, `FAQPage`)**:
   - Put `LocalBusiness` (closest subtype: `Plumber`, `Dentist`, `HVACBusiness`, `LegalService`, etc.) only on the GBP landing page(s) for real staffed locations — never in a sitewide footer, and never for travel-only towns.
   - On service × area pages add `Service` JSON-LD referencing `"provider": { "@id": "https://[domain]/#business" }` and `"areaServed": { "@type": "City", "name": "[Area]" }`.
   - Optional `FAQPage` JSON-LD must match visible on-page Q&A verbatim and never duplicate across pages (**Google stopped showing FAQ rich results in 2026**; visible answers drive the real value). Never mark up self-serving reviews for star ratings. Validate every block at `validator.schema.org` and Google's Rich Results Test, filling every blank or deleting the line.
10. **Local AI Stack & Rank-and-Rent Reality**:
    - **Local AI Stack**: solid foundation → **BBB + Yelp + Chamber of Commerce + Bing Places** → independent `"Best [Service] in [City]"` listicles → monthly city PR → **Facebook groups + YouTube + podcasts + unlocked Reddit threads**. (Pair with `muse-seo:gbp` for Ask Maps & Yelp review split.)
    - **Rank & Rent reality**: organic-only RnR is heavily suppressed (`~90%` drop without Maps). Evaluate only with a legitimate GBP path (`muse-seo:gbp`) or city/micro-niche directory model; size before building with `Monthly Rent Ceiling = Volume × 30% CTR × 15% Form × 5% Close × AOV × 25% Margin × 50% Share` (floor `$500/mo`; never interlink same-niche sites).
11. **Staged Launch Schedule, Ranking-Drop Triage & Anti-Busywork Filter**:
    - **Launch cadence**: Week 1 (fix GBP landing page via `muse-seo:gbp`, indexing, existing internal links) → Months 1–2 (location hubs + main service pages) → Months 2–6 (service × area pages in batches of **5–10**, strongest proof first; wait **2–4 weeks**, check indexing, impressions, keywords, and calls before shipping next batch) → Blog posts **only after money pages are live**.
    - **If rankings fall**: (1) wait **1–2 weeks** after an update or large batch before changing anything, (2) check `noindex`, wrong canonicals, and cannibalization (`site:[domain] [service]`), (3) strip repeated H1s and footer keyword/city lists, (4) merge or upgrade pages failing the 6-point test and 301-redirect merged URLs.
    - **On-page fluff to skip**: monthly meta-description rewrites, trimming titles solely under 55 chars, speed work on zero-traffic pages, "advanced" schema beyond `LocalBusiness`/`Service`/optional `FAQPage`, padding word counts, blogging before service pages exist, pages for unserved towns, and footer keyword/city lists.
12. **Audit & Plan Report Format**:
    ```text
    VERDICT: [one blunt sentence naming the biggest problem]
    GBP LANDING PAGE: [pass/fail per row from muse-seo:gbp, with fixed text]
    PAGE PLAN: [x] services x [y] areas = [z] possible. Build [n], merge [n], wait [n].
    [Decision matrix]
    FIRST BATCH: [5–10 URLs with title, H1, and local proof]
    LINKS TO ADD: [from page] -> [to page] | [link text]
    MISSING FROM YOU: [photos, jobs, prices, licenses, or reviews needed]
    NOT CHECKED: [anything that could not be verified]
    ```

## Quality gate

- [ ] GBP profile optimization, 13-point landing-page audit, Ask Maps, reviews, map embed, and geo-grid delegated/verified via `muse-seo:gbp` ([references/gbp.md](gbp.md)).
- [ ] NAP exact-match across GBP, site, Bing/Apple/OSM, and top citation set (indexation re-checked at weeks 4 and 8).
- [ ] Location pages pass all 6 points of the doorway page test, carry exact service+area title & H1, ≥3 unique local proof items, zero invented facts, and no implied fake office.
- [ ] Set-level checks passed: side-by-side comparison shows distinct copy (not city-swapped), `site:[domain] [service]` cannibalization checked, every page reachable by clicking from the homepage, and `noindex`/self-canonical/sitemap verified.
- [ ] Schema (`LocalBusiness` / `Service` / optional `FAQPage`) validates at `validator.schema.org` and Google Rich Results Test, matches visible page content, and never marks up self-serving reviews.
- [ ] Maps rankings tracked separately (`muse-seo:gbp`); staged launch batch measured before scaling.
- [ ] Visibility scorecard 0-100 recorded with top-5 quick wins, 90-day plan, and structured report format.

## Sources

Reference URLs provided for this mode are listed here. When a cited source conflicts with a default above, the source wins — record the override and why.
