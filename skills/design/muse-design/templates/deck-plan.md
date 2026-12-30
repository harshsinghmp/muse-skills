# Deck plan — narrative storyboard, slide spec, data rules, and presentation preflight

Use for pitch decks, proposals, product demos, case studies, QBRs, and keynote
decks before visual polish. Keep the deck plan at `.agents/decks/<name>-plan.md`;
it separates the narrative job from the slide layout so copy and evidence can be
approved first. Fixed-ratio decks mark the page-viewport matrix and Core Web
Vitals `N/A` with the deck aspect/export size; web-rendered decks also apply the
2027 web standard.

## 1. Intake

| Field | Record | Missing-data label |
|:---|:---|:---|
| Decision requested | One sentence naming the decision, decider, owner, and deadline | `N/A` with reason for keynotes/alignment decks |
| Audience takeaway | One sentence the audience must remember and repeat | `ASSUMED` |
| One ask | Named approval, funding, or next step with options and cost of inaction | `N/A` with reason |
| Proof inventory | Supplied metrics, receipts, baselines, quotes; no invented facts | `NOT SUPPLIED` |
| Format | Aspect ratio, export sizes, venue/projector, live vs remote, time limit | `ASSUMED` |
| Brand constraints | Tokens, fonts, logo lockup, approved patterns, thesis + approval sentence | `NONE` |
| Named presenter and approver | Owner of delivery and approval sentence | `UNKNOWN` |

## 2. Narrative spine (storyboard before polish)

One audience takeaway drives every slide: **problem → mechanism → benefit →
proof → low-friction ask**. Storyboard the slide sequence before visual polish;
each slide has one job and one takeaway title written as a full-sentence
conclusion, not a topic label. Remove any slide that does not advance the spine
or the decision.

| # | Slide job | Takeaway title | Real copy / numbers | Visual or data | Proof receipt or `ASSUMED` | Speaker note |
|:---|:---|:---|:---|:---|:---|:---|
| 1 | Hook / cover | | | | | |
| 2 | Problem | | | | | |
| 3 | Mechanism | | | | | |
| 4 | Benefit | | | | | |
| 5 | Proof | | | | | |
| 6 | Ask / next step | | | | | |

Arc (starting heuristic, overridden by audience and evidence): Seed pitch 10–12
slides; B2B sales 7–10; product demo 5–8; agency proposal 8–12; executive QBR
10–15; conference keynote 15–25. Attach an objection slide for decision decks:
top three objections in the decider's words, proof receipt, and the named person
who answers each.

## 3. Slide rules

- One idea per slide; split the slide when two takeaways compete.
- Scannable in 3 seconds: sentence title, clear hierarchy, one visual focal point.
- Large type with measured contrast at presentation distance: default heuristic
  ≥24pt body / ≥44pt headings, WCAG 2.2 AA (4.5:1 body, 3:1 large text); never
  faint gray text on projectors or colour-only meaning.
- Consistent grid and tokens: ≤3 core colours plus semantic roles, ≤2 type
  families, aligned edges, repeated spacing scale. No one-off layouts.
- Minimal bullet walls: replace lists with a claim, a visual, and at most a few
  supporting lines; cut slop words and vague slogans.
- Real numbers and supplied proof over vague claims; every factual claim carries
  a receipt, and unverified claims are labelled `ASSUMED`.
- No copied generic deck, lorem, or invented logos/quotes; only licensed fonts
  and imagery.

## 4. Data slides

| Rule | Pass evidence |
|:---|:---|
| One clear takeaway per chart | Chart title states the insight, not the axis label |
| Plain chart form | Bar/line/number callout chosen over decoration; no chart junk |
| Direct labels | Series labelled on or beside the mark, not colour-only legends |
| Simplified axes and honest scale | Axis start/baseline shown; truncation explained and labelled |
| Limited colour | Neutral baseline, one accent for the point that matters; symbols/solids differ for colour-blind safety |
| Source notes where needed | Source, period, and method note on the slide; unverified figures marked `ASSUMED` |

## 5. Accessibility and export notes

- Use real slide titles and reading order; alt text for meaningful charts and
  images; captions where media is embedded.
- Provide a reduced-motion/static alternative for animated builds; no critical
  information exists only inside animation, video, or colour.
- Fixed-ratio/export artifact marks page-viewport matrix and CWV `N/A` with
  reason (record aspect/export size). Web-rendered slides apply responsive and
  accessibility checks at the required views.
- Export/pre-sent notes: aspect ratio, export sizes, safe margins, font licences,
  embedded media, speaker-note export, and file size.

## 6. Checks and receipts

| Check | Method | Status vocabulary | Evidence label |
|:---|:---|:---|:---|
| Narrative spine and slide jobs | Read the storyboard cold; every slide names its one job | `PASS / FAIL` | Reviewed |
| 3-second scan and hierarchy | Reviewer reads each slide title and focal point at thumbnail size | `PASS / FAIL / NOT RUN` | Verified or Not tested |
| Text/background contrast | Measure every default pair to WCAG 2.2 AA | `PASS / FAIL / NOT RUN` | Measured |
| Text overflow / clipping | Check each slide in exported aspect at presentation and thumbnail sizes | `PASS / FAIL / NOT RUN` | Verified or Not tested |
| Data-slide rules | Takeaway title, direct labels, honest scale, source note, colour-blind check | `PASS / FAIL` | Reviewed |
| Accessibility | Titles/reading order, alt text, no colour-only meaning, static alternative for animation | `PASS / FAIL / NOT RUN` | Verified or Not tested |
| Claims and proof | Every factual claim has a receipt or `ASSUMED`; no fabricated numbers/quotes | `PASS / FAIL` | Reviewed |
| Page matrix / CWV | Non-web deck: `N/A` with reason; web-rendered deck: run the 2027 QA matrix | `PASS / FAIL / NOT RUN / N/A` | With reason |

## 7. Deck preflight and presentation failure handling

Complete the preflight in the actual presentation venue or a matching remote
setup; mark anything not run `NOT RUN` with a reason.

- **Fonts:** embed fonts where the format allows or use a licensed fallback stack
  and test substitution; reflow-check every title and body box after substitution.
- **Media:** embed or use local relative assets for images, video, and audio; do
  not depend on venue internet or auto-playing online content.
- **Aspect and resolution:** export the venue aspect (default 16:9) and test on
  the actual projector/resolution; check projection zoom, crop, and safe margins.
- **Animation:** animations have a static end state; clicker/keyboard advances
  work without autoplay; animation never carries unique proof or text.
- **Offline backup:** export a static PDF and/or image backup plus speaker notes
  on a second device before the presentation; verify the backup opens offline.
- **Failure plan:** if a font substitutes, a media file fails, a video does not
  play, or an interactive build breaks, switch to the static backup and continue
  with the speaker notes. Never debug live; never present an unverified build.
- **Delivery evidence:** record preflight date/device, export paths, fallback
  path, and `PASS / FAIL / NOT RUN` for each row above.

## 8. Honesty checklist

- [ ] One audience takeaway and one ask (or `N/A`) recorded; decision decider/owner/deadline named.
- [ ] Storyboard sequence approved before visual polish; every slide has one job.
- [ ] Real copy and numbers; claims carry receipts or `ASSUMED`; no lorem, slop, or invented proof.
- [ ] Data slides follow direct-label, simplified-axis, limited-colour, honest-scale, source-note rules.
- [ ] Contrast measured; overflow checked; alt text/reading order; no colour-only meaning; static alternative for animation.
- [ ] Preflight and failure plan recorded; static backup tested offline; unrun checks `NOT RUN` with reasons.
