# Motion storyboard — 15–25s beat sheet, measurements, and delivery

Use for short launch videos, motion explainers, and product-motion pieces in
`story` mode. Keep the plan at `.agents/story/<name>-motion.md` and the machine
beats at `.agents/story/<name>-beats.json`; validate the JSON with
`scripts/story-timing.ts check`. A stranger must understand the story with sound
off, and the measured plan never proves that music sounds good by ear.

## 1. Roast the idea before production

Answer each line in one sentence; weak answers are cut, not decorated.

| Prompt | Record |
|:---|:---|
| One-sentence story | Who wants what, what blocks it, what changes |
| First-3s hook | The visual and text that earn the next 5 seconds |
| One signature move | The one move only this product can show; everything else supports it |
| Cuts | What is deliberately removed to protect the single idea |
| Three hooks | Three distinct opening options to test in the first 3 seconds |
| Timing | Target 15–25s; state `durationReason` if longer or `shortFormReason` if shorter |

## 2. Resolve theme and contrast

Lock the theme before storyboarding: palette roles, type scale, logo lockup, and
approved assets. Measure every text/background pair on the actual moving
backgrounds (not only stills) to WCAG 2.2 AA — 4.5:1 body, 3:1 large text; add
scrims or backplates when footage is behind text. Do not name third-party brand
or font names on screen; use only licensed fonts, imagery, music, and tools.

## 3. Shared-clock beat sheet

One idea per beat; on-screen text stays ≤6 words and readable at target viewing
size. Leave real hold time for reading; no beat relies on audio alone. Fill the
matching JSON beat objects (`id`, `start`, `end`, `visual`, `onScreenText`,
`voiceover`, `motion`, `audioCue`, `proof`) and validate with
`bun scripts/story-timing.ts check .agents/story/<name>-beats.json`.

| Beat | Start–end | Visual action | On-screen text (≤6 words) | Voiceover / audio cue | Motion + easing | Proof / asset |
|:---|:---|:---|:---|:---|:---|:---|
| 1 | 0.0–3.0s | Hook | | | Signature move enters | |
| 2 | 3.0–… | Problem / mechanism | | | | |
| 3 | … | Benefit / proof | | | | |
| 4 | …–end | Ask / end card | | | | |

Beats sit on one contiguous clock (max drift 0.05s), start at 0, cover the first
3 seconds, and total 15–25s by default. Include a `durationTarget` only if it
matches the beat total.

## 4. Stills, silent cut, and fresh reviews

1. Render key stills for every beat and inspect legibility, contrast, and
   composition before animating.
2. Render the silent cut and review it with sound off: a stranger should follow
   story, motion, and text without narration.
3. Record fresh reviews by people who did not build the cut: **story**,
   **motion**, **look**, and **code**. Fresh eyes catch unclear beats, jitter,
   timing drift, and broken rendering that the builder normalises.

## 5. Music and sound written in code

- Compose or generate music as code aligned to the cut's shared clock, key, and
  tempo; save the source beside the export so notes and timing can be revised.
- Master the mix to a stated loudness target (record `targetLoudnessLufs`, e.g.
  a platform delivery target) and check true peak at or below -1 dBTP. Report
  measured `loudnessLufs`, `truePeakDb`, and timing/note cues against the beat
  clock; SFX sit under voiceover/on-screen reading moments.
- State plainly what was measured (levels, timing, note alignment) versus what
  was **not verified by ear** (timbre, musicality, mix balance). Never write
  "sounds good" as a check result; a person reviews on speakers and headphones.

## 6. Measurements and checks

Record in `measurements` in the beats JSON and report `PASS / FAIL / NOT RUN / N/A`
with evidence labels.

| Check | Measurement | Threshold / status |
|:---|:---|:---|
| Shared clock | Beat gaps/overlaps and total duration | Drift ≤0.05s, contiguous from 0; `PASS / FAIL` |
| First-3s hook | Continuous beat coverage 0–3s | `PASS / FAIL` |
| Timing cap | Total beat duration | 15–25s; longer only with stated reason; `PASS / FAIL` |
| On-screen text | Words per overlay | ≤6 words; `PASS / FAIL / N/A` |
| Motion coverage | `motionFrames / totalFrames` from rendered cut | ≥40% frames contain motion; `PASS / FAIL / NOT RUN` |
| Frame continuity | `frameJumpTimes` from frame-by-frame check | Empty list (no jumps); `PASS / FAIL / NOT RUN` |
| Text readability | `unreadableTextTimes` at target viewing size | Empty list; `PASS / FAIL / NOT RUN` |
| Music levels | `loudnessLufs` vs `targetLoudnessLufs`, `truePeakDb` | Within ±1 LU and ≤-1 dBTP; `PASS / FAIL / NOT RUN` |
| Silent cut | `silentCutReviewed` | Story clear with sound off; `PASS / NOT RUN` |
| Fresh reviews | `freshReviews.story/motion/look/code` | All four recorded; `PASS / NOT RUN` |
| Audio by ear | Human listening on speakers/headphones | `NOT RUN` by tool; record reviewer note separately |

## 7. Delivery package

Deliver: 2x video export (master), platform cut(s), thumbnail, script/voiceover
copy, beat stills, contact sheet, music and SFX source/exports, the beats JSON,
the timing receipt from `story-timing.ts`, and the checks table with evidence
labels. Thumbnail and end card use licensed assets only; no unowned brand/font
names and no reused scenes from unrelated work.

## 8. Honesty checklist

- [ ] One-sentence story, first-3s hook, one signature product move, cuts, and three hooks recorded.
- [ ] Theme resolved; text contrast measured on moving backgrounds; licensed fonts/imagery/music only.
- [ ] Beats on one contiguous shared clock; first 3s covered; duration 15–25s or reason stated; overlays ≤6 words.
- [ ] Stills and silent cut reviewed; fresh story/motion/look/code reviews recorded.
- [ ] Music written in code to cut/key/tempo; levels, timing, and note checks measured; not-by-ear limits stated.
- [ ] Motion coverage ≥40%, frame jumps and unreadable text measured, delivery package complete; unrun checks `NOT RUN`.
