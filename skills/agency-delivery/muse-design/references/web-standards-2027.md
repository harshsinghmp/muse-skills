# web-standards-2027 — Shared 2027 web design, responsive, accessibility, and performance standard

Non-routed support reference. Load only the linked section(s) a mode names in
its own `## Support refs` line; never load the whole file by default.

## 1. Authority, applicability, and N/A
Use this before applying web rules to any deliverable.
- This standard governs web pages, screens, product interfaces, component kits, web embeds, and web-rendered artifacts; it does not force a page matrix onto logos, social exports, stand-alone graphics, decks, video storyboards, or print.
- For non-web deliverables, record `N/A` with the reason (for example "fixed 1080×1080 social export; no reflow matrix"). Apply only the relevant contrast, legibility, alt-text, safe-area, or handoff rules. Never claim a web QA pass for a non-web artifact.
- Client brand tokens, approved references, and existing framework constraints win over defaults; record the rationale and evidence. Preserve specialized mode workflows and smallest coherent changes.

## 2. Viewport baseline and test matrix
Use this when specifying, building, or testing responsive behavior.
- Default direction is **mobile-first**; desktop is a starting reference, not a minimum content width or a maximum layout cap. 2027 desktop reference: **1440×900 CSS px at DPR 1**; mandatory mobile view: **390 CSS px**. **320 CSS px** is mandatory reflow. **1280 CSS px** is a compact-laptop test, and **1024 CSS px** is an optional tablet test.
- Test widths: **320, 360, 390, 430, 480, 640, 768, 900, 1024, 1280, 1440, 1920, 2560, 3440 CSS px**. These are test viewports, not mandatory breakpoints. Suggested breakpoints **640, 768, 1024, 1280, 1536** are allowed only when content or layout justifies them; never design around rigid device presets.
- Required QA views are **1440, 390, 320, 768, 1280, 1920**; run the full matrix where layout, content, media, or interactions change materially.
- Large-screen layout can be validated without a physical 4K/5K display: emulate CSS viewports `3840×2160` (4K) and `5120×2880` (5K) at DSF 1, plus `2560×1440` / `3440×1440` where available. Label receipts `emulated layout`; physical sharpness, HDR, wide-gamut, and device performance remain `NOT RUN` unless actually tested. See `visual-qa.md` §1 and `scripts/visual-qa-runner.ts`.

## 3. Responsive layout architecture
Use this when choosing layout primitives and adaptation points.
- Prefer **CSS Grid, Flexbox, and intrinsic layout** over absolute positioning; use `minmax()`, `min()`, `max()`, `fit-content()`, `auto-fit`, and `auto-fill` where appropriate.
- Use `@media` for viewport-level changes and `@container` with `container-type` for component-level adaptation where appropriate. Choose breakpoints from content/layout pressure, never device names or habit.
- Use `@layer`/`@scope` where supported for explicit cascade boundaries, `@property` for typed custom properties when animating/inheriting, and `@supports`/feature queries with fallbacks; prefer Baseline/platform features (progressive enhancement) over experimental assumptions. Use `:is()`, `:where()`, `:has()` deliberately; avoid selector sprawl, deep nesting, and `!important`.
- Mobile layouts must be intentionally designed (reordered priorities, stacked controls, touch navigation), never a shrunken desktop. Avoid fixed widths/heights that clip, overflow, or make content inaccessible; use `max-width` for readable content measure rather than constraining the whole application unnecessarily, and prefer `min-height` for content-bearing sections.

## 4. Fluid sizing and typography
Use this when setting type, spacing, component dimensions, or grid values.
- Use `clamp()` for fluid typography, spacing, component dimensions, and layout values where appropriate; use `rem`/`em` for scalable type and spacing. Never use viewport units as the sole basis for text sizing.
- Use `%`, `fr`, `vw`, `vh`, `dvh`, `svh`, `lvh`, `dvw`, and `cqw` only where their semantics fit the property. Avoid viewport-unit overuse or misuse; do not mechanically replace every `px` value.
- Establish fluid tokens rather than one-off values: type scale, section/component spacing, container widths, radii, and readable measure. Avoid layouts that depend on content being a fixed number of lines or characters.
- Use `text-wrap: balance`/`pretty` where useful, variable fonts with `font-optical-sizing`, and fallback metrics (`size-adjust`, ascent/descent overrides) plus a `font-display` strategy to reduce layout shift and invisible text.

## 5. Modern viewport handling and safe areas
Use this for full-height shells, mobile chrome, notches, and sticky elements.
- Know the difference: `vh` is the large viewport baseline; `svh` is the stable small viewport; `lvh` is the large viewport; `dvh` tracks the dynamic viewport as browser chrome expands/collapses. Do not assume `100vh` equals the currently visible mobile viewport.
- Use `dvh` for full-height app shells and dynamic layouts, `svh` when stable small-viewport sizing is preferable, and `dvw` only when viewport-relative width is genuinely appropriate.
- Account for mobile browser chrome, notches, and gesture areas with `env(safe-area-inset-*)`; verify sticky headers/footers and dialogs at dynamic viewport changes.
- Use `scrollbar-gutter: stable`, `overscroll-behavior`, and `env(safe-area-inset-*)` where they prevent layout shift or scroll chaining; never make scrollbars invisible or too small to drag.

## 6. Images and media
Use this when placing, styling, or auditing media.
- Use responsive images with `srcset` and `sizes` where appropriate, modern formats with fallbacks, and explicit dimensions or `aspect-ratio` to reserve space and prevent layout shift.
- Use `object-fit` and `object-position` intentionally; ensure media scales without distortion or horizontal overflow. Lazy-load below-the-fold media, prioritize the above-the-fold hero/LCP asset with `fetchpriority="high"` where appropriate, use `decoding="async"` where useful, and give informative alt text (or empty alt for decorative media). Use `<picture>` when mobile/desktop need materially different crops.

## 7. Fixed values: exception, not default
Use this during design review, implementation review, and strict critique.
- Fixed pixel values are permitted only with a documented technical/design reason: 1px borders/hairlines, icon stroke widths/optical alignment, small controlled shadows/decorative details, minimum technical control/embedded dimensions, or exact dimensions required by an external integration or asset specification.
- Flag for correction: unnecessary fixed widths/heights; fixed typography that should be fluid; unjustified breakpoints; viewport-unit overuse/misuse; mobile layouts that merely shrink desktop; horizontal overflow, clipping, or unstable viewport-height behavior; components that should use container queries but rely on global breakpoints.
- Each responsive finding names file/component, actual failure, modern CSS correction, and verification method.

## 8. Accessibility and robustness (WCAG 2.2 AA)
Use this for every web/UI deliverable and interface-rendered artifact.
- Default to **WCAG 2.2 AA**: semantic HTML and heading order, landmarks, accessible names, labeled controls with specific error/helper association, keyboard operation with visible `:focus-visible`, logical focus order, no keyboard traps, accessible navigation and dialogs with focus return.
- Contrast: body text ≥4.5:1, large text ≥3:1, focus/control boundaries ≥3:1; never colour-only meaning. Validate actual foreground/background pairs (OKLCH lightness alone is not proof; see `color-tokens.md` §4). APCA Lc may be optional secondary evidence only; WCAG 2.2 AA remains the gate. Support **200% browser/text zoom** and **320 CSS-px reflow** without loss of content or unnecessary horizontal scrolling.
- Prefer native semantics/APIs (`button`, `a`, `<dialog>`, `details`/`summary`, `popover`, `inert`); use ARIA only for real gaps. Use persistent labels, `autocomplete`/`inputmode`/`enterkeyhint` where useful, `:user-invalid`/`:user-valid` after interaction, linked error summaries, and focus return after overlays. Respect `prefers-reduced-motion`, `prefers-reduced-transparency`, `prefers-contrast`, and `forced-colors`; keep controls/text usable at all supported widths. Pointer targets must meet at least **24×24 CSS px** where WCAG 2.2 exceptions do not apply; prefer **~44–48px** touch targets and keep dense desktop controls from crowding. Never claim AA or responsive compliance without measured/browser evidence.

## 9. Performance and Core Web Vitals
Use this when designing or reviewing any web surface; performance is part of the design spec.
- Targets at **p75** field data: **LCP ≤ 2.5s**, **INP ≤ 200ms**, **CLS ≤ 0.1**. Report lab data separately from field data and never infer field p75 from a single local run.
- Optimize responsive images/formats/sizes, explicit dimensions/aspect ratios, font loading/subsetting/fallbacks, and reduced JavaScript/render cost. Lazy-load below-fold work, prioritize above-fold/LCP content, keep layout stable, and avoid excessive DOM or animation work. Use `content-visibility`/`contain` for measured offscreen regions where appropriate, avoid `will-change` sprawl, and respect the project framework without removing quality.

## 10. QA, evidence, and cross-mode loading map
Use this when planning validation, reporting, or handing off.
- Required QA: visual at 1440/390/320/768/1280/1920 plus full matrix where appropriate; functional, accessibility, and performance QA; actual browser/device evidence. Never present screenshot simulation or generated preview HTML as real-device testing, and never mark an unexecuted test `PASS`. Use `scripts/visual-qa-runner.ts` for emulated multi-viewport captures/pixel diff where Playwright is available; it reports `NOT RUN` when unavailable and labels 4K/5K captures as emulated layout.
- Evidence labels: **Verified** (directly observed/tested), **Not tested** (no evidence/run), **Inferred** (reasoned from code or partial data), **Blocked** (tool/access prevents testing). Keep separate from check statuses `PASS / FAIL / NOT RUN / N/A`.
- Load map: `ui`, `wireframe`, `ux`, `dashboard`, `uikit`, `prototype`, `audit`, `canvas`, `brand-immersion` load §1–§10 as relevant; `ux-writing` loads §1, §4, §8, §10; `scope` loads §2–§9; `3d` loads §5, §6, §9, §10; `story` loads §1, §4, §8, §10; `slides`, `socials`, `graphics`, `logo`, `branding` load §1 plus applicable §8/§10 rules and record N/A for the page matrix.
