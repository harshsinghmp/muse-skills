# Brand Immersion & Adaptive Asset Standard

> **The Agency Polish Invariant**: a website or application looks amateur when it
> retains default browser artifacts (generic blue selection boxes, default OS
> scrollbars, jarring rectangle focus outlines, or missing/static dark-tab
> favicons). A premium digital product extends brand identity into every
> micro-interaction.

## Critical rules
- Consume the existing brand tokens/source first; never invent colors over them. If no token source exists, run read-only `scope` source extraction (`scripts/source-extract.ts`: intended theme/token definitions vs shipped overrides, near-duplicate colour folding, `UNKNOWN` hover/focus/breakpoint/state gaps, validated `design-contract.json`; fail loudly on unreadable source; skip repo-wide UI initialisation for fixed-canvas graphics or decks unless brand matching is explicitly needed) or mark values `ASSUMED`.
- The scaffold commands are opt-in and must respect existing CSS variables before
  falling back to defaults; never overwrite client tokens or files without
  explicit approval.
- Every color pair and contrast claim is measured to WCAG 2.2 AA; unverified
  checks are reported as `NOT RUN` with a reason.
- Keyboard accessibility is preserved: no `outline: none` without a visible
  focus alternative, and no focus ring clipping on rounded components.
## Intake
- Existing brand tokens/source (`brand.md`, DTCG tokens, CSS variables), target surfaces (web app/site/non-web), current artifact files, approval gate, and available browser/device tooling; ask at most one blocking question.

## Deliverable
Token-bound brand immersion code or audit report covering `::selection`, optional brand-tinted scrollbars (native is `N/A`), `:focus-visible` ring, adaptive light/dark SVG favicon and web manifest, plus measured contrast pairs, audit JSON receipts, and `PASS / FAIL / NOT RUN / N/A` check table.

## Procedure
1. Consume existing tokens; if none exist run read-only `scope` source extraction into a validated `design-contract.json` or mark values `ASSUMED`.
2. Implement the four micro-interaction/asset surfaces in sections 1–4, preserving client tokens and keyboard access.
3. Run `brand-assets.ts` audit/scaffold in dry-run then approved write; record contrast and evidence.
4. Complete the mode checks below and route any broader UI/brand work.

## 1. Brand Selection Styling (`::selection`)
Never allow the default OS blue highlight to break a bespoke brand palette.

- Foreground and background use semantic tokens.
- Selection contrast between background and text meets AA (4.5:1 minimum).

```css
::selection {
  background-color: var(--color-brand-highlight, oklch(0.85 0.15 85));
  color: var(--color-brand-foreground, oklch(0.15 0.05 85));
}
```

## 2. Branded Scrollbars (optional brand expression)
Scrollbars are platform chrome, but a subtle brand-tinted thumb is valid brand
expression when usability stays as good as native. Native scrollbars are the
default; absence of custom styling is `N/A`, never a failure.

- Use standard CSS (`scrollbar-width`/`scrollbar-color`) or a
  `::-webkit-scrollbar` fallback; keep a visible draggable thumb with a usable
  hit area (about 10–12px, not 6px/`thin`) and adequate contrast.
- Keep tracks transparent/subtle; never make the scrollbar invisible, tiny, or
  the only cue that content scrolls.
```css
* {
  scrollbar-width: auto;
  scrollbar-color: var(--color-border-subtle, oklch(0.55 0.04 250)) transparent;
}
*::-webkit-scrollbar { width: 10px; height: 10px; }
*::-webkit-scrollbar-track { background: transparent; }
*::-webkit-scrollbar-thumb {
  background-color: var(--color-border-subtle, oklch(0.55 0.04 250));
  border-radius: 9999px;
}
```

## 3. Keyboard Focus Ring Aesthetics (`:focus-visible`)
Removing outlines destroys keyboard accessibility, while default browser focus
rings draw misaligned squares around rounded components.

- Standard: an offset ring on `:focus-visible` that inherits the element's
  border-radius to avoid square-on-pill clipping.
- Contrast of the ring against adjacent surfaces is at least 3:1.

```css
:focus-visible {
  outline: 2px solid var(--color-focus-ring, oklch(0.6 0.2 260));
  outline-offset: 2px;
  border-radius: inherit;
}
:focus:not(:focus-visible) {
  outline: none;
}
```

## 4. Adaptive Dark/Light SVG Favicon and Web App Manifest
A single static dark favicon becomes invisible when a user switches to a dark
browser tab theme, and default host favicons look unmaintained.

### Adaptive SVG Favicon (`public/favicon.svg`):

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <style>:root { fill: #111827; } @media (prefers-color-scheme: dark) { :root { fill: #f9fafb; } }</style>
  <path d="M16 2L2 9l14 7 14-7-14-7zM2 23l14 7 14-7v-6l-14 7-14-7v6z"/>
</svg>
```

### Web App Manifest (`public/site.webmanifest`):

```json
{
  "name": "Brand Name", "short_name": "Brand",
  "icons": [
    { "src": "/favicon.svg", "type": "image/svg+xml", "sizes": "any" },
    { "src": "/apple-touch-icon.png", "type": "image/png", "sizes": "180x180" }
  ],
  "theme_color": "#ffffff", "background_color": "#ffffff", "display": "standalone"
}
```

## 5. Audit scorecard and receipts
`brand-assets.ts` refuses existing targets unless `--force`; `--dry-run` previews without writing. `--audit --json` returns a score plus evidence-backed fields:

- `checks`: status per check (`PASS / FAIL / NOT RUN / N/A` for checks that can
  run, plus explicit `notRun` reasons when tooling/environment cannot execute).
- `contrast`: measured token pairs with ratios (body ≥4.5:1, large ≥3:1).
- `evidence`: file/observation naming what was inspected for each check.
- `details`: human-readable findings with severity.
- Numeric score (0–100) with a maximum cap or critical-failure flag when a
  critical check fails or a required check could not run.

Audit probes: selection styling contrast, optional brand scrollbar contrast/
usable thumb when custom CSS is present (native = `N/A`), focus ring
visibility/preservation, adaptive favicon presence and dark-mode appearance,
manifest metadata presence, token consistency, and no horizontal overflow where
a layout probe is available. Report measured vs `NOT RUN` distinctly.

## Mode-specific checks
- [ ] `::selection` defined with measured AA contrast.
- [ ] Scrollbars native (`N/A`) or brand-tinted via `scrollbar-width`/`scrollbar-color` with usable thumb/hit area and contrast; unusable custom CSS fails.
- [ ] `:focus-visible` offset ring token configured without breaking keyboard use.
- [ ] Adaptive dark/light SVG favicon present in `public/favicon.svg`.
- [ ] `site.webmanifest` configured with brand `theme_color` and `background_color`.
- [ ] Existing client tokens preserved; no invented values.
- [ ] Audit JSON includes evidence and `NOT RUN` reasons; no silent pass; brand-assets score is brand-immersion only, never the strict website critic.
- [ ] Layout checked at 1440/390/320/768/1280/1920 (full matrix where relevant; 4K/5K via emulated CSS viewports, physical/HDR `NOT RUN`); 200% zoom/320 reflow, 24×24 target minimum (~44–48 preferred), and unrun browser probes marked `NOT RUN`; non-web checks `N/A` with reason.

## Routing
- Full brand identity, voice, or token system -> `branding`; extraction from live reference -> `scope`.
- Broader page/screen/accessibility audit -> `audit`; logo/mark redesign -> `logo`; animation -> `muse-animate`.
- Anti-triggers: never overwrite existing client tokens/files without explicit approval; never report unexecuted probes as `PASS`; non-web artifacts mark page matrix/CWV `N/A` with reason.

## Support refs
Load only the linked sections:

- `visual-foundations.md` §2 Colour, §3 Typography, §6 Elevation/effects; `color-tokens.md` §1 OKLCH, §3 CSS properties, §4 Contrast, §5 Themes; `visual-qa.md` §1 Viewport matrix, §4 Probes, §5 Gate
- `evidence-protocol.md` §1 Status vocabulary, §2 Baseline/receipts, §3
  Read-only boundaries; `web-standards-2027.md` §1 Applicability/N/A, §2 Viewports, §4 Fluid sizing, §7 Fixed-value flags, §8 Accessibility, §9 Performance, §10 QA/evidence; `design-critic-2027.md` §1 Independence, §5 Findings, §6 Labels
- `scripts/source-extract.ts` for read-only source extraction into the canonical design contract; `scripts/design-contract.ts` for `validate`, `diff`, and `export`
