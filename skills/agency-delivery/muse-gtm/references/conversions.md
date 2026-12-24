# conversions — conversion tags, click-ID capture, and attribution plumbing

## Intake

- Conversion actions and values from `analytics` / `paidads`, plus destination accounts (GA4, Google Ads, Meta, LinkedIn, CRM).
- Current tags, triggers, click-ID variables, deduplication rules, and offline upload process.
- Consent and PII constraints.

## Deliverable

A conversion tracking plan: action → trigger → tag/vendor mapping, click-ID capture and storage contract, deduplication keys, enhanced-conversion rules, offline upload spec, and validation evidence.

## Procedure

1. Name each conversion action, its value/currency, counting method (once vs every), and attribution window owner. Strategy/model decisions stay with `analytics`/`paidads`.
2. Map each action to one primary tag and explicit trigger; remove legacy duplicate conversion tags before adding new ones.
3. Capture click IDs (`gclid`, `gbraid`, `wbraid`, `fbclid`, `li_fat_id`, UTMs) at landing, persist first-party, and pass them through the approved dataLayer/CRM fields. Never put PII in click-ID parameters.
4. Implement enhanced conversions only with approved hashed identifiers and consent; verify normalization and no raw email/phone in URLs or dataLayer.
5. Define deduplication keys (event ID + transaction/order ID) across web and server/offline uploads so one sale counts once.
6. For offline conversions, define the CRM stage→event mapping, upload schedule, required identifiers, time-zone/currency rules, and rejection handling.
7. Preview/Debug every action with a real test event; record tag fired, network request, parameters, click ID present, dedup key present, and consent state.
8. Document reconciliation: compare GTM/GA4/platform/CRM counts and log expected gaps and lookback differences.

## Quality gate

- [ ] Each conversion action has one primary tag and an explicit counting method.
- [ ] No duplicate conversion tags fire on the same action.
- [ ] Click IDs/UTMs captured, persisted, and passed without PII.
- [ ] Deduplication key verified across web/offline paths.
- [ ] Enhanced conversions have consent and hashed-identifier evidence.
- [ ] Preview/network evidence and reconciliation notes recorded.

## Routing

- Conversion value/bid strategy → `paidads`.
- Attribution modeling/reporting → `analytics:attribution` / `analytics:reporting`.
- CRM offline upload automation → `automation` / `crm`.

## Sources

- Google Tag Manager Help: conversion tracking, click variables, enhanced conversions, and conversion linker.
- Reference URLs provided for this mode are listed here. When a cited source conflicts with a default above, the source wins — record the override and why.
