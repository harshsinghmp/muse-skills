# local — Local SEO: GBP optimization, citations, NAP consistency, local pages.

## Intake

Collect once before planning; if anything is missing, ask once and continue with clearly marked `[bracketed]` blanks:

- Business name and staffed location address(es) **exactly as on the Google Business Profile (GBP)**, plus phone and website/platform
- Page each GBP links to (homepage for single location; dedicated location page per multi-location profile)
- GBP access status (claimed, verified)
- Most profitable service, all services really offered, and starting prices
- Towns, suburbs, or neighborhoods really served — with real recent jobs/enquiries in each
- Team members, roles, public licenses (for practitioner pages)
- Main competitors in Google Maps and organic results
- Existing service/city pages (URLs or sitemap)
- Current citation set (Apple, Bing, Yelp, industry directories)
- Review state (count, rating, velocity)
- Default stack: follow the **4-Step Tool Selection Ladder** in [audit.md](audit.md) — Step 0 (manual GBP/Maps/SERP checks) → Step 1 (`$0` GSC/Bing Places/Google Looker Studio + optional free-tier `SpeedyIndex`/`IndexChex` for stuck valid citations) → Step 2 (user's existing paid local stack, e.g., Whitespark/BrightLocal, Yext, or `looker.so`) → Step 3 (recommend purchase only with 1-line gap + cap).

**Non-negotiable authoring rules:**
- **Never invent** an address, office, staff member, review, job, price, license, or statistic. Leave a `[bracketed]` blank and ask.
- If there is no real local proof for a page, **do not write the page** — list what is missing.
- **Never batch-produce pages by swapping the city name.**
- Write finished copy when drafting pages, not generic advice about copy.

**Core sequence:** fix the GBP landing page first → list real services → list areas really served → cut the matrix down to pages that pass the doorway test → draft with unique local proof → link hubs and spokes → add schema and map embed → measure before adding the next batch.

## Deliverable

Local plan: GBP landing-page audit & fixes, GBP optimization spec (categories, services, description, photos, posts), Service × City matrix with build/merge/wait decisions, finished local/practitioner page copy (only where real proof exists), hub-and-spoke link map, schema + map embed specs, NAP audit across the citation set with corrections, review-generation plan, launch schedule, and structured audit report.

## Procedure

1. Audit GBP: primary category match, secondary categories, services, attributes, messaging/booking links, description clarity, and real, fresh photos (do not waste effort EXIF-geotagging photos — Google strips EXIF metadata).
2. NAP audit: exact-match name/address/phone across GBP, site footer, and top citations; correct mismatches.
3. Reviews: plan generation (post-service ask, QR/link), response templates for +/- reviews, velocity targets.
4. Local pages: one per physical location (legit only — no doorway pages); location schema with sameAs.
5. Local content: service × city pages where each is genuinely unique; consolidate thin duplicates.
6. GBP posts & **Ask Maps** readiness: publish updates/offers/events weekly, and answer common customer questions clearly on the **official website** and in GBP attributes/services (Google retired legacy GBP Q&A and its API in favor of Gemini-powered **Ask Maps**, which synthesizes answers from your website, reviews, and profile details). Verify AI-generated business summaries for accuracy.
7. Track maps rankings separately from organic (different SERP, different levers).
8. Score visibility 0-100: NAP exact-match audit, citation triage, per-section completeness; emit top-5 quick wins and a 90-day plan.
9. Review vigilance + cross-platform NAP: flag any 3-week review gap as ranking risk, treat 2+ fake-pattern matches (same-day bursts, single-review accounts, geo inconsistencies, copy-paste text, unmotivated volume spikes) as suspect, and verify NAP on Maps/SERP plus Bing/Apple/OSM listings — not just the top citation set.
10. **Multi-location chains, sparse-SERP guard & rank-grid SVG**:
    - Chains with >5 locations: build the full profile snapshot table first, then deep-dive 1–3 priority locations (weakest profiles in highest-value markets).
    - Always read a missing Maps grid rank alongside that point's `resultsCount`: a full result set means outranked; a near-empty set means a sparse SERP, not invisibility. Never recommend review gating, fake reviews, or keyword-stuffed business names.
    - When presenting local grid checks (manual or Step 2/3 paid tool), emit an inline SVG grid (north up, fixed 1–3 green / 3–5 lime / 5–7 yellow / 7–10 orange / 10–15 red / 15–20 dark red / not-found slate scale, double-ring storefront marker) **plus** a plain-text `figcaption` listing every cell value in reading order.
11. **Proximity, Categories, SAB Tradeoffs & AI Mode Pricing**:
    - Map Pack takes **`~60–70%` of local clicks** (separate algorithm from organic). Factor priority: (1) reviews (count + 30-day velocity + service/city keywords), (2) proximity (visible central pin; reach drops sharply past `~9` miles), (3) NAP consistency on **indexed** citations, (4) relevance (categories, services, landing page), (5) earned local links & PR, (6) genuine real-person directions engagement.
    - **Hidden-address SABs** lose the Directions button (`~10x` harder); register citations to the exact verification address. Only display a **legitimate staffed physical office** with its own door and signage (co-working spaces commonly trigger US suspensions; **never** buy farmed/fake GBPs — high ban rate and ToS violation).
    - Copy the **exact primary category** of top 1–3 Map Pack leaders and add all real secondary categories; avoid keyword-stuffed business names; confirm legal name/DBA holds 5–7 days before building citations. Fill profile to green strength with **written descriptions AND starting prices/ranges** for every money service (answers AI Mode `"what do you charge"`), real fresh photos, accurate holiday hours (closed listings drop), booking links, and per-location `/city/` landing pages with per-page `LocalBusiness` schema (never sitewide footer).
12. **Review Machine & Yelp Split**:
    - Floor: `10+` reviews on new GBPs (`>= 50%` of #1 leader as target); steady **`10–30/mo`** velocity where leaders have `200+` (never unnatural single-day bursts).
    - Post-service QR/invoice/SMS/email ask coaching customers to mention **service + city + differentiator**; **incentivize staff only (never customers — violates platform ToS)**; split some asks to **Yelp** (heavy ChatGPT/Claude weight); reply to **100% of reviews within 8 hours** with `brand + service + city` (pace backlogs naturally). Fake/non-local paid reviews fail map grids and carry FTC risk — for fake 1-star attacks, apologize calmly, state no customer record, invite offline resolution, and flag for removal.
13. **Competition Sizing, Master NAP Block, Staged Citations & Week 4/8 Indexation Re-Check**:
    - Size competition by Googling the #1 leader's **`"Exact Phone Number"`** in quotes as a rough indexed-citation proxy (`<100k` town: `50–100`; standard metro: `300–500`; heavy metro: `600–700` + earned local links/PR).
    - Lock one verbatim Master NAP block (`name`, `street`, `phone`, canonical `https://` URL), paste across clean target-country directories (overwhelm stale duplicates instead of chasing old logins), link legitimate profiles from an optional HTML `"Find Us on the Web"` page, and emit the block + native GBP map embed + `LocalBusiness` JSON-LD on location pages:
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
      *(On service × area pages, add a `Service` block referencing `"provider": { "@id": "https://yourdomain.com/#business" }` and `"areaServed": { "@type": "City", "name": "[Area]" }`; optional `FAQPage` must match visible on-page Q&A verbatim.)*
    - **Staged 6-week citation cadence** (pace ~2 weeks between waves): core directories → secondary directories (Yelp/Foursquare class) → earned local guest posts/PR (`"Best [Service] in [City]"` title, press privacy rule in `muse-growth` `pr` mode). **Never** use PBN citations or automated tier blasts against money sites or raw GBP CID URLs. **Re-check citation indexation at weeks 4 and 8** (unindexed citations pass zero weight; use internal/profile links first, then optional free-tier `SpeedyIndex`/`IndexChex` if valid citations remain unindexed).
14. **Service × City Matrix, Doorway Test, Hub-and-Spoke Architecture, Templates, Geo-Grid Hygiene, Local AI Stack & Rank-and-Rent Reality**:
    - **GBP landing page first** (homepage for single location; dedicated location page per multi-location GBP). Pass all 13 checks before building any new pages:
      | Check | Pass |
      | :--- | :--- |
      | Focus | Targets the single most profitable service, not every service at once |
      | Title | `[Main Service] in [City] - [Brand]` |
      | H1 | Exactly one, naming the service and city (multiple H2s fine) |
      | First sentence | Main keyword early, beside a direct call or booking button |
      | NAP | Visible and identical to GBP |
      | Main button | Goes straight to call or booking |
      | Proof | Real testimonials, real photos, licenses |
      | Schema | `LocalBusiness` JSON-LD on this page (never sitewide footer) |
      | Map | Native embed of the actual business listing |
      | Links | Points to main services and served areas |
      | Speed | Decent hosting and caching |
      | Indexing | No `noindex`; canonical points to itself |
      | Upkeep | Prices, photos, hours, and team are current |
      Copy skeleton: `Title: [Main Service] in [City] - [Brand]` / `H1: [Main Service] in [City]` / `First line: [Brand] provides [main service] in [city] for [type of customer].` / `CTA: Call [phone] / Book online` / `Proof: [verified review count & rating], [license], [years in business]`.
    - **Service pages & merge test**: every real service with distinct demand and distinct search results gets its own page with the city in the title. Run the **merge test**: search both terms from the same location — if top results overlap heavily, merge into one page; otherwise build two. Record in: `Service | Real demand (calls/jobs per mo) | Same results as | Own page? (yes / merge) | Parent service`.
    - **Service × City matrix math**: GBP visibility drops sharply past **`~9` miles**; area pages help **organic and AI-answer** rankings beyond that radius — they do **not** put you in the Map Pack of a town with no physical location. Choose suburbs (large metro) or neighborhoods (smaller city) passing both **reality** (real travel/visit) and **demand** (jobs/enquiries) tests:
      `services × areas − merged services − areas without proof = pages to build`
    - **6-point Page Test (anti-doorway & scaled-content guard)**: Google prohibits both doorway abuse (city-swapped pages funneling to one destination) and scaled content abuse (mass-produced low-value pages). Every service × area page must pass **all six**:
      1. **Real service** performed in that area today.
      2. **Different search** (distinct SERP vs. existing pages; else merge).
      3. **Local proof** — at least **3 true items** appearing on no other page.
      4. **Complete** — visitor can decide and book here without hunting elsewhere.
      5. **Findable** via menu/hub navigation (never sitemap-only/orphan).
      6. **Swap test** — replacing the city name makes the page false or broken.
      - *Proof that counts*: real local job (problem, fix, duration, photos), permissioned local customer review, travel time/call-out fee/visiting days, local price differences & why, local conditions (old pipes, hard water, building age, parking, permits), assigned team member, driving directions to your location, or a real question local customers ask.
      - *Proof that does NOT count*: population figures, town history, ZIP-code lists, weather summaries, or AI-reworded duplicate text.
      - Failing pages fall back to a stronger area hub covering several services, or a section on the parent service page, until proof exists. Track every decision in: `Service | Area | Real jobs there | Same results as | Local proof (3+) | Decision (build / merge / wait) | URL`.
    - **Service × Area page standards & template**:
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
    - **Hub-and-spoke internal linking**:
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
    - **Practitioner & team bio pages**: build one per customer-facing specialist (clinics, salons, law firms, etc.) with permission, current licenses, and redirect/update on departure:
      ```text
      TITLE: [Name], [Role] in [City] - [Brand]
      H1: [Name], [Role]
      [Photo] · [Two sentences: who they help and with what]
      Qualifications: [license, degree, public registration #] · Focus: [service links]
      Languages: [languages] · Works at: [location, days] · [Book with [Name]]
      [Real reviews mentioning them] · [3 real questions clients ask them]
      ```
    - **Schema validation (`LocalBusiness`, `Service`, `FAQPage`)**:
      - Enhance the `LocalBusiness` block in Step 13 with `@id`, `image`, `openingHoursSpecification`, `areaServed`, `sameAs`, and the closest subtype (`Plumber`, `Dentist`, `HVACBusiness`, `LegalService`, etc.) — only for real staffed locations.
      - On service × area pages add `Service` JSON-LD linking `provider: { "@id": "https://[domain]/#business" }` and `areaServed: { "@type": "City", "name": "[Area]" }`.
      - Optional `FAQPage` JSON-LD must match visible on-page Q&A verbatim and never duplicate across pages (**Google stopped showing FAQ rich results in 2026**; visible answers drive the real value). Never mark up self-serving reviews for star ratings. Validate every block at `validator.schema.org` and Google's Rich Results Test, filling every blank or deleting the line.
    - **Map embed check**: search Google Maps by **business name** (not street address) → Share → Embed a map → confirm it displays business name and reviews (not just a pin), add `loading="lazy"`, and place near NAP on GBP landing, location, and contact pages. Never pin a town with no location.
    - **Geo-grid hygiene**: run scans on the **exact same weekday and time during OPEN hours**, centered on dense buyer areas (`9x9` / `13x13` or tight `1 km` center). **Proxy CTR is dead** and causes suspensions — only genuine real-world customer/staff visits produce valid signals.
    - **Local AI Stack**: solid foundation → **BBB + Yelp + Chamber of Commerce + Bing Places** → independent `"Best [Service] in [City]"` listicles → monthly city PR → **Facebook groups + YouTube + podcasts + unlocked Reddit threads**.
    - **Rank & Rent reality**: organic-only RnR is heavily suppressed (`~90%` drop without Maps). Evaluate only with a legitimate GBP path or city/micro-niche directory model; size before building with `Monthly Rent Ceiling = Volume × 30% CTR × 15% Form × 5% Close × AOV × 25% Margin × 50% Share` (floor `$500/mo`; never interlink same-niche sites).
15. **Staged Launch Schedule, Ranking-Drop Triage & Anti-Busywork Filter**:
    - **Launch cadence**: Week 1 (fix GBP landing page, indexing, existing internal links) → Months 1–2 (location hubs + main service pages) → Months 2–6 (service × area pages in batches of **5–10**, strongest proof first; wait **2–4 weeks**, check indexing, impressions, keywords, and calls before shipping next batch) → Blog posts **only after money pages are live**.
    - **If rankings fall**: (1) wait **1–2 weeks** after an update or large batch before changing anything, (2) check `noindex`, wrong canonicals, and cannibalization (`site:[domain] [service]`), (3) strip repeated H1s and footer keyword/city lists, (4) merge or upgrade pages failing the 6-point test and 301-redirect merged URLs.
    - **On-page fluff to skip**: monthly meta-description rewrites, trimming titles solely under 55 chars, speed work on zero-traffic pages, "advanced" schema beyond `LocalBusiness`/`Service`/optional `FAQPage`, padding word counts, blogging before service pages exist, pages for unserved towns, and footer keyword/city lists.
16. **Audit & Plan Report Format**:
    ```text
    VERDICT: [one blunt sentence naming the biggest problem]
    GBP LANDING PAGE: [pass/fail per row of the 13-point check, with fixed text]
    PAGE PLAN: [x] services x [y] areas = [z] possible. Build [n], merge [n], wait [n].
    [Decision matrix]
    FIRST BATCH: [5–10 URLs with title, H1, and local proof]
    LINKS TO ADD: [from page] -> [to page] | [link text]
    MISSING FROM YOU: [photos, jobs, prices, licenses, or reviews needed]
    NOT CHECKED: [anything that could not be verified]
    ```

## Quality gate

- [ ] Primary GBP category is the best-fit, not just plausible.
- [ ] NAP exact-match across the top citation set (indexation re-checked at weeks 4 and 8).
- [ ] Review plan compliant with platform policies (no incentivized customer reviews; staff incentives only where permitted).
- [ ] Location pages pass all 6 points of the doorway page test, carry exact service+area title & H1, ≥3 unique local proof items, zero invented facts, and no implied fake office.
- [ ] Set-level checks passed: side-by-side comparison shows distinct copy (not city-swapped), `site:[domain] [service]` cannibalization checked, every page reachable by clicking from the homepage, and `noindex`/self-canonical/sitemap verified.
- [ ] Schema (`LocalBusiness` / `Service` / optional `FAQPage`) validates at `validator.schema.org` and Google Rich Results Test, matches visible page content, and never marks up self-serving reviews.
- [ ] Maps embed searched by **business name** (shows name/reviews, not bare pin), placed near NAP with `loading="lazy"`, and mobile call CTA visible early.
- [ ] Maps rankings tracked separately; staged launch batch measured before scaling.
- [ ] Visibility scorecard 0-100 recorded with top-5 quick wins, 90-day plan, and structured report format.

## Sources

Reference URLs provided for this mode are listed here. When a cited source conflicts with a default above, the source wins — record the override and why.
