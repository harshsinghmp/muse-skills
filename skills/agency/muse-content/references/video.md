# video — Video: hooks, structure, shot direction, short-form reels/shorts, long-form essays, and HeyFrames AI editing.

## Intake

- Platform format and target aspect ratio (9:16 vertical for TikTok/Reels/Shorts, 16:9 widescreen for YouTube/Explainer/Loom)
- Target duration (15–60s short-form, 8–15m long-form YouTube, 2–3m product explainer)
- Single core payoff the viewer came for
- Source material: raw footage, podcast/interview recording, screen-capture demo, or script from scratch
- Tooling pipeline: HeyFrames (AI auto-reframe, speaker tracking, viral captions), Remotion / Hyperframes (code-rendered), DaVinci Resolve / Premiere Pro (manual edit).

## Deliverable

A shooting- or editing-ready video production packet:
1. **The First-3-Second Hook**: Visual hook, spoken hook, and on-screen text hook synchronized with zero cognitive lag.
2. **Beat-by-Beat Production Script**: Scene/shot number, visual & camera direction, spoken dialogue/VO, on-screen text overlays, and sound design (SFX) cues.
3. **HeyFrames & Automated AI Editing Specs**: Auto-reframe crop targets (16:9 to 9:16), active speaker tracking rules, kinetic subtitle styling, and contextual B-roll placement.
4. **Packaging Matrix**: 3 non-overlapping title/thumbnail concept pairs for long-form, or caption + trending audio strategy for short-form.

## Procedure

### 1. Short-Form Video Strategy (Reels, TikTok, YouTube Shorts)
- **Compact Narrative Rail**: Default short explainer and social-video structure is `HOOK → PROBLEM → CURIOSITY → SOLUTION → CTA`. Lead with the best part (**speed to topic in 1–2s**; frame 1 passes the **mute test** by showing the problem visually before word 1), place your **second-best point first and best point second** (rising value) with mini re-hooks between beats, frame product utility as a **lived moment or avoided friction** (never a feature dump), and read every spoken line out loud before locking.
- **The 3-Second Retention Law**: The viewer decides to scroll within 1.5–3 seconds. Hook simultaneously on three sensory layers (**non-redundant stacking**: each layer must add *new* information, never repeat the exact same words):
  - *Spoken Hook*: State the contrarian claim or open an irresistible curiosity loop (*"Stop using useEffect for data fetching..."*).
  - *Visual Hook*: Use one of **5 visual hook techniques** — start with the payoff · unexpected visual contrast · start mid-action tied to the point · make abstract ideas tangible (physical metaphor) · show redacted receipts (chats, analytics, notes).
  - *Text Hook*: High-contrast, center-screen text adding stakes or context the audio didn't say (e.g. *"$30 bottle vs $2,000 laptop"*).
- **70/20/10 Format Testing & Click-vs-Hold Diagnostic**: Test 70% proven niche formats, 20% borrowed from adjacent niches, 10% wild bets. *Click + immediate bounce* = oversold hook; *hold + low clicks* = packaging problem; *full watch + shares* = winning angle.
- **Micro-Pacing & Retention Curves**:
  - Insert a visual or sonic pattern interrupt every 2.5 to 3.5 seconds (zoom cut, camera angle shift, B-roll overlay, SFX whoosh/pop).
  - Zero dead air: trim all pauses between sentences to 0.1s; overlap dialogue slightly with B-roll transitions (J-cuts and L-cuts).
  - The Loop Finish: Construct the final sentence to flow seamlessly back into the opening hook for infinite replay loops.
- **Temporal Data-Race / Ranking Reveal Archetype (faceless retention format)**:
  - For static rankings, benchmarks, or `"X Since YYYY"` comparisons, convert the list into an animated vertical bar-chart race (rendered via Remotion, Hyperframes, or canvas — zero talking-head needed).
  - Moving timeline progression supplies a built-in continuation hook (viewers watch to the end to see who finishes on top, lifting **video continuation seconds** and completion rate), while benign, debatable ordering sparks non-toxic replies and quotes (`+5` / `+7` on X) without triggering mutes or reports.
  - Pair with series templatization: lock one visual race template and rotate adjacent subjects/datasets across fresh daily slots.

### 2. Long-Form Video Strategy (YouTube, Explainers, Video Essays)
- **Retention Graph Management**:
  - *First 30 Seconds*: Confirm the promise of the title/thumbnail immediately. No channel logos, no "Hey guys welcome back".
  - *Narrative Loops*: Introduce the macro question in Act 1, answer minor sub-questions in Act 2, and deliver the master revelation in Act 3.
  - *Chapter Architecture*: Structure clear chapters (`[00:00] The Hook`, `[02:15] Why The Obvious Solution Fails`, `[06:40] The 3-Step Protocol`) for YouTube search indexing.
- **Packaging Synergy**:
  - Rule: The thumbnail and title must **never** repeat the same words. The title provides context; the thumbnail creates emotional curiosity. Deliver 3 distinct angle pairs.

### 3. HeyFrames & Automated AI Video Workflows
- **Intelligent Aspect Ratio Reframing**:
  - Convert 16:9 horizontal podcast, webinar, or tutorial footage into 9:16 vertical short-form without letterboxing.
  - Apply automated face detection and active speaker tracking: ensure the speaker remains centered with optimal headroom (top 15% margin).
  - In multi-speaker interviews, use dynamic split-screen stacking (speaker on top, listener/reactor on bottom) or automated cut-on-speech triggers.
- **Kinetic Subtitle Engineering**:
  - Auto-generate word-level synchronized captions.
  - Style: Bold sans-serif (e.g., Montserrat, The Bold Font), high-contrast white text with black outline and yellow/green active-word highlight.
  - Positioning: Place captions in the vertical safe zone (between 35% and 65% height) to prevent overlap with platform UI (TikTok description, Instagram like buttons).
- **Automated B-roll & SFX Layering**:
  - Trigger contextual B-roll or screenshot zooms whenever technical terms or abstract concepts are mentioned.
  - Layer subtle audio cues: whoosh on slide-in, pop on text badge appearance, riser before payoff moment.

### 4. Technical Mastering & Automated Ingestion Standards
- **Loudness**: Master long-form YouTube to `-14.0 LUFS` (true peak `-1.0 dBTP`); master social short-form (Reels/TikTok) to `-15.0 to -16.0 LUFS` to prevent aggressive mobile platform limiter pumping.
- **Export Standards**: H.264 / H.265, 4K or 1080p, 60fps or 24fps (consistent frame cadence), Rec.709 color space.
- **Automated Video Ingest & Vision Fallback (Openshorts Pipeline)**:
  - *URL Ingest Allowlisting*: When pulling source videos via CLI or API, enforce strict single-video URL parsing (rejecting playlist, channel, or stream containers that trigger infinite scrapers or proxy bans).
  - *Handle-Based Direct Streaming*: Stream media buffers directly to multimodal AI engines (Gemini/OpenAI) by file handle or authenticated stream, avoiding temporary unmanaged disk dumps.
  - *Vision Fallback for Silent Footage*: When transcribing video assets, if Speech-to-Text (ASR) returns zero spoken dialogue (e.g. gameplay VODs, silent tutorials, ambient product reels), seamlessly fall back to visual frame analysis. Extract key motion frames, describe on-screen actions, and automatically generate synthetic narrative hooks and captions.
  - *GPU & ASR Memory Lifecycle*: Explicitly release automated speech recognition (Whisper) and video reframing models immediately after transcription batches to prevent GPU out-of-memory crashes during multi-asset processing.

### 5. Production Pipeline & Edit Anatomy
- **Pick the pipeline from the job** (source: marketingskills `video` SKILL.md): Hyperframes-style HTML rendering for programmatic/templated output vs Remotion-style React rendering for code-composed motion — decide on templating needs and team stack, not hype. When using AI generation, slot the model to the shot (Veo/Sora/Runway/Kling/Seedance/Hailuo/Pika/open-weights each carry different cost/quality slots) and record which model made which shot for re-runs.
- **Reverse-engineer reference edits with an edit anatomy** before rebuilding: cut cadence, transition grammar, text-on-screen system, sound-design layering, pacing curve — named mechanisms per beat, never "similar vibe".
- **Production-family checklist** (paraphrased: generative-media-skills production families, MIT — providers overlap vendor skills, delta only): lock content-format per surface; assemble at runtime from named parts (script/voice/timeline/captions); clear rights/provenance/consent before shipping (credit kept, consent on file); hold one creative-direction pass; finish with post-production (grade/mix/captions/export).

### 6. Search & AI-Citation Packaging (YouTube GEO)
- **Companion money-query videos**: for high-intent commercial pages (`"Best X"`, `"X vs Y"`), publish and embed a companion YouTube video on the matching landing page — YouTube threads are a top citation source for Google AI Overviews, AI Mode, Perplexity, and Gemini.
- **Manual captions & timestamped chapters**: upload **verified manual captions** (never rely solely on unreviewed auto-captions for brand names, pricing, or product specs) and add descriptive chapter timestamps matching the page's buyer questions (`[00:00] Verdict`, `[01:30] Pricing`, `[04:10] Limitations`).
- **Cross-mode link**: hand citation testing and visibility tracking back to `muse-seo` (`aeo` mode), and carry the landing page's **single verified proof anchor** and exact outcome promise into the video script so viewers meet one consistent fact.

### 7. Generated Media Rules, Provenance, and Rights
When any shot, still, voice, or thumbnail uses generated or edited media, apply the rules in `skills/design/muse-design/templates/media-generation.md` and validate the written brief with `bun skills/design/muse-design/scripts/media-brief.ts check`:

- **Brief and relevance gate**: use/placement, audience, one claim, real copy, format/aspect/safe zones, must-show/must-avoid, brand tokens, licence/terms, and disclosure line; confirm the asset strengthens the beat before spending generation credits. Drop generic blobs, gradients, stock/generated generic emotion, or decorative filler.
- **Prompt guardrails**: observable traits plus explicit negative constraints; no living-artist styles or imitation wording, no third-party brands/logos/characters/trade dress, no unlicensed likeness or voice. Never depict real people doing/endorsing what they did not do, fake endorsements, or misleading results.
- **Text, captions, and UI**: overlay real type, captions, and interface inserts in the edit rather than baking them into generated frames; keep safe zones clear; verify spelling, glyphs, legibility, contrast on moving backgrounds, and text alternatives/captions for meaningful speech and sound.
- **Video and audio checks**: shot cards on the shared clock (15–25s default for design-workflow/sub-25s pieces or recorded `durationReason`/`shortFormReason`); cut rather than long morphs; inspect frames for warping, limb/finger errors, face drift, flicker, gibberish text, watermarks, and invented logos; licensed music/SFX or code-written music only; never clone a real voice without documented consent; measure loudness/true peak and state audio-by-ear status (`NOT RUN` if not heard).
- **Provenance and rights**: asset log with asset, tool/model, prompt reference, seed or non-deterministic note, date, licence/terms, and output path; references need recorded rights; likeness/release consent kept on file; attribution metadata only where required; synthetic-media disclosure line recorded; flag rights issues but never claim legal clearance.
- **Human review and boundary**: named curator inspects each asset/frame at target size and placement; record `PASS / FAIL / NOT RUN / N/A` with evidence labels and six-field findings (location, issue, evidence, user impact, correction, verification method). The offline validator never generates media, inspects pixels, listens to audio, or clears rights.

---

## Quality gate

- [ ] Hook lands within the first 3 seconds across visual, audio, and text layers.
- [ ] Production pipeline picked by job (programmatic vs code-composed); AI-model choice per shot recorded; reference rebuilds carry a named edit anatomy.
- [ ] Pacing enforces a pattern interrupt every 2.5–3.5 seconds in short-form (or continuous timeline progression for Temporal Data-Race ranking reveals).
- [ ] No title-thumbnail word repetition for long-form packaging; 3 angle pairs provided.
- [ ] HeyFrames safe-zone margins (35%–65% vertical) respected for captions and overlays.
- [ ] Audio mastered to -14 LUFS (YouTube) or -16 LUFS (Reels/TikTok) with -1.0 dBTP ceiling.
- [ ] Spoken lines written for natural human speech, free of tongue-tripping corporate jargon.
- [ ] Companion YouTube videos for money queries include verified manual captions and timestamped chapters ready for on-page embed.
- [ ] Generated/edited shots, voice, stills, or thumbnails carry a validated media brief, relevance verdict, prompt negatives (no living-artist styles, third-party brands/characters, or unlicensed likeness/voice), editor-overlaid real text/captions, frame/asset human review, asset log/provenance, reference rights, consent/release records, attribution where required, synthetic-media disclosure, measured audio levels, explicit audio-by-ear status, and honest `NOT RUN` boundaries.
- [ ] No fake endorsements, misleading results, or invented logos/text in generated frames; no claim of legal clearance from the offline validator.

## Sources

- YouTube Creator Academy Retention & Packaging Engineering Guidelines.
- HeyFrames & OpusClip Automated Reframing and Kinetic Caption Architecture.
- MrBeast & Colin and Samir Hook and Retention Pacing Frameworks.
