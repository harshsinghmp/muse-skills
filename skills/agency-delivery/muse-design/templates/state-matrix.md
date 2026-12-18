# State matrix — component/screen × state × viewport

Use for UI, wireframes, prototypes, component docs, and audits. Fill every
applicable cell; mark `N/A` with a reason rather than leaving ambiguous blanks.

## 1. Scope

- Component / screen:
- Owner / source files:
- Viewports: 390px and 1280px (add others only when relevant):
- Input modes: pointer, touch, keyboard, assistive tech:

## 2. Matrix

| Surface | Default | Hover | Focus-visible | Active / pressed | Disabled | Loading | Empty | Success | Error | 390px behavior | 1280px behavior |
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
- Loading feedback appears after ~300ms; press feedback is immediate;
  micro-interactions stay <= 2s.
- Hover-only behavior is prohibited on touch; focus-visible is preserved for
  keyboard; reduced-motion alternative is defined.
- Every error state includes cause + next action and preserves user input.
- Every empty state names what is missing and the first action to resolve it.

## 4. Evidence

| Cell group | Verification method | Result (`PASS / FAIL / NOT RUN / N/A`) | Evidence / note |
|---|---|---|---|
| Contrast | measured token pairs | | |
| Keyboard path | tab/enter/escape pass | | |
| 390px layout | screenshot / probe | | |
| 1280px layout | screenshot / probe | | |
| Touch targets | measured hit areas | | |
| Reduced motion | media-query check | | |

## 5. Open gaps

- Unverified cells:
- Blocking gaps / risks:
- Next owner / mode:
