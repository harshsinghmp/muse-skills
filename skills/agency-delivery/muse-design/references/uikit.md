# uikit — Component libraries, headless primitives, token-bound kits, and design taste direction.

## Critical rules

- Apply the 2027 web standard to every component kit: mobile-first, **1440×900
  desktop reference**, **390 mobile**, **320 reflow**, **1280 compact test**,
  optional **1024 tablet**, required QA views **1440/390/320/768/1280/1920**
  plus full matrix where relevant. Test widths are not forced breakpoints.
- Build with CSS Grid/Flexbox/intrinsic sizing (`minmax()`, `min()`, `max()`,
  `fit-content()`, `auto-fit`/`auto-fill`), `@container`/`container-type` for
  component adaptation, fluid `clamp()` type/spacing tokens (`rem`/`em`),
  responsive `srcset`/`sizes`, `aspect-ratio`, and dynamic viewport units/safe
  areas. Avoid fixed px except documented exceptions; mobile is intentional.
- Default to WCAG 2.2 AA: semantic roles/names, keyboard path, `:focus-visible`,
  labels/errors, 4.5:1 normal text and 3:1 large text, UI components and focus
  indicators, reduced motion, 200% zoom, 320 reflow. AAA 7:1 normal / 4.5:1 large
  text applies only to body text where the project or scope requires AAA, never
  as a blanket target.
  Targets ≥24×24 CSS px where exceptions do not apply (~44–48px preferred; keep
  44×44px touch ergonomics). Performance p75 targets: LCP ≤2.5s, INP ≤200ms,
  CLS ≤0.1; reserve media dimensions and limit JS/DOM.
- Styling workflow: default to semantic CSS, then UnoCSS with the Tailwind v4
  preset for utilities, and use pure Tailwind only when explicitly requested.
  Semantic CSS custom properties are the source of truth; utility classes are
  optional equivalents, not the default.
- Non-web/print component kits mark the page matrix `N/A` with a reason and keep
  only applicable contrast/legibility checks. Never claim compliance without
  evidence; use `PASS / FAIL / NOT RUN / N/A` with evidence labels
  `Verified / Not tested / Inferred / Blocked`.
- Persist one design contract (`templates/design-contract.json`) with rationale,
  typed tokens, primary + typography roles, canonical ordered sections, contrast
  pairs, and component bindings that reference named tokens only. Inline raw
  values are forbidden; a value outside the scale must be a named token carrying
  `escapeHatch` role and reason. Validate, diff, and export with the local
  offline `scripts/design-contract.ts` before kit delivery or revision.

## Intake

- Brand tokens (`brand.md`, DTCG `design-tokens.json`, or style anchors)
- Target framework and styling engine (Astro, React, Vue, Svelte, or native CSS); styling follows the workflow: default to semantic CSS, then UnoCSS with the Tailwind v4 preset for utilities, and use pure Tailwind only when explicitly requested.
- Component scope: Atomic primitives (Buttons, Inputs, Badges), Molecules (Cards, Form Groups, Dialogs), or Organisms (Headers, Sidebars, Data Tables)
- Visual taste and personality direction (minimal, technical, brutalist, luxury editorial, or friendly SaaS)

## Deliverable

A production-grade, accessible UI component kit architecture:
1. Composable component primitives following accessible headless conventions.
2. Token-to-component mapping (color semantic roles, radius, typography, shadow hierarchies).
3. State machine matrix (default, hover, focus-visible, active, disabled, loading, error).
4. Clean, copy-paste or package-ready component code with zero unnecessary runtime bloat.

## Procedure

1. **Establish Design Taste & Point-of-View**:
   - Never settle for generic bootstrap defaults. Infuse distinctive visual personality through deliberate semantic CSS; default to semantic CSS, then UnoCSS with the Tailwind v4 preset for utilities, and use pure Tailwind only when explicitly requested. Optional Tailwind utilities require matching theme colour tokens mapped to CSS variables; semantic CSS stays primary. Each example below is semantic CSS with an optional Tailwind utility equivalent:
     - **Elevation & Light**: Ambient + key shadow layering (`box-shadow: 0 1px 2px color-mix(in oklab, var(--shadow-color) 5%, transparent), 0 4px 12px color-mix(in oklab, var(--shadow-color) 8%, transparent)`), subtle inset highlights (`inset 0 1px 0 color-mix(in oklab, var(--highlight-color) 10%, transparent)`).
     - **Borders & Separation**: 1px borders with alpha-channel transparency (`border: 1px solid color-mix(in oklab, var(--border) 60%, transparent)`; optional Tailwind equivalent `border-border/60`), subtle contrast dividers.
     - **Surface Depth**: Nuanced surface layering through semantic variables (`background: var(--surface-lowest)`, `var(--surface-base)`, `var(--surface-raised)`, `var(--surface-overlay)`; optional Tailwind equivalents `bg-surface-lowest`/`bg-surface-base`/`bg-surface-raised`/`bg-surface-overlay`).
     - **Typography Hierarchy**: Crisp tracking (`letter-spacing: -0.02em` on headings; optional Tailwind utility `tracking-tight`), proper tabular numbers (`font-variant-numeric: tabular-nums` for data/stats; optional Tailwind utility `tabular-nums`), strict optical contrast.

2. **Scaffold Token Bridge (DTCG to Semantic CSS)**:
   - Map semantic roles directly to CSS custom properties (the contract export emits token values; optional utilities consume the same variables):
     - `--primary`, `--primary-foreground`, `--background`, `--foreground`, `--muted`, `--muted-foreground`, `--accent`, `--destructive`, `--border`, `--ring`, `--radius`, `--surface-lowest`, `--surface-base`, `--surface-raised`, `--surface-overlay`, plus theme-defined elevation tokens `--shadow-color` and `--highlight-color`.
   - Support dark mode out of the box via OKLCH semantic tokens.
   - Persist the source system as `.agents/brand/design-contract.json` from
     `templates/design-contract.json`; run `design-contract.ts validate` (checks
     typed tokens, primary/typography roles, broken references, contrast,
     orphans, section order, typos, inline values), `diff` before revisions for
     regressions, and `export --format tailwind` or `export --format dtcg` to
     hand tokens to implementation. Record receipts with `PASS / FAIL / NOT RUN / N/A`.

3. **Construct Headless & Composable Primitives**:
   - Implement core component primitives following accessible headless conventions:
     - **Actions**: Button, IconButton, ButtonGroup, LinkButton.
     - **Inputs**: TextInput, Textarea, Select, Checkbox, RadioGroup, Switch, Slider.
     - **Display**: Badge, Card, Avatar, Tag, Accordion, Separator, Skeleton, Table.
     - **Feedback**: Alert, Toast, Progress, Spinner/Loader, EmptyState.
     - **Overlays**: Dialog/Modal, Drawer/Sheet, Popover, DropdownMenu, Tooltip, ContextMenu.
     - **Navigation**: Tabs, Breadcrumb, Pagination, NavigationMenu.

4. **Typed Variant Architecture**:
   - Implement type-safe variants using a variant helper or utility pattern:
     - Intent variants: `default`, `secondary`, `outline`, `ghost`, `destructive`, `link`.
     - Size variants: `sm` (compact, dense data), `md` (standard touch/desktop), `lg` (hero/emphasis), `icon` (1:1 square ratio).
   - Ensure overrides preserve the cascade and custom properties safely (e.g. CSS cascade layers or a native pattern; a class-merging utility only if utility classes are in use).

5. **State Machine & Accessibility Hardening**:
   - Every interactive component must handle the full state lifecycle:
     - `default` → resting state with discernible text at WCAG 2.2 AA (≥4.5:1 normal text; ≥3:1 large text); AAA (≥7:1 normal, ≥4.5:1 large) only for body text where the project or scope requires AAA.
     - `hover` → subtle brightness/surface transition (150ms ease-out), e.g. `filter: brightness(0.98)` or a surface token change.
     - `focus-visible` → 2px high-contrast focus indicator with 2px offset and 3:1 contrast against adjacent colors (`outline: 2px solid var(--ring); outline-offset: 2px;`; optional Tailwind equivalent `focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background`).
     - `active` → slight scale/compression (`transform: scale(0.98)` or a darker surface token; optional Tailwind equivalent `active:scale-[0.98]`).
     - `disabled` → muted appearance and non-interactive semantics (`opacity: 0.5; cursor: not-allowed; pointer-events: none;`; optional Tailwind equivalents `opacity-50 cursor-not-allowed pointer-events-none`) with `aria-disabled="true"`.
     - `loading` → accessible spinner indicator with `aria-busy="true"` and label preserved for screen readers.
     - `invalid` → destructive border, `aria-invalid="true"`, and linked `aria-describedby` error text.

6. **Responsive & Ergonomic Adaptations**:
   - Pointer targets meet at least 24×24 CSS px where WCAG 2.2 exceptions do not apply; prefer 44×44px or larger on touch and keep dense desktop controls usable.
   - Use container queries/intrinsic layout for component adaptation; modals become bottom-sheets on narrow containers/viewports with safe-area padding and focus return, not a fixed device breakpoint habit. Media reserves dimensions with `aspect-ratio` and uses `srcset`/`sizes` where appropriate.

## Mode-specific checks

- [ ] All components conform to WCAG 2.2 AA contrast (minimum 4.5:1 normal text; 3:1 large text, UI components and focus indicators). AAA 7:1 normal / 4.5:1 large text applies only to body text where the project or scope requires AAA; never require it for all text or interactive tokens.
- [ ] Keyboard navigation is fully functional (Tab, Shift+Tab, Enter, Space, Escape, Arrow keys for menus/tabs).
- [ ] Focus rings use `:focus-visible` exclusively — no focus outlines on mouse click, clear indicators on keyboard focus with 3:1 contrast.
- [ ] Components are headless and composable, allowing slot/child injection without DOM hacking.
- [ ] Dark mode is supported cleanly through token inversion without manual hardcoded class overrides.
- [ ] Pointer targets meet at least 24×24 CSS px where exceptions do not apply; touch ergonomics prefer 44×44px or larger.
- [ ] Responsive/fluid: container queries or intrinsic layout where components adapt, `clamp()` type/spacing tokens, no fixed px without documented exception, mobile intentional; checked at 1440/390/320/768/1280/1920 (full matrix where relevant).
- [ ] Accessibility/performance: 200% zoom, 320 reflow, reduced motion, accessible names/labels/errors, dialog/navigation focus return; p75 LCP ≤2.5s, INP ≤200ms, CLS ≤0.1 or explicit `NOT RUN`.
- [ ] Checks use `PASS / FAIL / NOT RUN / N/A` and evidence labels; non-web kits mark matrix/CWV `N/A` with reason; no simulated preview reported as real-device evidence.
- [ ] Styling workflow respected: default to semantic CSS, then UnoCSS with the Tailwind v4 preset for utilities, and use pure Tailwind only when explicitly requested. Semantic CSS custom properties are primary and any utility classes are optional equivalents; optional Tailwind utilities require matching theme colour tokens mapped to CSS variables.
- [ ] Zero unneeded runtime dependencies; prefer native DOM APIs, clean SVG icons, and semantic CSS (UnoCSS with the Tailwind v4 preset for utilities; pure Tailwind only when explicitly requested).
- [ ] Persistent design contract passes `design-contract.ts validate` with primary + typography roles, measured contrast pairs, canonical sections, zero orphaned tokens/broken references/typos, and no inline component values; every escape hatch is a named token with role and reason; `diff` against the approved base has no regressions; Tailwind or DTCG export matches the validated tokens.

## Routing

- Extracting tokens from an existing website → `muse-design` `scope` mode.
- Refactoring and polishing an existing UI component → `muse-refactor`.
- Building full application pages or layouts → `muse-design` `ui` mode or `muse-webdev`.
- Adding rich scroll or interactive animations → `muse-animate`.

## Support refs

Load only the linked sections:

- `interface-patterns.md` §1 States, §2 Controls/forms, §4 Cards/lists/tables, §5 Feedback, §7 Icons/affordances, §9 Measurements
- `visual-foundations.md` §2 Colour, §3 Typography, §4 Spacing, §5 Layout, §6 Elevation/effects/motion, §9 Styleguide checklist
- `evidence-protocol.md` §1 Status vocabulary, §2 Baseline/receipts, §3 Read-only boundaries, §5 Handoff gates
- `web-standards-2027.md` §1 Applicability/N/A, §2 Viewports, §3 Layout, §4 Fluid sizing, §5 Viewport/safe areas, §6 Media, §7 Fixed-value flags, §8 Accessibility, §9 Performance/CWV, §10 QA/evidence
- `design-critic-2027.md` §2 Scorecard, §5 Findings, §6 Labels, §7 Responsive checks
- `templates/state-matrix.md`, `templates/component-doc.md`, `templates/responsive-qa-checklist.md`, and `templates/design-critique.md` for component coverage, QA, and review receipts
- `templates/design-contract.json` + `scripts/design-contract.ts` (`validate`, `diff`, `export`) for the persistent design contract and token handoff
