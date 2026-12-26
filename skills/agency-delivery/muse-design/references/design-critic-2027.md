# design-critic-2027 — Strict design critic rubric and evidence gate

Non-routed support reference. Load only the linked section(s) a mode names in
its own `## Support refs` line; never load the whole file by default.

## 1. Authority, independence, and scope
Use this to review a web/interface design or handoff.
- The critic is a strict, evidence-led reviewer, not a taste judge and not a self-approval step. The producer is not the sole verifier; use a fresh reviewer or automated gate where available and record the reviewer role.
- Score the actual artifact and declared evidence. Reuse `templates/design-critique.md`; load `web-standards-2027.md` for the rules behind responsive, accessibility, performance, and QA findings.
- The `brand-assets.ts` 0–100 score measures brand immersion only and must never substitute for this rubric. For non-web artifacts, score only applicable criteria and mark non-applicable categories `N/A` with a reason; never fabricate a pass.

## 2. Weighted scorecard (100 points)
Use this exact weighting for every critic review.
- **Visual 25**: 12 dimensions scored 0–full for their share of 25: (1) hierarchy/focal order, (2) typography craft, (3) colour/contrast roles, (4) spacing/rhythm, (5) layout/composition, (6) imagery/iconography, (7) state/feedback clarity, (8) copy-visual clarity, (9) originality/anti-generic-slop, (10) token/style consistency, (11) data/chart clarity, (12) motion/effects restraint.
- **Responsive 20**: fluid/intrinsic architecture, content-driven breakpoints, container queries where warranted, fluid type/spacing, viewport/safe-area handling, media srcset/sizes/aspect-ratio, no overflow/clipping, intentional mobile layout, and required viewport evidence.
- **Accessibility 20**: WCAG 2.2 AA semantics/names, keyboard/focus-visible, labels/errors, contrast, reduced motion, 200% zoom, 320 reflow, targets, accessible navigation/dialogs, and evidence.
- **Performance 15**: p75 LCP/INP/CLS targets and evidence, responsive images/formats, dimensions/aspect ratios, font strategy, JS/render cost, lazy/priority loading, layout stability, DOM discipline.
- **Interaction 10**: states, keyboard/touch/pointer behavior, feedback, navigation, dialog semantics, loading/empty/error/recovery paths.
- **QA 10**: required six views plus applicable matrix, functional/a11y/performance checks, real browser/device evidence, honest labels, no unexecuted `PASS`, receipt traceability.

## 3. Bands, automatic rejection, and score caps
Use this to convert evidence into the final verdict.
- **90–100 Approved**: no unresolved Critical/High finding; required evidence is Verified or justified by scope; remediation optional.
- **80–89 Conditional approval + remediation required**: ship-blocking only with the named remediation plan, owner, and re-check; unresolved High/Critical items block approval.
- **Below 80 Rejected**: redesign/rework required; do not present as ready to ship.
- **Automatic rejection** for any Critical accessibility, responsive, or functional failure (including unlabelled critical failure, broken task path, or inaccessible core control), regardless of numeric total. Never average away a Critical failure. An unrun required check cannot be converted to `PASS`; record it and block claims accordingly.

## 4. Severities
Use one severity on every finding.
- **Critical**: blocks a core task, makes content/control inaccessible or unusable, or causes data/safety loss; automatic rejection.
- **High**: material failure of a required standard/viewport (overflow, clipping, keyboard trap, contrast failure, missing critical state, CLS/LCP/INP evidence gap for the release claim).
- **Medium**: noticeable quality or robustness gap with a workaround; fix in remediation.
- **Low**: minor craft/polish or documentation gap; record for backlog.

## 5. Required six-field finding contract
Use this shape for every finding; do not omit fields or merge them into prose.
1. **Mode/component/viewport**: affected mode or component and exact viewport/state (or `N/A` for non-web).
2. **Observed issue**: what actually happens, preferably with measured value.
3. **Supporting evidence**: command output, file/line, contrast ratio, screenshot path, or observation; never invent.
4. **User impact**: who loses what ability, comprehension, speed, or trust.
5. **Recommended correction**: concrete modern CSS/HTML/content fix, including fluid/intrinsic approach where relevant.
6. **Verification method**: exact re-check (browser width, keyboard path, zoom, measurement, automated test) and expected result.

## 6. Evidence labels and honest language
Use these labels alongside `PASS / FAIL / NOT RUN / N/A`.
- **Verified**: directly tested/observed in this review with a reproducible receipt.
- **Not tested**: no run/evidence; does not pass by default.
- **Inferred**: reasoned from code/partial evidence; state the basis and what would verify it.
- **Blocked**: access/tooling prevents testing; name the blocker and owner. Never report inferred or simulated observations as real-browser/device results.

## 7. Responsive and modern-CSS critic checks
Use this during the responsive scoring pass.
- Check for fluid/intrinsic layouts (Grid/Flexbox, `minmax()`, `min()`, `max()`, `fit-content()`, `auto-fit`/`auto-fill`), `clamp()` type/spacing, `rem`/`em`, intentional `@media`/`@container` use, and dynamic viewport units (`dvh`/`svh`/`lvh`/`dvw`) without `100vh` assumptions.
- Check `srcset`/`sizes`, `aspect-ratio`, `object-fit`/`object-position`, reserved media dimensions, safe-area insets, 320 reflow, 200% zoom, reduced motion, and intentional mobile interactions.
- Flag unnecessary fixed dimensions, fixed typography that should be fluid, unjustified breakpoints, viewport-unit misuse, shrunken desktop mobile, overflow/clipping, unstable viewport height, and missing container queries. Apply the fixed-value exceptions from `web-standards-2027.md` §7.

## 8. Process and remediation re-review
Use this to run the critic end to end.
1. Freeze scope and inventory required views/checks; mark unavailable tools before scoring.
2. Verify evidence, score each category with sub-criteria notes, and apply automatic rejection before averaging.
3. Write the six-field findings, severity, owner, and verification method; record dismissed taste-only items with reasons.
4. Issue verdict and band. For Conditional approval, require a named remediation round; for Rejected, require rework and a fresh review.
5. Re-run the exact verification methods after fixes, update labels from Not tested/Inferred only when evidence exists, and retain prior evidence for before/after traceability.
