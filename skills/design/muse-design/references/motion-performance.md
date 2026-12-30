# motion-performance — Shared motion, interaction, and frontend performance standard

Non-routed support reference. Load only the linked section(s) a mode names in
its own `## Support refs` line; never load the whole file by default.

## 1. Motion principles and interaction states

- Motion communicates hierarchy, state change, continuity, and feedback; it is
  never required to understand or operate the interface.
- Define tokens for durations and easing; keep micro-interactions short and
  press feedback immediate. Loading feedback appears after ~300ms.
- Use motion deliberately: one purposeful effect per surface, not decorative
  animation on every element.
- Specify default, hover (where hover-capable), focus-visible, active/pressed,
  disabled, loading, error, and success states for interactive components.
- Respect state precedence: disabled > loading > active > focus > hover >
  default. Use real disabled semantics, not only opacity plus `pointer-events`.
- Ensure hover, focus, and active treatments remain distinguishable in both
  light and dark themes and under forced-colors mode.

## 2. Modern CSS motion

- Prefer CSS transitions and transforms (`transform`, `opacity`) for interface
  motion; animate layout properties sparingly because they trigger reflow.
  Use `@starting-style` and `transition-behavior: allow-discrete` for entry/exit
  transitions of popovers/dialogs where supported.
- Use transform-based animation and appropriate easing; avoid bounce, elastic,
  or ambient motion that competes with reading or data tasks.
- Use scroll-driven animations and the View Transitions API as progressive
  enhancement only, with a complete non-animated fallback and feature detection.
- Scripted animation is justified only when CSS cannot express the task; avoid
  adding animation libraries without a clear technical reason.
- Keep durations consistent through tokens such as `--duration-fast`,
  `--duration-normal`, and an easing token set.

```css
:root {
  --duration-fast: 150ms;
  --duration-normal: 250ms;
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);
}

.panel {
  transition: transform var(--duration-normal) var(--ease-standard),
    opacity var(--duration-fast) var(--ease-standard);
}
```

## 3. Reduced motion and inclusive interaction

- Honor `prefers-reduced-motion: reduce`: remove non-essential transforms,
  parallax, auto-rotation, continuous loops, and scroll-linked effects. Also
  respect `prefers-reduced-transparency`, `prefers-contrast`, and forced-colors
  where surfaces/backdrops depend on blur or translucency.
- Keep essential state feedback (for example focus, validation, or loading
  status) understandable without motion; replace movement with an instant or
  opacity-only cue where needed.
- Do not use autoplaying, looping video or auto-rotating 3D as the only way to
  understand content. Provide pause/play controls for moving content that lasts
  more than five seconds.
- Ensure motion never becomes a prerequisite for navigation, content access, or
  task completion.

## 4. Core Web Vitals and frontend performance

- Design with LCP, INP, and CLS in mind: prioritise the likely largest
  above-the-fold content, keep interactions responsive, and reserve media
  geometry to prevent layout shift.
- Optimize images and fonts: responsive sizes, modern formats with fallbacks,
  explicit dimensions/aspect ratios, appropriate preload for critical fonts, and
  `font-display` choices that avoid invisible text.
- Lazy-load below-the-fold imagery and heavy embeds; never lazy-load the hero or
  likely LCP image indiscriminately.
- Prefer platform capabilities before dependencies. Do not add libraries,
  frameworks, or runtimes without a clear technical justification; preserve the
  existing project stack unless a change is approved.
- Reduce unnecessary DOM complexity, render-blocking CSS/JS, duplicated
  components, and excessive hydration. Use semantic HTML and native controls
  where they satisfy the need; use `content-visibility`/`contain` for large
  offscreen regions where measured, and avoid `will-change` sprawl.
- For 3D, canvas, or media-heavy surfaces define a budget, cap device pixel
  ratio, defer offscreen loading, and provide static fallbacks for low-end or
  unsupported devices.

## 5. Performance verification and reporting

- Measure with available tooling (browser performance panel, Lighthouse-class
  tests, rendered timing, or build output); state what was measured and on what
  environment.
- Report layout stability, image/font loading behavior, interaction latency, and
  bundle/CSS/JS weight where relevant. Do not claim performance from visual
  inspection alone.
- When browser/network tooling is unavailable, mark the probe `NOT RUN` with a
  reason and state what remains unverified. Use `PASS / FAIL / NOT RUN / N/A`
  with receipts.
