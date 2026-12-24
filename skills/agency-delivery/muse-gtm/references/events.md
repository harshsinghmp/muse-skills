# events — dataLayer event schema, triggers, variables, and front-end contract

## Intake

- Measurement question and event taxonomy from `analytics` (event names, required parameters, owners).
- Site/app stack, framework, and route model (SPA, SSR, checkout, forms, auth).
- Existing dataLayer pushes, GTM variables/triggers, and known missing/duplicate events.

## Deliverable

A dataLayer specification: event table (name, trigger condition, required/optional parameters, PII posture), sample pushes, GTM trigger/variable matrix, and implementation notes for `webdev`.

## Procedure

1. Start from the decision each event serves; remove events with no owner or action. Keep event names lowercase snake_case and use one canonical taxonomy across web/server.
2. Define a dataLayer schema per event: `event`, `page`, user/account identifiers only if approved, commerce objects, and consent context. Document types, required fields, and allowed values.
3. Keep dataLayer pushes minimal and explicit: push after state is ready, clear previous `ecommerce` before new pushes, and fire virtual pageviews on SPA route changes.
4. Bind GTM triggers to custom events or precise element/visibility conditions, never broad "All Pages + click" catch-alls without exclusions.
5. Create reusable variables (dataLayer variables, lookup tables, regex constants, user-defined variables) with consistent names and folders.
6. Define mapping to GA4 events and ad-platform conversion imports; align parameter names with analytics and ad-platform owners.
7. List every push location in app code for `webdev` to implement; provide copy-paste snippets and a test payload.
8. Preview in GTM Debug/Tag Assistant, inspect the dataLayer panel and network requests, and confirm one trigger per event before publishing.

## Quality gate

- [ ] Every event has an owner, measurement question, required parameters, and PII posture.
- [ ] Event names and parameter names match the approved taxonomy.
- [ ] SPA route changes and repeat events fire once per action.
- [ ] No PII, auth tokens, or sensitive values in dataLayer/URLs without approval.
- [ ] Trigger/variable naming convention applied.
- [ ] Preview evidence recorded before publish.

## Routing

- Event ingestion code/PII scrubbing → `analytics:events` + `webdev`.
- Measurement plan → `analytics:tracking`.
- Ad conversion import → `paidads`.

## Sources

- Google Tag Manager Help: dataLayer, custom events, triggers, variables, and Debug/preview mode.
- Reference URLs provided for this mode are listed here. When a cited source conflicts with a default above, the source wins — record the override and why.
