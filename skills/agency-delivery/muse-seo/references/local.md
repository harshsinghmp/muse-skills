# local — Local SEO: GBP optimization, citations, NAP consistency, local pages.

## Intake

- Locations and service areas
- GBP access status (claimed, verified)
- Current citation set (Apple, Bing, Yelp, industry directories)
- Review state (count, rating, velocity)
- Default stack: follow the **4-Step Tool Selection Ladder** in [audit.md](audit.md) — Step 0 (manual GBP/Maps/SERP checks) → Step 1 (`$0` GSC/Bing Places/Google Looker Studio + optional free-tier `SpeedyIndex`/`IndexChex` for stuck valid citations) → Step 2 (user's existing paid local stack, e.g., Whitespark/BrightLocal, Yext, or `looker.so`) → Step 3 (recommend purchase only with 1-line gap + cap).

## Deliverable

Local plan: GBP optimization spec (categories, services, description, photos, posts), NAP audit across the citation set with corrections, review-generation plan, and local landing-page structure (one page per service area where legitimate).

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
        "name": "[Exact GBP Business Name]",
        "url": "https://yourdomain.com/",
        "telephone": "+1-555-555-5555",
        "priceRange": "$$",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "[Street Address]",
          "addressLocality": "[City]",
          "addressRegion": "[State/Prov]",
          "postalCode": "[ZIP]",
          "addressCountry": "US"
        }
      }
      </script>
      ```
    - **Staged 6-week citation cadence** (pace ~2 weeks between waves): core directories → secondary directories (Yelp/Foursquare class) → earned local guest posts/PR (`"Best [Service] in [City]"` title, press privacy rule in `muse-growth` `pr` mode). **Never** use PBN citations or automated tier blasts against money sites or raw GBP CID URLs. **Re-check citation indexation at weeks 4 and 8** (unindexed citations pass zero weight; use internal/profile links first, then optional free-tier `SpeedyIndex`/`IndexChex` if valid citations remain unindexed).
14. **Service × City Matrix, Geo-Grid Hygiene, Local AI Stack & Rank-and-Rent Reality**:
    - 1 service page per distinct-SERP service (merge synonyms returning the same top 10). Build `Service x City` pages **only** for genuinely served areas: title `Service + City`, H1 2nd variant, word count `top-3 avg × 1.2`, unique local details (pricing, parking, turnaround) keeping boilerplate `<= 30%`, wired UP to **Parent Service** AND **Parent City Hub** in nav/footer. Ship **practitioner/team bio pages** and all money pages before blogging.
    - **Geo-grid hygiene**: run scans on the **exact same weekday and time during OPEN hours**, centered on dense buyer areas (`9x9` / `13x13` or tight `1 km` center). **Proxy CTR is dead** and causes suspensions — only genuine real-world customer/staff visits produce valid signals.
    - **Local AI Stack**: solid foundation → **BBB + Yelp + Chamber of Commerce + Bing Places** → independent `"Best [Service] in [City]"` listicles → monthly city PR → **Facebook groups + YouTube + podcasts + unlocked Reddit threads**.
    - **Rank & Rent 2027 reality**: organic-only RnR is heavily suppressed (`~90%` drop without Maps). Evaluate only with a legitimate GBP path or city/micro-niche directory model; size before building with `Monthly Rent Ceiling = Volume × 30% CTR × 15% Form × 5% Close × AOV × 25% Margin × 50% Share` (floor `$500/mo`; never interlink same-niche sites).

## Quality gate

- [ ] Primary GBP category is the best-fit, not just plausible.
- [ ] NAP exact-match across the top citation set (indexation re-checked at weeks 4 and 8).
- [ ] Review plan compliant with platform policies (no incentivized customer reviews; staff incentives only where permitted).
- [ ] Location pages each have unique substantive content.
- [ ] Maps rankings tracked separately.
- [ ] Visibility scorecard 0-100 recorded with top-5 quick wins and 90-day plan.

## Sources

Reference URLs provided for this mode are listed here. When a cited source conflicts with a default above, the source wins — record the override and why.
