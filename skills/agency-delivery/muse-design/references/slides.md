# 📊 design:slides — Presentation Decks, Slide Layouts & Narrative Pitch Structures

Playbook for decision-ready pitch decks, client proposals, product demos, case studies, and QBRs, with deck arcs and visual layouts presented as starting heuristics that evidence can override.

## Critical rules

- Start from the decision requested, decider, deadline, and one ask; arcs/layouts/lengths are heuristic defaults overridden by audience and evidence.
- Every factual claim needs a receipt; never invent metrics, quotes, or proof; mark unverified `ASSUMED`.
- One idea per slide, scannable in 3 seconds; WCAG 2.2 AA contrast measured, alt text/reading order, reduced-motion alternative.
- Fixed-ratio decks mark page-viewport matrix/CWV `N/A` with reason; web-rendered decks follow the 2027 responsive/accessibility standard.
- Evidence labels and `PASS / FAIL / NOT RUN / N/A` are mandatory; no unverified claim of accessibility.

---

## Intake
- Building investor pitch decks (Seed, Series A), sales presentations, keynote slide decks, product demos, quarterly business reviews (QBRs), and conference presentations.
- Enriching `design:story` with executive presentation design patterns.
- **Applicability:** decks are fixed-ratio presentation artifacts, so the page-viewport matrix and web Core Web Vitals are `N/A` with a reason (record the deck aspect/export size). Apply WCAG 2.2 AA contrast, legible type, alt text/reading order, and reduced-motion rules; if slides are delivered as a web-rendered/interactive deck, apply the relevant 2027 responsive/accessibility rules and required views.

---

## Deliverable

Decision-first deck outline or export (fixed ratio, one takeaway per slide), with evidence receipts on factual claims, an applicable objection/decision log, and `PASS / FAIL / NOT RUN / N/A` check table; non-web matrix/CWV marked `N/A` with reason.

## Procedure

Run the mechanics, structures, blueprint, layouts, and delivery heuristics below in order, keeping decision, audience, and evidence above heuristic defaults.

## 2. Decision-First Deck Mechanics
1. **Decision requested**: state the one decision in a sentence, with the decider, owner, and deadline on the opening slide or in the cover note.
2. **The ask**: make one ask — a named approval, a funding decision, or a specific next step — with options/tradeoffs and the cost of inaction.
3. **Pre-wiring**: brief allies and record dissent before the formal meeting; assign a presenter, an objection owner, and a decision log (decision, owner, date, next check).
4. **Objection slide**: put the top three objections in the decider's words beside the proof receipt and who answers each.
5. **Evidence**: attach a receipt (measured result, test, baseline, or named evidence) to every factual claim; mark an unrun check `NOT RUN` and an unverified claim `ASSUMED`; never invent statistics or quotes.
6. **Value fit**: name design-for-sale versus design-for-use tension; user evidence and accessibility stay non-negotiable.

When no approval or funding decision exists (keynote, solo, or alignment-only deck), mark items 1-4 `N/A` with a reason and keep 5-6.

---

## 3. Deck Structures & Emotion Arcs (Heuristic Defaults)

Treat target lengths and arcs as starting hypotheses, not proven rules; audience, decision context, and evidence override them.

| Deck Type | Target Length | Objective | Emotion Arc (starting heuristic) |
|:---|:---|:---|:---|
| **Seed Pitch** | 10–12 slides | Early capital raise | Curiosity ➔ Frustration ➔ Hope ➔ Confidence ➔ Trust ➔ Urgency |
| **B2B Sales Pitch** | 7–10 slides | Close qualified lead | Connection ➔ Pain ➔ Fear of Inaction ➔ Relief ➔ Proof ➔ Next Steps |
| **Product Demo** | 5–8 slides | Feature walkthrough & ROI | Intrigue ➔ Clarity ➔ Tactile Delight ➔ Business Value ➔ Action |
| **Agency Client Proposal**| 8–12 slides | Win agency retainer | Empathy ➔ Diagnosis ➔ Strategic Vision ➔ Roadmap ➔ ROI |
| **Executive QBR** | 10–15 slides | Stakeholder alignment | Transparency ➔ Momentum ➔ Obstacles ➔ Solution ➔ Growth |
| **Conference Keynote** | 15–25 slides | Thought leadership & vision | Inspiration ➔ Challenge Old Paradigm ➔ New Framework ➔ Call to Greatness |

---

## 4. The 10-Slide Seed Pitch Blueprint (Starting Heuristic)

1. **Title / Hook**: One-sentence company categorization + punchy mission.
2. **The Problem**: Concrete, visceral pain experienced by a specific persona today (cost of status quo).
3. **The Solution**: Your product's unfair advantage or 10x breakthrough (visual hero shot).
4. **Market Opportunity**: TAM, SAM, SOM with bottom-up validation (not generic $100B hand-waving).
5. **Product & Demo**: 3 core workflow steps with screenshot annotations.
6. **Traction & Velocity**: MoM revenue/user growth curve, retention cohorts, or waitlist velocity.
7. **Business Model**: Unit economics, pricing tiers, CAC/LTV, distribution flywheel.
8. **Competitive Moat**: 2x2 matrix or comparison table focusing on your proprietary wedge.
9. **Team**: Founders' unfair domain insights, previous exits, or technical pedigree.
10. **The Ask / Use of Funds**: Exact round size, runway duration (18–24 mo), and concrete milestones to Series A.

Layer §2 onto every arc above: name the decision requested, put the top three objections and who answers them on one slide, and keep a decision log.

---

## 5. Visual Layout Patterns (Default Heuristics)

Use these as defaults when they make the argument clearer; replace them when audience evidence or brand direction calls for another layout.

### A. The 3-Column Benefit Grid
```
+------------------+------------------+------------------+
|      Metric      |      Metric      |      Metric      |
|       +184%      |       3.2x       |       < 50ms     |
|   Organic Reach  |   Conversion Lift|   Response Time  |
|                  |                  |                  |
| Short paragraph  | Short paragraph  | Short paragraph  |
| explaining why   | explaining why   | explaining why   |
+------------------+------------------+------------------+
```

### B. The Contrast / Before-After Split
- **Left 50% (The Old Painful Way)**: Muted gray/red tones, fragmented icons, complex chaos, manual toil.
- **Right 50% (The New Automated Way)**: High-contrast brand accent, unified clean workflow, automated intelligence.

### C. The Hero Stat Callout
- Massive 72pt+ number in primary accent color.
- Single crisp sentence anchor underneath.
- Secondary supporting customer quote or data source tag.

---

## 6. Slide Delivery Default Heuristics (supporting detail)
Treat these as defaults; override when audience evidence or decision context calls for it.
1. **One Idea Per Slide**: If a slide needs more than one major takeaway, split it into two slides.
2. **Scannable in 3 Seconds**: The title should state the conclusion, not the topic (e.g. *"Revenue grew 4.2x QoQ across EMEA"* instead of *"Regional Revenue Overview"*).
3. **Typography Contrast**: Default heuristic minimums of 24pt for body text and 44pt for headings; override with evidence, but never use unreadable faint gray text on projectors. Measure text/background pairs to WCAG 2.2 AA (4.5:1 body, 3:1 large) and never rely on colour alone.
4. **Accessible Delivery**: use real slide titles/reading order, alt text for charts/images, captions where media is embedded, and a reduced-motion/static alternative for animated builds. Record `PASS / FAIL / NOT RUN / N/A` with evidence labels; non-web matrix/CWV checks stay `N/A` with reason.

## Mode-specific checks

- One decision/takeaway named on the opening slide/cover note; one ask with options and cost of inaction.
- Every factual claim carries a receipt; unverified claims `ASSUMED`, unrun checks `NOT RUN`; no invented statistics/quotes.
- Defend the design with audience-aware storytelling; frame the ask for stakeholders (decider, objection owner, decision log).
- WCAG 2.2 AA contrast measured; one idea per slide; readable type; alt text/reading order; reduced-motion static alternative when animated.
- Fixed-ratio/export artifact marks page-viewport matrix and web CWV `N/A` with reason; web-rendered deck applies the 2027 standard.

## Routing

- Narrative arc/storyboard or campaign video -> `story`; live dashboard metrics -> `muse-analytics:dashboards`.
- Decks as marketing landing page/web page -> `ui`; copy-only rewrite -> `muse-content`.
- Do not use a deck to fabricate proof; route missing evidence back to the owning team.

## Support refs

Load only the linked sections:

- `visual-foundations.md` §3 Typography, §5 Layout, §7 Copy-first
- `interface-patterns.md` §8 Charts, §9 Measurements
- `evidence-protocol.md` §1 Status vocabulary, §2 Baseline/receipts
- `decision-adoption.md` §1 Decision and stakeholder map, §3 Reframe gate, §4 Objection and evidence pack, §5 Pre-wire and meeting plan, §6 Adoption and follow-through
- `web-standards-2027.md` §1 Applicability/N/A, §4 Fluid sizing/type, §8 Accessibility, §10 QA/evidence
- `design-critic-2027.md` §5 Findings, §6 Labels
- `templates/decision-brief.md` before high-stakes direction or pitch gates
