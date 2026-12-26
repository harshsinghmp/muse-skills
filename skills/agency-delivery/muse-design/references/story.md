# 📖 design:story — Visual Storytelling & Narrative Architecture Reference

> **Executive Scope**: Visual communication, narrative architecture, storyboarding, data storytelling, and emotional journey mapping across digital and physical touchpoints. Translates brand strategy, complex data, and messaging into compelling visual narratives.

---

## Critical rules

- One-sentence story, first-3s hook, and one signature move govern every narrative piece; cut anything that does not serve them.
- Script in beats on a shared clock; default ≤25s for short launch video (state reason if longer); audio loudness target measured, never judged only by ear.
- Use only licensed fonts/imagery/tools; never name third-party reference brands in outputs.
- WCAG 2.2 AA contrast, meaningful alt text, color-blind-safe encoding, reduced-motion alternative; mark page matrix/CWV `N/A` with reason for non-web outputs.
- Record `PASS / FAIL / NOT RUN / N/A` with evidence labels; never pass a storyboard/mock as browser or audio QA.

## Intake

- Objective/audience/channel/duration, core message, brand/tokens, approved references or direction, available media/script/audio assets, and legal/licensing constraints; ask at most one blocking question.

## Deliverable

Narrative brief; one-sentence story + hook + signature move; scripted beats on a shared clock; storyboard with theme/contrast notes; audio measurement plan (loudness target + NOT-by-ear note); stills/contact sheet and checks/receipts; open gates/next mode.

## Procedure

1. State the one-sentence story, audience takeaway, and first-3s hook.
2. Choose a narrative framework and adaptation for the channel below.
3. Script beats on a shared clock, marking one signature move and on-screen text.
4. Storyboard/still frames with theme, contrast, audio, and motion notes.
5. Run `Mode-specific checks`, record receipts, and route production/handoff.

## Mode-specific checks

- One-sentence story, first-3s hook, one signature move, script beats aligned to shared clock.
- Theme/contrast pairs measured to WCAG 2.2 AA; alt text/descriptive takeaway; color-blind-safe; reduced-motion alternative.
- Audio measurement plan with loudness target; never claim music/sound "sounds good" by ear alone.
- Stills/contact sheet produced and checked; non-web outputs mark page-viewport matrix/CWV `N/A` with reason.
- Evidence statuses use `PASS / FAIL / NOT RUN / N/A`; unrun checks `NOT RUN`.

## Routing

- Landing page/UI layout -> `ui`; wireframe -> `wireframe`; pitch deck -> `slides`.
- Copy/marketing writing -> `muse-content`; motion implementation -> `muse-animate`; design tokens from live site -> `scope`.
- Do not promise video production or paid asset generation beyond approved tooling/permissions.

## 1. Visual Storytelling Philosophy & The 4 Pillars

Visual storytelling transforms abstract information or raw product features into an emotionally resonant, visually structured journey.

1. **Narrative Arc**: Every visual experience has a beginning (setup/context), middle (tension/conflict/discovery), and end (resolution/transformation/call-to-action).
2. **Emotional Journey**: Deliberately modulate cognitive load, tension, curiosity, delight, and confidence across the sequence.
3. **Visual Metaphor & Symbolism**: Anchor complex or intangible concepts (e.g. security, speed, scale, autonomy) in intuitive physical or visual analogies.
4. **Platform-Native Adaptation**: Reframe the core narrative for vertical video, widescreen web, carousel swipe, or dense presentation decks without diluting the core narrative thread.

---

## 2. Core Visual Narrative Frameworks

### Framework A: The 3-Act Visual Arc
```
[ ACT 1: SETUP & STATUS QUO ]
- Anchor the viewer in a recognizable reality
- Establish the protagonist (the user or customer, NEVER the company)
- Introduce the ambient friction or latent frustration
             │
             ▼
[ ACT 2: THE DISRUPTION & CONFLICT ]
- Visual escalation of the problem / breakdown of old tools
- Emotional dip / peak frustration
- The catalytic breakthrough or introduction of the solution
             │
             ▼
[ ACT 3: RESOLUTION & THE NEW REALITY ]
- Transformation in action (speed, clarity, relief, growth)
- Concrete proof and outcome metrics
- Clear visual next step / decisive call to action
```

### Framework B: The Emotional Journey Map
Map every screen, slide, or frame against the viewer's emotional state:
- **Frame 1 (0-3s / Hero / Slide 1)**: *Intrigue & Recognition* — "This understands my exact problem."
- **Frame 2 (3-10s / Problem Space)**: *Validating Tension* — "Yes, that process is completely broken."
- **Frame 3 (10-25s / Discovery)**: *Aha Moment / Relief* — "Wait, you can solve it this easily?"
- **Frame 4 (25-45s / Proof & Capability)**: *Confidence & Evidence* — "Look at how cleanly this works."
- **Frame 5 (45-60s / Conclusion)**: *Empowerment & Motivation* — "I want this outcome right now."

---

## 3. Video Storyboarding & Motion Design Direction

When planning video sequences, motion explainers, or micro-animations:

### Storyboard Spec Sheet
For each scene, specify:
1. **Scene # & Timestamp** (e.g., Scene 02: 0:04 - 0:09)
2. **Visual Action**: Concrete description of characters, UI elements, transitions, camera movement (zoom-in, pan-right, tracking shot).
3. **Audio / Voiceover (VO)**: Spoken copy matching `content:copy` script guidelines.
4. **On-Screen Text (OST)**: High-impact keyword overlays (maximum 4-6 words, high contrast).
5. **Motion Specs**: Easing curve (`cubic-bezier(0.16, 1, 0.3, 1)`), duration, parallax depth layers.
6. **Key Assets Needed**: 3D render, SVG vector, UI mockup, real photography.

---

## 4. Information Design & Data Storytelling

Complex data must never be dumped onto a canvas. Structure it using **Progressive Disclosure**:

### Data Narrative Rules:
- **Lead with the Insight, Not the Axis**: The headline of an infographic or chart must state the takeaway (e.g., *"Customer acquisition dropped 42% after onboarding redesign"*, NOT *"CAC Over Time"*).
- **Color with Intent**: Use neutral grays for baseline context; reserve the primary brand accent color exclusively for the data point that matters.
- **Scannable Hierarchy**:
  - Layer 1 (Glance - 1 second): Giant stat callout (e.g. **+340%**) with directional indicator.
  - Layer 2 (Scan - 5 seconds): Chart visual showing shape of change.
  - Layer 3 (Read - 15 seconds): Footnotes, data sources, methodology annotations.
- **Visual Metaphors**:
  - Flow / Pipeline: Left-to-right node connectors with particle flows.
  - Scale / Growth: Tiered stacking or mountain elevations.
  - Security / Isolation: Concentric protective rings or cryptographic shields.

---

## 5. Cross-Platform Visual Narrative Adaptation

| Platform | Format & Ratio | Visual Pacing | Core Narrative Focus |
|:---|:---|:---|:---|
| **Web Landing Page** | Responsive 16:9 / Stacked 1:1 | Scroll-driven / Scrollytelling | Progressive problem-to-solution narrative, sticky proof anchors |
| **Instagram / TikTok** | 9:16 Vertical Video | 0.8s - 1.5s visual cuts | Hook in frame 1 (<1s), dynamic motion graphics, bold captions |
| **LinkedIn Carousels** | 4:5 or 1:1 Multi-slide | 1 idea per slide, swipe loop | Educational frameworks, data breakdowns, actionable takeaway |
| **YouTube** | 16:9 Landscape + Thumbnail | High-contrast thumbnail + 3-act video | Expressive human emotion, bold curiosity gap, narrative pacing |
| **Pitch & Sales Decks**| 16:9 Presentation Slides | One visual focal point per slide | Bold headline-first proof, clean comparison matrices |

---

## 6. Accessibility & Cultural Inclusion Guardrails

- **WCAG 2.2 AA Contrast**: Text overlays on visuals must maintain a minimum 4.5:1 contrast ratio against the background (use dark scrims or blurred backplates if needed).
- **Color-Blind Safe Visualizations**: Never rely on red/green alone to convey success/error in charts; always pair with distinct symbols (e.g. checkmarks, crosses, dotted vs solid stroke).
- **Cultural Neutrality & Localization**: Avoid culture-bound gestures, localized idioms, or region-specific currency iconography in global assets.
- **Screen Reader Parity**: Every narrative visual must output descriptive, meaningful alt text describing both the visual content and the core takeaway.
- **Applicability & 2027 Web Narrative**: web-rendered scrollytelling/interactive story pages apply the 2027 standard — mobile-first, 1440×900 desktop reference, mandatory 390 mobile and 320 reflow, required QA views 1440/390/320/768/1280/1920, intrinsic Grid/Flexbox/container-query layout, fluid `clamp()` tokens (`rem`/`em`), responsive media (`srcset`/`sizes`, `aspect-ratio`, explicit dimensions), `prefers-reduced-motion` alternatives for every scroll/reveal/motion sequence, WCAG 2.2 AA contrast + keyboard/focus, 200% zoom/320 reflow, targets ≥24×24 CSS px (~44–48px preferred), and p75 LCP ≤2.5s / INP ≤200ms / CLS ≤0.1. Video, deck, carousel, and static infographic outputs mark the page-viewport matrix and CWV `N/A` with reason and keep contrast/alt-text/motion-safety checks.
- **Evidence**: record `PASS / FAIL / NOT RUN / N/A` with evidence labels `Verified / Not tested / Inferred / Blocked`; never pass a storyboard/mockup as browser QA.
## Support refs

Load only the linked sections:

- `visual-foundations.md` §5 Layout, §7 Copy-first, §8 Imagery
- `interface-patterns.md` §8 Charts, §9 Measurements
- `evidence-protocol.md` §1 Status vocabulary, §2 Baseline/receipts
- `web-standards-2027.md` §1 Applicability/N/A, §2 Viewports, §3 Layout, §4 Fluid sizing, §5 Viewport/safe areas, §6 Media, §8 Accessibility, §9 Performance/CWV, §10 QA/evidence
- `design-critic-2027.md` §5 Findings, §6 Labels, §7 Responsive checks
- `templates/responsive-qa-checklist.md` when a web-rendered narrative page is QA'd
