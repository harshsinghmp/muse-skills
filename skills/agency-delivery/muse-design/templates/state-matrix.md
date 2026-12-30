# State matrix — component/screen × state × viewport

Use for UI, wireframes, prototypes, component docs, and audits. Fill every
applicable cell; mark `N/A` with a reason rather than leaving ambiguous blanks.

## 1. Scope

- Component / screen:
- Owner / source files:
- Viewports: 1440×900 desktop reference, 390 mobile, 320 reflow, 768, 1280 compact-laptop, 1920 (full matrix 320/360/390/430/480/640/768/900/1024/1280/1440/1920/2560/3440 where relevant; emulated 4K/5K 3840×2160 / 5120×2880 labelled emulated):
- Input modes: pointer, touch, keyboard, assistive tech:

## 2. Matrix

| Surface | Default | Hover | Focus-visible | Active / pressed | Disabled | Loading | Empty | Success | Error | 390 mobile behavior | 1440 reference behavior |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Primary action | | | | | | | | | | | |
| Secondary action | | | | | | | | | | | |
| Input / field | | | | | | | | | | | |
| Select / combobox | | | | | | | | | | | |
| Row / list item | | | | | | | | | | | |
| Card | | | | | | | | | | | |
| Data region / table | | | | | | | | | | | |
| Overlay / drawer | | | | | | | | | | | |
| Async job status | | | | | | | | | | | |
| [Add surface] | | | | | | | | | | | |

## 3. State rules

- Precedence when multiple states apply: disabled > loading > active > focus >
  hover > default.
- Loading feedback appears after ~300ms; press feedback is immediate (≤160ms);
  micro-interactions stay ≤200ms; page transitions ≤500ms with justification.
- Hover-only behavior is prohibited on touch; focus-visible is preserved for
  keyboard; reduced-motion alternative is defined; pointer targets are
  ≥24×24 CSS px where WCAG 2.2 exceptions do not apply (~44–48px preferred).
- Layout is mobile-first: intentional mobile composition, content-driven
  breakpoints/container queries, fluid `clamp()` type/spacing, no fixed line-count
  assumptions, no horizontal overflow/clipping; fixed px only with a reason.
- Every error state includes cause + next action and preserves user input.
- Every empty state names what is missing and the first action to resolve it.

## 4. Evidence

| Cell group | Verification method | Result (`PASS / FAIL / NOT RUN / N/A`) | Evidence / note |
|---|---|---|---|
| Contrast | measured token pairs | | |
| Keyboard path | tab/enter/escape pass | | |
| 1440×900 reference | browser screenshot / probe | | |
| 390 mobile | browser screenshot / probe | | |
| 320 reflow | browser screenshot / probe | | |
| 768 / 1280 / 1920 | browser screenshot / probe | | |
| Full matrix (320–3440) | browser sweep where relevant | | |
| 4K/5K layout | emulated CSS viewports 3840×2160 / 5120×2880; label emulated vs physical | | |
| 200% zoom / text resize | browser zoom probe | | |
| Pointer targets | measured hit areas (≥24×24 px; ~44–48 preferred) | | |
| Reduced motion | media-query / emulation check | | |
| Core Web Vitals p75 | field/lab source with date (LCP ≤2.5s, INP ≤200ms, CLS ≤0.1) | | |

## 5. Open gaps

- Unverified cells (with `NOT RUN` / `Not tested` / `Blocked` reason):
- Blocking gaps / risks:
- Next owner / mode:
