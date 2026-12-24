# audit — GTM container audit: inventory, duplicate fires, consent, and hygiene

## Intake

- Container/workspace/version inventory, access list, environments, and publish history.
- Measurement plan, event/conversion spec, and known discrepancies from `analytics` or `paidads`.
- Region/consent requirements and server-side architecture (if any).

## Deliverable

A GTM audit report: tag/trigger/variable inventory, duplicate and dead-tag findings, consent/PII risks, naming/governance gaps, severity-ranked remediation plan with owners, and quick wins.

## Procedure

1. Snapshot the container export and current published version; record users, permissions, workspaces, and environments before changing anything.
2. Inventory every tag, trigger, and variable: purpose, owner, destination, last fired/updated, and whether it maps to a measurement question.
3. Find duplicate firing: overlapping triggers, multiple GA4 config tags, conversion tag + legacy pixel both firing, server+web double transport.
4. Audit dataLayer/parameter hygiene: PII exposure, inconsistent event/parameter names, stale IDs, hard-coded values, and missing consent signals.
5. Audit consent: default state, region rules, category gating, and evidence that blocked tags do not fire in denied state.
6. Audit permissions and process: excessive access, shared logins, unpublished workspace drift, missing change log, no rollback version.
7. Check server-side container health if present: client/tag map, custom domain/TLS, transformation failures, cost/error anomalies.
8. Severity table: Critical (privacy leak, duplicate conversions, broken consent) = stop and propose fix; Warning (dead/stale tags, naming/gaps) = propose diff; Notice = document/batch.
9. Deliver the remediation plan with owner, exact change, validation test, and rollback; do not mutate the container during the audit.

## Quality gate

- [ ] Container export, version, permissions, and environments inventoried.
- [ ] Findings trace to a tag/trigger/variable and evidence.
- [ ] Duplicate/conversion/consent/PII risks ranked by severity.
- [ ] Every finding has owner, exact fix, validation, and rollback.
- [ ] Audit changed no live container state without explicit approval.

## Routing

- Tracking strategy/KPI questions → `analytics:tracking`.
- Conversion bidding/attribution strategy → `paidads` / `analytics:attribution`.
- App implementation → `webdev`; consent legal basis → `ops:legal`.

## Sources

- Google Tag Manager Help: container export, audit hygiene, consent overview, and permissions.
- Reference URLs provided for this mode are listed here. When a cited source conflicts with a default above, the source wins — record the override and why.
