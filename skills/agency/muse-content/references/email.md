# email — Email: sequences and campaigns with one action per send.

## Intake

- Lifecycle moment (welcome, onboarding, nurture, re-engagement, launch)
- Sequence length and send cadence
- The one action each email earns
- Segmentation and personalization data available
- Default stack: listmonk + Mailgun, Klaviyo for ecommerce — or any ESP with equivalent sends.

## Deliverable

An email sequence: subject line + preview per send, body copy, one CTA each, cadence, segmentation logic, and a success metric per email.

## Procedure

1. Map the sequence to the lifecycle moment and the reader's state using a proven sequence formula from `copy.md`:
   - Full sequence blueprints: **Rob Walling 5-Day Onboarding Drip**, **Wishpond 5-Part Lead Nurture**, **String of Pearls**, **PASOP Sequence**, or **6-Email Product Launch**.
   - Single-email structural rails: **Welcome** (`GREETING → EXPECTATION → VALUE → NEXT STEP`), **Newsletter** (`HOOK → STORY → INSIGHT → ACTION`), **Cold email** (`PERSONALIZATION → PAIN → VALUE → PROOF → CTA`), **Abandoned cart** (`REMINDER → BENEFIT → URGENCY → CTA` — authentic urgency only).
   - **8-Job Sequence Spine** (every send must earn its place beyond *"still available"*): introduce a problem · educate · challenge wrong assumptions · show a solution · build credibility · handle objections · introduce the offer · invite them to buy or talk.
   - Match the message lever to journey stage: **New customers → trust**, **Existing customers → value**, **Loyal customers → exclusivity** — and remember best buyers often convert next month, so stay on their radar without flooding them.
2. Select subject lines from the 12 High-Open Subject Line Archetypes in `copy.md` (Curiosity Gap, Data/Numbered, How-To, Direct Inquiry, Social Endorsement, Punctuator, Shorty, etc.) with 2 variants for split-testing. Apply **Halbert's A-Pile rule**: make cold/personal sends look like a note from a human, not junk mail.
3. Shape body copy around the chosen formula via **backward induction** (one action first → beliefs → opening line last): lead with the best part (outcome first, backstory after), write to one person (`"you"` > `"we"`), translate features into lived-moment benefits, keep one action per send, drop honest **copywriting bribes / micro-open-loops** between sections (always closed with real payoff), and use specific outcome CTAs following the First-Person / RAD rules in `copy.md` (tell them what they get by clicking; never `"Learn more"`). Keep the core **proof anchor** and promised outcome consistent with the ad and landing page it links to, and never skip proof before the CTA.
4. Give each email exactly one action; sequence the actions toward the outcome.
5. For newsletters and publicly archived sends, ensure AEO/SEO indexing: include extractable 18-token standalone insight sentences and structured key takeaways.
6. Set cadence and timing from the reader's behavior, not a fixed drip.
7. Personalize with real data you have — never fake personalization.
8. Define the success metric and exit condition per email.
9. Map the narrative arc across the sequence plus branching logic: one action per send, conditional paths with exits for converted/unengaged readers.
10. Pass the bulk-sender deliverability gate: authentication set, one-click unsubscribe present, complaint rate under ceiling, list hygiene current. Infra spine (source: resend `email-best-practices` SKILL.md + `references/deliverability.md`, MIT — mechanisms only, client's own ESP/DNS tooling):
   - Authenticate the domain before first send: SPF TXT (`v=spf1 … ~all`), DKIM TXT from the ESP, DMARC starting `p=none` with `rua=` reporting, then tighten `p=quarantine; pct=25` → `p=reject`. Verify with `dig TXT` on the domain, `<selector>._domainkey`, and `_dmarc` — no output = record missing. Gmail/Yahoo/Microsoft reject or spam-filter unauthenticated mail.
   - Split sending purpose by subdomain (`t.` transactional vs `m.` marketing); low DNS TTL during setup, high after stable.
   - Warm new domains/IPs gradually (roughly 50–100/day week 1 → 5k–10k by week 4), starting with engaged users; never buy lists or spike volume.
   - Hold the ceilings: bounce <1% good (remove hard bounces immediately; soft-bounce retry 1h → 4h → 24h, drop after 3–5 fails), complaints <0.01% excellent / >0.05% critical (remove complainers immediately, feedback loops via Gmail Postmaster Tools / Yahoo / Microsoft SNDS).
   - Send idempotently with retry logic; process delivery/bounce/complaint webhook events into a suppression list; run list-hygiene jobs. Diagnose in order: auth → List-Unsubscribe header (required since Feb 2024) → reputation (Postmaster Tools, mail-tester, MXToolbox blacklists) → content → sending patterns.
11. Humanize pass; verify every claim and link.
12. For cold outbound (separate send on a separate domain — never mixed with lifecycle mail): follow the 5-part structure (`specific reason → observation on their situation → short opportunity → proof → low-pressure step`), skip long company intros, generic compliments, and fake personalization (if the opening line is removable, it fails); interest-based CTAs ("worth exploring?") beat meeting asks; 3-5 touches with widening gaps, each adding new value, ending in a breakup email that honors the no.
13. Tier cold opens by seniority: executives get 2-3 strategic sentences (revenue, risk, competitive edge) — operational detail gets delegated; managers/ICs get tactical workflow pain and time savings.
14. Match hook effort to deal size: verbatim strong hooks (their exact words tied to relevance) for enterprise/competitive displacement; lite conceptual hooks for volume plays.
15. Audit every cold send against a quantified scorecard: score 1–10 per dimension (relevance, brevity, proof, CTA fit), deduct for killers (generic flattery, rhetorical questions, "I"-opener, premature meeting ask, em-dash/formulaic polish); first touch must pass the 15-second read-aloud at 75–100 words.
16. Judge outbound performance by reply rate first and positive-reply/meeting rate second; open and click rates are red herrings — never optimize for them.
17. Classify every reply before answering (positive, objection, deferral, referral, unsubscribe) and match the strategy: positives get a frictionless next step, objections get one proof point, deferrals get a timed trigger, unsubscribes get honored instantly with no counter.
18. Newsletter issues: open with a specific result plus one-line credibility plus the value promise; section flow problem → framework → steps → examples → forward-looking close; tune every field to the author's voice profile before drafting.
19. Size lifecycle sequences to the system (source: marketingskills `emails` SKILL.md): welcome 5–7 sends over 12–14 days, nurture 6–8, re-engagement 3–4 ending in a list-clean exit for the unengaged, onboarding 5–7 tied to activation milestones. Subject lines 40–60 characters; preview text 90–140 characters that extends the subject, never repeats it.

## Quality gate

- [ ] Sequence mapped to a recognized formula from `copy.md` (Walling 5-day, Wishpond, String of Pearls, PASOP, 6-email launch) and single-email rail (Welcome, Newsletter, Cold, Abandoned Cart).
- [ ] Message lever matches journey stage (new = trust, existing = value, loyal = exclusivity); proof is not skipped and stays consistent with the linked ad/landing page (one proof anchor + exact outcome match).
- [ ] Subject lines drawn from the 12 Subject Line Archetypes in `copy.md` with test variants; any urgency/scarcity is real and verifiable.
- [ ] Body leads with the best part, writes to one person (`"you"` > `"we"`), translates features to lived moments, and uses one specific outcome CTA per email (RAD/First-Person rules).
- [ ] Cadence and segmentation defined.
- [ ] Personalization uses real data only.
- [ ] Publicly archived issues AEO-indexed with 18-token extractable insights.
- [ ] Success metric and exit condition per email.
- [ ] Branching paths with exits defined; arc holds across the sequence.
- [ ] Deliverability gate passed (auth, unsubscribe, complaint ceiling, hygiene).
- [ ] Purpose-split subdomains set; new senders warmed gradually; idempotent sends + webhook-driven suppression live.
- [ ] Humanize pass run.
- [ ] Cold outbound isolated on its own domain; personalization passes the removable-opening test; sequence ends in a breakup.
- [ ] Cold opens tiered by seniority (strategic-brief for execs, tactical for users); hook strength matched to deal size.
 - [ ] Cold copy scored with deductions logged; reply-rate-first verdict; every reply classified with a matched next step.
 - [ ] Lifecycle lengths match the system (welcome/nurture/re-engagement+exit/onboarding); subjects 40–60 chars, previews 90–140 chars extending the subject.

## Routing

- List/prospect sourcing questions → growth funnels mode (acquisition stage); warm nurture stays in this mode.
- Copy audit-only requests (scorecard + rewrite, no new send) stay in this mode; page-copy CTA work → content copy mode.
- Newsletter ideation (pillar × format grids) → smm content mode for the matrix.

## Sources

- `copy.md` — single-email rails, journey-stage framing, proof-anchor consistency, backward induction, and anti-fake-scarcity rules (Threads `@chasehunterdimond` `DhkcPLzBF4g`, `Dhn0aO-BtOy`, `DhniQw8hE9c`, `@dailycopywriting` `DhklLLdFj2Y`, `DhQeumKGKvk`, plus public replies `@officialxmarttalk`, `@orajiabdulhakeem`, `@visual.zavod`).
- X distilled sources: `@theprasad_` (`2135700524372754942`, 8-job sequence spine + 5-part cold outreach), `@warren__biz` (`2138016577811542322`, Halbert A-pile + slippery slope), `@masterjan` (`2134024883994833319`, copywriting bribes).
- `resend` `email-best-practices` SKILL.md + `references/deliverability.md` (MIT) and `marketingskills` `emails` SKILL.md.

Reference URLs provided for this mode are listed here. When a cited source conflicts with a default above, the source wins — record the override and why.
