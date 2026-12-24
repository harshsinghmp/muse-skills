# debug — GTM Preview, Tag Assistant, and firing QA

## Intake

- Container/workspace, environment/preview link, target URL(s), and test plan.
- Expected events/tags and their triggers, parameters, consent state, and conversion actions.
- Access to browser devtools/network logs and any server container debug output.

## Deliverable

A QA report: test matrix (action → expected tag → actual result → evidence), defects with reproduction, parameter/consent/network checks, and a pass/fail sign-off before publish.

## Procedure

1. Build a test matrix from the event/conversion spec: page views, key CTA clicks, forms, signup/purchase, SPA navigation, thank-you pages, and consent states.
2. Open Preview/Tag Assistant in a clean session; verify the container loads once and the correct workspace/version is connected.
3. For each action, inspect Tags Fired/Not Fired, dataLayer state, variables, and the network request payload; confirm tag fires exactly once with correct parameters.
4. Test denied, granted, and changed consent states; confirm blocked tags produce no network request.
5. Check conversion deduplication and click-ID persistence on reload and across relevant pages.
6. Test server-side clients/tags where present; look for duplicate web+server hits and transformation failures.
7. Record evidence (timestamp, URL, tag/event, request/response or screenshot), classify severity, and list exact fix → retest steps.
8. Only after all critical checks pass, prepare the publish request naming container/workspace/version and rollback; obtain explicit approval.

## Quality gate

- [ ] Test matrix covers pageviews, key actions, SPA navigation, consent, and conversions.
- [ ] Evidence recorded for each expected tag (fired once, parameters correct).
- [ ] Consent denied/granted tests have network evidence.
- [ ] Duplicate and server-side transport checked.
- [ ] Defects have reproduction, severity, owner, and retest result.
- [ ] Publish recommendation names version and rollback; explicit approval logged.

## Routing

- Tag/trigger fix design → `gtm:events` / `gtm:conversions`.
- App code bug → `webdev`.
- Analytics discrepancy investigation → `analytics:audit`.

## Sources

- Google Tag Manager Help: Preview and Tag Assistant, debug mode, and tag firing checks.
- Reference URLs provided for this mode are listed here. When a cited source conflicts with a default above, the source wins — record the override and why.
