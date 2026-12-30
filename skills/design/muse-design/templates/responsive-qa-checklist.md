# Responsive QA checklist — 2027 web standard

Use for web pages, screens, product UI, component kits, web embeds, and
web-rendered artifacts. Mark every line `PASS / FAIL / NOT RUN / N/A` with a
receipt; `N/A` needs a reason. Never mark unexecuted browser checks `PASS`.

## 1. Scope and applicability

- Artifact / mode / component:
- URL, file, or build:
- Applicability: web/interface / non-web (`N/A` reason):
- Browser(s), device/emulator, OS, DPR, test date, verifier:
- States/routes in scope:
- Required views: 1440, 390, 320, 768, 1280, 1920 CSS px.
- Full matrix: 320, 360, 390, 430, 480, 640, 768, 900, 1024, 1280, 1440,
  1920, 2560, 3440 CSS px, plus emulated 4K/5K CSS viewports 3840×2160 / 5120×2880
  (mark each view passes, fails, or not run; label physical/HDR as `NOT RUN` unless tested).

## 2. Viewport evidence matrix

| CSS-px width | 1440 ref | 390 mobile | 320 reflow | 768 | 1280 compact | 1920 | Other matrix |
|---|---|---|---|---|---|---|---|
| Checked? (Y/N) | | | | | | | |
| Horizontal overflow? | | | | | | | |
| Clipping/overlap? | | | | | | | |
| Layout/screenshot path | | | | | | | |
| Notes | | | | | | | |

## 3. Responsive architecture audit

- [ ] Mobile-first CSS; content-driven `@media` only where justified; no rigid device-width design.
- [ ] Layout uses CSS Grid/Flexbox/intrinsic sizing (`minmax()`, `min()`, `max()`, `fit-content()`, `auto-fit`/`auto-fill`) instead of absolute positioning where avoidable.
- [ ] `@container`/`container-type` used for component-level adaptation where appropriate.
- [ ] Fluid `clamp()` type, spacing, and layout tokens; `rem`/`em` for type and scalable spacing.
- [ ] Viewport units used by semantics (`dvh`/`svh`/`lvh`/`dvw`, `cqw` where appropriate); no `100vh` assumption; `env(safe-area-inset-*)` respected.
- [ ] Media uses `srcset`/`sizes` where appropriate, modern formats/fallbacks, explicit dimensions or `aspect-ratio`, `object-fit`/`object-position`; no distortion/overflow.
- [ ] Fixed px values limited to documented exceptions (hairlines, icon strokes, tiny shadows, technical/embedded/integration minimums); every other fixed dimension has a reason.
- [ ] Mobile layout is intentional, not a shrunken desktop; no fixed line/character assumptions.

## 4. Accessibility checks (WCAG 2.2 AA)

- [ ] Semantic landmarks/headings, accessible names, labels, helper/error associations.
- [ ] Full keyboard path, logical focus order, visible `:focus-visible`, no traps; dialogs/navigation accessible with focus return.
- [ ] Text contrast ≥4.5:1 body, ≥3:1 large; focus/control boundaries ≥3:1; no colour-only meaning.
- [ ] 200% browser/text zoom and 320 CSS-px reflow keep content/controls usable.
- [ ] Targets ≥24×24 CSS px where exceptions do not apply; ~44–48px preferred for touch.
- [ ] `prefers-reduced-motion` respected; states (default, hover, focus, active, disabled, loading, empty, error, success) covered.
- [ ] Scroll/motion follows `templates/scroll-motion.md`: no scroll-jacking or motion-gated content, bounded sticky/pins, keyboard/anchor/back/forward scrolling, flashing ≤3/sec, pause/stop for auto-loop >5s, hover/focus content dismissible; rendered-motion report validated by `scripts/rendered-motion.ts`.

## 5. Performance checks (p75 targets)

- [ ] LCP ≤2.5s, INP ≤200ms, CLS ≤0.1 at p75; field/lab source and date recorded.
- [ ] Above-fold/LCP resource prioritized; below-fold media lazy-loaded.
- [ ] Responsive images/formats, font loading/fallbacks, reduced JS/render cost, stable layout, controlled DOM size.

## 6. Functional and interaction QA

- [ ] Primary flow, error/empty/recovery paths, navigation, dialogs, forms, and touch/keyboard interactions work.
- [ ] Real browser/device evidence captured; simulation/preview HTML is labelled as such and never counted as real-device testing.
- [ ] Regression comparison against baseline attached; unexplained differences resolved.

## 7. Receipts and verdict

| Check | Method/device | Result (`PASS / FAIL / NOT RUN / N/A`) | Evidence label (`Verified / Not tested / Inferred / Blocked`) | Receipt / note |
|---|---|---|---|---|
| Six required views | | | | |
| Full matrix (where applicable) | | | | |
| Keyboard/focus/zoom/reflow | | | | |
| Core Web Vitals p75 | | | | |
| Rendered scroll/motion checks (`scroll-motion.md`) | | | | |
| Tell-scan text heuristics (`tell-scan.ts`; label `Inferred`, never rendered proof) | | | | |
| Kept report (`audit-report.md` at `.agents/audits/<artifact>-audit.md`; append-only) | | | | |
| Functional paths | | | | |

- Unrun/blocked checks and reasons:
- Next owner / remediation / re-test:
