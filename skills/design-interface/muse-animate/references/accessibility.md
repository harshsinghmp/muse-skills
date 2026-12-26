# Accessibility — Motion Safety

Reduced motion is a medical preference, not a nicety. Vestibular-triggering motion can physically harm users (WCAG 2.1 SC 2.2.2, 2.3.1).

## When to load

Any animation — reduced-motion fallback ships with it, never as a follow-up.

## 1. `prefers-reduced-motion` across stacks

**CSS**
```css
@keyframes fade { from { opacity: 0; } to { opacity: 1; } }

@media (prefers-reduced-motion: reduce) {
  .el { animation: fade 200ms ease; }   /* keep opacity/color, drop transform motion */
}
```

**WAAPI / JS**
```js
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
el.animate(reduce ? [{opacity:0},{opacity:1}] : [{opacity:0, transform:"translateY(100%)"},{opacity:1, transform:"translateY(0)"}],
  { duration: reduce ? 200 : 400, fill: "forwards" });
```

**Motion (React)**
```jsx
import { useReducedMotion, MotionConfig } from "motion/react";
const reduce = useReducedMotion();
const closedX = reduce ? 0 : "-100%";
// or global:
<MotionConfig reducedMotion="user">   // "user" auto-strips transform motion for reduced-motion users
```

## 2. Vestibular / seizure thresholds

- **Flashing**: no more than **3 flashes per second** (WCAG 2.3.1). Never animate rapid blink/flash pairs.
- **Large movement**: full-screen parallax, background translation, or zoom that fills the viewport is a top trigger — keep it small or offer a static alternative.
- **Auto-playing motion**: anything moving, blinking, or scrolling automatically for >5s in parallel with other content must be pausable/stoppable/hideable unless essential (WCAG 2.2.2 Pause, Stop, Hide); auto-updating content needs the same or frequency control.
- **Rotating/spinning** elements: avoid sustained rotation; if required, keep slow (< ~2s/rev) and respect reduced motion.

## 3. Duration & scale limits

- Use the canonical duration scale in [principles.md](principles.md) §3 (micro/state ≤200ms, press ≤160ms, popover/modal 200–400ms, large/route ≤500ms with justification).
- Avoid full-screen movement; keep transforms to small deltas (`translateY(8px)`, `scale(0.95–1.05)`).
- Bounce/overshoot minimal in functional UI (0.1–0.3); never on data the user reads.

## 4. Reduced-motion fallback (all three stacks)

Reduced motion = **fewer and gentler** animations, not zero:
- Keep opacity + color fades (they aid comprehension and are generally safe). An opacity-only entrance fade (≤200ms, no transform) is the intended reduced-motion fallback and is exempt from the default-motion "never pure fade" rule.
- Drop transform/position/rotation/parallax/scrolling motion.
- Replace scroll-reveal with instant-visible (no `translateY` delay).
- Disable non-essential auto-playing loops, marquees, and infinite animations.
- Keep functional busy and progress cues (spinner, progress bar, busy text) visible — slow or simplify them rather than removing the status signal.

Override **targeted motion hooks**, never `*`. A universal `animation-duration` /
`transition-duration` override kills spinners, progress fills, and state fades
along with the movement it meant to remove:

```css
@keyframes fade { from { opacity: 0; } to { opacity: 1; } }

@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }                     /* no smooth scroll */
  .reveal, .slide-in, .parallax, .marquee {           /* strip transform/position motion */
    animation: none !important;
    transition: none !important;
  }
  .reveal { animation: fade 200ms ease !important; }  /* opacity-only fallback, ≤200ms */
  .marquee, .auto-loop { animation-play-state: paused !important; } /* stop autoplay */
  .spinner { animation-duration: 1.5s !important; }   /* slower, simplified busy cue */
  .progress-bar { animation: none !important; }       /* still fills — width is JS state */
}
```

Selectors above are illustrative — use the project's real motion classes or a
`data-motion` hook. The test is behavioural: transform, parallax, and autoplay
stop; opacity/color feedback stays at ≤200ms; busy and progress indicators stay
perceivable: show visible status text alongside the cue and mark the updating
container with `aria-busy` (`aria-busy` signals AT that content is updating; it
does not replace a visible cue).

## 5. `prefers-contrast` / `forced-colors`

- High-contrast (`forced-colors: active`) users lose subtle opacity-only states — pair opacity fades with a non-color cue (border, position) or a `prefers-contrast: more` bump.
- Don't rely on color-only transitions to convey state.

## 6. Reduced-motion triage (3-way)

Not all motion is equal under `prefers-reduced-motion`. Classify first:

| Kind | Examples | Reduced-motion treatment |
|------|----------|--------------------------|
| **Decorative** | bounce, float, parallax, confetti, marquee | **Remove outright** — no fade substitute needed |
| **Functional** | scroll-reveal, slide-in panel, hover lift | **Reduce to a simple fade** — opacity 0→1, ≤200ms, no transform (intended fallback; exempt from the default "never pure fade" rule) |
| **Informational** | spinner, progress bar, skeleton shimmer | **Keep, but simplify** — drop bounce, slow/shrink travel, keep the busy/progress cue visible |

Informational motion communicates state (loading, progress), so deleting it hides meaning. Strip the flourish, keep the signal:

```css
@media (prefers-reduced-motion: reduce) {
  .spinner { animation-duration: 1.5s; }        /* slower, simple spin — or a static ring plus "Loading" text */
  .progress-bar { animation: none; }            /* still fills — width driven by JS, not keyframes */
  .skeleton { animation: none; opacity: .6; }   /* pulse → steady placeholder */
}
```

## 7. Focus & announcements around animated content

- Move focus into a dialog/panel **before** its entrance animation ends, and move it back out **before** the exit animation completes — focus target can't disappear mid-animation or keyboard users land on a dead element.
- Content that appears **mid-animation** (or streams in) goes in a live region: `aria-live="polite"` for additions, `aria-live="assertive"` for urgent state, `aria-busy="true"` on the loading container. Wrap skeletons/placeholders in `aria-hidden="true"` so AT doesn't announce blank divs.
- Never move focus into a skeleton or placeholder; keep focus stable until real content replaces it.

## 8. Resilience — fail in the visible state

- Author the **default (un-animated) state** to be content-visible. If JS fails, is blocked, or `prefers-reduced-motion` strips transforms, hidden-by-default (`opacity:0` + `translateY`) leaves nothing on screen — animate *from* visible with CSS in a `@media (prefers-reduced-motion: no-preference)` block or JS that only hides after it confirms it can reveal.
- Stop every non-essential loop when offscreen (`IntersectionObserver`) or hidden (`document.visibilityState === "hidden"` / `visibilitychange`) — infinite marquees, shimmers, and rotating spinners burn CPU for no one.
- **Cap total stagger delay.** A 40-item list at `i * 100ms` = 4s of cumulative wait; reduced-motion users and View Transition `skipTransition()` paths must not sit through it. Sum per-item delays and clamp (e.g. `Math.min(i * 100, 600)`), or collapse stagger to 0 when reduced motion is on.

## Gotchas

- Reduced motion ≠ no motion — opacity/color are fine; movement and position change are the triggers. Opacity-only fallbacks are correct and exempt from the default-motion pure-fade rule.
- Gate `:hover` motion with `@media (hover: hover) and (pointer: fine)` — touch fires false hovers.
- Test with the OS "reduce motion" setting toggled, not just the media query.
- 3-per-second flash rule is absolute for content — not just decorative.
- Mouse-tracking/parallax on functional UI (graphs, tables) is both an a11y and a purpose failure.
- Hiding content with `opacity: 0` inline (before JS reveals it) is the #1 "broken script = blank page" bug — keep the no-JS state visible.
- `aria-live` regions announce only on *content change*; pre-populate them empty, don't swap in an already-filled node.