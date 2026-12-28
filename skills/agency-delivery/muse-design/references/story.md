# story — Visual storytelling: narrative architecture, storyboards, data stories, and motion storyboards.

Translates brand strategy, complex data, and messaging into visual narratives with emotional journey arcs across digital and physical touchpoints.

## Critical rules

- One-sentence story, first-3s hook, and one signature product move govern every narrative piece; cut anything that does not serve them.
- Script beats on one shared clock. Short motion-graphics default **15–25s**; longer needs a stated `durationReason`, shorter needs a `shortFormReason`; on-screen text stays ≤6 words and readable at viewing size.
- Storyboard before production: stills and a silent cut come before polish; a stranger must understand the story with sound off and one idea per beat.
- Music written in code follows the cut's key/tempo and is mastered to a stated loudness target with measured levels, true peak, and timing/note checks; never claim music "sounds good" by ear alone — state what was not verified by ear.
- Use only licensed fonts, imagery, music, and tools; never name third-party reference brands on screen or in outputs; no reused scenes from unrelated work. Generated image/video follows `templates/media-generation.md` and `scripts/media-brief.ts check`: no living-artist styles, third-party characters/logos, or unlicensed likeness/voice; record provenance/asset log, consent, disclosure, and human frame/ear review; tools never clear rights.
- WCAG 2.2 AA contrast (4.5:1 body, 3:1 large text on actual moving backgrounds, scrims/backplates where needed), meaningful alt text, colour-blind-safe encoding, reduced-motion alternative; mark page matrix/CWV `N/A` with reason for non-web outputs.
- Record `PASS / FAIL / NOT RUN / N/A` with evidence labels `Verified / Not tested / Inferred / Blocked`; never pass a storyboard/mock as browser or audio QA.

## Intake

- Objective/audience/channel/duration, core message, brand/tokens/theme, approved references or direction, available media/script/audio assets, delivery formats, and legal/licensing constraints; ask at most one blocking question.
- Motion-graphics scope: one-sentence idea, product move that only this product can show, three hook options, target length (15–25s default), viewing size/platform, audio budget, and who reviews.

## Deliverable

- Narrative brief; one-sentence story + first-3s hook + signature move + cuts + three hooks; scripted beats on a shared clock; storyboard/stills with theme, contrast, motion, and audio notes; data-story rules where numbers appear.
- Motion sub-workflow: beats JSON validated by `scripts/story-timing.ts check` (timing receipt), 2x video export, platform cut(s), thumbnail, script/voiceover copy, stills, contact sheet, code-written music/SFX source and exports, fresh review record, and checks/receipts with not-by-ear limits.
- Fill `templates/motion-storyboard.md` (plan/review horizon) and `templates/deck-plan.md` when the story lands in slides.

## Procedure

1. State the one-sentence story, audience takeaway, and first-3s hook; if making motion graphics, **roast the idea** first: cut anything that does not serve the one story, choose one signature product move, and record three distinct hook options.
2. Choose a narrative framework and adaptation for the channel below; storyboard the sequence before visual polish.
3. Resolve the theme (palette roles, type scale, approved assets) and verify text contrast on the actual backgrounds; do not rely on stills alone for moving backgrounds.
4. Script beats on a shared clock, marking one signature move, on-screen text (≤6 words), voiceover, audio cue, motion/easing, proof, and assets; fill the beats JSON.
5. For motion graphics, run the §3 motion sub-workflow: stills → silent cut → fresh story/motion/look/code reviews → code-written music mastered to target loudness → measured continuity/coverage/readability → delivery package.
6. Storyboard/still frames with theme, contrast, audio, and motion notes; validate the beats JSON with `bun skills/agency-delivery/muse-design/scripts/story-timing.ts check <plan.json>` (use `--strict` to fail on any `NOT RUN`).
7. Run `Mode-specific checks`, record receipts, and route production/handoff.

## 1. Visual storytelling pillars and frameworks

1. **Narrative arc:** beginning (setup/context), middle (tension/conflict/discovery), end (resolution/transformation/call-to-action).
2. **Emotional journey:** deliberately modulate cognitive load, tension, curiosity, delight, and confidence across the sequence.
3. **Visual metaphor:** anchor complex concepts (security, speed, scale, autonomy) in intuitive physical or visual analogies; partial metaphors that leave logical gaps fail the relevance check.
4. **Platform-native adaptation:** reframe for vertical video, widescreen web, carousel swipe, or dense decks without diluting the core narrative thread.

**3-act arc:** Act 1 setup and status quo — the protagonist is the user/customer, never the company; introduce ambient friction. Act 2 disruption and conflict — escalate the problem, then the catalytic breakthrough. Act 3 resolution — transformation in action, concrete proof/outcome, clear next step.

**Emotional journey map (starting heuristic):** 0–3s intrigue/recognition (“understands my problem”); 3–10s validating tension; 10–25s aha/relief; proof and capability; conclusion with empowerment and one CTA. Timing and arc are heuristics overridden by the brief and evidence.

## 2. Cross-platform visual narrative adaptation

| Platform | Format and ratio | Visual pacing | Core narrative focus |
|:---|:---|:---|:---|
| **Web landing page** | Responsive 16:9 / stacked 1:1 | Scroll-driven | Progressive problem-to-solution, sticky proof anchors |
| **Vertical social video** | 9:16 vertical | Fast cuts, hook in frame 1 | Dynamic motion graphics, bold captions, one signature move |
| **Carousel** | 4:5 or 1:1 multi-slide | One idea per slide, swipe loop | Educational frameworks, data breakdowns, actionable takeaway |
| **Widescreen video** | 16:9 landscape + thumbnail | High-contrast thumbnail + 3-act video | Expressive human emotion, curiosity gap, narrative pacing |
| **Pitch and sales decks** | 16:9 slides | One visual focal point per slide | Headline-first proof, clean comparison matrices |

## 3. Video Storyboarding & Motion Design Direction

### Storyboard spec sheet (every scene)

Record: scene number and timestamp on the shared clock; visual action (elements, transitions, camera move); audio/voiceover; on-screen text (≤4–6 words, high contrast); motion spec (easing, duration, layers); key assets needed (render, vector, UI mockup, licensed photo).

### Motion-graphics sub-workflow (15–25s, N32)

Use `templates/motion-storyboard.md` as the plan/review horizon and
`.agents/story/<name>-beats.json` as the machine-readable beat sheet.

1. **Roast the idea:** one-sentence story, first-3s hook, one signature product move only this product can show, explicit cuts, three hook options. Weak answers are cut, not decorated.
2. **Resolve theme and contrast:** lock palette/type/assets before storyboarding; measure text/background pairs on moving backgrounds to WCAG 2.2 AA; add scrims/backplates; use licensed assets only.
3. **Script beats on one shared clock:** contiguous from 0 (drift ≤0.05s), cover first 3s continuously, total 15–25s unless `durationReason`/`shortFormReason` is recorded; one idea per beat; overlay ≤6 words; motion/voiceover/audio cue/proof per beat.
4. **Stills and silent cut:** render key stills first; render the silent cut and review with sound off — a stranger must follow story, motion, and text (mode gate).
5. **Fresh reviews:** new eyes (not the builder) review **story**, **motion**, **look**, and **code**; fix and re-record.
6. **Music in code:** write/generate music as code to the cut's key and tempo, save source beside exports, align notes/cues to the clock, master to a stated target loudness (`targetLoudnessLufs`) with true peak ≤-1 dBTP; SFX sit under voiceover/reading moments. Report measured `loudnessLufs`, `truePeakDb`, timing, and note checks; state that musicality and mix were **not verified by ear** (`NOT RUN`).
7. **Measure the rendered cut:** motion in ≥40% of frames, frame jumps measured (list must be empty), unreadable text times measured (list must be empty), shared-clock drift, readability at target viewing size. Record all in `measurements` and run `story-timing.ts check`.
8. **Deliver:** 2x video export, platform cut(s), thumbnail, script/voiceover copy, beat stills, contact sheet, music/SFX source and exports, beats JSON, timing receipt, media brief/asset log when generated media is used (`templates/media-generation.md`, `scripts/media-brief.ts check`), checks table; label unrun checks `NOT RUN`.

## 4. Information Design & Data Storytelling

Structure complex data with progressive disclosure; never dump it on a canvas.

- **Lead with the insight, not the axis:** the headline states the takeaway (what changed, for whom), not a generic metric name.
- **One clear takeaway per chart:** plain chart form chosen over decoration; no chart junk, 3D, or decorative icons.
- **Colour with intent:** neutral grays for baseline context, one accent for the point that matters; never rely on red/green alone — pair colour with distinct symbols/strokes for colour-blind safety.
- **Direct labels and simplified axes:** label key points directly, cut non-essential gridlines/axes, show baseline, explain any truncation; no misleading scales.
- **Scannable hierarchy:** glance layer (giant stat + directional cue), scan layer (chart shape), read layer (source/method notes and caveats).
- **Make data human / source notes:** tie numbers to a person, moment, or decision; show source, period, and method where needed; unverified figures `ASSUMED`.
- **Visual metaphors:** flow/pipeline (left-to-right connectors), scale/growth (tiered stacking), security/isolation (concentric rings); reject partial metaphors that leave logical gaps.

## 5. Accessibility and inclusion guardrails

- **Contrast:** text overlays on visuals keep WCAG 2.2 AA against the actual background (dark scrims or blurred backplates if needed), measured on stills and moving frames.
- **Colour-blind safe:** symbols, labels, and stroke patterns accompany colour in charts and states.
- **Cultural neutrality and localisation:** avoid culture-bound gestures, idioms, or region-specific currency iconography in global assets.
- **Screen-reader parity:** every narrative visual outputs meaningful alt text describing content and takeaway; captions for speech/audio; reduced-motion/static alternative for every animation.
- **Applicability and 2027 web narrative:** web-rendered scrollytelling/interactive story pages apply the 2027 standard — mobile-first, 1440×900 reference, mandatory 390/320 reflow, QA views 1440/390/320/768/1280/1920, intrinsic Grid/Flexbox/container-query, fluid `clamp()` tokens, responsive media (`srcset`/`sizes`, `aspect-ratio`, explicit dimensions), `prefers-reduced-motion` alternatives, WCAG 2.2 AA contrast + keyboard/focus, 200% zoom/320 reflow, targets ≥24×24 CSS px (~44–48px preferred), p75 LCP ≤2.5s / INP ≤200ms / CLS ≤0.1. Video, deck, carousel, and static infographic outputs mark page matrix/CWV `N/A` with reason and keep contrast/alt-text/motion-safety checks.
- **Evidence:** use `PASS / FAIL / NOT RUN / N/A` with evidence labels; never pass a storyboard/mockup as browser QA or claim music sounds good without listening.

## Mode-specific checks

- [ ] One-sentence story, first-3s hook, one signature product move, cuts, and three hooks recorded; one idea per beat; stranger understands silent cut.
- [ ] Theme resolved; text/background contrast measured on moving backgrounds to WCAG 2.2 AA; alt text/descriptive takeaway; colour-blind-safe; reduced-motion alternative.
- [ ] Beats on one shared clock (drift ≤0.05s), cover first 3s, total 15–25s or stated reason; overlays ≤6 words.
- [ ] Stills and silent cut produced; fresh story/motion/look/code reviews recorded.
- [ ] Music written in code to cut/key/tempo; loudness/true-peak/timing/note checks measured; not-by-ear limits stated plainly.
- [ ] Rendered-cut measurements: motion coverage ≥40% frames, frame-jump list empty, unreadable-text list empty; `story-timing.ts check` receipt attached.
- [ ] Delivery package complete: 2x video, cut(s), thumbnail, script, stills, contact sheet, music/SFX, beats JSON, checks; generated media has a validated media brief, asset log, rights/consent, disclosure, and human frame/ear review.
- [ ] Non-web outputs mark page matrix/CWV `N/A` with reason; unrun checks `NOT RUN`; no unlicensed names/assets or reused scenes.

## Routing

- Landing page/UI layout -> `ui`; wireframe -> `wireframe`; pitch deck -> `slides`; data-story chart design -> `graphics` or `slides` with `interface-patterns.md` §8.
- Copy/marketing writing -> `muse-content`; motion implementation -> `muse-animate`; design tokens from live site -> `scope`.
- Do not promise video production or paid asset generation beyond approved tooling/permissions.

## Support refs

Load only the linked sections:

- `visual-foundations.md` §2 Colour, §3 Typography, §5 Layout, §6 Hierarchy, §7 Copy-first, §8 Imagery
- `interface-patterns.md` §8 Charts, §9 Measurements
- `evidence-protocol.md` §1 Status vocabulary, §2 Baseline/receipts, §3 Checks & receipts
- `web-standards-2027.md` §1 Applicability/N/A, §2 Viewports, §3 Layout, §4 Fluid sizing, §5 Viewport/safe areas, §6 Media, §8 Accessibility, §9 Performance/CWV, §10 QA/evidence
- `design-critic-2027.md` §5 Findings, §6 Labels, §7 Responsive checks
- `templates/motion-storyboard.md` for the roast, shared-clock beat sheet, music-in-code notes, measurements, and delivery package; `templates/deck-plan.md` when the story becomes a deck; `templates/media-generation.md` + `scripts/media-brief.ts` for generated image/video rules and receipts; `templates/prompt-library.md` + `scripts/prompt-craft.ts` for AI-assisted narrative/copy prompts; `scripts/story-timing.ts` for the offline timing/motion/audio-level gate
- `templates/responsive-qa-checklist.md` when a web-rendered narrative page is QA'd
