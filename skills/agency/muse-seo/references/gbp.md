# gbp — Google Business Profile: profile optimization, Ask Maps, reviews, Map Pack, map embeds, and geo-grids.

## Intake

Collect once before auditing or editing; mark missing items with `[bracketed]` blanks:

- Business name and staffed location address(es) **exactly as on the Google Business Profile (GBP)**, plus phone and website URL
- GBP access status (claimed, verified, suspended, or pending) and listing type (visible storefront vs. hidden-address service-area business / SAB)
- Page each GBP links to (homepage for single location; dedicated location page per multi-location profile)
- Current primary and secondary categories, services with descriptions/starting prices, attributes, booking/messaging links, hours (incl. holiday hours), and photo freshness
- Review state (total count, rating, 30-day velocity, response coverage, Yelp/third-party split)
- Top 1–3 Map Pack leaders in the target market (exact primary category, review count, velocity)
- Default stack: follow the **4-Step Tool Selection Ladder** in [audit.md](audit.md) — Step 0 (manual GBP/Maps/SERP checks) → Step 1 (`$0` GSC/Bing Places/Google Looker Studio) → Step 2 (user's existing paid local/grid stack) → Step 3 (recommend purchase only with 1-line gap + cap).

**Non-negotiable rules:**
- **Never invent** an address, office, review, photo, license, price, or statistic — leave a `[bracketed]` blank and ask.
- **Never** recommend keyword-stuffed business names, farmed/fake GBPs, review gating, customer-incentivized reviews, fake reviews, or proxy CTR on Maps.

## Deliverable

GBP plan and audit: category/services/prices/hours/photo optimization spec, 13-point GBP landing-page audit with fixed copy skeleton, **Ask Maps** readiness checklist, policy-compliant review-generation & response plan, native map embed snippet, multi-location snapshot table (if `>5` locations), same-weekday open-hours geo-grid spec (inline SVG + `figcaption`), and `0–100` visibility scorecard with top-5 quick wins and 90-day plan.

## Procedure

1. **Map Pack Ranking Factors, Proximity & SAB Tradeoffs**:
   - Map Pack captures **`~60–70%` of local clicks** (separate algorithm from organic). Factor priority: (1) reviews (count + 30-day velocity + service/city keywords), (2) proximity (visible central pin; reach drops sharply past **`~9` miles**), (3) NAP consistency on **indexed** citations (managed in `muse-seo:local`), (4) relevance (categories, services, landing page), (5) earned local links & PR, (6) genuine real-person directions engagement.
   - **Hidden-address SABs** lose the Directions button (`~10×` harder); register citations to the exact verification address. Display only a **legitimate staffed physical office** with its own door and signage (co-working spaces commonly trigger US suspensions; **never** buy farmed/fake GBPs — high ban rate and ToS violation).
   - Beyond `~9` miles, use organic Service × City pages (`muse-seo:local`) — they do **not** place you in the Map Pack of a town without a physical location.
2. **GBP Profile Audit & Optimization**:
   - Mirror the **exact primary category** of the top 1–3 Map Pack leaders and add every genuinely offered secondary category.
   - Keep the legal business name/DBA clean (**no keyword stuffing**); confirm legal name/DBA holds 5–7 days before building citations (`muse-seo:local`).
   - Fill profile strength to green: **written descriptions AND starting prices/ranges** for every money service (answers AI Mode `"what do you charge"`), attributes, booking/messaging links, accurate regular + holiday hours (closed listings drop), and **real, fresh photos** (do **not** waste effort EXIF-geotagging photos — Google strips EXIF metadata).
3. **GBP Landing Page Audit (Fix Before Building New Pages)**:
   - Audit the exact page the GBP links to (homepage for single location; dedicated location page per profile for multi-location) before creating new pages:

   | Check | Pass |
   | :--- | :--- |
   | Focus | Targets the single most profitable service, not every service at once |
   | Title | `[Main Service] in [City] - [Brand]` |
   | H1 | Exactly one, naming the service and city (multiple H2s fine) |
   | First sentence | Main keyword early, beside a direct call or booking button |
   | NAP | Visible and identical to GBP |
   | Main button | Goes straight to call or booking |
   | Proof | Real testimonials, real photos, licenses |
   | Schema | `LocalBusiness` JSON-LD on this page (`muse-seo:local`), never sitewide footer |
   | Map | Native embed of the actual business listing (Step 6) |
   | Links | Points to main services and served areas (`muse-seo:local`) |
   | Speed | Decent hosting and caching |
   | Indexing | No `noindex`; canonical points to itself |
   | Upkeep | Prices, photos, hours, and team are current |

   Copy skeleton:
   ```text
   Title: [Main Service] in [City] - [Brand]
   H1: [Main Service] in [City]
   First line: [Brand] provides [main service] in [city] for [type of customer].
   Button: Call [phone] / Book online
   Below it: [verified review count & rating today], [license], [years in business]
   ```
4. **GBP Posts & Ask Maps Readiness**:
   - Publish updates, offers, or events **weekly**.
   - Answer common customer questions clearly on the **official website** and inside GBP attributes/services (Google retired legacy GBP Q&A and its API in favor of Gemini-powered **Ask Maps**, which synthesizes answers from your website, reviews, and profile details). Verify AI-generated business summaries for accuracy and correct profile facts when drift appears.
5. **Review Machine, Yelp Split & Vigilance**:
   - Floor: `10+` reviews on new GBPs (`>= 50%` of #1 leader as target); steady **`10–30/mo`** velocity where leaders have `200+` (never unnatural single-day bursts).
   - Post-service QR/invoice/SMS/email ask coaching customers to mention **service + city + differentiator**; **incentivize staff only (never customers — violates platform ToS)**; split some asks to **Yelp** (heavy ChatGPT/Claude weight).
   - Reply to **100% of reviews within 8 hours** with `brand + service + city` (pace backlogs naturally).
   - **Vigilance**: flag any **3-week review gap** as ranking risk; treat **2+ fake-pattern matches** (same-day bursts, single-review accounts, geo inconsistencies, copy-paste text, unmotivated volume spikes) as suspect. Fake/non-local paid reviews fail map grids and carry FTC risk — for fake 1-star attacks, apologize calmly, state no customer record, invite offline resolution, and flag for removal.
6. **Native Map Embed Rules**:
   - Search Google Maps for your **business name** (not street address) and open your listing → Share → Embed a map.
   - Verify the embed displays your **business name and reviews**, not just a pin on an address.
   - Place on the GBP landing page, each location page, and the contact page next to visible NAP, with `loading="lazy"`.
   - On service × area pages (`muse-seo:local`), embed your real listing only when it helps visitors reach you — **never** drop a pin in a town where you have no location.
7. **Multi-Location Chains (`>5`), Sparse-SERP Guard & Rank-Grid SVG**:
   - Chains with `>5` locations: build the full profile snapshot table first, then deep-dive 1–3 priority locations (weakest profiles in highest-value markets).
   - Always read a missing Maps grid rank alongside that point's `resultsCount`: a full result set means outranked; a near-empty set means a sparse SERP, not invisibility.
   - When presenting local grid checks (manual or Step 2/3 paid tool), emit an inline SVG grid (north up, fixed `1–3` green / `3–5` lime / `5–7` yellow / `7–10` orange / `10–15` red / `15–20` dark red / not-found slate scale, double-ring storefront marker) **plus** a plain-text `figcaption` listing every cell value in reading order.
8. **Geo-Grid Scan Hygiene & Zero Proxy CTR**:
   - Run scans on the **exact same weekday and time during OPEN hours**, centered on dense buyer areas (`9×9` / `13×13` or tight `1 km` center).
   - **Proxy CTR is dead** and causes suspensions — only genuine real-world customer/staff visits produce valid signals.
9. **Separate Tracking & Visibility Scorecard**:
   - Track Maps / GBP rankings separately from organic SERPs (different algorithm, different levers).
   - Score visibility `0–100` (profile completeness, category/service fit, review count/velocity, NAP sync, landing-page checklist); emit top-5 quick wins and a 90-day plan.

## Cross-Routing

- Citations, Master NAP block, phone-number competition sizing, 6-week citation cadence, week 4/8 indexation re-check, Service × City matrix, 6-point doorway test, page & practitioner templates, hub-and-spoke linking, `LocalBusiness`/`Service`/`FAQPage` schema, Local AI Stack, and Rank & Rent → `muse-seo:local` ([references/local.md](local.md)).
- AI answer-engine testing beyond Ask Maps → `muse-seo:aeo` ([references/aeo.md](aeo.md)).
- Full-site search & local audit synthesis → `muse-seo:audit` ([references/audit.md](audit.md)).
- GBP/review monitoring & social community reply SLAs → `muse-smm:community`.

## Quality Gate

- [ ] Primary GBP category matches top 1–3 Map Pack leaders; secondary categories, services, starting prices, holiday hours, booking links, and fresh real photos complete (zero EXIF-geotag busywork, zero keyword-stuffed name).
- [ ] GBP landing page passes all 13 checks (single money service, exact title/H1, call CTA, NAP match, `LocalBusiness` schema, business-name map embed, self-canonical, no `noindex`).
- [ ] Weekly GBP post cadence and **Ask Maps** website Q&A readiness verified; AI-generated summary checked for accuracy.
- [ ] Review plan policy-compliant (no gating, no customer incentives — staff only; `10–30/mo` target, Yelp split, 8h reply SLA, 3-week gap alert).
- [ ] Map embed searched by **business name** (shows name/reviews, `loading="lazy"`) with no pin in unserved towns.
- [ ] Geo-grid scanned on same weekday/time during open hours with sparse-SERP `resultsCount` check and zero proxy CTR; Maps tracked separately from organic.
- [ ] `0–100` visibility scorecard, top-5 quick wins, and 90-day plan recorded; zero invented facts.

## Sources

Reference URLs provided for this mode are listed here. When a cited source conflicts with a default above, the source wins — record the override and why.
