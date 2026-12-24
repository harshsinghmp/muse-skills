---
name: muse-growth
aliases: ["strategy", "scaling", "positioning", "go-to-market", "pricing-strategy", "competitive-analysis", "producthunt", "product-hunt", "viral-loop", "k-factor", "growth", "cold-email", "cold-outreach", "prospecting", "cold-outbound"]
description: "Full strategy and scaling department: positioning, marketing funnels, pricing, product launch, competitor analysis, referral/partnership growth, churn prevention, public relations, community building, conversion rate optimization (CRO), viral loop coefficient engineering (K-factor), cold outreach, and growth audits — routed through fifteen modes. Use when asked to sharpen positioning or a value proposition, map an acquisition/conversion funnel, set or test pricing, plan a product or feature launch, analyze competitors and the market, audit landing page conversion rates, model viral loops and K-factors, build a referral or affiliate program, reduce churn and drive renewals, draft press releases and media pitches, architect Discord/Skool/Slack communities, run cold email/prospecting/follow-up/reply-handover/outreach experiments, or audit growth experiments. Not for executing channels (paidads/seo/smm) or measuring results (analytics)."
argument-hint: "[positioning|funnels|pricing|launch|cold|competitor|referral|retention|pr|community|cro|viral|programmatic-cro|audit|affiliates-referrals]"
user-invocable: true
version: 2.1.0
author: Harsh Singh
license: Apache-2.0
platforms: [macos, linux, windows]
category: agency-delivery
metadata:
  category: agency-delivery
  priority: 34
  aliases: ["strategy", "scaling", "positioning", "go-to-market", "pricing-strategy", "competitive-analysis", "producthunt", "product-hunt", "viral-loop", "k-factor", "growth", "cold-email", "cold-outreach", "prospecting", "cold-outbound"]
  suggested_skills: ["muse-analytics", "muse-content", "muse-paidads", "muse-seo", "muse-crm", "muse-sales-enablement", "muse-research"]
  hermes:
    tags: ["growth", "strategy", "positioning", "messaging", "funnels", "pricing", "launch", "go-to-market", "competitor-analysis", "market", "scaling", "value-proposition", "producthunt", "product-hunt", "pr", "public-relations", "earned-media", "press-release", "community", "community-building", "discord", "skool", "slack", "viral-loop", "k-factor", "referral-mechanics", "cold-outreach", "cold-email", "prospecting", "lead-generation", "follow-up", "reply-handling", "sales-handover"]
    related_skills: ["muse-analytics", "muse-content", "muse-paidads", "muse-seo", "muse-crm", "muse-sales-enablement", "muse-research"]
    suggested_skills: ["muse-analytics", "muse-content", "muse-paidads", "muse-seo", "muse-crm", "muse-sales-enablement", "muse-research"]
    requires_tools: ["bash", "view_file", "write_to_file", "replace_file_content", "run_command", "grep_search"]
  openclaw:
    category: agency-delivery
    suggested_skills: ["muse-analytics", "muse-content", "muse-paidads", "muse-seo", "muse-crm", "muse-sales-enablement", "muse-research"]
    primary_triggers: ["positioning", "value proposition", "funnel strategy", "pricing strategy", "product launch", "go to market", "competitor analysis", "market analysis", "producthunt", "product hunt launch", "press release", "public relations", "media pitch", "crisis comms", "community", "discord community", "skool", "slack community", "viral loop", "viral coefficient", "k factor", "referral engine", "cold email", "cold outreach", "prospecting", "prospect list", "lead scoring", "outbound sequence", "follow up email", "cold linkedin dm", "reply handling", "sales handover"]
    requires_tools: ["bash", "view_file", "write_to_file", "replace_file_content", "run_command", "grep_search"]
  compatibility: [hermes, openclaw, claude-code, codex, cursor, gemini-cli, opencode]
---

# 📈 growth — Strategy & Scaling Department

One head skill for strategy and scaling. Win by choosing where to compete and who to serve, not by being slightly better everywhere. Every strategy ends in a testable bet with a metric. Positioning drives messaging, which drives funnels, pricing, and launch — get the order right.

---

## Modes

Every invocation resolves to exactly **one** mode. Match the request, then load only the matched reference:

| Mode | Trigger phrases | Behavior | Reference |
|:---|:---|:---|:---|
| **positioning** | "positioning", "value proposition", "messaging", "differentiation", "ai defensibility", "moat", "beyond the wrapper" | Positioning and value proposition from audience, competitive gap, and AI defensibility moats | [references/positioning.md](references/positioning.md) |
| **funnels** | "funnel", "acquisition funnel", "conversion funnel", "customer journey" | Funnel mapping and stage-by-stage improvement plan | [references/funnels.md](references/funnels.md) |
| **pricing** | "pricing", "pricing strategy", "how much to charge", "pricing tiers" | Pricing structure from value, willingness, and positioning | [references/pricing.md](references/pricing.md) |
| **launch** | "launch plan", "go to market", "product launch", "producthunt", "product hunt launch", "show hn", "hacker news launch", "reddit launch", "developer launch", "launch audit", "anti-puffery" | Go-to-market launch plan with sequencing, Product Hunt, Show HN, technical Reddit playbooks, launch-readiness and anti-puffery audit | [references/launch.md](references/launch.md) |
| **cold** | "cold email", "cold outreach", "prospecting", "prospect list", "lead scoring", "target accounts", "outbound sequence", "follow up email", "breakup email", "cold linkedin dm", "reply handling", "sales handover", "cold outreach experiment" | One integrated cold-outreach playbook: list, score, sequence, deliverability, reply handling, handover, and readout | [references/cold.md](references/cold.md) |
| **competitor** | "competitor analysis", "competitive landscape", "market analysis", "who else does this" | Competitor and market analysis with actionable gaps | [references/competitor.md](references/competitor.md) |
| **referral** | "referral program", "affiliate program", "co-marketing", "refer a friend" | Referral/affiliate/co-marketing program design and partner-fit analysis | [references/referral.md](references/referral.md) |
| **retention** | "churn", "reduce churn", "retention", "win back", "cancel flow", "dunning" | Churn prevention and renewal strategy (voluntary vs involuntary) | [references/retention.md](references/retention.md) |
| **pr** | "press release", "public relations", "media pitch", "journalist outreach", "crisis comms", "thought leadership", "earned media" | Media outreach, AP-style press releases, crisis response, and executive bylines | [references/pr.md](references/pr.md) |
| **community** | "community", "discord community", "skool", "slack community", "community onboarding", "engagement loops", "moderation", "member retention" | Community architecture, onboarding rituals, engagement loops, and moderation guardrails across Discord, Skool, Slack, and Circle | [references/community.md](references/community.md) |
| **cro** | "cro", "conversion rate", "landing page audit", "conversion optimization", "hero audit", "anti-slop copy" | Conversion-rate optimization: hero density (5-second rule), 5-state anti-slop copy gate, CTA contrast, and form friction reduction | [references/cro.md](references/cro.md) |
| **viral** | "viral loop", "viral coefficient", "k factor", "referral loop", "viral mechanics", "cycle time compression", "invitation rate", "viral growth model" | Mathematical Viral Loop ($K = i \times c$) modeling, cycle time ($ct \le 72\text{h}$) compression, asymmetric double-sided incentives, and 'Aha!' trigger placement | [references/viral.md](references/viral.md) |
| **programmatic-cro** | "programmatic cro", "bandit cro", "multi armed bandit", "thompson sampling", "dynamic ab test" | Bayesian Thompson Sampling dynamic variant traffic allocation, zero-CLS layout shift fences, statistical significance gates, and revenue triangulation | [references/programmatic-cro.md](references/programmatic-cro.md) |
| **audit** | "audit growth", "experiment audit", "channel audit", "growth audit" | Experiment audit (hypothesis, end date, results) + channel audit (strategy, CAC, LTV) | [references/audit.md](references/audit.md) |
| **affiliates-referrals** | "affiliates-referrals" | Partner Programs & Viral Referral Architectures | [references/affiliates-referrals.md](references/affiliates-referrals.md) |

Only the resolved mode's reference is loaded — the rest stay on disk, saving tokens on every run.

---


### Support references (load on topic)

Loadable by topic; also routable as `/growth-<file>` commands (not separate routed modes):

- [affiliates-referrals.md](references/affiliates-referrals.md)

## When to Use

- Sharpening positioning, messaging, or a value proposition.
- Mapping and improving an acquisition → conversion funnel.
- Setting, testing, or restructuring pricing.
- Planning a product, feature, or market launch.
- Running cold outreach end to end: prospecting and list building, lead scoring, cold email/LinkedIn sequences, follow-ups, reply handling, sales handover, and cold-outreach experiments.
- Analyzing competitors and the competitive landscape.
- Auditing and optimizing landing page conversion rates (CRO) and hero value proposition density.

### Anti-Triggers

- Running ads, SEO, or social channels → `paidads` / `seo` / `smm`.
- Measuring and reporting results → `analytics`.
- Producing the launch asset copy → `content`.
- Visual brand identity → `design`.
- Google Tag Manager implementation, dataLayer, server-side tagging, consent mode, or tag/conversion plumbing → `gtm`.
- Complex objection handbooks, sales playbooks, or demos → `sales-enablement`; CRM deliverability/contact plumbing → `crm`.

---

## Quick Reference

### Strategy ladder (decide before any mode)

| Question | Mode |
|:---|:---|
| 'Who is this for and why choose us?' | positioning |
| 'How do we turn strangers into customers?' | funnels |
| 'How do we convert landing page visitors into customers?' | cro |
| 'What should we charge, and how?' | pricing |
| 'How do we take this to market?' | launch |
| 'How do we build and convert a cold prospect list into conversations?' | cold |
| 'What is everyone else doing?' | competitor |
| 'How do we grow via referrals/partners?' | referral |
| 'How do we engineer viral compounding and K-factor loops?' | viral |
| 'How do we keep what we won?' | retention |
| 'How do we build belonging and peer rituals?' | community |

Order: competitor → positioning → cro → funnels → pricing → launch → cold → referral → retention → community. Know the landscape, choose the position, optimize conversion, build the path, then protect and compound what you earn.

### Verification gate (every mode)

- The recommendation names a specific audience and a testable bet.
- Every claim about the market or competitors is sourced and dated.
- The plan has a metric and a review point.
- Positioning is stated in the customer's words, not internal jargon.

### Suite contracts

- Executing the chosen channels → `paidads` / `seo` / `smm` / `content`.
- Measuring the bet → `analytics`.
- Launch assets → `content` + `design`.
- Tag implementation and conversion plumbing → `gtm`; domain deliverability and contacts → `crm`; objection/sales playbook → `sales-enablement`; user interviews → `research:user-research`.

---

## Operational Safety

Before any write, delete, remote, or history-rewriting action, follow the shared
contract in [secure operations](../../references/secure-operations.md)
(`skills/references/secure-operations.md`): state the blast radius, dry-run when
possible, snapshot, get explicit approval, verify, and keep the rollback ready.
Never echo a credential, even partially: print `[REDACTED] <sha256:8>`. Never hide
a mutation failure with `|| true` or `2>/dev/null`.

---

## Procedure

1. **Intake.** establish the market, the buyer, and the current standing before recommending anything — strategy without a chosen audience is a wish.
2. **Resolve the mode.** Match the request against the mode table; exactly one mode. Ambiguous → ask one question, then proceed.
3. **Execute the mode playbook.** Load `references/<mode>.md` and follow its Intake → Deliverable → Procedure → Quality gate in order.
4. **Gate and deliver.** Pass this file's Verification checklist plus the mode's quality gate, then deliver the artifact where the client expects it.

---

## Pitfalls

- Positioning that tries to appeal to everyone — resonates with no one.
- Copying competitor messaging instead of finding the gap.
- Strategy with no metric or review point — untestable.
- Skipping the funnel and going straight to campaigns.
- Pricing set by gut, cost-plus, or competitor-matching alone.
- Launch with no audience warmed beforehand.
- Competitor analysis that lists features without insight.
- Unsourced market claims presented as fact.
- Cold outreach that mixes segments, skips verification/suppression, or measures raw replies instead of positive replies and booked calls.

---

## Verification

- [ ] A specific audience is named (not 'everyone').
- [ ] Positioning stated in the customer's language.
- [ ] Market/competitor claims sourced and dated.
- [ ] The plan is a testable bet with a metric and review point.
- [ ] Pricing reflects perceived value, not cost alone.
- [ ] Launch sequences audience warming before the ask.
- [ ] Cold outreach plan has an ICP, verified unique list, compliant suppression ledger, 2–3 touch sequence, reply handling, handover packet, and keep/extend/kill readout.
