# objection — Honest objection-handling handbook.

## Scope

- The buyer and the purchase context.
- Real objections from win/loss, sales calls, competitor teardowns, reviews.
- Where each objection shows up in the funnel.

## Deliverable

An objection handbook: per objection — the buyer's real concern, an honest answer (no dodging), a proof point, and a graceful pivot if the deal genuinely does not fit.

## Procedure

1. Collect objections from real buyer language (calls, win/loss, reviews), not invented friction.
2. Group and rank them: frequency × deal impact decides the top objections to cover.
3. For each: state the buyer's real underlying concern (price, risk, switching cost, trust, competitor).
4. Answer honestly — "we're different" with no reason is not an answer.
5. Attach one verifiable proof point per objection.
6. Add a disqualify signal: when this objection is real, say no gracefully and save both sides' time.

## Quality gate

- [ ] Objections sourced from real buyer language.
- [ ] Each maps to an underlying concern, not a surface excuse.
- [ ] Answers are honest with a verifiable proof point.
- [ ] Disqualify signals present, not forced-fit answers.

## Routing

- Pricing objections → `growth` (pricing mode).
- Competitor objections → `growth` (competitor mode) / `research`.
- Cold reply classification, objection logging, and cadence stop rules → `growth:cold`.
- Pricing packaging → `growth:pricing`; technical proof/security sheet → `research` / `webdev`.

## Technical-sales stall counters (adapt to the buyer's real language)

| Objection | Underlying concern | Honest counter frame |
| :--- | :--- | :--- |
| "We can build this ourselves in a weekend." | Ongoing maintenance and edge-case burden | "You could prototype it in a weekend. Most teams switch when senior engineers spend ~15 hours/month on upstream API breaks and edge cases instead of core product. What is your team's current backlog priority?" |
| "Let me think about it / send me an email." | Pain not urgent enough, or evaluation path unclear | "Usually that means either it isn't top-3 right now or something didn't fit. Which is it for your team?" Then agree on a concrete trigger/date or disqualify. |
| "Isn't this just an AI wrapper?" | Fear of model upgrades making it obsolete | Show the defensible layer: workflow state/system of record, proprietary data/evals, deterministic guardrails, integration depth — not prompt wording. |
| "Your price is too high." | Price not tied to quantified value/risk | Ask "compared to what benchmark?" Then show the math for hours saved, risk reduced, or engineering capacity bought back; do not discount before establishing value. |

## Sources

Reference URLs provided for this mode are listed here. When a cited source conflicts with a default above, the source wins — record the override and why.