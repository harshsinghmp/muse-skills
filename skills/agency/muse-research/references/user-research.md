# user-research — Method-matched user research on a client's product.

## Scope

- The decision the research serves (fix, validate, prioritize, name, segment).
- The product/audience and the gap that triggered it.
- Constraints: budget, timeline, access to users, NDA.
- Default stack: screener + calls/notes via any meeting/note tool; surveys via a free form tool; synthesis in a shared doc. Solo operator: same, one practitioner owns the study end-to-end.

## Method selection

Match the method to the goal — never default to interviews:

| Question | Method |
|:---|:---|
| Exploratory ("what should we build / how do they think") | Generative interviews, diary study |
| Evaluative ("does this flow work") | Usability test, task-based think-aloud |
| Validation ("did the change help") | Survey, A/B readout (route to analytics for the A/B harness) |
| Segmentation ("who are the clusters") | JTBD-interviews + clustering |

For JTBD, decompose progress, not features: for each job capture the before→after state, separate functional / emotional / social layers, the hiring trigger, the competing alternatives (including status quo and workarounds), and success criteria in the customer's words — the job's urgency, not the feature list, drives priority.

When you hold bulk raw material (interview/sales-call transcripts, support tickets, reviews, surveys) rather than moderation notes, run a raw-corpus synthesis pass first: extract pains, triggers, desired outcomes, customer language, objections, and alternatives considered, then cluster across the corpus before designing the method — insights from one transcript are anecdotes until they recur.

State your sample and saturation plan up front. Use the shared `sample-size` script (scripts/sample-size.ts) for quantitative power/sample sizing; for qualitative, target saturation (code until new interviews stop adding themes), and say your stopping rule.

## Gather

1. Recruit a representative sample from real or proxy users of the client's product.
2. Run the chosen method with a written guide; one decision per interview.
3. Capture verbatim + the participant's own words for what they did and why (not the moderator's paraphrase).

## Synthesize

1. Code observations into themes.
2. Gate each insight on recurrence: a theme is an insight only if it recurs across independent participants; a single quote is an anecdote, not a finding.
3. Produce: findings (with participant-count per theme), user needs/pain points, and prioritized recommendations tied to the stated decision.

## Quality gate

- [ ] Decision stated and served.
- [ ] Method matches the question.
- [ ] Sample/saturation plan stated before running.
- [ ] Insights gated on cross-participant recurrence.
- [ ] Quotations verbatim; claims cited to participants or sources.
- [ ] Recommendations prioritized and linked to the decision.

## Routing

- Larger quant read-outs → `analytics` (cro/experimentation harness).
- Personas/journeys turned into content → `content`.
- Findings logged → `evidence-ledger`.
- Cold prospect list scoring/sequencing → `growth:cold`.
- Sales demo/playbook/objection execution → `sales-enablement`.
- Positioning narrative from validated findings → `growth:positioning`.

## Technical Advisory Board (TAB) discovery frame

1. **Invitation:** frame as architecture research, never as a demo or sales call: *"We're doing architecture research on how engineering teams handle [specific bottleneck] in [stack]. Not selling — looking for 20 minutes of technical advice on how your team tackles this."* Recruit at least 5 unaffiliated practitioners; never friends or colleagues.
2. **20-minute, 4-phase script:** (a) current reality and past behavior, 7 min — walk through the last time the failure happened and what they touched, only past 6 months; (b) status quo and breaking point, 5 min — what they use instead, why it sticks, what would make them abandon it; (c) pain and budget precedent, 5 min — active search/sprints spent, whose budget a solution comes from; (d) network expansion and referrals, 3 min — who else deals with this exact problem.
3. **Filter polite fiction from validation:** discard "sounds cool", "I'd use that", "add AI"; keep past actions — built a script, spent budget, paid for a broken tool, asked to test on staging today.
4. **Update ground truth:** tag verified points `[validated]` with citation notes in `.agents/context/product.md`, remove/refine invalidated assumptions, log evidence in `evidence-ledger`, and define an explicit **Anti-ICP** (who is not a fit and gets a "no").
5. **Quality gate:** ≥5 unaffiliated interviews, findings grounded in past actions, verbatim language captured, ground truth updated, anti-ICP stated.

## Sources

Reference URLs provided for this mode are listed here. When a cited source conflicts with a default above, the source wins — record the override and why.