# slides — Presentation decks, slide layouts, and narrative pitch structures.

Playbook for decision-ready pitch decks, client proposals, product demos, case studies, and QBRs. Arcs, lengths, and layouts are starting heuristics that audience evidence can override.

## Critical rules

- Start from the decision requested, decider, deadline, and one ask; arcs/layouts/lengths are heuristic defaults overridden by audience and evidence.
- Learn the deck plan from `templates/deck-plan.md`: one audience takeaway (`problem → mechanism → benefit → proof → low-friction ask`), storyboard the slide sequence before visual polish, and give each slide one job.
- Every factual claim needs a receipt; never invent metrics, quotes, or proof; mark unverified claims `ASSUMED`.
- One idea per slide, scannable in 3 seconds, real copy over slop; large type with measured contrast at presentation distance; consistent grid and tokens; minimised bullet walls.
- Data slides: one takeaway per chart, direct labels, simplified axes, limited colour, honest scale, source notes where needed.
- WCAG 2.2 AA contrast measured, alt text/reading order, no colour-only meaning, reduced-motion/static alternative for animated builds, and a presentation failure plan (fonts, media, offline backup, resolved before delivery).
- Fixed-ratio decks mark page-viewport matrix/CWV `N/A` with reason; web-rendered decks follow the 2027 responsive/accessibility standard.
- Evidence labels and `PASS / FAIL / NOT RUN / N/A` are mandatory; no unverified claim of accessibility or live presentation readiness.

## Intake

- Decision requested, audience takeaway, decider/owner/deadline, one ask with options and cost of inaction.
- Deck type and time limit: investor pitch, sales pitch, product demo, client proposal, QBR, keynote, or case study.
- Supplied proof inventory (metrics, receipts, baselines, quotes) and known objections; unverified claims `ASSUMED`.
- Brand tokens, fonts, approved logo lockup, validated thesis + `Allowed patterns`, approved version, revision mode (`replace`/`branch`).
- Delivery context: fixed aspect/export sizes, venue or remote setup, projector/resolution, live vs pre-sent, speaker notes.
- **Applicability:** fixed-ratio decks are non-web presentation artifacts, so the page-viewport matrix and web Core Web Vitals are `N/A` with a reason (record aspect/export size). Apply WCAG 2.2 AA contrast, legible type, alt text/reading order, and reduced-motion rules; if delivered as a web-rendered/interactive deck, apply the relevant 2027 responsive/accessibility rules and required views.

## Deliverable

Deck plan/storyboard from `templates/deck-plan.md` (decision, narrative spine, slide-by-slide jobs and takeaway titles, real copy, data visuals, proof receipts, speaker notes), decision-first deck outline or export (fixed ratio, one idea per slide), preflight/failure-handling receipt, and a `PASS / FAIL / NOT RUN / N/A` check table; non-web matrix/CWV marked `N/A` with reason.

## Procedure

1. **Frame the decision or takeaway:** name the one audience takeaway, decision requested, decider, owner, deadline, and one ask. When no approval or funding decision exists (keynote, solo, or alignment-only deck), mark decision/ask items `N/A` with a reason.
2. **Storyboard before polish:** write the narrative spine (`problem → mechanism → benefit → proof → low-friction ask`), then fill one row per slide in the deck plan: slide job, takeaway title written as a conclusion, real copy/numbers, visual/data, proof receipt or `ASSUMED`, speaker note. Remove slides that do not serve the spine; split any slide with two competing ideas.
3. **Pick the arc (heuristic):** use the deck-type table below as a starting hypothesis; override length and arc with audience, decision context, and evidence. Add an objection slide for decision decks (top three objections in the decider's words, proof receipt, named owner).
4. **Draft real copy and data slides:** apply the slide and data-slide rules below; replace bullet walls with a claim, a visual, and a few supporting lines; use supplied numbers with source notes and honest scales; no lorem/slop words or invented proof.
5. **Design on tokens:** apply the layout patterns and grid/token system; one flex system per project, readable type (default heuristic ≥24pt body / ≥44pt headings, overridden by venue evidence but never faint gray on projectors), ≤2 families, ≤3 core colours plus semantic roles, one accent for the point that matters.
6. **Make it accessible:** real slide titles and reading order, alt text for meaningful charts/images, captions for embedded media, no colour-only meaning, reduced-motion/static alternative for animated builds, and export/presentation notes.
7. **Preflight and plan failure handling:** run §7 in the actual venue or matching remote setup — fonts/licensed fallback stack, embedded/local media, aspect/projection check, animation static end state, keyboard/clicker navigation, tested offline PDF/image backup plus speaker-notes export on a second device, and a plain fallback path for font/media/interactive failure.
8. **Gate and deliver:** complete `Mode-specific checks` with `PASS / FAIL / NOT RUN / N/A` and evidence labels; deliver the deck plan, export, backup, preflight receipt, and open gaps routed to the next mode.

## 2. Decision-first deck mechanics

1. **Decision requested:** state the one decision in a sentence, with the decider, owner, and deadline on the opening slide or cover note.
2. **The ask:** make one ask — a named approval, funding decision, or specific next step — with options/tradeoffs and cost of inaction.
3. **Pre-wiring:** brief allies and record dissent before the formal meeting; assign a presenter, objection owner, and decision log (decision, owner, date, next check).
4. **Objection slide:** top three objections in the decider's words beside the proof receipt and who answers each.
5. **Evidence:** attach a receipt (measured result, test, baseline, named evidence) to every factual claim; unrun checks `NOT RUN`, unverified claims `ASSUMED`; never invent statistics or quotes.
6. **Value fit:** name design-for-sale versus design-for-use tension; user evidence and accessibility stay non-negotiable.

## 3. Deck structures and emotion arcs (starting heuristics)

| Deck type | Target length | Objective | Emotion arc (starting heuristic) |
|:---|:---|:---|:---|
| **Seed pitch** | 10–12 slides | Early capital raise | Curiosity → Frustration → Hope → Confidence → Trust → Urgency |
| **B2B sales pitch** | 7–10 slides | Close qualified lead | Connection → Pain → Fear of inaction → Relief → Proof → Next steps |
| **Product demo** | 5–8 slides | Feature walkthrough and ROI | Intrigue → Clarity → Tactile delight → Business value → Action |
| **Agency client proposal** | 8–12 slides | Win agency retainer | Empathy → Diagnosis → Strategic vision → Roadmap → ROI |
| **Executive QBR** | 10–15 slides | Stakeholder alignment | Transparency → Momentum → Obstacles → Solution → Growth |
| **Conference keynote** | 15–25 slides | Thought leadership and vision | Inspiration → Challenge old paradigm → New framework → Call to greatness |

**Ten-slide seed pitch blueprint (heuristic):** title/hook; problem with cost of status quo; solution/unfair advantage; market opportunity with bottom-up validation; product/demo steps; traction/velocity; business model/unit economics; competitive moat; team; ask/use of funds with runway and milestones. Layer decision mechanics (§2) onto every arc.

## 4. Slide layout patterns (default heuristics)

- **3-column benefit grid:** three metrics or benefits with short supporting lines; use when parallel claims share equal weight.
- **Contrast / before-after split:** old way versus new way side by side; label both states, avoid colour-only meaning.
- **Hero stat callout:** one large number with one sentence anchor underneath and a source/tag where needed.
- **Claim + visual:** a sentence takeaway title, one focal diagram or screenshot, and at most three supporting lines.
- **Objection + receipt:** objection in the decider's words beside proof and named answerer.

Use these only when they make the argument clearer; replace any layout that hides the takeaway or forces overflow.

## 5. Data slides

- **One takeaway per chart:** title states the insight, not the axis label (for example a sentence about what changed and for whom).
- **Plain chart form:** bar/line/number callout chosen over decoration; no chart junk, 3D, or decorative icons.
- **Direct labels:** label series on or beside the mark; no colour-only legend; pair colour with distinct symbols or stroke patterns for colour-blind safety.
- **Simplified axes and honest scale:** show baseline/axis start; any truncation is labelled and explained; no misleading comparisons.
- **Limited colour:** neutral baseline colour, one accent for the point that matters; text/background contrast measured to WCAG 2.2 AA.
- **Source notes where needed:** show source, period, and method on the slide; unverified figures marked `ASSUMED`; never fabricate numbers.

## 6. Accessibility and export notes

- Use real slide titles and reading order; alt text describes the chart/image and its takeaway for meaningful visuals.
- Captions where media is embedded; no critical information exists only in animation, video, audio, or colour.
- Animated builds have a reduced-motion/static alternative and a static end state; clicker/keyboard advances work without autoplay.
- Fixed-ratio/export artifact marks page-viewport matrix and CWV `N/A` with reason; web-rendered slides follow the 2027 required views and checks.
- Export/pre-sent notes: aspect ratio, export sizes, safe margins, embedded/local media, licensed font notes, speaker-notes export, and file size.

## 7. Presentation preflight and failure handling

Run before delivery and record `PASS / FAIL / NOT RUN` with evidence labels; mark anything not run `NOT RUN` with a reason.

| Failure mode | Preflight check | Failure response |
|:---|:---|:---|
| Font substitution | Embed fonts where allowed or test licensed fallback stack on the venue device; reflow-check every title/body box | Switch to the tested static PDF/image backup; do not restyle live |
| Missing or online-only media | Embed or use local relative assets for images, video, and audio; test offline | Play from the offline backup copy; skip broken media and keep speaking from notes |
| Wrong aspect/resolution or crop | Export the venue aspect (default 16:9) and test on the actual projector/resolution and remote setup; check zoom and safe margins | Open the matching-aspect backup export; never resize text live |
| Video/animation does not play | Test playback, keyboard/clicker advance, and static end state; animation never carries unique proof/text | Use the static end-state slide or PDF backup and continue |
| Interactive build breaks | Test offline and with the venue input device; keep a static backup ready | Switch to the static backup, never debug live |
| Backup unavailable | Export static PDF and/or images plus speaker notes on a second device; open the backup offline before presenting | Do not present until a tested backup exists; `NOT RUN` until verified |

Never present an unverified build; if venue testing was not possible, record the preflight as `NOT RUN` and say so in delivery evidence.

## Mode-specific checks

- [ ] One audience takeaway and decision/ask (or `N/A` with reason) named; decider/owner/deadline and options/cost of inaction recorded.
- [ ] Storyboard approved before polish; one slide job per row; takeaway titles written as conclusions; no bullet walls or slop words.
- [ ] Every factual claim carries a receipt; unverified claims `ASSUMED`, unrun checks `NOT RUN`; no invented statistics or quotes.
- [ ] Data slides pass direct-label, simplified-axis, limited-colour, honest-scale, and source-note rules.
- [ ] WCAG 2.2 AA contrast measured; readable type at presentation distance; alt text/reading order; no colour-only meaning; animation has static alternative; text overflow checked in exported aspect.
- [ ] Preflight and failure plan recorded: fonts/fallback, local media, aspect/projection, animation static state, offline PDF/image backup plus notes tested on a second device; no unverified presentation claimed ready.
- [ ] Fixed-ratio/export artifact marks page-viewport matrix and web CWV `N/A` with reason; web-rendered deck applies the 2027 standard.
- [ ] Evidence uses `PASS / FAIL / NOT RUN / N/A` with evidence labels.

## Routing

- Narrative arc/storyboard, motion-graphics video, or campaign video -> `story`; live dashboard metrics -> `muse-analytics:dashboards`.
- Decks as marketing landing page/web page -> `ui`; wireframe of slide structure -> `wireframe`; copy-only rewrite -> `muse-content`.
- Do not use a deck to fabricate proof; route missing evidence back to the owning team.

## Support refs

Load only the linked sections:

- `visual-foundations.md` §2 Colour, §3 Typography, §5 Layout, §6 Hierarchy, §7 Copy-first, §8 Imagery
- `interface-patterns.md` §5 Data display, §8 Charts, §9 Measurements
- `evidence-protocol.md` §1 Status vocabulary, §2 Baseline/receipts, §3 Checks & receipts
- `decision-adoption.md` §1 Decision and stakeholder map, §3 Reframe gate, §4 Objection and evidence pack, §5 Pre-wire and meeting plan, §6 Adoption and follow-through
- `web-standards-2027.md` §1 Applicability/N/A, §4 Fluid sizing/type, §8 Accessibility, §10 QA/evidence
- `design-critic-2027.md` §5 Findings, §6 Labels
- `templates/decision-brief.md` before high-stakes direction or pitch gates; `templates/deck-plan.md` for the storyboard, slide spec, data rules, checks, and preflight/failure plan; `templates/prompt-library.md` + `scripts/prompt-craft.ts` for AI-assisted copy/structure prompts
