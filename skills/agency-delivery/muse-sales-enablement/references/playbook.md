# playbook — Sales playbook: how reps win consistently.

## Scope

- The buyer, stages, and the offers/demos the team sells.
- Real deal history (win/loss, calls, objections).
- Team size and rep experience.

## Deliverable

A playbook: the sale stages, per-stage scripts and asks, disqualify rules, pitch paths by buyer type, and objection callouts — so every rep sells the same honest story.

## Procedure

1. Map the sale: stages from first contact to close, with the ask at each.
2. Capture real deal history: what wins, what stalls, what disqualifies — from win/loss, not guesswork.
3. Write per-stage scripts: opening, discovery, demo ask, close attempt.
4. Define disqualify rules (budget, fit, timing) so reps stop chasing bad deals.
5. Build pitch paths by buyer type (champion vs economic buyer vs technical).
6. Cross-link the objection handbook and demo so the playbook is one system.
7. Attach an ROI calculator spec (source: `coreyhaines31/marketingskills` `sales-enablement` ROI calc, G3 parked-NEW): inputs (current cost, volume, time lost) → calcs (payback months, 1-yr gain) → outputs (one-line number + persona-adjusted table); 3 implementation options — back-of-napkin (rep-led), spreadsheet (prospect-filled), interactive (web). Numbers directional, labeled with source.
8. Retrieve case briefs by tag (industry × pain × buyer type) from `ops/references/product-marketing-template.md` §8 (local copy at `.agents/product-marketing.md`); each brief carries the proof point plus when NOT to use it.
9. Close with a deal-proposal template (terms, options, validity window) — agency proposals/SOWs stay in `ops` proposal/sow modes; this is the rep's deal close sheet, not the agency contract.
10. Keep the voice consistent with positioning and pricing set in `growth`.

## Quality gate

- [ ] Stages with a concrete ask each.
- [ ] Scripts grounded in real win/loss, not invented friction.
- [ ] Disqualify rules explicit.
- [ ] Pitch paths by buyer type present.
- [ ] Consistent with `growth` positioning/pricing and the other enablement assets.

## Routing

- Deal-stage changes → `ops` (milestone).
- Positioning/pricing inputs → `growth`.
- Cold outreach, list, follow-up, and handover packet → `growth:cold`.
- Customer discovery interviews → `research:user-research`.
- Contract/SOW and post-sale onboarding → `ops:sow` / `ops:onboarding`.

## Founder-led technical sales blueprint

1. **30-minute call:** 0–10 diagnostic discovery (current state, breaking point, who else feels it; never pitch first) → 10–20 surgical demo of the single stated problem (show the outcome in under 3 minutes, check understanding) → 20–25 commercial qualification (budget process, security/architecture reviewers, rollout path) → 25–30 lock the next calendar step live. Never leave with a vague "send me an email".
2. **Mutual Action Plan (MAP):** send within 2 hours of the call. Default milestones: day 1–3 sandbox/staging setup and API/key integration; day 7 workflow/latency check-in; day 10 security/compliance sign-off; day 14 commercial agreement and production launch.
3. **Founder-to-repeatable motion:** record what actually closes (trigger, buyer, demo path, proof, objection, next step), turn the winning path into the stage scripts and disqualify rules, and hand the first repeatable play to a rep. Route pure call execution here; outbound sourcing/sequencing to `growth:cold`.
4. **Developer-to-buyer (champion enablement):**
   - Map the triad: **Champion** (engineer/architect with daily pain, usually no budget), **Economic Buyer** (VP/Director/CTO who owns budget, velocity, risk, uptime), **Blocker** (InfoSec/legal/procurement).
   - Protect the champion's political capital: never ask them to "sell" for you; give them a one-page executive business case, a security/InfoSec fact sheet, a TCO calculator, and a copy-paste procurement/PO email they can send to their manager.
   - **Build-vs-buy TCO:** initial internal build 3–6 months (~$150k+ salary allocation), ongoing maintenance ~20% engineering overhead/year (upgrades, security patches, upstream API breaks, on-call, docs), plus opportunity cost of engineering hours diverted from revenue work. Frame the purchase as buying back engineering capacity, not as an expense.
   - Procurement note template: subject "Proposal to standardize on [Product] for [Team Function]"; state the problem, measured change (X → Y, hours saved/week), required tier/governance (SSO, audit logs, SLA), price, attached business/security sheet, and ask to add it to next week's procurement cycle.
   - Once the champion opens the internal thread, offer a joint 20-minute call with the economic buyer to answer architecture/security questions; route contract and onboarding to `ops`.
5. **Founder-sales quality gate:** diagnostic before UI; demo customized to the stated bottleneck; next step booked live; price stated clearly without unprompted discounting; MAP sent within 2 hours; champion packet contains hard hours/risk/dollar metrics and compliance boundaries.

## Sources

Reference URLs provided for this mode are listed here. When a cited source conflicts with a default above, the source wins — record the override and why.