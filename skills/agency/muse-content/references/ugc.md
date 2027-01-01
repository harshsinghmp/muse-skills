# ugc — Direct-Response UGC Video Scripts, 4-Hook Matrix, and Creator Briefs

> **Operating Principle**: Direct-response User-Generated Content (UGC) is the highest-volume creative engine in modern paid advertising (TikTok Spark Ads, Meta Reels, YouTube Shorts). Traditional polished studio commercials fail because users immediately recognize and skip ads. Winning UGC feels raw, unscripted, and native to the platform—yet is engineered with mathematical precision around thumb-stop hooks, fast visual pacing, and frictionless conversion.

---

## The UGC Direct-Response Architecture

```mermaid
flowchart TD
    A["Algorithm Feed (TikTok / Reels)"] --> B{"0–3s Thumb Stop Gate"}
    B -->|Hook Fails| Drop["Immediate Drop-Off (>70% bounce)"]
    B -->|Hook 1: Negative Curiosity| C["Agitated Pain Point (3–8s)"]
    B -->|Hook 2: Direct Problem| C
    B -->|Hook 3: Unpopular Opinion| C
    B -->|Hook 4: Before / After Result| C
    C --> D["Discovery & 'Aha!' Pivot (8–15s)"]
    D --> E["Proof & Mechanism Demo (15–25s)"]
    E --> F["Frictionless CTA & Offer (25–30s)"]
    F --> G["Conversion (Link in Bio / Shop Now)"]
```

---

## 🔒 The 4 Core UGC Invariants

Every UGC script, brief, and production deliverable authored under this skill must satisfy four non-negotiable invariants:

### 1. The 4-Hook Matrix for Algorithmic Split-Testing (UGC-001)
In paid social algorithms, creative fatigue is rapid and unpredictable. A single body script must be paired with **4 distinct opening hook variations** (0–3 seconds) shot separately by the creator:
1. **Negative Curiosity / Pattern Interrupt**: Directs the viewer to stop doing something harmful (*"Stop buying generic skincare until you check this ingredient..."*).
2. **Direct Problem Agitation**: Instantly qualifies the viewer by naming their exact daily frustration (*"If your client onboarding still takes 2 weeks in 2026, we need to talk..."*).
3. **Unpopular Opinion / Contrarian Stance**: Challenges conventional industry wisdom with high conviction (*"Unpopular opinion: hiring 3 more SDRs is actually destroying your agency margin..."*).
4. **High-Contrast Before & After / Result First**: Leads directly with the desirable payoff before showing the mechanism (*"Here's how I cut our cloud bill by 60% without touching Kubernetes..."*).

### 2. Jasper 5-Beat Narrative Storyboard Spine (UGC-002)
Winning 30–35 second vertical video scripts adhere strictly to this 5-beat emotional and cognitive spine:
- **Beat 1: The Hook (0:00–0:03)**: Extreme visual contrast or pattern interrupt (**mute test**: frame 1 shows the problem before word 1, never a product shot or logo; apply **non-redundant tri-layer stacking** — first frame, spoken line, and OST each add *new* info using the 5 visual hook techniques: payoff first, visual contrast, mid-action, tangible metaphor, redacted receipts) + punchy verbal thesis (odd, exact detail or verbatim 1–3★ review line) + high-contrast text overlay.
- **Beat 2: Agitated Problem (0:03–0:08)**: Relatable struggle shown in raw Point-of-View (POV) or casual selfie mode — **3 Nods Rule** (paint lived scenes, skip feeling words; product appears *after* the 3rd nod, never before).
- **Beat 3: Discovery Pivot (0:08–0:15)**: Agree with what they blame, then hand them the missing piece + pre-empt the cheap alternative (*"a cheap [version] won't fix it because…"*); casual, unforced discovery without sales inflection.
- **Beat 4: Proof & Mechanism Demo (0:15–0:24)**: Screen capture or hands-on product demonstration showing the unique mechanism solving the problem in seconds, paired with **peer-matched proof** (a relatable customer result beats a distant enterprise logo) and **one real small flaw** (Pratfall Effect — 4.0–4.7★ honesty beats fake perfection).
- **Beat 5: Frictionless Call-to-Action (0:24–0:30+)**: Price tied to a real checkable reason next to the cost of the problem, outcome + timeline guarantee (window longer than time-to-result), and one **tiny exact first step** (*"try on your next 10 walks"*), with authentic urgency only (never fake caps). Ensure **cross-journey message match**: repeat the exact promised outcome and core proof anchor on the post-click landing page. Read every line out loud before shipping.

### 3. Retention Pacing & 9:16 Vertical Safe Zones (UGC-003)
- **Cadence & Word Budget**: Spoken voiceover must maintain a natural, conversational delivery of **130–160 Words Per Minute (WPM)** (~70–90 spoken words for a 30s asset).
- **Lived-Moment & VoC Phrasing**: Lead with the best outcome moment and use exact buyer phrasing mined from reviews and comments (sell avoided friction or the daily ritual, never a feature spec; speak to `"you"`, not `"we"`).
- **Visual Micro-Cuts**: Attention resets must occur every **2.0–3.5 seconds** via camera angle shifts, B-roll insertions, punch-in zooms, or split screens to counteract short-form platform drop-off.
- **9:16 Platform Safe Zone Compliance**: All on-screen text (OST), closed captions, and product logos must remain within the universal vertical safe zone:
  - *Top 15%*: Clear of platform search bars and live notifications.
  - *Bottom 20%*: Clear of user handles, sound titles, and native caption overlays.
  - *Right 15%*: Clear of like, comment, bookmark, and share icons.
- **Anti-Slop Authentic Language**: Zero corporate jargon or infomercial buzzwords (*"revolutionary"*, *"cutting-edge"*, *"game-changer"*, *"all-in-one"*, *"miracle"*). Must sound like a genuine recommendation between friends.

### 4. Production-Ready Creator Brief Export (UGC-004)
Every UGC campaign deliverable must include an exportable production brief for external content creators containing:
- Rigid technical specs (9:16 vertical, 1080p/4K @ 60fps, natural lighting, high-gain lapel audio).
- Clear DOs and DON'Ts (e.g. natural vocal inflection, no corporate speak, show product in the first 5 seconds).
- Complete shot lists and B-roll instructions.
- Native platform caption copy and targeted hashtag clusters.

### 5. Media Generation, Rights, and Disclosure Gate (UGC-005)
When AI tools generate or edit any UGC asset (avatar, B-roll, voiceover, voice clone, product insert, or thumbnail frame), the media-generation rules from `muse-design` (`skills/design/muse-design/templates/media-generation.md`) apply alongside UGC-001–UGC-004:

- **Brief before generation**: record use/placement, audience, one claim, real copy, format/aspect (9:16), safe zones, must-show/must-avoid, brand tokens, licence/terms, and disclosure line at `.agents/media/<name>-brief.json`; validate with `bun skills/design/muse-design/scripts/media-brief.ts check`.
- **Relevance gate**: every generated asset must support the beat's claim; drop generic blobs, gradients, stock/generated generic emotion, or decorative filler. For emotional payoff or testimonial proof, use a real creator/testimonial subject with consent, never a synthetic "real customer" or fake result.
- **Prompt guardrails**: describe observable traits (subject/action, framing, lighting/material, lens/depth, colour roles) and explicit negative constraints; never request a living artist's style, third-party brands/logos/characters/trade dress, or an unlicensed person's likeness or voice. Never generate a real person doing or endorsing something they did not do.
- **Text, captions, and UI**: overlay real type, captions, and product UI in the editor rather than baking them into generated frames; verify spelling, glyphs, contrast, and safe zones; captions/text alternatives cover meaningful speech and sound.
- **Video rules**: keep generated shots on the shared clock, short enough for continuity; verify frame-by-frame for warping, face drift, extra limbs, flicker, gibberish text, watermarks, or invented logos; prefer cuts over long morphs. For design-workflow motion pieces use the 15–25s default or record `durationReason`/`shortFormReason`; audio uses licensed music/SFX or code-written music, never cloned real voice without documented consent; loudness/true peak measured and audio-by-ear status explicit (`NOT RUN` if not heard).
- **Provenance and rights**: log every generated/edited asset (asset, tool/model, prompt reference, seed or non-deterministic note, date, licence/terms, output path) in `assetLog`; supplied references need recorded owned/licensed/commissioned/public-domain rights; real creators sign releases covering organic/paid use and duration; record mandatory attribution only where the licence requires it; synthetic-media disclosure recorded wherever it ships. This workflow flags rights and consent but never claims legal clearance — human/legal review owns clearance.
- **Human review**: a named curator inspects each asset/frame at final size and placement for relevance, artefacts, continuity, text/contrast, safe zones, resolution/export, audio/captions, provenance, consent, and disclosure; findings use six fields (location, issue, evidence, user impact, correction, verification method) and `PASS / FAIL / NOT RUN / N/A` with evidence labels. The offline validator never generates media, inspects pixels, listens to audio, or clears rights (those stay `NOT RUN` until a human records them).

---

## 🎬 Two-Column A/V Storyboard Template

| Scene & Time | Visual Direction (Column 1) | Spoken Audio & Voiceover (Column 2) |
| :--- | :--- | :--- |
| **Beat 1 (0:00–0:03)**<br>The Hook | **[Shot: Front-Facing Selfie, Rapid Punch-In Zoom]**<br>Creator looks directly into camera with expressive disbelief.<br>**[OST Safe Zone: "STOP DOING THIS 🛑"]** | *"If you're still manually tracking agency invoices in 2026, stop scrolling right now."* |
| **Beat 2 (0:03–0:08)**<br>Agitated Problem | **[Cut to: Point-of-View Angle]**<br>Laptop screen showing messy spreadsheets and 12 overdue notifications.<br>**[OST: "The worst feeling ever 😩"]** | *"I was literally spending all Sunday night chasing unpaid invoices instead of building."* |
| **Beat 3 (0:08–0:15)**<br>Discovery Pivot | **[Cut to: Creator at Desk]**<br>Creator casually turns laptop screen toward camera.<br>**[OST: "Found this life-saver ✨"]** | *"Then another founder told me about Accounts Flow. Honestly thought it was hype, but it completely fixed it."* |
| **Beat 4 (0:15–0:24)**<br>Proof & Demo | **[Cut to: Screen Recording Macro View]**<br>Showing automated dunning schedule and instant stripe payment receipt.<br>**[OST: "Paid in 12 minutes ⚡"]** | *"Look how simple this is. It triggers automated smart retries and locks in deposits before kick-off. Zero awkward follow-ups."* |
| **Beat 5 (0:24–0:30)**<br>Frictionless CTA | **[Cut to: Creator smiling into lens]**<br>Holding phone showing completed payment notification.<br>**[OST: "Use code FOUNDER20 👇"]** | *"Tap the link below right now to test the live demo and grab 20% off before the tier closes."* |

---

## 🛠️ UGC Generator CLI Tooling (`ugc-generator.ts`)

```bash
# 1. Scaffold a full 5-beat direct-response UGC script with 4-hook matrix
bun skills/agency/muse-content/scripts/ugc-generator.ts \
  --scaffold-ugc \
  --product "FlowEngine" \
  --target "Growth Marketers" \
  --pain "broken attribution tracking" \
  --solution "server-side CAPI event piping" \
  --offer "Use code FLOW30 for 30% off" \
  --out ugc-script.md

# 2. Audit script compliance against UGC-001–UGC-004 invariants
bun skills/agency/muse-content/scripts/ugc-generator.ts \
  --audit-script ugc-script.md \
  --duration-seconds 30

# 3. Analyze spoken cadence, visual cut frequency, and drop-off risks
bun skills/agency/muse-content/scripts/ugc-generator.ts \
  --score-pacing \
  --product "FlowEngine" \
  --duration-seconds 30

# 4. Export creator production brief with technical specifications and DOs/DON'Ts
bun skills/agency/muse-content/scripts/ugc-generator.ts \
  --export-brief \
  --product "FlowEngine" \
  --creator "Alex" \
  --out creator-brief.md
```

---

## 📊 Quality Verification Checklist

Before releasing any UGC script deliverable:
- [ ] 4 distinct opening hook variations provided for paid A/B testing (UGC-001).
- [ ] 5-beat storyboard sequence present (Hook $\rightarrow$ Problem $\rightarrow$ Pivot $\rightarrow$ Demo $\rightarrow$ CTA) (UGC-002).
- [ ] Spoken cadence verified between 130–160 WPM (UGC-003).
- [ ] Visual cuts or B-roll switches occur every 2.0–3.5 seconds (UGC-003).
- [ ] Visual cues explicitly specify 9:16 vertical safe zone boundaries (UGC-003).
- [ ] Banned corporate buzzwords eliminated (UGC-003).
- [ ] Complete creator technical brief with deliverable specs and DOs/DON'Ts exported (UGC-004).
- [ ] Any AI-generated or edited asset has a validated media brief, relevance gate, prompt negatives (no living-artist styles, third-party brands/characters, or unlicensed likeness/voice), real text/captions overlaid in the editor, and frame/asset human review (UGC-005).
- [ ] Asset log (tool/model/prompt ref/seed/date/licence/output), reference rights, creator releases/consent, attribution where required, disclosure line, measured audio levels, explicit audio-by-ear status, and honest `NOT RUN` tool boundaries recorded; no fake customer/testimonial or legal-clearance claim (UGC-005).
