# responsive-css — Shared modern CSS, fluid scale, and mobile-to-5K architecture
Non-routed support reference. Load only the linked section(s) a mode names in
its own `## Support refs` line; never load the whole file by default.
## 1. Responsive spectrum
Design and validate across the full viewport range; 1440px is a reference
canvas, never a maximum. Breakpoints are content decisions, not device presets.
| Target | Range |
|---|---|
| Small mobile | 320–375px |
| Standard mobile | 375–430px |
| Large mobile | 430–640px |
| Tablet | 640–1024px |
| Compact desktop | 1024–1280px |
| Standard desktop | 1280–1440px |
| Expanded desktop | 1440–1920px |
| Large desktop | 1920–2560px |
| Ultrawide | 2560–3440px |
| 4K / 5K | 3840px / 5120px |
- Design mobile intentionally, not as a squeezed desktop; never allow unintended
  horizontal overflow.
- Preserve hierarchy, readable line length, and deliberate composition at every
  size. Do not scale everything proportionally with the viewport.
- Use viewport queries for major structural changes and container queries for
  component-level adaptation.
## 2. Modern CSS architecture
Prefer native platform capabilities and maintainable, component-scoped CSS:
- Layout/intrinsic: Grid, Flexbox, `subgrid`, `minmax()`, `auto-fit`/`auto-fill`,
  `fit-content`, `min-content`/`max-content`, `aspect-ratio`, and `%`/`fr`
  before fixed widths.
- Adaptation/architecture: container queries (`container-type: inline-size`,
  `cqi`/`cqw`), `@layer`, `@scope` where supported, `@supports` feature queries,
  logical properties, and native nesting only when the toolchain supports it;
  avoid selector sprawl, deep nesting, `!important`, and redundant overrides.
- Fluid/typed tokens: `clamp()`, `min()`, `max()` with bounded limits; `@property`
  for typed custom properties when animating or inheriting; no breakpoint-by-
  breakpoint font-size overrides.
- Modern selectors/units: `:is()`, `:where()`, `:has()` where appropriate;
  `text-wrap: balance`/`pretty`, variable fonts with `font-optical-sizing`,
  `scrollbar-gutter: stable`, `overscroll-behavior`, and `env(safe-area-inset-*)`
  where useful.
- Progressive enhancement: prefer Baseline/platform features with fallbacks and
  feature detection; do not assume experimental APIs exist in every browser.
- Do not add JavaScript to solve a layout problem CSS can handle natively.
```css
.container {
  width: min(calc(100% - 2 * var(--page-gutter)), var(--container-wide));
  margin-inline: auto;
}
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
  gap: clamp(1rem, 2vw, 2rem);
}
.card-wrapper { container-type: inline-size; }
.card { display: grid; grid-template-columns: 1fr; }
@container (min-width: 35rem) {
  .card { grid-template-columns: 1fr 1.2fr; }
}
```
## 3. Fluid typography and spacing
- Use `clamp()` for responsive type and spacing with explicit bounds; headings
  may scale more aggressively than body text.
- Body copy: readable size, line-height ~1.5, and a `ch`-based measure (roughly
  60–75ch). Never let large displays produce extremely long lines.
- Keep line height, letter spacing, weight, and contrast deliberate at each
  step; avoid thin weights at small sizes and untuned display tracking.
- Use `rem` for type and spacing so user text-size preferences are respected;
  `em` for component-local scale; `ch` for measure; `%`, `fr`, and intrinsic
  units for layout.
- Use modern viewport units deliberately: `dvh`/`svh`/`lvh` for viewport-height
  behavior, `dvw`/`vw` sparingly for fluid values, with safe fallbacks.
- Define font fallback metrics (`size-adjust`, ascent/descent overrides) and a
  `font-display` strategy to reduce layout shift and invisible text; prefer
  variable fonts with optical sizing where the brand uses them.
- Fixed px remains valid for hairlines, borders, icons, optical adjustments, and
  genuinely stable component dimensions. It is not a blanket ban, and not a
  default for layout, spacing, or type.
- Spacing follows a stated scale; prefer space, then surface shift, then
  dividers. Keep intra-group spacing clearly smaller than inter-group spacing.
## 4. Container and layout patterns
- Set a reading container (`~60–75ch`) for prose and a wide container for
  primary content; constrain line length independently of the viewport.
- Use full-width sections selectively for backgrounds, imagery, and composition.
- Use container queries for cards, navigation, tables, and sidebars that must
  adapt to their slot rather than the window.
- Collapse by content breakpoints; test at 320px, 390px, 768px, 1280px, 1440px,
  1920px, 2560px, and large-screen targets as applicable.
- Tables and dense controls transform intentionally on small screens: priority
  columns, stacked rows, or a scrollable region with pinned identity; never a
  squeezed desktop table.
- Preserve focus order, reading order, and logical heading structure when the
  visual order changes.
## 5. Large-screen composition
At 1440–5120px, improve composition rather than only widening containers:

- Expanded editorial layouts, asymmetric grids, multi-zone dashboards, wider
  image compositions, supporting navigation, and contextual detail where useful.
- Keep readable measures; avoid stretched cards, oversized paragraphs, and
  empty voids that do not add hierarchy.
- Cap line length and control type scaling; use consistent visual anchors.
- Add columns or secondary zones only when space genuinely supports the task.
- Do not add 4K/5K-specific breakpoints when intrinsic CSS already solves it.
- Validate ultrawide, 4K, and 5K layouts where practical. No physical display
  needed: emulate CSS viewports 3840×2160 / 5120×2880 (device scale factor 1),
  label the receipt `emulated layout`, and keep physical/HDR checks `NOT RUN`
  unless actually tested.
## 6. Responsive media
- Reserve geometry with intrinsic `width`/`height` attributes or `aspect-ratio`
  to prevent layout shift; apply `object-fit`/`object-position` deliberately.
- Serve responsive sources with `srcset` and `sizes`; use `<picture>` when
  mobile and desktop need materially different crops (art direction).
- Prefer modern formats with fallbacks (for example AVIF/WebP with a legacy
  source where needed); do not ship oversized assets to small screens.
- Lazy-load appropriate below-the-fold imagery; do not lazy-load the likely
  LCP/hero image indiscriminately. Use `fetchpriority="high"` for the LCP image
  and `decoding="async"` where appropriate.
- Match image quality to display density without shipping unnecessary pixels;
  provide meaningful alt text and preserve aspect-ratio crops.
- Keep decorative media out of the accessibility tree; provide captions or
  transcripts for meaningful audio/video.
