# visual-qa — Shared cross-viewport visual and interaction quality gate

Non-routed support reference. Load only the linked section(s) a mode names in
its own `## Support refs` line; never load the whole file by default.

## 1. Viewport and input matrix

Validate the rendered result across the full spectrum, scaled to the task:

| Context | Primary checks |
|---|---|
| 320–375px small mobile | reflow, no horizontal overflow, readable text, focus |
| 375–430px standard mobile | touch targets, stacking order, media crops |
| 430–640px large mobile | navigation, forms, table fallback |
| 640–1024px tablet | adaptive columns, orientation, container behavior |
| 1024–1280px compact desktop | density, navigation mode, container caps |
| 1280–1440px standard desktop | reference layout, hierarchy, measure |
| 1440–1920px expanded desktop | composition, whitespace balance, anchors |
| 1920–2560px large desktop | multi-zone layout, controlled type scale |
| 2560–3440px ultrawide | intentional layout, no stretched cards/lines |
| 3840px / 5120px 4K/5K | composition, image quality, type/line limits |

Also validate browser zoom, enlarged text, reduced motion, keyboard-only use,
portrait/landscape, and RTL/pseudo-localized text expansion where relevant.

**Large-screen emulation protocol:** no physical 4K/5K display is required to
validate layout. Use a real browser or Playwright-class runner to set CSS
viewports `3840×2160` (4K) and `5120×2880` (5K), device scale factor `1`
(optionally `2` for asset density), plus `2560×1440` and `3440×1440` when
available. Record the receipt as `PASS — emulated layout at 3840×2160`; physical
display sharpness, HDR, wide-gamut appearance, and real-device performance are
`NOT RUN — physical display/HDR` unless actually tested. Never claim physical
4K/5K verification from emulation alone.

**Automation runner:** `scripts/visual-qa-runner.ts` captures profiles, checks
horizontal overflow, and compares PNGs pixel-by-pixel against `--baseline-dir`
(writing `.diff.png` hotspots, including dimension-mismatch annotations; hash fallback if a PNG can't be decoded). It uses
project-installed `playwright`/`playwright-core`; otherwise `NOT RUN` with a
reason. Resolution order: explicit `--channel`/`--executable-path` → system
Chrome/Chromium/Edge scan → existing Playwright managed browser → full Playwright
Chromium download (`bun x playwright install chromium`) when no local browser is
found. Use `--no-install-browser` / `VISUAL_QA_NO_INSTALL=1` to forbid downloads.
After reviewing a diff, `--update-baseline` refreshes approved baseline PNGs
(requires `--baseline-dir` + `--out`; missing baselines can also be created this
way). Writes only to `--out` / baseline paths (outside the repo tree preferred).

```bash
bun skills/agency-delivery/muse-design/scripts/visual-qa-runner.ts \
  --url "$APP_URL" --profiles 390,768,1280,1440,2560,4k,5k --channel chrome \
  --baseline-dir .agents/artifacts/visual-qa/baseline \
  --out .agents/artifacts/visual-qa/run-1 --json --strict
# Plan only (no browser needed):
bun skills/agency-delivery/muse-design/scripts/visual-qa-runner.ts \
  --plan-only --profiles 4k,5k --json
```

## 2. Capture and comparison protocol

- Capture the base state before edits, then recapture after; keep viewport,
  theme, state, data, and zoom consistent. Never edit a baseline to make a diff
  pass.
- Compare actual rendered output against the intended design and against the
  prior baseline. A successful render is not proof of design quality.
- When screenshot/diff tooling is available, use it and record paths/commands.
  Otherwise perform and record a named manual inspection at the tested widths.
- Inspect at least the primary route/flow plus any changed states, overlays,
  tables, forms, and data regions. State what was out of scope.
- Check both light and dark themes where they exist, plus reduced-motion and
  keyboard-focus states.

## 3. Defect checklist

Identify and correct:
- Misalignment, inconsistent spacing, broken grid rhythm, unbalanced composition.
- Weak hierarchy, overcrowded or empty areas without compositional intent.
- Typography issues: unintended wrapping, orphans, clipped glyphs, excessive
  line length, poor weight/tracking choices.
- Broken responsive transitions, horizontal overflow, clipped content, content
  hidden behind sticky elements or safe areas.
- Stretched cards, oversized paragraphs, collapsed or distorted images, wrong
  crops, blurry assets, missing aspect-ratio reservation.
- Inconsistent component states, radius/elevation/icon drift, raw values instead
  of tokens, and theme parity failures.
- Accessibility issues: focus invisibility, keyboard traps, missing labels/alt
  text, colour-only meaning, insufficient contrast, reduced-motion failure.
- Localization/layout issues: clipped or overlapping RTL text, missing logical
  properties, fixed-height text containers, untranslated overflow or truncation.
- Visual regressions and unexplained before/after differences; treat them as
  defects until explained.

## 4. Accessibility, motion, and performance probes

- Keyboard: tab/Shift+Tab, Enter/Space, Escape, focus return after overlays,
  visible focus-visible ring, no trap.
- Contrast: measured WCAG 2.2 foreground/background pairs for text, controls,
  focus, and states; actual composited values, not assumptions. APCA Lc is
  optional secondary evidence only, never a waiver of WCAG 2.2 AA.
- Responsive: no unintended horizontal scroll at each tested width; 320px
  reflow; zoom 200%; enlarged text; safe areas; touch targets.
- Motion: `prefers-reduced-motion` alternative; no auto-rotation or looping
  content without pause; no essential meaning conveyed only by motion.
- Performance: likely LCP asset loading, layout-shift reservation, image/font
  behavior, interaction feedback, and build output where available.
- Use `PASS / FAIL / NOT RUN / N/A` with evidence; never use a screenshot alone
  to claim keyboard or assistive-technology success.

## 5. Gate and verdict

- Visual QA is mandatory wherever a mode produces or modifies an
  implementation, prototype, component, or web-facing asset.
- For non-web deliverables, apply the relevant subset: composition, hierarchy,
  typography, legibility, contrast, media quality, and output dimensions.
- Record scope, tested widths/states, receipts, defects, `NOT RUN` items, and
  next owner. No “ready” or “done” claim while a blocking visual, responsive,
  accessibility, or required unrun check remains unresolved.
- Route findings to the owning mode or implementation skill; keep audit
  read-only and severity-based. Re-check fixes with a fresh capture.
