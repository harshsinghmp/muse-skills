# color-tokens — Shared OKLCH colour architecture, token tiers, and contrast rules

Non-routed support reference. Load only the linked section(s) a mode names in
its own `## Support refs` line; never load the whole file by default.
## 1. OKLCH-first colour architecture
Use `oklch()` as the authoring space for new systems: perceptual lightness,
predictable chroma, and hue control without HSL's lightness distortions.
- Define brand, surface, text, border, action, and semantic colours as tokens,
  never as arbitrary component literals.
- Build tonal ramps from a consistent hue/chroma strategy: surfaces low chroma,
  text low-to-mid chroma, accents controlled; do not pick each step by eye.
- Reserve the strongest accent for the most important action or focal point.
  Test hierarchy in grayscale and pair colour with text, shape, or pattern.
- Treat the palette as a system: light and dark modes are token maps over the
  same roles, not separate hand-picked palettes.
- Do not infer contrast from OKLCH `L` alone. Different hues and chroma at the
  same lightness have different relative luminance; validate actual pairs.

```css
:root {
  --color-primary: oklch(55% 0.18 250);
  --color-secondary: oklch(65% 0.12 190);
  --surface-base: oklch(99% 0.005 250);
  --surface-raised: oklch(96% 0.008 250);
  --text-primary: oklch(22% 0.015 250);
  --text-secondary: oklch(48% 0.015 250);
  --color-success: oklch(65% 0.16 150);
  --color-warning: oklch(78% 0.15 85);
  --color-danger: oklch(58% 0.2 25);
  --border-subtle: oklch(88% 0.01 250);
}
```
These values are illustrative starting points, not universal brand colours.
Client tokens override defaults; never invent over an existing brand system.
## 2. Token tiers and naming
Separate three tiers so brand changes do not ripple through every component:

1. **Primitive tokens** — raw palette and scale values (`color-blue-600`,
   `space-4`, `radius-md`). Never used directly by components.
2. **Semantic tokens** — meaning and role (`color-action`, `surface-raised`,
   `text-secondary`, `border-subtle`, `focus-ring`). Components consume these.
3. **Component tokens** — local aliases when a component needs a deliberate
   override (`button-bg`, `button-bg-hover`, `input-border-error`).

Naming rules:
- Name by role, not appearance: `surface-raised`, not `light-gray-box`.
- Keep one term per concept across light/dark and modes.
- Use kebab-case CSS custom properties with a consistent category prefix.
- Alias semantic tokens to primitives; alias component tokens to semantic
  tokens. Do not duplicate raw values at multiple tiers.
- Keep token categories complete: colour, typography, font weight, line height,
  letter spacing, spacing, container width, breakpoint where needed, border
  width, radius, shadow, z-index, transition, duration, and component size.
- Use fluid values where appropriate; keep fixed values for genuinely stable
  details (borders, icon sizes, optical adjustments, control minimums).
## 3. CSS custom properties
Make CSS custom properties the single runtime source of truth. Emit a small
theme block and let components reference semantic or component tokens.

```css
:root {
  color-scheme: light dark;
  --color-action: var(--color-primary);
  --color-action-hover: color-mix(in oklch, var(--color-primary) 88%, black);
  --focus-ring: var(--color-action);
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --surface-base: oklch(18% 0.012 250);
    --surface-raised: oklch(23% 0.014 250);
    --text-primary: oklch(95% 0.008 250);
    --text-secondary: oklch(76% 0.012 250);
    --border-subtle: oklch(34% 0.014 250);
  }
}
```

- Do not hardcode a colour in a component when a suitable token exists.
- Use `color-mix()` for predictable hover, focus, tint, and translucent surface
  variants; do not invent unrelated hex colours per component.
- Keep component overrides scoped to the component; do not fork the palette.
- DTCG token files and CSS custom properties should map one-to-one by role.
## 4. Contrast and accessible colour
Validate actual foreground/background pairs rendered in both themes; check the
composed values (including opacity and `color-mix()` results), not only the
token names.

- WCAG 2.2 AA: normal text ≥ 4.5:1; large text ≥ 3:1; UI controls, focus
  indicators, and meaningful boundaries ≥ 3:1 against adjacent colours.
- Never use colour alone for state, error, selected, or chart meaning.
- Test hover, active, focus-visible, disabled, error, and selection states.
- Verify palette hierarchy in grayscale; avoid low-contrast muted text.
- For text over imagery, measure the actual composited result or provide a
  contrast-bearing scrim/surface.
- No contrast claim without a measured ratio or a `NOT RUN` receipt. APCA Lc may be reported as optional secondary perceptual evidence; WCAG 2.2 AA remains the compliance gate.
## 5. Themes, gamut, and fallbacks
- Support light and dark via semantic token sets; test both, not only one.
- Wide-gamut OKLCH colours can exceed sRGB. Keep a tested sRGB fallback where
  browser or display support matters, using progressive enhancement:

```css
.action {
  background: var(--color-action-fallback, #2563eb);
}

@supports (color: oklch(55% 0.18 250)) {
  .action { background: var(--color-action); }
}
```

- Prefer token values that stay inside the intended display gamut when exact
  colour matching matters; verify important brand colours on target displays.
- Use `color-scheme` + `light-dark()` for simple mode-aware values and
  `@property` for typed semantic tokens; test `forced-colors` and
  `prefers-contrast` states, and gate wide-gamut (`color-gamut`/`dynamic-range`)
  enhancements with fallbacks.
- Use `color-scheme` for native form/scrollbar theming; scrollbar brand tinting
  is optional and must remain usable/contrasting.
- Never claim a mathematically different OKLCH colour automatically meets AA.
