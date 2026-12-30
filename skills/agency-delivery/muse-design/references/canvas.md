# canvas — Dynamic Visual Artifact Streaming & Canvas Relay Engine

> **Operating Role**: Jasper (Creative Technologist & Growth Mastermind) & Sol (Product Architect)  
> **Direct Triggers**: "design canvas", "canvas relay", "live component preview", "component preview pipe", "oklch visualizer", "mermaid export", "visual sandbox", "token-gated canvas", "stream visual artifact"  
> **Core Directives**: CNV-001 through CNV-004  

The `canvas` mode bridges generative AI coding and visual design fidelity. It streams live UI components, interactive OKLCH design token palettes, and Mermaid architectural diagrams into a CSP-isolated visual canvas sandbox, providing instant client previews without manual deployment cycles. It enforces the 2027 web standard: **1440×900 desktop reference**, **390 mobile**, **320 reflow**, **1280 compact-laptop**, optional **1024 tablet**, mobile-first fluid/intrinsic CSS, container queries, `clamp()` type/spacing, responsive media, WCAG 2.2 AA, and honest preview-vs-real-device QA.
## Critical rules
- Preview simulation is not real-device QA; required QA views are 1440/390/320/768/1280/1920; 1440×900 DPR 1 is the desktop reference, 390 mobile and 320 reflow mandatory, 1280 compact laptop.
- Strict CSP (`default-src 'none'`; nonce/hash-only scripts; `object-src`, `frame-src`, `base-uri`, `form-action` all `'none'`); no external network fetches/scripts; zero credential tokens in DOM.
- WCAG 2.2 AA base contrast measured on light and dark surfaces (4.5:1 normal text; 3:1 large text, UI components and focus indicators); AAA 7:1 normal / 4.5:1 large text applies only to body text where the project or scope requires AAA; targets ≥24×24 CSS px (~44–48 preferred), 200% zoom, reduced-motion respected.
- Never present simulated preview as browser QA; checks use `PASS / FAIL / NOT RUN / N/A` with evidence labels `Verified / Not tested / Inferred / Blocked`.
- One mode per invocation: canvas preview/audit only; production build/refactor and animation stay in their owning modes.

## Intake
- Artifact type (component preview / OKLCH palette / Mermaid diagram / sandbox audit), input file, viewport and theme, existing brand tokens/CSS, CSP and client-preview constraints; ask at most one blocking question.

## Deliverable
Preview/export HTML or palette report with viewport widths (390/1024/1440/fluid), measured contrast pairs, syntax/CSP audit receipts, and a `PASS / FAIL / NOT RUN / N/A` check table with evidence labels.

## The 4 Core Invariants (CNV-001 – CNV-004)
```mermaid
flowchart TD
    Asset["Design Component / OKLCH Tokens / Mermaid MMD"] --> Relay["canvas-relay CLI Engine"]
    Relay --> Pipe["CNV-001: Live Component Preview Pipe"]
    Pipe --> Viewports["Responsive Viewports: 1440x900 desktop ref / 390 mobile / optional 1024 tablet / 1280 compact test"]
    Pipe --> Fluid["Modern Fluid CSS: clamp() tokens, dvh/svh/dvw, Container Queries, Safe Areas, Logical Properties"]
    Pipe --> Runtime["Self-Contained Utility Class Handling"]
    Relay --> Palette["CNV-002: Dynamic OKLCH Palette Visualizer"]
    Palette --> Contrast["WCAG 2.2 AA Contrast Gate; AAA 7:1 Normal / 4.5:1 Large Only Where Required"]
    Palette --> Tokens["CSS Custom Properties Emission (:root)"]
    Relay --> Exporter["CNV-003: Interactive Mermaid Graph Exporter"]
    Exporter --> SyntaxAudit["Parens & Entity Syntax Sanitization"]
    Exporter --> Standalone["Standalone HTML / SVG Viewer with Pan & Zoom"]
    Relay --> Sandbox["CNV-004: Token-Gated Visual Sandbox Isolation"]
    Sandbox --> CSP["Strict Content Security Policy (default-src 'none')"]
    Sandbox --> Scrubbing["Zero-Credential DOM Tripwire Scrubbing"]
```

### CNV-001: Live Component Preview Pipe & Modern Fluid Architecture

Eliminate blind code generation and fragile fixed-pixel styling. `canvas-relay` renders generated UI components into a modern responsive preview harness:

1. **Multi-Viewport Preview Simulation (2027 Baselines)**:
   - Generates isolated preview frames for **Mobile** (`390px`), optional **Tablet** (`1024px`), **Desktop** (`1440px` reference), compact (`1280px`), large (`1920/2560px`), **4K/5K** emulated CSS viewports (`3840×2160` / `5120×2880`), and **fluid** (`100%` responsive).
   - Preview simulation is a convenience, not real-device QA. Required QA views are 1440/390/320/768/1280/1920; run the full test matrix 320/360/390/430/480/640/768/900/1024/1280/1440/1920/2560/3440 where layout, content, media, or interactions change, and add emulated 4K/5K layout where practical (physical/HDR remains `NOT RUN`). Test widths are not forced breakpoints; breakpoints are content-driven. Use `scripts/visual-qa-runner.ts` for Playwright-based capture/pixel diff when available.
   - `1280` is the compact-laptop test, not the desktop reference; desktop is a starting reference, not a max content width.
2. **Modern Fluid CSS Guidelines (2027 Standard)**:
   - **Fluid Typography**: avoid unjustified static `px` font sizes (documented exceptions below); scale with `clamp()` using `rem`/`em` plus appropriate `dvw`/`cqw`, never viewport units alone:
     - Fluid Base Text: `clamp(1rem, 0.95rem + 0.25dvw, 1.125rem)` (16px to 18px smoothly)
     - Fluid Heading 1: `clamp(2rem, 1.3rem + 3dvw, 3.25rem)` (32px to 52px)
     - Fluid Heading 2: `clamp(1.5rem, 1.1rem + 1.8dvw, 2.25rem)` (24px to 36px)
     - Fluid Heading 3: `clamp(1.25rem, 1rem + 1dvw, 1.75rem)` (20px to 28px)
     - Fluid Small / Caption: `clamp(0.75rem, 0.7rem + 0.2dvw, 0.875rem)` (12px to 14px)
   - **Fluid spacing/dimensions**: use `clamp()` tokens for spacing, padding, gaps, radii, and component measures; avoid one-off values and layouts that depend on fixed lines/characters.
   - **Dynamic Viewport Units & Safe Areas**: prefer `100dvh` for dynamic full-height shells, `svh` for stable small viewport, `lvh` only when semantically correct, and `dvw` only where viewport-relative width is genuinely appropriate. Account for browser chrome/notches with `env(safe-area-inset-*)`; never assume `100vh` is the currently visible mobile viewport.
   - **Container Queries & Intrinsic Layout**: use `container-type: inline-size` and `@container` for component-level adaptation; prefer CSS Grid/Flexbox with `minmax()`, `min()`, `max()`, `fit-content()`, `auto-fit`/`auto-fill` over absolute positioning; use `@media` for viewport-level changes.
   - **Logical Properties & Media**: prefer `inline-size`/`max-inline-size` (mobile preview frame `max-inline-size: 390px`), `min-block-size`, logical padding/margin; responsive images use `srcset`/`sizes` where appropriate, `aspect-ratio`, `object-fit`/`object-position`, explicit dimensions, lazy below-fold and prioritized above-fold/LCP.
   - **Fixed Pixel Exceptions**: fixed px is allowed with a documented reason only for hairlines (1px borders), icon strokes/optical alignment, small controlled shadows/decorative details, minimum technical control/embedded dimensions, or exact external integration/asset specs. Do not mechanically replace every `px`; do not prohibit documented exceptions. Flag unnecessary fixed widths/heights, fixed typography that should be fluid, unjustified breakpoints, viewport-unit misuse, shrunk-desktop mobile, overflow/clipping, unstable viewport height, and missing container queries.
3. **PostMessage Hot-Swap Bridge**:
   - Implements a bi-directional event listener (`type: 'CANVAS_UPDATE'`) allowing real-time hot-reloading of inner HTML without destroying iframe state or reloading network bundles; accept updates only from `window.parent` on the preview origin, and never serve previews from a real app origin.
4. **Self-Contained Utility Handling**:
   - Semantic CSS comes first; with `includeTailwind` enabled (default), recognized utility classes compile into an in-document local Tailwind-v4-preset-compatible CSS subset (CSP-safe, no runtime/CDN; rejects `url(`, `image-set(`, and `expression(` in bracket values); `includeTailwind: false` omits it. For production, default to semantic CSS, then UnoCSS with the Tailwind v4 preset for utilities, and use pure Tailwind only when explicitly requested. Optional Tailwind utilities require matching theme colour tokens mapped to CSS variables; semantic CSS stays primary.

### CNV-002: Dynamic OKLCH Palette Visualizer

Perceptually uniform color is standard in modern design systems:

1. **Mathematical Contrast Verification**:
   - Converts OKLCH to sRGB and computes actual WCAG relative-luminance contrast for real foreground/background pairs (light and dark themes). Never uses raw OKLCH lightness as a contrast approximation; unresolved values report `NOT RUN`.
   - Enforces **WCAG 2.2 AA** as the base: **AA** ($\ge 4.5:1$ normal text; $\ge 3:1$ large text, UI components and focus indicators); **AAA** ($\ge 7.0:1$ normal text, $\ge 4.5:1$ large text) applies to body text only where the project or scope requires AAA; report measured pairs and never rely on colour alone.
2. **Instant Design Token Export**:
   - Generates production-ready CSS custom properties block (`:root { --color-primary: oklch(...); }`) compatible with utility/token systems.
   - Supports modern CSS `color-mix(in oklch, ...)` tokens for surface alpha and dynamic contrast fences.

### CNV-003: Interactive Mermaid Graph Exporter

Architectural diagrams communicate complex workflows to clients and teams:

1. **Syntax Hazard Prevention**:
   - Audits against common syntax pitfalls: unquoted parentheses inside node brackets (e.g. `id["Label (Extra)"]`), illegal unescaped HTML characters (`<`, `>`), and missing graph headers.
2. **Standalone Interactive Viewer**:
   - Exports a standalone CSP-fenced HTML viewer with fluid CSS and `100dvh` scaling: source-only by default, or rendered when the caller supplies a local Mermaid runtime (`localRuntime`/`runtimePath` or `--mermaid-runtime`; runtime files must be `.js` or `.mjs` and at most 5 MiB); it never fetches external scripts or loads a CDN.

### CNV-004: Token-Gated Visual Sandbox Isolation

Rendering dynamic HTML poses security and data leakage risks:

1. **Strict Content Security Policy (CSP)**:
   - Enforces `default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-…'; img-src 'self' data:; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none';`.
   - Prevents unauthorized external network fetches, tracking beacons, and script exfiltration.
2. **DOM Credential Scrubbing Tripwire**:
   - Audits markup for leaked API keys (`sk-*`, `ghp_*`, private keys). If detected, triggers an immediate security alert and halts preview rendering.
- **Strict audit scope:** `--audit-sandbox` runs static CSP, markup, and credential checks only; it is not runtime or browser certification, so real browser rendering, script execution, and device QA remain `NOT RUN` until separately tested.

## Procedure
Use the relay CLI for each artifact type, then run the mode-specific checks below and record receipts.

```bash
# 1. Generate live responsive preview for a component (desktop defaults to 1440px reference)
bun skills/agency-delivery/muse-design/scripts/canvas-relay.ts \
  --preview-component \
  --input hero-section.html \
  --viewport desktop \
  --output preview.html

# 2. Audit an OKLCH color palette for WCAG 2.2 contrast compliance
bun skills/agency-delivery/muse-design/scripts/canvas-relay.ts \
  --audit-palette \
  --input palette.json

# 3. Validate and export an interactive Mermaid architectural diagram
bun skills/agency-delivery/muse-design/scripts/canvas-relay.ts \
  --export-mermaid \
  --input architecture.mmd \
  --output graph-viewer.html

# 4. Audit an exported canvas page for CSP fences and credential leaks
bun skills/agency-delivery/muse-design/scripts/canvas-relay.ts \
  --audit-sandbox \
  --input preview.html
```

## Mode-specific checks
Before presenting any visual canvas artifact to a client:
- [ ] Responsive preview checked at 1440×900 desktop reference, 390 mobile, 320 reflow, 1280 compact-laptop, plus optional 1024 tablet and required 1440/390/320/768/1280/1920 QA views; full matrix where relevant (CNV-001).
- [ ] Typography uses fluid `clamp()` with `rem`/`em` and appropriate viewport/container units; no unjustified static px type (documented exceptions allowed) and no viewport-only text sizing (CNV-001).
- [ ] Dynamic viewport units (`100dvh`/`svh`/`dvw`), safe-area insets, logical properties, Grid/Flexbox/intrinsic sizing, and container queries applied; fixed px only with documented exception (CNV-001).
- [ ] Responsive media uses `srcset`/`sizes` where appropriate, `aspect-ratio`, `object-fit/position`, explicit dimensions, lazy below-fold/priority above-fold; no distortion or overflow (CNV-001).
- [ ] OKLCH color palette meets minimum WCAG 2.2 AA contrast on both light and dark backgrounds (4.5:1 normal text; 3:1 large text, UI components and focus indicators); AAA 7:1 normal / 4.5:1 large text applies only to body text where the project or scope requires AAA; target ≥24×24 CSS px where exceptions do not apply (~44–48px preferred), 200% zoom and reduced motion respected (CNV-002).
- [ ] Mermaid diagrams pass syntax validation with quoted labels and valid headers; standalone viewer uses fluid CSS/`100dvh` and `.js`/`.mjs` runtimes ≤5 MiB (CNV-003).
- [ ] Strict CSP meta is a direct `<head>` child before executable/style/URL content (never inert/rawtext/body), matches `http-equiv` exactly, parses ASCII-only directives and rejects unknown ones, uses nonce/hash `script-src` plus strict `script-src-elem`/`script-src-attr` and fetch/report directives, and has zero credential tokens, meta refresh/base/event handlers/`javascript:` URLs, external script `src`/`href`, or ambiguous HTML/tag-name/doctype/foreign-content namespace/`noscript`/character-reference constructs (CNV-004).
- [ ] Checks use `PASS / FAIL / NOT RUN / N/A` with evidence labels; preview simulation is not reported as real-device testing and unrun browser/CWV checks stay `NOT RUN`.

## Routing
- Production component build or app layout -> `uikit` or `ui`; token extraction from a live reference -> `scope`.
- Motion/choreography -> `muse-animate`; data dashboards/charts -> `muse-analytics:dashboards`.
- Anti-triggers: never load external runtime scripts into the sandbox; never edit client source while auditing a canvas artifact; non-web exports mark page matrix/CWV `N/A` with reason.

## Support refs
Load only the linked sections:

- `web-standards-2027.md` §1 Applicability/N/A, §2 Viewports, §3 Layout, §4 Fluid sizing, §5 Viewport/safe areas, §6 Media, §7 Fixed-value flags, §8 Accessibility, §9 Performance, §10 QA/evidence
- `color-tokens.md` §1 OKLCH, §2 Token tiers, §3 CSS properties, §4 Contrast, §5 Themes; `visual-qa.md` §1 Viewport matrix, §4 Probes, §5 Gate
- `design-critic-2027.md` §5 Findings, §6 Labels, §7 Responsive checks
- `visual-foundations.md` §2 Colour, §4 Spacing, §5 Layout, §6 Elevation/effects/motion
- `interface-patterns.md` §1 States, §6 Mobile, §9 Measurements
- `evidence-protocol.md` §1 Status vocabulary, §2 Baseline/receipts
- `templates/state-matrix.md` for preview component states and widths; `templates/responsive-qa-checklist.md` for real-browser QA
