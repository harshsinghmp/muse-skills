# Scroll motion and rendered-motion checks — rules, receipt, and boundaries

Use when a web page, screen, or prototype includes scroll reveals, scroll-driven
animation, parallax, sticky/pinned sections, scroll-snap, carousels,
page/view transitions, micro-interactions, press feedback, loading feedback, or
auto-playing motion. `muse-design` defines motion intent and checks; `muse-animate`
or `muse-webdev` implements it; `audit` reviews it read-only. Keep the report at
`.agents/motion/<name>-report.json` and validate it with
`scripts/rendered-motion.ts check`. The validator checks the written report
offline; it never launches a browser, captures frames, emulates reduced motion,
or tests a device. Those checks are human receipts, and the tool boundary stays
`NOT RUN`.

## 1. Motion intent before code

| Field | Record |
|:---|:---|
| Element and trigger | What moves, when it starts, and what the user was doing |
| Purpose | Narrative, orientation, feedback, or focus role — not decoration |
| Motion spec | Duration, easing, distance/scale, transform/opacity properties |
| Reduced-motion fallback | Static or instant state when `prefers-reduced-motion: reduce` |
| Content without motion | How content stays visible/usable with JS off and motion disabled |
| Performance note | Compositor-only properties, no layout thrash, measured impact |

If the motion has no purpose or hides content behind a trigger, remove it.

## 2. Scroll rules

- **Content never depends on motion.** Scroll reveals enhance already-present
  content; never ship `opacity: 0` sections that require JavaScript, a
  `ScrollTimeline`, or an IntersectionObserver callback to become readable. With
  JS disabled and with reduced motion, everything remains visible and usable.
- **Native scrolling stays native.** No scroll-jacking, wheel-event hijacking,
  custom scrollbars that block keyboard scrolling, or forced horizontal
  takeovers. Space, PageDown/PageUp, Home/End, arrows, Tab, hash anchors,
  back/forward, and refresh scroll restoration keep working. Avoid forcing
  `scroll-behavior: smooth` globally without a reduced-motion override.
- **Sticky and pinned sections are bounded.** Pin only when the section must
  stay in view for a short, finite step; never trap the user in a long pin,
  never pin more than one viewport, and never pin content taller than the
  viewport. Reserve space for sticky headers (`scroll-padding-top`), keep
  anchors/focus visible below them, and respect mobile `dvh`/`svh` and
  `env(safe-area-inset-*)`.
- **Scroll-driven animation is progressive enhancement.** Prefer CSS
  `animation-timeline` with `@supports` and a static fallback; use transform and
  opacity, avoid width/height/top/left/margin/padding animation, and never put
  essential information only in a scrubbed state. Progress must be redundant
  (text or position), not visual-only.
- **Parallax is decorative and restrained.** Disable it under reduced motion and
  when it causes jank or hides content; do not use it for reading text or
  controls.
- **Scroll snap and carousels do not trap.** Use one axis, normal snap stops,
  visible prev/next/pause controls where auto-play exists, keyboard and touch
  access to every item, and native scrolling where possible. No autoplay, or a
  pause/stop control when auto-play loops or runs past 5 seconds.
- **Responsive scroll holds.** No unintended horizontal scroll or motion-induced
  overflow from 320 to 1920 CSS px; sticky headers, overlays, and reveals do not
  cover focus, content, or the 24×24 CSS px minimum target.

## 3. Motion rules

- Every animation has a narrative or feedback role. Follow the `muse-animate`
  canonical duration scale (`muse-animate/references/principles.md` §3):
  micro/state ≤200ms, press feedback ≤160ms where measurable, popover/modal
  200–400ms, large/route ≤500ms (justify anything longer). Loading feedback
  appears by ~300ms when the wait is longer than ~300ms.
- Animate transform/opacity on the compositor; avoid layout-triggering
  properties (width, height, top, left, margin, padding, font-size). Document
  any layout exception and its measured cost.
- Respect `prefers-reduced-motion: reduce`: drop transform/parallax/reveal and
  scroll-linked motion, replace with instant or ≤200ms opacity fades, and stop
  autoplay. Motion must never remove focus or hide focus indicators.
- No more than three flashes in any second (WCAG 2.2 SC 2.3.1), no flashing that
  risks seizures, and no essential meaning carried only by motion.
- Anything moving, blinking, or scrolling automatically in parallel with other
  content for more than 5 seconds, or looping continuously, needs pause, stop,
  or hide (WCAG 2.2 SC 2.2.2); the exception is motion essential to an activity
  (for example a loading indicator shown while interaction is unavailable, with
  visible status text).
- Hover/focus-triggered content is dismissible, hoverable, and persistent
  (WCAG 2.2 SC 1.4.13); click/tap reveals need the same path.
- View/page transitions never block navigation, preserve focus and scroll
  restoration, and degrade to instant when reduced motion is set.

## 4. Rendered-motion checks

Run these in a real browser with the required views (1440/390/320 plus 768/1280/
1920 where relevant); emulated mobile previews are labelled, never called
real-device tests. Record `PASS / FAIL / NOT RUN / N/A` with an evidence label
(`Verified / Not tested / Inferred / Blocked`), a receipt (trace, recording,
screenshot, DevTools measurement, or note), and a reason for every `N/A` or
`NOT RUN`.

| Check key | What must be observed |
|:---|:---|
| `content-without-motion` | JS disabled and reduced motion: all content visible/usable; no blank reveal sections |
| `keyboard-scroll` | Space/PageDown/Home/End/arrows/Tab/hash anchors reach all content; no hijack or trap; focus stays visible |
| `scroll-restoration` | Back/forward, refresh, and anchors restore the expected position (or `N/A` single screen) |
| `reduced-motion` | Emulate `prefers-reduced-motion: reduce`: reveal/parallax/scroll-linked/auto motion removed or instant |
| `flashing` | No more than 3 flashes per second in any recorded motion (record `flashingPerSecond`) |
| `pause-stop` | Any auto-moving content over 5s or looping has a working pause/stop/hide (or `N/A` none) |
| `duration-budget` | Press feedback ≤160ms measured; micro-interactions ≤200ms; page transitions/scroll reveals ≤500ms (longer needs `durationExceptionReason`); loading feedback by ~300ms |
| `layout-stability` | Scroll motion causes no layout shift: CLS ≤0.1, INP ≤200ms; no jank/long-task stalls recorded |
| `sticky-bounds` | Sticky/pinned sections are bounded, anchors/focus clear the header, links/controls not covered |
| `scroll-snap-controls` | Snap/carousels do not trap; prev/next/pause, keyboard, and touch reach every item (or `N/A` none) |
| `hover-focus-content` | Hover/focus content is dismissible, hoverable, persistent; tap/keyboard equivalents exist (or `N/A` none) |
| `responsive-scroll` | No unintended horizontal overflow or motion clipping 320–1920 when motion is active |

Metrics recorded in the report: `cls`, `inpMs`, `droppedFrames`, `flashingPerSecond`,
`scrollHijack` (must be `false`), `horizontalOverflow` (must be `false`).
Threshold failures or reported `FAIL` checks fail the validator. Gate checks
(`content-without-motion`, `keyboard-scroll`, `reduced-motion`, `flashing`) must
be `PASS`; `keyboard-scroll` may be `N/A` with a reason on a single-screen
artifact without scroll, and `reduced-motion` may be `N/A` only when no motion
exists. Every `PASS` needs a receipt; missing receipts, reasons, statuses, or
motion fields fail.

## 5. Report shape

```json
{
  "title": "Homepage scroll motion",
  "artifact": "local production build — homepage route",
  "viewports": ["1440", "390", "320"],
  "browser": "Chromium on Linux",
  "device": "Desktop + emulated mobile",
  "testDate": "2026-12-26",
  "verifier": "Reviewer name",
  "motions": [
    {
      "id": "hero-reveal",
      "kind": "scroll-reveal",
      "trigger": "IntersectionObserver at 20% visible",
      "purpose": "Introduce proof card after the headline",
      "durationMs": 320,
      "properties": ["transform", "opacity"],
      "reducedMotionFallback": "Instant visible, no transform",
      "contentVisibleWithoutMotion": true,
      "autoPlays": false,
      "pauseControl": false
    }
  ],
  "metrics": {
    "cls": 0.01,
    "inpMs": 120,
    "droppedFrames": 0,
    "flashingPerSecond": 0,
    "scrollHijack": false,
    "horizontalOverflow": false
  },
  "checks": { "content-without-motion": "PASS" },
  "receipts": { "content-without-motion": "traces/no-js-1440.png" },
  "naReasons": {},
  "notRunReasons": {}
}
```

Motion kinds: `scroll-reveal`, `scroll-driven`, `parallax`, `sticky-pin`,
`scroll-snap`, `carousel`, `page-transition`, `micro-interaction`,
`press-feedback`, `loading-feedback`, `ambient-loop`. `micro-interaction` ≤200ms;
`press-feedback` requires `feedbackMs` ≤160; `page-transition` and
`scroll-reveal` are ≤500ms unless `durationExceptionReason` records a justified
larger sequence; `loading-feedback` requires `appearsAfterMs` ≤300; any
`autoPlays` looping or >5000ms motion except `loading-feedback` requires
`pauseControl: true`; layout properties need `layoutExceptionReason`.

## 6. Findings and verdict

Any scroll hijack, motion-gated content, missing reduced-motion fallback,
keyboard trap, flashing over 3/second, or content loss on a required view is
**Critical** (automatic rejection) and blocks ship. Other failures are
should-fix or notes. Findings use six fields: location, observed issue,
supporting evidence, user impact, recommended correction, verification method.
Never mark a motion check `PASS` from source inspection or a simulated preview;
if it was not rendered, it is `NOT RUN`.

## 7. Honesty checklist

- [ ] Motion intent table names purpose, trigger, duration/easing, properties, reduced-motion fallback, and content-without-motion path.
- [ ] No scroll-jacking or motion-gated content; native keyboard, anchor, back/forward, and refresh scroll behavior work.
- [ ] Sticky/pinned bounds, mobile viewport/safe areas, scroll snap/carousel controls, and parallax restraint checked.
- [ ] Reduced motion verified; flashing, pause/stop, duration budgets, hover/focus persistence, and layout stability checked with receipts.
- [ ] Required views and real browser/device stated; previews labelled; unrun checks `NOT RUN` with reason.
- [ ] Report validated with `scripts/rendered-motion.ts check`; tool never claims browser, frame, reduced-motion, or device verification.
