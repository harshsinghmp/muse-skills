# content — Content strategy: keyword universe, topic clusters, briefs handed to content.

## Intake

- Business queries (what do customers ask?)
- Competitor content universe
- Existing content inventory + performance
- Capacity (how many pieces/month is realistic)
- Default stack: AlsoAsked, Ahrefs free tier (or proprietary equivalent).

## Deliverable

Content plan: keyword universe with intent and difficulty, topic clusters mapped to hub/spoke pages, a prioritized publishing schedule, and per-piece briefs (target query, intent, outline, internal links, schema) ready for `content` (blog mode) to draft.

## Procedure

1. Mine the query universe: GSC, autocomplete, PAA, competitor gaps — group by intent (informational/commercial/transactional/navigational).
2. Cluster into topics: one hub page per topic, spokes per sub-intent.
3. Prioritize by opportunity (volume × relevance × attainability) ÷ effort.
4. Build the calendar: publish cadence the client can actually sustain.
5. Brief each piece: target query, intent, SERP shape, outline, entity coverage, internal-link plan, schema.
6. Demand information gain in every brief: one unique angle, datum, or example beyond the SERP consensus — no brief ships that only rewords what ranks.
7. Hand briefs to `content` blog mode for drafting; keep the SEO review on this side.
8. Review drafts against brief + onpage gates before publish; schedule refresh for decaying pieces.
9. Map intent to format fixedly: informational to guide/FAQ/how-to, navigational to hub/brand page, commercial to comparison/review, transactional to product/landing.
10. Cluster by SERP overlap: group queries sharing URLs above the shared-URL threshold; one page per cluster, merge or canonicalize cannibals.
11. Programmatic pages must pass quality gates before scale: unique data source, template-variation minimums, standalone-value test per page, scaled-content-abuse guard; roll out in limited batches.
12. Comparison intent gets its own archetypes: X-vs-Y, alternatives-to-X, and best-category roundups with a feature matrix, ItemList/SoftwareApplication schema where fitting, and fairness-checked claims (accurate, dated, no invented weaknesses).
13. Brief every landing-intent piece with the one primary action, the offer, top-3 objections, and the proof inventory (logos, numbers, demo assets) before drafting (keeper: mengto/landing-page).
14. Hold the calendar mix at roughly 60% compounding (clusters, hubs, refreshes) / 30% timely (news, trends, seasonal) / 10% experimental (new formats, new angles) — DIRECTIONAL ratio ex marketingskills `content-strategy` SKILL.md, tune to capacity.
15. Pick programmatic plays from the 12-catalog, not from scratch (source: marketingskills `programmatic-seo` SKILL.md): templates, curation, conversions, comparisons, examples, locations, personas, integrations, glossary, translations, directory, profiles. Rank the data moat before building: proprietary > product-derived > UGC > licensed > public — thin plays on public data lose. Keep programmatic under subfolders, never subdomains.
16. Prose rules for every brief and reviewed draft: ban `easy` / `simple` / `quick` (replace with the concrete fact: "one command", "default settings") and cut filler (`very`, `just`, `really`); page headings in sentence case with descriptive subheadings (reader guesses section content from the heading alone); every page opens with a one-paragraph TL;DR and every major section with a summary sentence; keep paragraphs to 2–4 sentences on one idea.
17. Numbers over adjectives: replace weasel words (`significantly`, `many`, `often`, `typically`) with a specific cited figure; no vague quantifiers (`near-zero`, `sub-second`, `most requests`) without the figure and its source — quotable stat-blocks are what AI engines cite.
18. First-use definitions: spell out every acronym on first use and define every term the first time it appears (link to its conceptual page); active voice with direct `you` address; imperative for steps.
19. **Query Fan-Out & Claim-Evidence-Source Blocks**: AI Overviews, AI Mode, and answer engines split complex prompts into sub-queries ("query fan-out"). Brief every pillar page to answer the core query plus its top 4–6 related sub-questions with explicit `Claim → Evidence → Dated Source` grounding so retrieval agents can verify and cite passages directly.

## Quality gate

- [ ] Every cluster has a hub and complete spokes (no orphans).
- [ ] Intent classified per query; content type matches intent.
- [ ] Schedule matches stated capacity.
- [ ] Briefs complete enough for another agent to draft.
- [ ] Refresh plan exists for existing decaying content.
- [ ] Format follows the intent-to-format map.
- [ ] No cannibalization: clusters split by SERP overlap, one page per cluster.
 - [ ] Programmatic batch passes quality gates (unique data, variation minimums, standalone value, abuse guard) with batch rollout limits.
 - [ ] Calendar mix held near 60/30/10 (compounding/timely/experimental); programmatic play picked from the 12-catalog with the data moat ranked; subfolders, not subdomains.
- [ ] Every brief names its information gain (angle/datum/example beyond SERP consensus).
- [ ] Drafts scored 1–10 on depth, E-E-A-T, readability, and keyword fit with fixes listed (keeper: wshobson/seo-content-creation).
- [ ] No banned words (`easy` / `simple` / `quick`) or filler (`very` / `just` / `really`) in briefs or reviewed drafts.
- [ ] Headings sentence case and descriptive; page opens with a TL;DR, sections with summary sentences.
- [ ] Every quantitative claim carries a specific cited figure, not a weasel word or vague quantifier.

## Agency Strategy Playbooks (Stack-Agnostic, 4-Step Tool Ladder Compliant)

- **Competitor review mining**: Mine 1–3★ complaints across G2 `dislikes` (SaaS), Google Maps/Yelp (local), App Store/Play (mobile), and Reddit (any niche). Strip all personal names/PII, cluster recurring pain points, verify the client's product actually solves each gap, and convert validated pains into comparison sections, FAQs, and copy angles.
- **Money-page taxonomy & brand-hijack audit**: Prioritize the 4 highest-converting commercial page families — `<competitor> alternatives`, `X vs Y`, `<competitor> pricing` (fair, sourced, dated), and `<category> for <who>` — plus a **"Who's using your name"** audit checking who ranks for `<brand> alternatives` / `<brand> pricing`.
- **Free-tool ("engineering as marketing") selector**: Evaluate calculators, checkers, converters, generators, or templates by product fit, real demand, and whether page one is **open** (weak/plain tools) vs **crowded** (major calculator hubs). Spec inputs, outputs, and product tie-in before building.
- **GSC cannibalization check (Step 1 free)**: Pull `["query","page"]` from Google Search Console (CSV or optional self-hosted `open-seo`) to detect one query splitting impressions/clicks across multiple URLs before adding new content.
- **Scaled-content spam gate (Dec 2026 Spam Update)** & **Video GEO**: Refuse briefs without genuine information gain or primary evidence (never mass-produce AI rewrites); for video-heavy SERPs, route companion YouTube video briefs (verified manual captions, chapters, embed) to `muse-content` (`video` mode).
- **Monthly Refresh SOP (zero date-only bumps)**:
  1. Pick a striking-distance URL (pos `11–30`) from free GSC data.
  2. Benchmark the top 3 live ranking competitors (headings, covered entities, median word count as floor) — no paid content-scoring subscriptions required.
  3. Refresh substantively: preserve winning `<h2>`s, add missing Q&A `<h2>`s + real HTML `<table>` + visible FAQ, delete filler conclusions (`"Final Thoughts"`).
  4. **Always rewrite the opening paragraph**, update every body-copy year mention, update `dateModified` to today, and click **Request Indexing** in GSC. Never do date-only bumps (detectable; freshness helps healthy/slightly-dipped pages and AI citations, never manual actions).
- **30-Day Blitz Sprint (1 money page from page 2 → top 3)**: moved to dedicated [`sprint`](sprint.md) mode (`gsc` mode handles baseline & free diagnostics).
- **Hard Publishing Velocity Limits (2027)**:
  - *Brand-new site (`DR < 20`)*: `~1` edited post/week.
  - *Established money/client site*: max `~1` targeted post/day (`~10–30/mo`), manually edited, matching historical cadence.
  - *Partner / third-party host*: strictly match host's historic daily cadence.
  - *Warning*: mass AI blasts (`100–1,000+` posts/month on a money site) spike temporarily then trigger sitewide classifiers; never point burner/spam sites at a money site. Prompt your configured frontier model directly with real competitor outlines and primary evidence (skip autoblogging/wrapper SaaS).
- **Competitor Gap Heist & SERP-Overlap Clustering** (full keyword-steal loop):
  1. List 5–10 true organic peers, preferring low-DR ones you can realistically outrank (exclude `reddit.com`, `youtube.com`, `quora.com`, `wikipedia.org`, `medium.com`, `linkedin.com`; keep `keywords_common >= 50`, `keywords_competitor >= 200` when tool data is available).
  2. Grep your repo/sitemap before writing so existing unranked URLs go to **Refresh** instead of creating cannibals. Prioritize gaps with:
     `Score = (Estimated Traffic Value × Peers Ranking) ÷ (1 + Median Referring Domains ÷ 10)`
  3. **KD ceilings** (directional, when difficulty data exists): DR `< 10` → `KD <= 30` · small niche → `KD <= 20` · DR `50–65` → `KD <= 50` · DR `70+` → target Questions & formula keywords (`X calculator`, `X template`, `X vs Y`).
  4. **SERP-overlap clustering**: compare top-10 URLs for two keywords — **`3+` shared URLs = 1 page**, **`2` = inspect dominant format**, **`< 2` = separate pages**.
  5. **Pull peer ranking keywords**: export `keyword, URL, position, search volume` per peer via DataForSEO Labs `google/ranked_keywords` (BYO key, metered — quote the `maxCostUsd` cap first) or any equivalent rank-tracker export, then merge the 5–10 peer sheets into one dataset.
  6. **AI weakness triage**: feed the merged export to an AI agent and have it flag every keyword where the ranking page shows weak search-intent matching, thin content, or missing subtopics the query deserves — those are the stealable slots.
  7. **Rank-window filter**: keep only keywords where a peer holds positions `1–10` (proven winnable traffic); park anything below position `10` as a long-term play.
  8. **Outbuild them**: brief the better, more targeted piece per surviving keyword (`content` blog mode drafts it), then pass the draft through the onpage gate + 20-Point Editorial Unslop Filter before publish.
- **Editorial CRO Editing SOP**:
  - Royalty-free visuals only (never scrape search-engine images; never alter official marketplace listing images).
  - Fact-check every pick and verify your highest-converting accurate offer leads cleanly.
  - Monetize early without spam: clear primary link/CTA in paragraph 1–2, link first mention of each product, bold CTA directly beneath compact centered product visuals.
  - Narrow-column buyer-guide layout: direct-answer intro → Quick Picks (`Best Overall / Best Budget / Best for [Use]`) → numbered listicle with pros/cons → buying guide at the **end** → FAQ.
  - Keep paragraphs to 2–3 sentences with real first-person experience and verified numbers.
- **20-Point Editorial Unslop Filter** (strip before publishing):
  1. Zero em dashes (`\u2014`), en dashes (`\u2013`), or curly quotes (use commas, colons, periods, straight ASCII quotes).
  2. Delete `"Not just X, but Y"` and `"It's not X, it's Y"` rhetoric.
  3. Cut AI vocabulary (`delve`, `pivotal`, `tapestry`, `landscape`, `testament`, `underscore`, `foster`, `garner`, `interplay`, `intricate`, `crucial`, `vibrant`, `showcase`, `moreover`, `furthermore`, `additionally`).
  4. Replace abstract metaphors (`paradigm` → `model`, `bedrock` → `foundation`, `substrate` → `base`, `flywheel` → `loop`, `north star` → `goal`, `nexus` → `center`).
  5. Replace fancy verbs (`utilize`/`leverage` → `use`, `facilitate` → `help`, `commence` → `start`, `serves as`/`boasts` → `is`/`has`, `in order to` → `to`).
  6. Replace puffery (`groundbreaking`, `revolutionary`, `game-changing`, `seamless`, `blazing-fast`, `world-class`, `cutting-edge`, `robust`) with exact numbers or mechanisms.
  7. **Competitor-Swap Test**: if a paragraph could sit unchanged on a competitor's site, delete or ground it in concrete specs, prices, or CLI/API facts.
  8. Name primary sources or cut `"Experts believe"`, `"Industry reports suggest"`, `"Many teams find"`.
  9. Kill chatbot openers/closers (`"In this guide, we'll explore"`, `"Let's dive in"`, `"In conclusion"`), vague adverbs (`significantly`, `easily`), padded triplets, false ranges (`"from startups to Fortune 500"`), synonym cycling, Title Case/emoji headings, and sentences over 30 words.
  - Quick local scan (zero external services, skips fenced code blocks):
    ```bash
    python3 - target-post.md <<'PY'
    import re, sys
    pat = re.compile(
        r"[\u2013\u2014\u201c\u201d\u2018\u2019]"
        r"|\bnot (just|only) [^.]{1,60}?(\bbut\b|[,;] it'?s\b)|\bit'?s not [^.,]{1,40}, it'?s\b"
        r"|\b(delve\w*|pivotal|tapestry|landscape|testament|underscor\w*|foster\w*|garner\w*"
        r"|interplay|intricate|crucial|vibrant|showcas\w*|utiliz\w*|leverag\w*|seamless\w*"
        r"|paradigm|bedrock|substrate|north star|flywheel|nexus|locus"
        r"|blazing-fast|groundbreaking|game-changing|cutting-edge|revolutionary|world-class|next-generation|robust"
        r"|serves as|stands as|boasts|in order to|due to the fact that|facilitat\w*|commenc\w*"
        r"|significantly|easily|experts (believe|say|agree)|industry reports|studies show|many teams find"
        r"|in this (article|guide|post)|let'?s dive|i hope this helps|as we have seen|in conclusion"
        r"|in today'?s fast-paced|moreover|furthermore|additionally)\b",
        re.I,
    )
    hits = 0
    for f in sys.argv[1:]:
        fence = False
        for i, line in enumerate(open(f, encoding="utf-8"), 1):
            if line.lstrip().startswith(("```", "~~~")):
                fence = not fence
                continue
            if not fence and pat.search(line):
                hits += 1
                print(f"{f}:{i}: {line.strip()[:140]}")
    print(f"{hits} hits")
    sys.exit(1 if hits else 0)
    PY
    ```
- **Topical Specialization & E-E-A-T Reality (2027)**: Tight single-vertical specialization beats generalist publishers (Dec 2025 core pattern), while root domain authority breaks ties between similar pages — never dilute `<nav>` with off-topic stubs. Ship real About, Contact, Privacy, Terms, phone/email, and authentic author bios for conversion trust and human quality raters (especially YMYL/high-traffic sites); for mature brands with real press, pursue verifiable Wikipedia / Wikidata / Knowledge Graph presence.
- **Honest `/vs/[competitor]`, Alternatives & Micro-Persona Listicle Blueprints** (consumed by `muse-seo:aeo` when drafting comparison assets):
  - **Honest `/vs/[competitor]` & `/[competitor]-alternative` pages**: open with a **2-sentence verdict in the first 50 words** (Sentence 1: when competitor wins; Sentence 2: when you win), add a verified switching-trigger table (mined from 3+ independent 1–2★ G2/Capterra/Reddit complaints verified against live pricing pages), show exact seat/unit pricing math (`1`, `5`, `25` seats), include migration steps and a mandatory `"Where [Competitor] is better"` section, and link all `/vs/` routes from a `Compare` footer column. Use zero competitor logos or UI screenshots.
  - **Micro-persona listicle batches**: ship **`4–6` Micro-Persona Listicles per batch** (`Best [Category] for [Exact Stack/Persona]`) — narrow queries face minimal competition and earn citations faster as AI assistants fan out long user chats. (Route larger dataset-driven sets to `programmatic`.)
  - **Ready-to-Use `/vs/[Competitor]` Page Template**:
    ```markdown
    # [YourBrand] vs [Competitor]: [Concrete 4-6 Word Differentiator]

    Pick [Competitor] if you need [Competitor's genuine #1 strength]. Pick [YourBrand] if you want [Your verifiable #1 strength, flat price, or mechanism].

    ## Key Switching Triggers (Verified YYYY-MM-DD)
    | Trigger | [Competitor] | [YourBrand] | Source |
    |---|---|---|---|
    | Entry seat minimum | [Exact verified limit] | [Your exact limit] | [Pricing URL] |
    | Data export / lock-in | [Exact verified limit] | [Your exact policy] | [Docs URL] |

    ## Real Pricing Math (1, 5, and 25 Seats)
    | Team Size | [Competitor] Monthly | [YourBrand] Monthly | Annual Savings |
    |---|---|---|---|
    | 1 seat | $XX | $YY | $ZZ |
    | 5 seats | $XX | $YY | $ZZ |
    | 25 seats | $XX | $YY | $ZZ |

    ## Where [Competitor] Is the Better Choice
    - [Honest strength #1]
    - [Honest strength #2]
    - [Honest strength #3]

    ## How to Switch From [Competitor] in [Real Time]
    1. Export [exact path in Competitor]
    2. Import into [exact path in YourBrand]
    3. Verify [concrete check]
    ```
- **Third-Party Platform ("Barnacle") & White-Hat Reddit SOP**:
  - *Platform discovery & safe hosts*: Check watchlist SERPs after major updates and confirm existing ranking sections (`traffic flat/rising`, queries containing `"best"`). Strong free hosts: **Facebook Groups** (numeric group URL, clear plain opening sentence as meta title, 5+ genuine comments), **Medium / Quora / LinkedIn / Substack** (set `canonical_url` on Dev.to/Hashnode cross-posts when protecting your own blog; skip canonical only on distinct standalone guides), and custom-domain communities. For sponsored editorial posts, confirm `site:publication.com/sponsored/` is indexed and ranks before testing 1 single disclosed post (never bulk upfront) with real internal links from related articles. Track affiliate/referral conversions cleanly via own redirect (`/recommends/<brand>`) where disclosures allow.
  - *Reddit 4-Gate JSON Qualification* (verify before replying):
    ```bash
    curl -sL -A "seo-agent/1.0" "https://www.reddit.com/r/SUB/comments/ID/slug/.json" \
      | jq '.[0].data.children[0].data | {title, subreddit, archived, locked, score, num_comments}'
    ```
    1. Thread ranks top 10 on Google OR is cited by AI (`"best X"`, `"X vs Y"`, `"X recommendations"`, `"is X worth it"`).
    2. `"archived": false` AND `"locked": false` (never try to bypass locked threads; only start a fresh thread when genuinely asking a community question under subreddit rules).
    3. Subreddit rules (`/r/<sub>/about/rules.json`) allow product recommendations.
    4. OP genuinely asks for a recommendation or solution (skip rants and memes).
  - *Anti-deletion white-hat commenting rules*: **Zero URLs, zero `.com`, zero direct affiliate links** (never post Amazon Associates links on Reddit — violates ToS). Plain brand name only. Write a **4–8 sentence practitioner story**: answer OP's exact stated detail in sentence 1, mention your brand near the end with **affiliation disclosed**, name 1–2 real alternatives with honest trade-offs, and strip buzzwords, em dashes, and exclamation spam. Keep posting natural (`<= 2` replies/day, never 2 in the same subreddit on the same day); genuine nested discussion earns reader trust better than raw vote count. **Policy guard**: never buy aged accounts, use residential-proxy vote rings, upvote-drip schemes, or automated blast tools — they violate platform rules, trigger removals/bans, and are excluded from this playbook.

## Routing

- Drafting from these briefs → `content` blog mode; per-page markup → onpage mode.

## Sources

- `vercel-labs/agent-skills` (`skills/writing-guidelines/SKILL.md` →
  `vercel-labs/writing-guidelines`, `command.md`) — 80+ prose rules;
  voice/structure rules above (banned words, sentence case, TL;DR open,
  concision-with-figures, first-use definitions). Code-sample limits,
  placeholder/unit formats, and AI-workflow disclosure from the same
  source enrich `updatedocs` instead (sample hygiene + audit checklist).
- Reference URLs provided for this mode are listed here. When a cited source conflicts with a default above, the source wins — record the override and why.
