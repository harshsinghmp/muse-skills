# consent — Consent Mode v2, regional gating, and privacy-safe tag firing

## Intake

- Markets/regions served and applicable privacy/consent rules (GDPR/ePrivacy, UK PECR, US state laws).
- Consent management platform (CMP), banner categories, and current default/update signals.
- Tags by category (analytics, ads, personalization) and any server-side endpoints.

## Deliverable

A consent implementation spec: default consent state, region overrides, CMP-to-GTM update contract, category-to-tag map, verification results, and evidence log.

## Procedure

1. Confirm the legal basis and regions with `ops:legal`; do not infer consent requirements from IP alone.
2. Set Consent Mode v2 default states before any tag fires (`denied` where required; only necessary/functional tags allowed), including `ad_storage`, `analytics_storage`, `ad_user_data`, `ad_personalization`, and any required region entries.
3. Define the CMP update mechanism: dataLayer `gtag('consent','update',...)`, banner category mapping, and re-consent/expiry handling.
4. Map each tag to a consent category and add firing/blocking conditions so analytics/ads tags cannot fire before required consent.
5. Verify denied, granted, and changed-after-load states in Preview/Debug; confirm no downstream network request occurs for blocked tags.
6. Check server-side tags for consent propagation and ensure no PII leaks through URLs, referrers, or enhanced conversions.
7. Document region/version behavior, change ownership, test evidence, and review date.

## Quality gate

- [ ] Default consent state and region rules match legal guidance.
- [ ] Every analytics/ads tag is gated by the correct consent category.
- [ ] Denied/granted/update flows verified in Preview with network evidence.
- [ ] Server-side paths honor consent and minimize PII.
- [ ] CMP contract and tag map documented with owner and review date.

## Routing

- Banner UI/implementation → `webdev` / `design`.
- Legal basis and policy → `ops:legal`.
- Conversion tag wiring → `gtm:conversions`.

## Sources

- Google Tag Manager Help: Consent Mode v2, consent overview, and tag consent settings.
- Reference URLs provided for this mode are listed here. When a cited source conflicts with a default above, the source wins — record the override and why.
