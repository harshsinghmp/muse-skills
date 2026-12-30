# links — Links: profile analysis, earned-link acquisition, toxic-link triage.

## Intake

- Current backlink profile (tool export)
- Linkable assets (data studies, tools, guides)
- Outreach capacity (who writes/sends)
- Risk tolerance (manual-action history?)
- Default stack: Ahrefs free tier (or proprietary equivalent).

## Deliverable

Link plan: profile analysis (anchor distribution, referring-domain quality, competitor gaps), asset priorities (what earns links), outreach campaign briefs, and a disavow decision (only where warranted) with rationale.

## Procedure

1. Analyze the profile: referring domains by quality tier, anchor distribution (over-optimized money anchors = risk).
2. Gap against competitors: which linking domains they have that the client can legitimately earn.
3. Prioritize linkable assets: original data, tools, definitive guides — links are earned by assets, not asked-for.
4. Design outreach: relevance-first short pitches, no mass blasts; digital-PR angles for newsworthy data.
5. Track acquisition like a funnel: prospects → responses → placements; review monthly.
6. Toxic links: only disavow with a manual action or clear toxic pattern; document evidence for each batch.
7. Unlinked mentions: claim existing brand mentions (fastest legitimate win).
8. Score backlink gaps weighted by authority, multi-competitor overlap, traffic, and relevance; require overlap on 2+ competitors before prioritizing.
9. Run broken-link and unlinked-mention fast lanes before any cold outreach.
10. Aim format choice at earning power — DIRECTIONAL multiples ex marketingskills `content-strategy` SKILL.md (single vendor study, never canon): stats roundups ~4.25×, glossaries ~1.47×, tools ~1.38× baseline; prefer building one earning asset over ten outreach emails.
11. Build the destination first (source: marketingskills `directory-submissions` SKILL.md): template/alternative/integration pages live before any directory push — directories pass equity into destinations, not homepages. Gate directory KPIs by domain rating (day-0/30/90 targets scale with DR); run the reviews lane (G2/Capterra/TrustRadius) and a Product Hunt anchor event per launch-worthy asset.
12. **Zero-Budget Backlink & Co-Occurrence Signals (Brand Mentions + Open PageRank / Common Crawl)**:
    - In 2026 AI search, **unlinked brand mentions and co-occurrence** across YouTube, Reddit, podcasts, digital PR, and category roundups drive LLM recommendations alongside traditional backlinks — track and earn both.
    - When proprietary Ahrefs or Semrush API credentials are not configured, fallback to Keywords Everywhere API or Open PageRank API to extract domain authority and page-level trust scores at near-zero cost.
    - Validate referring domain graphs against Common Crawl web archives (`commoncrawl.org`) using open-source link graph analyzers to compute normalized PageRank ($0.0 - 10.0$) and referring domain velocity before committing client budget to link building campaigns.
13. **Zero-Hallucination Contact Discovery & Listicle Intel**:
    - Discover public outreach contacts strictly from verifiable pages (author bylines, masthead, editorial guidelines, contact/about pages, `Person`/`Organization` JSON-LD `sameAs`/`email`) and **cite the exact source URL** for every email, handle, or form — never invent contact details.
    - Flag direct competitors and likely paid placements explicitly in prospect tables before outreach.
14. **Age-Phased Authority Calendar & Anchor Hard Caps (White-Hat Only)**:
    - *Months 1–2 (foundation)*: owned social profiles, legitimate target-country business/directory citations, and newsworthy press releases — zero aggressive link pushes during initial sandbox.
    - *Months 2–9 (homepage ignition & drip)*: prioritize **homepage branded & naked-URL links** (`2–5/mo` earned placements, matching natural patterns where most organic links hit the homepage).
    - *Months 9–12+ (inner pages)*: shift gradually toward **`80%` homepage / `20%` inner pages** (`90/10` on previously hit domains). Never flip 100% of link velocity onto a single inner URL overnight.
    - **Anchor caps**: Year 1 homepage = `100%` branded/naked; inner pages = naked URLs + brand-partial + varied descriptive anchors; **sitewide exact-match hard ceiling `<= 5%`**. For foreign-language targets receiving English links, use branded homepage anchors only.
15. **Fake-DR & Link-Farm Red Flags + Clean Competitor Link-Gap Filter**:
    - Raw domain-authority scores are easily spoofed via phantom `302`s and footer networks. Reject sites showing: `DR >= 40` with `org_keywords < 100`, all keywords outside top 10, sudden 30-day `DR 0 → 40` jumps, masses of unrelated celeb/net-worth filler, or **`links_external > 150`** on the linking page.
    - **Clean competitor link-gap filter** (when backlink-tool data is available): `is_dofollow=true`, `is_content=true`, `1_per_domain`, `referring_page_traffic > 10`, `referring_page_positions >= 5`, `links_external <= 150`. Prioritize domains linking to `2+` competitors and not to you.
    - **Optional Step 2 BYO Ahrefs API v3 pull** (run **only** if the user already holds an Ahrefs API subscription and exports `AHREFS_API_KEY`; never auto-run or assume):
      ```bash
      curl -sS --get "https://api.ahrefs.com/v3/site-explorer/all-backlinks" \
        -H "Authorization: Bearer $AHREFS_API_KEY" \
        --data-urlencode "target=competitor.com" \
        --data-urlencode "mode=subdomains" \
        --data-urlencode "aggregation=1_per_domain" \
        --data-urlencode "history=live" \
        --data-urlencode "select=url_from,url_to,anchor,domain_rating_source,traffic,positions,links_external" \
        --data-urlencode 'where={"and":[{"field":"is_dofollow","is":["eq",true]},{"field":"is_content","is":["eq",true]},{"field":"traffic","is":["gt",10]},{"field":"positions","is":["gte",5]}]}' \
        --data-urlencode "order_by=traffic:desc" \
        --data-urlencode "limit=200" > seo/clean-links-competitor.json
      # Post-filter link farms: drop links_external > 150, DR >= 70 with traffic < 50, or /tag/, /author/, /page/
      ```
16. **Link-Type Risk Board (No Paid Link Schemes)**:
    - *Recommended (earned/low risk)*: relevant editorial mentions/niche inserts on pages with `1,000+` real monthly organic traffic, legitimate guest contributions, business citations/directories (foundation), newsworthy press releases, awards/embed badges, and free-tool `"Powered by"` widgets (brand anchor only).
    - *Avoid / High risk*: PBNs, bulk marketplace gigs (Fiverr/GSA/automated blasts), `$40–$60` DR-boost `302` gigs (reset to zero and risk penalties), and paid unvetted link pools. **Never** point spam links at a money site; do **not** disavow random low-authority scraper spam Google already ignores unless resolving a manual unnatural-links action.

## Quality gate

- [ ] Anchor distribution reviewed for over-optimization.
- [ ] Acquisition targets relevance-first (no PBN/submit-all schemes).
- [ ] Assets chosen are genuinely linkable, not repackaged posts.
- [ ] Outreach is 1:1 quality, not mass-blast.
- [ ] Disavow only with documented evidence.
- [ ] Gap targets scored (authority x overlap x traffic x relevance) with 2+ competitor overlap.
 - [ ] Fast lanes (broken-link, unlinked mentions) exhausted before cold outreach.
 - [ ] Format picked for earning power (directional multiples labeled); destinations built before directories; DR-gated KPIs + reviews lane + PH anchor set.

## Sources

Reference URLs provided for this mode are listed here. When a cited source conflicts with a default above, the source wins — record the override and why.
