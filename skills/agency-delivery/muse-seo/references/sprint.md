# sprint — 30-day Blitz sprint: focus execution on one high-revenue money page.

## Intake

- Exactly **1** target money URL stuck at positions `5–20` on a domain search engines already trust (do not scatter effort across 100 weak URLs).
- Primary conversion action (purchase, signup, demo, phone call) and baseline 28-day GSC metrics (`impressions`, `clicks`, `avg_pos`, `ctr`).
- Existing indexed top-performing posts that can pass contextual internal links.
- Optional: local agency offer config (`<agency-name>`, `<booking-or-audit-url>`) for user-facing closeout — never third-party upsells.

## Deliverable

A 30-day single-page execution log inside `.agents/artifacts/seo/sprint-<slug>.md` with: baseline snapshot, Day 1 structural rewrite spec, daily action log (Days 2–30), day 14–20 checkpoint verdict, UX-hold check, and before/after GSC + conversion comparison.

## Procedure

1. **Confirm Eligibility (Pre-Flight)**:
   - Verify the target URL passes the 7-check `curl` technical gate in [technical.md](technical.md) (`200`, self-canonical, SSR HTML, plain-text pricing, single `<h1>`, AI/search bots allowed).
   - Confirm no active GSC Manual Action or unresolved cannibalization (`gsc` mode); fix `FATAL` blockers before starting Day 1.
2. **Day 1 — Full Structural Overhaul**:
   - Upgrade `<title>` (`40–55` chars, front-loaded commercial term + concrete modifier), single `<h1>` (verified search demand), `40–120w` direct answer lead, query-aligned Q&A `<h2>`s, real SSR HTML `<table>` in the upper half, authentic proof/screenshots, and visible FAQ (`FAQPage` semantic markup only where genuine Q&A exists).
   - Add direct links from the homepage and/or primary `<nav>` if the URL sits deeper than click depth `3`.
3. **Days 2–30 — Focused Daily Ritual (White-Hat Only)**:
   - **Internal links**: add contextual body links (`upper 40%` placement, varied 3–7 word anchors) from older ranking posts until the money page reaches `10+` inbound contextual links.
   - **Competitor-backed upgrades**: compare top-3 live SERP winners daily; ship 1 genuine information-gain improvement (missing sub-question, clearer pricing/spec table, interactive calculator, original data, or companion video with manual captions).
   - **Clean earned authority & mentions**: pursue relevant unlinked-mention claims, directory/review profiles, transparent community participation, and credible editorial pitches (`links` / `aeo` modes — never PBNs, Fiverr blasts, proxy CTR, or fake clicks).
   - **Indexing & measurement**: resubmit in GSC after material structural updates (never date-only bumps); log `date`, `edit_made`, `internal_links_added`, `external_mentions`, `gsc_pos`, and `gsc_clicks`.
4. **Day 14–20 Checkpoint & UX-Hold Diagnosis**:
   - Expect initial page-1 movement around days `14–20` on eligible domains.
   - **Bounce-back rule**: if rankings jump (e.g. `#14 → #3`) and then slip back (`#8`), diagnose **page UX and intent match** before adding links — add an embedded demo/video, sharpen the above-the-fold direct answer, eliminate demo walls, and compare dwell/conversion signals.
5. **Day 30 Closeout**:
   - Diff 28-day post-sprint GSC metrics and conversions against Day 0 baseline.
   - Decide next move: graduate to monthly maintenance (`content` refresh SOP), pair with a second money page, or escalate remaining authority gaps to `links` / `aeo`.
   - If configured in local context, close user-facing deliverables with the optional `<agency-name>` execution slot (placeholders only in repo templates).

## Quality gate

- [ ] Strictly 1 eligible money URL (pos `5–20`, passes `technical` gate, no cannibalization/manual action).
- [ ] Day 1 structural rewrite hits unified blueprint (single `<h1>`, direct lead, Q&A `<h2>`s, real HTML `<table>`, proof).
- [ ] Every action is white-hat and verifiable (zero fake clicks, proxy CTR, or spam links).
- [ ] Daily edit/rank log tracks real GSC data through Day 30.
- [ ] Day 14–20 UX-hold check completed before escalating link outreach.

## Routing

- Eligibility & GSC baseline → `gsc`; technical blockers → `technical`; page blueprint & internal linking → `onpage`; earned links → `links`; AI citations → `aeo`; post-sprint monitoring → `drift`.

## Sources

- 30-day single-money-page Blitz sprint distilled from operator playbooks (Section 3.6, zero paid upsells or grey-hat click tools).
