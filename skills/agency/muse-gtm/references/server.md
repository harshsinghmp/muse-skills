# server — Server-side tagging architecture, first-party domain, and data hygiene

## Intake

- Existing web container, GA4 property, ad accounts, and conversion endpoints.
- Hosting/DNS access, custom subdomain plan, and server-container provisioning status.
- Privacy/consent requirements and data residency constraints.

## Deliverable

A server-side tagging design: container architecture, custom domain/DNS plan, client and tag map, transformation rules, data minimization checklist, and validation plan.

## Procedure

1. Confirm the need for server-side tagging: privacy control, first-party measurement, enrichment, or ad-blocker resilience. Do not migrate everything blindly.
2. Provision a server container in the approved cloud project; isolate billing/project ownership and restrict access.
3. Plan a first-party custom subdomain with the DNS owner, TLS, and load-balancer wiring; document propagation and approval.
4. Map web clients to server clients (GA4, ad platforms, custom) and server tags (GA4, ad endpoints, CRM/warehouse). Keep one path per event to prevent duplicate transport.
5. Use transformations/data enrichment only for approved fields; strip PII and truncate parameters before vendor tags.
6. Configure consent state on the server container and honor regional rules consistently with the web container.
7. Verify with Preview/Debug and network logs: client request received, tag fired, response healthy, no duplicate events, no secrets in URLs.
8. Document rollback to the web container and monitor errors/cost after launch.

## Quality gate

- [ ] Business reason for server-side tagging documented.
- [ ] Server container, cloud project, custom domain, and TLS ownership recorded.
- [ ] Client/tag map has one path per event and no duplicate transport.
- [ ] PII transformations and data-minimization rules verified.
- [ ] Consent state honored on server tags.
- [ ] Preview/network evidence recorded and rollback plan documented.

## Routing

- DNS/TLS/hosting changes → `devops` / `webdev`.
- Consent legal basis → `ops:legal`.
- Measurement strategy and attribution model → `analytics`.

## Sources

- Google Tag Manager Help: server-side tagging, server containers, custom domains, and transformations.
- Reference URLs provided for this mode are listed here. When a cited source conflicts with a default above, the source wins — record the override and why.
