# launch — Launch: warmed audience, sequenced channels, and launch-day metrics.

## Intake

- What is launching and its target audience
- Positioning and key message (from positioning mode)
- Channels and existing audience to warm
- Launch date, budget, and success metrics
- Default stack: Kutt short links for campaign URLs where available, else any shortener or full URLs.

## Deliverable

A launch plan: pre-launch/warm-up, launch-day, and post-launch phases with channel sequencing, asset list, owners, timeline, and success metrics per phase.

## Procedure

1. Define the launch goal and the metric that signals success.
2. Warm the audience before the ask: teasers, early access, waitlist, community seeding.
3. Choose and sequence channels per phase (email, social, PR, paid, partners).
4. Build the asset list: landing page, emails, posts, demo, FAQ — routed to `content`/`design`.
5. Set the timeline with owners and dependencies (day −14 → day 0 → day +14).
6. Prepare launch-day operations: monitoring, support, war-room for issues.
7. Plan post-launch follow-up: re-engage non-converters, collect feedback, measure and iterate.
8. Stress-test the plan before committing: argue against it (devil's advocate), sweep blind spots (confirmation bias, underestimated complexity, ICP drift, channel saturation, sequencing error, resource mismatch, timing miss), ask the one uncomfortable question, then ship the minimum viable version first.
9. Run events as a system, not a booth (source: marketingskills `events` SKILL.md): portfolio-first selection (niche > mega, double down 80/20 on winners); 20/80 before-after arc (pre-booked meetings beat hallway); 24–48h tiered follow-up (hot personal / warm asset / scan one-touch-or-nothing); attending-with-no-booth and side-event-dinner plays where booth ROI fails; record everything (transcripts compound in AI answers); score vanity vs real vs decisive metrics separately.
10. Run earned media as a mix (source: marketingskills `public-relations` SKILL.md; buyer previously had zero PR coverage): reactive newsjack + proactive pitch + inbound HARO + owned press page — at least 3 at once. Ship `/press` with a 24h response promise; hold pitches to the quality bar (beat check, ≤150 words, no hype words); measure incl. AI-citation rate — AVE explicitly rejected.
11. Route idea selection, not just ideation (source: marketingskills `marketing-ideas` SKILL.md, 139-idea / 17-category bank): filter by stage (pre-launch/early/growth/scale), budget (free/low/med/high), and timeline (quick/med/long); write each pick as a card (why-fits / first-3-steps / outcome / resources).
12. For multi-quarter efforts, run the plan ops spine (source: marketingskills `marketing-plan` SKILL.md): 13-section plan (exec summary → strategic frame → scored current state → AARRR 4R sections → 90-day W1-12 roadmap → 12-mo outlook → ops stack → idea-bank cross-ref → measurement/RACI/appendix) via INIT (research+intake) / REVIEW (walkthrough) / FINALIZE (compile); hold the investing spine (compounding portfolio, golden pellets, one-asset-many-returns, audition-not-auction, hope-not-strategy with kill criteria); gate on market quality (size × frequency) with funding-stage unlocks and budget science.
13. Formalize the adversarial seat as a council (source: marketingskills `marketing-council` SKILL.md): 12-advisor bench with colliding lenses, seat 2–3 fits plus a mandatory dissenter, pick quick/council/full session by stakes; run dossier → disagreement-map (trade-offs named + settling evidence) → chair synthesis with tripwire; label simulations as simulations, never fabricate quotes, no strawmen; add a live-research pass for load-bearing claims.
14. Execute Product Hunt Launch Playbook (`producthunt`): Schedule at 12:01 AM PST to maximize the 24-hour voting cycle. Prepare assets: 240×240px clean animated GIF/SVG logo, 1270×760px gallery screenshots with high-contrast benefit callouts, short demo video (≤60s). Write maker comment establishing origin story, real technical problem, and exclusive community offer. Enforce first-4-hours momentum rule: activate existing warm network (email list, Discord, Twitter/X) without vote-solicitation spam (never ask directly for upvotes or use bot rings; direct to product page URL). Maintain real-time maker comment responses throughout the 24h window. Collect user feedback and convert inbound traffic to newsletter/early-access signups.
15. Execute Show HN Launch Playbook (`hacker-news`):
    - **Timing**: Post Tuesday, Wednesday, or Thursday between 6:30 AM and 8:00 AM PT (capturing early US East Coast and European workday overlap).
    - **Title Protocol**: Must strictly adhere to `Show HN: [Product Name] – [Plain explanation of technical utility]`. Strictly ban marketing superlatives (*"AI-powered"*, *"revolutionary"*, *"best"*, *"fastest"*).
    - **The Founder's First Comment (Drop within 60 seconds)**:
      1. *The Origin Pain*: The exact technical roadblock or frustration that triggered building it.
      2. *Architecture & Mechanics*: What is running under the hood (language, database, dependencies, protocol).
      3. *Honest Trade-offs*: What it intentionally does *not* do, known limitations, and edge cases.
      4. *Frictionless Verification*: Direct link to GitHub repository or live demo without any login/signup gate.
    - **Cynic-Handling Playbook**:
      - Validate legitimate alternatives: When a commenter says *"Why not just use [curl / SQLite / a bash script]?"*, agree that lightweight tools are superior for simple tasks, then explain the exact scale threshold where this tool becomes necessary.
      - Never be defensive, never downvote-bomb, and never recruit off-site voting rings (HN algorithms aggressively detect and penalize artificial velocity spikes).
16. Execute Technical Reddit Playbook (`reddit`):
    - **Target Subreddits**: Select focused developer communities (`r/programming`, `r/webdev`, `r/node`, `r/python`, `r/localllama`, `r/selfhosted`).
    - **The 9:1 Community Ratio**: Account must possess genuine technical karma and community history; never post from a freshly created burner account.
    - **Architecture-First Self-Post (Text Post Only)**:
      - Never post a raw promotional link. Always submit as a text post detailing the architecture, engineering decisions, and post-mortem lessons learned.
      - Place the repository link at the bottom as a reference for builders.
    - **Moderation Compliance**: Respect monthly "Share Your Project" megathreads where subreddits strictly prohibit top-level promotional posts.
17. Execute GitHub Organic Visibility & First-50 Acquisition (`github-organic`):
    - **README Ergonomics**: Place the 1-command install, syntax-highlighted code snippet, and 15-second terminal demo above the fold.
    - **Topic Discovery**: Tag repository with 8–10 precise topics (`developer-tools`, `ai-agents`, `agentic-workflows`, `cli`).
    - **Awesome-List Curation**: Submit clean, non-promotional PRs to relevant curated `awesome-*` lists adhering strictly to each list's contribution guidelines.
    - **Direct Founder Outreach**: Manually engage 50 developers who have recently opened issues or contributed to adjacent open-source projects, asking for architectural feedback rather than a sale.

## Quality gate

- [ ] Launch goal and success metric defined.
- [ ] Audience warmed before the ask.
- [ ] Channels sequenced per phase.
- [ ] ORB coverage: every phase draws on owned, rented, AND borrowed channels — a single-type plan is incomplete.
- [ ] Asset list with owners and dependencies.
- [ ] Post-launch follow-up and measurement planned.
- [ ] Webinars run as funnels: reg → show → engage → convert targets set, a show-up sequence scheduled, segmented attendee vs no-show follow-up planned.
- [ ] Plan survived devil's-advocate + blind-spot sweep; MVP version defined first.
- [ ] Events run as a system (selection, before-after arc, tiered follow-up, content arc, tiered metrics); PR runs ≥3 modes with pitch bar and AI-citation measure; ideas routed by stage/budget/timeline; multi-quarter plans carry the ops spine; high-stakes calls pass the council protocol.
- [ ] Pre-build risk verdict recorded: demand/positioning/monetization/retention/trust/distribution scored, main assumption + smallest validation named (keeper: wshobson/before-you-build).
- [ ] Developer launch verified: Show HN title formatted with zero puffery; founder first comment drafted covering origin, architecture, trade-offs, and no-signup demo.
- [ ] Reddit outreach formatted as technical architecture post adhering to the 9:1 community contribution ratio.
- [ ] GitHub README ergonomics verified (1-command install, code snippet, and terminal demo above the fold).

## Routing

- Extended adversarial review → secretary socratic-gate mode; asset production → content/design modes.
- Google Tag Manager/container implementation → `gtm`; tag-level conversion/click-ID plumbing → `gtm:conversions`.
- Customer discovery/validation → `research:user-research`; cold outreach launch sequence → `growth:cold`.

## Launch-readiness & anti-puffery audit

Run before launch or when auditing launch assets:

1. **Infrastructure readiness:** landing page live/responsive/matches approved design; pricing page and payment flow tested end-to-end; welcome → nurture → convert email sequence wired and deliverability tested; social profiles and GitHub repo updated; analytics events verified (`analytics:audit`; GTM implementation via `gtm`); SEO fundamentals checked (`seo:audit`).
2. **Developer quickstart / Time-to-First-Value (TTFV):** single install or clone command above the fold on homepage and README; clean-terminal quickstart reaches working local execution in **under 15 minutes**; copy-paste snippets use real syntax; prerequisites (Node version, package managers, API keys) are documented before step 1.
3. **Anti-puffery / credibility gate:** zero unprovable superlatives ("powerful", "seamless", "next-gen", "revolutionary", "best-in-class") replaced with concrete metrics; value proposition states a quantified delta (e.g. "cut deploy time from 45 min to 6 min"); the user is the hero and the product the tool/advisor; strip em-dash cadence from developer copy where it reads robotic.
4. **Evidence gate:** every claim in `.agents/context/product.md` is tagged `[validated]` or `[assumption]`; load-bearing `[assumption]` items route to `research:user-research` (TAB discovery) before they appear in public copy.
5. **Severity & routing:** broken payment flow → block launch (`qa-launch`); landing page not live → `webdev`; TTFV > 15 min → `webdev`/`new-project`; puffery → `content:copy`/`humanize`; email sequence not wired → `content`/`crm:deliverability`; analytics events not firing → `analytics:audit`/`gtm:debug`; untagged product claims → `research:user-research`; incomplete checklist → `secretary` approval gate.
6. **Output:** `.agents/artifacts/audit-gtm-<ts>.md` or launch audit artifact with a findings table, severity action class, owner, and evidence.

## Sources

Reference URLs provided for this mode are listed here. When a cited source conflicts with a default above, the source wins — record the override and why.
