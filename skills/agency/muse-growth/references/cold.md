# cold — Cold outreach: one playbook from target list to booked conversation.

> **Scope:** the single integrated playbook for growing a customer base through cold outreach: prospecting, list building and lead scoring, cold email and LinkedIn copy, follow-up sequences, deliverability and sending operations, reply handling, sales handover, and cold-outreach experiments. Generic craft stays in its owning skill and is referenced here at the step where it applies — this mode owns the sequence, the list, the cadence, and the decision loop.

## Intake

- Ground truth: read `./.agents/context/product.md`, `./.agents/context/roadmap.md`, and the ICP/JTBD capture in `.agents/product-marketing.md` (or `muse-ops:product-marketing-template` §§2–5) before touching an account.
- Offer, segment, and outbound goal (replies, meetings, pipeline) — default: infer the segment from the offer, state it inline, and proceed.
- List or source material and current lifecycle stage — default: build a fresh segment list from the ICP.
- Sending identity, domains, and warm-up state — default: assume a separate cold domain with no warm-up; cap at 30 sends/day/inbox and flag the risk.
- Sales owner / handover destination — default: unassigned sales queue, packet as a markdown file plus CRM record where available.
- Default stack: CRM/contact table for the pipeline; any sender with SPF/DKIM/DMARC; plain-text email with one link; manual LinkedIn actions.

## Deliverable

One cold-outreach operating plan: a segment-specific verified list with scoring, the chosen motion and offer, the email/LinkedIn sequence and variants, consent/compliance and suppression ledger, sending caps and warm-up schedule, reply-handling rules, sales-handover packet, and an experiment readout with keep/extend/kill decisions.

## Procedure

### 1. Lock the segment and motion first

1. Write the ICP in one paragraph: firmographics, buyer roles, trigger, disqualifiers, and the wedge. Run or refresh `muse-growth:positioning` and `muse-growth:competitor` if positioning or the competitive gap is unresolved; do not invent a list before the ICP exists.
2. Choose exactly one prospecting motion and size the segment for that motion:
   - **SaaS** — sell software/digital services to SaaS and digital businesses; qualifiers include tech stack, stack changes, funding, headcount growth, hiring for the buyer role, product velocity, and DIY/free-tier usage.
   - **B2B** — sell services or software to established companies; qualifiers include firmographics, buying committee, incumbent vendor, budget cycle, and trigger events.
   - **Local SMB** — sell to local businesses; qualifiers include trade, service area, reviews, website maturity, booking/contact path, and owner-operator reachability.
   - **Demand-signal** — find first customers from public pain signals; default to a smaller cohort and ship an evidence report with the list, not a volume list.
3. Segment first: one list per segment or signal. Do not mix a SaaS trigger list with a local SMB walk list; mixed segments depress replies by roughly 3×. Capture cohort size: about 80 accounts per cohort (about 100 for Local SMB).
4. Oversource candidates 2–3× the target cohort and stage them in a rolling sprint: **Live** (in sequence now), **Staged** (verified, ready to refill), **On deck** (researching). Refill Live from Staged before adding a new segment.
5. For a net-new account search, write the query as **Trait–Activity–Qualifier** (company kind, timing/activity layer, must-haves) and check existing coverage before redeploying a search. For enterprise accounts, attribute a signal to the owning team, not just the company.

### 2. Research, score, and build the list

1. **Motions completed here, generic research elsewhere.** Company/person research and market context follow `muse-research:entity-dossier` and `muse-research:market-pulse`; attach the result to the account. Use `muse-gtm` only if the account also needs tag/measurement context. Enrich accounts before people; fill only missing fields; group the final sheet per account.
2. Build the lead sheet with row-level provenance: source URL + date, a verbatim ≥3-word `signal_quote` with `signal_url` and `signal_date`, persona, wave, and source fields. Never bulk-scrape LinkedIn, bypass access controls, use breached data, or target sensitive traits; use public business contacts, or define audiences in Sales Navigator and pull from licensed data sources.
3. Qualify with the **Gooseworks 4-Tier Fit-Intent Matrix** and rank within the segment:

   | Tier | Fit / Intent | Action and SLA |
   | :--- | :--- | :--- |
   | **Tier 1** | High Fit + High Intent | Immediate multi-channel outreach, <4h SLA; bespoke teardown/video/executive memo, named owner. |
   | **Tier 2** | High Fit + Low Intent | Programmatic warm-up; trigger monitoring, retargeting, peer case studies; no hard pitch yet. |
   | **Tier 3** | Low Fit + High Intent | Self-service and automated qualification; protect sales time. |
   | **Tier 4** | Low Fit + Low Intent | Suppress or purge; zero outbound spend. |

4. **Signal ladders and real-world intent harvesters.** Rank signals by distance from the product and past customers: your own product usage or signup from a company domain → past champions changing jobs → high-intent public signals → adjacent triggers. Harvest intent from:
   - **Hiring / Job Posting Deltas** — new roles (e.g. Head of Security, Founding AI Engineer, VP Sales) signal unlocked budget and mandate changes before launches.
   - **Tech Stack & Infrastructure Shifts** — DNS records, job requirements, or API client telemetry showing migrations away from legacy tools.
   - **Capital & Corporate Events** — funding rounds, PE acquisitions, or executive appointments triggering a 90-day vendor-evaluation window.
   A strong signal outside the ICP is still a skip; a great-fit account with no signal can still receive a well-aimed message about its situation.
5. **Fit and intent scoring.** Score every lead on fit (ICP match, firmographic/technographic compatibility, buying-committee access) plus intent (trigger recency, engagement, pain evidence). Use weighted scores (pain 25%, fit 25%, timing 20%, reachability 15%, evidence 15% for demand-signal scoring), mark missing fields NULL or capped and flag the data gap, and never inflate a score on assumption. Tiebreak level scores with closeness to the positioning differentiator.
6. **TAM/SAM/SOM and prioritization.** Size TAM/SAM/SOM both top-down (addressable population × ICP reach) and bottoms-up (segment counts × average deal value × capture rate); state the arithmetic, date it, and reconcile divergence before using a number. Detailed market sizing and research briefs route to `muse-research:market-pulse` and `muse-growth:competitor`; competitive battlecards and positioning statements route to `muse-growth:competitor` / `muse-growth:positioning`.
7. **List hygiene and verification.** Deduplicate on normalized domain + name; drop role-based addresses unless ICP-justified; verify emails immediately before upload and re-verify anything older than 7 days; use a provider waterfall and bake-off rather than trusting one verifier. Catch-all domains get one deeper pass, then drop unless the account opted in. Spot-check 10% of enriched rows, mark enrichment mismatches, quarantine unverified rows, and keep hard bounces under 2% (under 1% best).
8. **Suppression ledger.** Maintain one shared ledger across every lane and channel: bounced and unsubscribed contacts are permanent; same-lane cooldown 90 days and cross-lane cooldown 60 days after a sequence; write the `staged` state back to the source. Never re-add a suppressed contact through another upload.
9. **Compliance gate.** Record a lawful basis and consent posture per row. Default cold-email country gates: exclude Germany, Italy, and Austria unless the specific legal basis is documented; exclude UK sole traders and partnerships without consent; respect CASL (Canada) and the Australian Spam Act consent/identification requirements, GDPR/UK PECR, CAN-SPAM opt-out and postal-address rules, and any stricter local rule. When the legal question is material, route to `muse-ops:legal`; do not guess.
10. **Source and list output.** Ship the verified CSV plus a hygiene report (counts in, duplicates dropped, role addresses removed, unverified quarantined, enriched, suppressed) and the top-priority accounts with the reason each is in-tier.

### 3. Craft the offer and the first touch

1. **Offer and proof.** Use `muse-growth:positioning` for the value proposition and `muse-growth:pricing` if offer economics are unresolved. Choose one buyer-relevant proof point. Write copy in the buyer's language; route pure copy editing and de-slopping to `muse-content:copy` and `muse-content:humanize`. The cold mode owns the sequence logic, personalization inputs, and testing.
2. **Personalization.** Open with a real, verifiable observation about the account or person and connect it to the problem: a verbatim ≥3-word signal/phrase, a page they published, an actual event, or a concrete issue. Never invent a compliment, a fake research claim, or a shared trait. Personalization is relevance, not flattery.
3. **Email rules.** Target 35–50 words and treat 75 words as a hard cap. The first 20 words must carry the reason for the email (AI-summary-first): who it is for and why now. One idea, one low-friction interest CTA (e.g. "worth a look?", "want me to send the teardown?"). No hard-close ask in the first touch.
4. **Subject lines.** 3–7 words, lowercase, concrete to the segment or signal, no clickbait. Test a name-vs-topic or signal-vs-question angle rather than opening with a generic pitch. Ban fake `Re:`/`Fwd:`, "Quick question", emojis, Title Case pitches, exclamation marks, and generic "just following up" questions. Run a spam-word/syntax lint and keep spintax variants syntactically clean.
5. **Frameworks and variants.** Draft the first touch with one clear frame per variant: problem-led, signal-led, proof-led, or teardown/value-first. Keep the control and one challenger per experiment; route long-form copy and landing-page follow-up assets to `muse-content:copy`.
6. **Step-1 experiment slots.** Use one slot at a time so the readout attributes the lift:
   - **V1 control:** problem → default outcome → interest CTA.
   - **V2 signal opener:** verbatim signal → soft done-for-you offer → "want me to send it?"
   - **V3 proof point:** specific proof → call outcome → two proposed times.
   - **V4 brevity:** two lines → reply menu ("1) ... 2) ... 3) ...").
   Test subject line and opener together only when the variant count permits; otherwise isolate the variable.

### 4. Sequence, cadence, and multichannel

1. **Email cadence.** Default to a 2–3 email sequence, not a long drip: Step 1 earns about 74% of replies, Step 2 about 20%, and optional Step 3 about 3.4%. Default spacing: day 1 → day ~4 → day ~9–10 (or day 0 → 3 → 8 for a three-touch variant). Send Tuesday–Thursday, 9–11am or 1–3pm in the recipient's local time zone unless the audience data says otherwise.
2. Follow-ups must add new value or a fresh angle; never send a bare bump. Every sequence ends in a polite breakup that invites a no, closes the loop, and records the revisit date. Keep each campaign tied to one source/signal so performance is attributable.
3. **Sending operations and deliverability.** Use a separate cold secondary domain, warm it for 3–4 weeks, and keep 30 sends/day per inbox as the cold cap (ramp only after clean replies and no spam flags). Plain-text first touch, one link maximum, no attachments; keep SPF, DKIM, and DMARC verified and monitor placement, bounce, and complaint rates. Technical domain authentication, mailbox setup, and deliverability monitoring are owned by `muse-crm:deliverability`; contact/suppression records are owned by `muse-crm:contacts`; follow that playbook before the first send and weekly after.
4. **Capacity and refills.** Before launch calculate inbox capacity against lead counts and daily new-lead flow; check for leads stuck in the sender's pending-verification state, refill running campaigns from Staged, and run a daily plumbing check (domain, inbox assignment, sending tool, campaign status, bounce/complaint alerts). Brand separation: never send cold mail from the primary product domain or mix brands in one inbox.
5. **Multichannel tiers.** Reserve multichannel for Tier 1/2 accounts where a second touch is signal-led and personal:
   - **Tier 1 — high-touch:** 21-day cadence combining email, a manual LinkedIn touch, and one relevant phone/voice or value asset; keep every touch additive.
   - **Tier 2 — warm programmatic:** email sequence + trigger-based follow-up and retargeting/peer proof; no aggressive call cadence.
   - **Tier 3 / 4:** automated qualification or suppress; do not spend rep time.
6. **LinkedIn rules.** Manual only — no connection-message automation or scraping. Define audiences in Sales Navigator, pull contact data from licensed sources, keep connection notes short and reference a real signal, and move to email only when there is a legitimate business contact. One sequence per channel; stop all channels as soon as the person replies or objects.
7. **Investor-outreach variant.** When the goal is fundraising rather than sales, use a forwardable blurb under 100 words (why this investor, what the company does, why now, one proof point, one ask) so a connector can forward it without rewriting. Cadence: day 0 initial → day 4–5 follow-up with one new data point → day 10–12 final close, then stop. Warm-intro asks route through the same reply-handling and suppression rules.

### 5. Reply handling and handover

1. **Classify before replying.** Every response enters one bucket: positive, info request, objection, deferral, referral, wrong person, out-of-office, unsubscribe, or bounce. A numbered reply ("1") counts as positive. Log reply type, positive/not-positive, campaign, variant, step, and signal; stop all channels for that contact immediately.
2. **Positive:** respond fast with the single next step and make it frictionless — two concrete times plus a booking link as fallback. Do not dump a deck onto a positive reply. Confirm the meeting and log it as a booked call.
3. **Info request:** answer the specific question, attach at most one proof point, and ask the next-step question. **Objection:** one relevant proof point and a reframe; use the objection-handling method and battlecard shape in `muse-sales-enablement:objection` for complex pricing, competitor, build-vs-buy, and "think about it" objections. **Deferral:** agree on a concrete trigger/date and set a reminder rather than "circling back". **Referral:** thank them and ask a forwarding-ready intro with a short blurb. **Wrong person:** ask for the right owner and offer to make it easy to forward. **OOO:** note the return date and reschedule within the cadence. **Unsubscribe:** honor instantly across every channel and add to the shared suppression ledger. **Bounce:** mark the address, quarantine it, and do not retry.
4. **Agent vs human.** An agent may classify, draft, schedule, and update the CRM under approval; a human owns pricing concessions, legal/compliance judgment, sensitive account contexts, and anything that changes a commitment. Never let an automated reply invent a commitment or answer as if it were a human without disclosure.
5. **Handover packet.** When a positive reply becomes a real conversation, compile a packet that lets sales run the first call with zero extra research: account summary, every touch with dates, research highlights, score and rationale, the trigger and hypothesis, two discovery questions, the ask, the keeper angle, 2–3 concrete pain points, the key positive fact, things to avoid, and named gaps (what must still be verified). Include the suggested talk track and next step, address it to the sales queue when no owner exists, and log the handoff.
6. **Lifecycle and SLA.** Stage the lead on Subscriber → Lead → MQL → SQL → Opportunity → Customer → Evangelist with entry/exit criteria and an owner. MQL = fit × engagement (neither alone suffices). MQL→SQL SLA: alert → contact within 4 hours → qualify or reject within 48 hours; rejects are recycled with a reason code. Close the loop: call outcomes and lost/stalled reasons return to cold scoring and ICP/message refinement. The sales playbook and call execution live in `muse-sales-enablement:playbook`; contract/onboarding steps route to `muse-ops:sow` / `muse-ops:onboarding`. Full lifecycle pipeline records and CRM automation route to `muse-crm` and `muse-automation`.

### 6. Experiments, readout, and measurement

1. **Experiment design.** Change one variable at a time per step-1 slot (opener, offer/CTA, proof, length, subject angle). Define the primary metric before launch: positive replies and booked calls, not raw opens or raw replies; use positive cost per lead/call (PCPL) for economics. Pre-register the sample window and guardrail metrics (bounce, complaint, unsubscribe).
2. **Sample and readout.** Use the sample-size / power rule before declaring a winner; read out at a pre-agreed date or sample, not mid-week when the first few replies land. Report positives by variant with counts and confidence, and separate signal quality from copy performance. Keep a readout per campaign/variant/step/signal.
3. **Keep / extend / kill.** Keep a variant that beats control on positive replies/calls at the agreed confidence; extend a promising variant only to the pre-agreed sample or one more sprint; kill a variant that fails the primary metric or a guardrail. Record the decision, owner, and next test; archive the readout.
4. **Metrics loop.** After handover, use 5–7 metrics maximum: pipeline coverage (3–4× sales-led, 2–3× PLG), CAC payback (<8 months), Magic Number (>0.75 efficient, >1.0 excellent, <0.5 red flag), NRR (>106% median, >120% best-in-class), TTFV (<15 min self-serve, <1 day sales-led), slippage (<15% weekly), and speed-to-lead (<5 min). Dashboard tiers: board 5–7 monthly, executive 10–12 weekly, operator 15–25 daily, all from system-of-record APIs with a benchmark, target, or trend. Match attribution lookback to sales cycle (90d SMB, 180d mid-market, 365d enterprise); start first-touch pre-revenue, U-shaped at $1–5M, W-shaped at $5–20M; tag agent/AI-SDR touches `source=AI-SDR`. Run a weekly 30–45 minute review (scorecard → pipeline movement → leading indicators → at-risk deals → 2–3 owned actions → one deep-dive) and apply a data-health gate: below 70% CRM completeness/accuracy/recency/consistency, clean the data before trusting reports. Full reporting, attribution models, and dashboards are owned by `muse-analytics:reporting`, `muse-analytics:attribution`, and `muse-analytics:dashboards`; tag/click-ID instrumentation is owned by `muse-gtm`.
5. **Launch and messaging audit.** Before scaling, check launch readiness, developer quickstart TTFV (<15 minutes), anti-puffery (zero unprovable superlatives; quantified delta; no vague claims), and evidence tags (`[validated]` vs `[assumption]`) in `.agents/context/product.md`. The launch-readiness/audit checklist lives in `muse-growth:launch`; untagged claims route back to `muse-research:user-research` for validation.

## Quality gate

- [ ] ICP, segment, and prospecting motion stated before any account is touched.
- [ ] One list per segment/signal; provenance (source URL + date, verbatim signal quote, persona, wave) present per row.
- [ ] Contacts are public/licensed/consented; no scraping, no breached data, no sensitive-trait targeting; country/consent gate completed.
- [ ] Deduplicated, de-roled, verified within 7 days, catch-alls/role addresses resolved, 10% spot-check, and suppression ledger checked.
- [ ] Fit + intent scoring and 4-tier routing trace to signals; TAM/SAM triangulated where sized.
- [ ] Email copy: 35–50 words target / 75 hard cap, AI-summary-first first 20 words, verbatim 3-word opener, 3–7 word lowercase subject, no banned patterns, one link, plain text first touch.
- [ ] Sequence: 2–3 emails, stated spacing/local-time window, value-adding follow-ups, breakup with revisit date, one campaign per source/signal.
- [ ] Deliverability and sending ops checked: separate cold domain + warm-up, 30/day cap, SPF/DKIM/DMARC, bounce <2%, capacity/refill and daily plumbing check.
- [ ] Multichannel uses manual LinkedIn, respects tiers, and stops all channels on reply/unsubscribe.
- [ ] Reply classification log captures type, positive, campaign, variant, step, signal; positive gets two concrete times/booking fallback; unsubscribe is immediate; handover packet is complete with gaps named and SLA set.
- [ ] Experiment declared one variable, primary metric (positive replies/booked calls/PCPL), sample window, keep/extend/kill decision, and readout archived.
- [ ] Metrics loop has 5–7 metrics with targets, dashboard tier, attribution lookback, weekly review, and ≥70% data-health gate.

## Routing

- Offer/positioning, pricing, launch strategy → `muse-growth:positioning`, `muse-growth:pricing`, `muse-growth:launch`.
- Pure copy editing, email wording polish, de-slopping → `muse-content:copy`, `muse-content:email`, `muse-content:humanize`.
- Domain authentication, mailbox deliverability, contact/suppression records → `muse-crm:deliverability`, `muse-crm:contacts`.
- Complex objections, sales playbook, demos, discovery/qualification → `muse-sales-enablement:objection`, `muse-sales-enablement:playbook`, `muse-sales-enablement:demo`.
- Customer interviews, TAB/discovery validation, account/entity research, market sizing → `muse-research:user-research`, `muse-research:entity-dossier`, `muse-research:market-pulse`.
- Tag/click-ID/conversion plumbing → `muse-gtm`; attribution models, dashboards, recurring reports → `muse-analytics:attribution`, `muse-analytics:dashboards`, `muse-analytics:reporting`.
- CRM automation, workflows, lifecycle alerts → `muse-automation:workflow`; legal review → `muse-ops:legal`; CRM lifecycle records → `muse-crm`.
- Launch messaging / anti-puffery / TTFV audit → `muse-growth:launch`.

## Sources

- `coreyhaines31/marketingskills` (MIT, Copyright (c) 2025 Corey Haines) — cold-email 2.4.0 and prospecting 1.10.0 references: personalization, frameworks, subject lines, follow-up sequences, outbound plays, reply handling, experiments/readout and sample size, deliverability, sending operations, multichannel cadence, LinkedIn outreach, benchmarks, demand signals, sourcing and enrichment, list sizing/refill, signal plays/testing, account research, data sources, compliance.
- Absorbed from the former outbound `muse-gtm` playbook: TAM/SAM triangulation, fit/intent and 4-tier matrix, signal harvesters, handover packet/lifecycle SLA, investor-outreach variant, and metrics loop.
- Reference URLs cited in the original upstream references are retained there; when a cited source conflicts with a default above, the source wins — record the override and why.
