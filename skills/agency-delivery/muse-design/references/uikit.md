# uikit — Component libraries, headless primitives, Starwind UI / Tailwind kits, and design taste stitching.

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
  labels/errors, 4.5:1 body / 3:1 large and control contrast, reduced motion,
  200% zoom, 320 reflow. Targets ≥24×24 CSS px where exceptions do not apply
  (~44–48px preferred; keep 44×44px touch ergonomics). Performance p75 targets:
  LCP ≤2.5s, INP ≤200ms, CLS ≤0.1; reserve media dimensions and limit JS/DOM.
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
- Target framework and styling engine (Astro, Tailwind CSS v3/v4, React, Vue, Svelte, or native CSS)
- Component scope: Atomic primitives (Buttons, Inputs, Badges), Molecules (Cards, Form Groups, Dialogs), or Organisms (Headers, Sidebars, Data Tables)
- Visual taste & personality direction (Stitch Design Taste: minimal, technical, brutalist, luxury editorial, or friendly SaaS)

## Deliverable

A production-grade, accessible UI component kit architecture:
1. Composable component primitives (Starwind UI / Radix / Tailwind patterns).
2. Token-to-component mapping (color semantic roles, radius, typography, shadow hierarchies).
3. State machine matrix (default, hover, focus-visible, active, disabled, loading, error).
4. Clean, copy-paste or package-ready component code with zero unnecessary runtime bloat.

## Procedure

1. **Establish Design Taste & Point-of-View ("stitch-design-taste")**:
   - Never settle for generic bootstrap defaults. Infuse distinctive visual personality through deliberate styling details:
     - **Elevation & Light**: Ambient + key shadow layering (`box-shadow: 0 1px 2px rgba(0,0,0,0.05), 0 4px 12px rgba(0,0,0,0.08)`), subtle inset highlights (`inset 0 1px 0 rgba(255,255,255,0.1)`).
     - **Borders & Separation**: 1px borders with alpha channel transparency (`border-border/60`), subtle contrast dividers.
     - **Surface Depth**: Nuanced surface layering (`bg-surface-lowest`, `bg-surface-base`, `bg-surface-raised`, `bg-surface-overlay`).
     - **Typography Hierarchy**: Crisp tracking (`tracking-tight` on headings), proper tabular numbers (`tabular-nums`) for data/stats, strict optical contrast.

2. **Scaffold Token Bridge (DTCG to CSS / Tailwind)**:
   - Map semantic roles directly to CSS custom properties / Tailwind utility tokens:
     - `--primary`, `--primary-foreground`, `--muted`, `--muted-foreground`, `--accent`, `--destructive`, `--border`, `--ring`, `--radius`.
   - Support dark mode out of the box via OKLCH semantic tokens.
   - Persist the source system as `.agents/brand/design-contract.json` from
     `templates/design-contract.json`; run `design-contract.ts validate` (checks
     typed tokens, primary/typography roles, broken references, contrast,
     orphans, section order, typos, inline values), `diff` before revisions for
     regressions, and `export --format tailwind` or `export --format dtcg` to
     hand tokens to implementation. Record receipts with `PASS / FAIL / NOT RUN / N/A`.

3. **Construct Headless & Composable Primitives (Starwind UI pattern)**:
   - Implement core component primitives following headless conventions (similar to Starwind UI, Radix Primitives, Shadcn):
     - **Actions**: Button, IconButton, ButtonGroup, LinkButton.
     - **Inputs**: TextInput, Textarea, Select, Checkbox, RadioGroup, Switch, Slider.
     - **Display**: Badge, Card, Avatar, Tag, Accordion, Separator, Skeleton, Table.
     - **Feedback**: Alert, Toast, Progress, Spinner/Loader, EmptyState.
     - **Overlays**: Dialog/Modal, Drawer/Sheet, Popover, DropdownMenu, Tooltip, ContextMenu.
     - **Navigation**: Tabs, Breadcrumb, Pagination, NavigationMenu.

4. **Variant Architecture (Class Variance Authority / CVA)**:
   - Implement type-safe variants using `cva` or utility pattern:
     - Intent variants: `default`, `secondary`, `outline`, `ghost`, `destructive`, `link`.
     - Size variants: `sm` (compact, dense data), `md` (standard touch/desktop), `lg` (hero/emphasis), `icon` (1:1 square ratio).
   - Ensure class merging preserves custom overrides safely (e.g. `clsx` + `tailwind-merge` or native utility).

5. **State Machine & Accessibility Hardening**:
   - Every interactive component must handle the full state lifecycle:
     - `default` → resting state with compliant text contrast (WCAG 2.2 AA ≥ 4.5:1).
     - `hover` → subtle brightness/surface transition (150ms ease-out).
     - `focus-visible` → 2px high-contrast focus ring with 2px offset (`ring-2 ring-ring ring-offset-2 ring-offset-background`).
     - `active` → slight scale/compression (`active:scale-[0.98]` or darker surface).
     - `disabled` → `opacity-50 cursor-not-allowed pointer-events-none` with `aria-disabled="true"`.
     - `loading` → accessible spinner indicator with `aria-busy="true"` and label preserved for screen readers.
     - `invalid` → destructive border, `aria-invalid="true"`, and linked `aria-describedby` error text.

6. **Responsive & Ergonomic Adaptations**:
   - Pointer targets meet at least 24×24 CSS px where WCAG 2.2 exceptions do not apply; prefer 44×44px or larger on touch and keep dense desktop controls usable.
   - Use container queries/intrinsic layout for component adaptation; modals become bottom-sheets on narrow containers/viewports with safe-area padding and focus return, not a fixed device breakpoint habit. Media reserves dimensions with `aspect-ratio` and uses `srcset`/`sizes` where appropriate.

## Quality gate

- [ ] All components conform to WCAG 2.2 AA contrast standards (minimum 4.5:1 for normal text, 3:1 for large text and UI controls).
- [ ] Keyboard navigation is fully functional (Tab, Shift+Tab, Enter, Space, Escape, Arrow keys for menus/tabs).
- [ ] Focus rings use `:focus-visible` exclusively — no focus outlines on mouse click, clear indicators on keyboard focus.
- [ ] Components are headless and composable, allowing slot/child injection without DOM hacking.
- [ ] Dark mode is supported cleanly through token inversion without manual hardcoded class overrides.
- [ ] Pointer targets meet at least 24×24 CSS px where exceptions do not apply; touch ergonomics prefer 44×44px or larger.
- [ ] Responsive/fluid: container queries or intrinsic layout where components adapt, `clamp()` type/spacing tokens, no fixed px without documented exception, mobile intentional; checked at 1440/390/320/768/1280/1920 (full matrix where relevant).
- [ ] Accessibility/performance: 200% zoom, 320 reflow, reduced motion, accessible names/labels/errors, dialog/navigation focus return; p75 LCP ≤2.5s, INP ≤200ms, CLS ≤0.1 or explicit `NOT RUN`.
- [ ] Checks use `PASS / FAIL / NOT RUN / N/A` and evidence labels; non-web kits mark matrix/CWV `N/A` with reason; no simulated preview reported as real-device evidence.
- [ ] Zero unneeded runtime dependencies; prefer native DOM APIs, clean SVG icons, and standard CSS/Tailwind utilities.
- [ ] Persistent design contract passes `design-contract.ts validate` with primary + typography roles, measured contrast pairs, canonical sections, zero orphaned tokens/broken references/typos, and no inline component values; every escape hatch is a named token with role and reason; `diff` against the approved base has no regressions; Tailwind or DTCG export matches the validated tokens.

## Routing

- Extracting tokens from an existing website → `design`.
- Refactoring and polishing an existing UI component → `refactor-ui`.
- Building full application pages or layouts → `design:ui` or `webdev:frontend`.
- Adding rich scroll or interactive animations → `animate`.

## Support refs

Load only the linked sections:

- `interface-patterns.md` §1 States, §2 Controls/forms, §4 Cards/lists/tables, §5 Feedback, §7 Icons/affordances, §9 Measurements
- `visual-foundations.md` §2 Colour, §3 Typography, §4 Spacing, §5 Layout, §6 Elevation/effects/motion, §9 Styleguide checklist
- `evidence-protocol.md` §1 Status vocabulary, §2 Baseline/receipts, §3 Read-only boundaries, §5 Handoff gates
- `web-standards-2027.md` §1 Applicability/N/A, §2 Viewports, §3 Layout, §4 Fluid sizing, §5 Viewport/safe areas, §6 Media, §7 Fixed-value flags, §8 Accessibility, §9 Performance/CWV, §10 QA/evidence
- `design-critic-2027.md` §2 Scorecard, §5 Findings, §6 Labels, §7 Responsive checks
- `templates/state-matrix.md`, `templates/component-doc.md`, `templates/responsive-qa-checklist.md`, and `templates/design-critique.md` for component coverage, QA, and review receipts
- `templates/design-contract.json` + `scripts/design-contract.ts` (`validate`, `diff`, `export`) for the persistent design contract and token handoff
