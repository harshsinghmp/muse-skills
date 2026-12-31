# meta — Meta Ads: feed/stories/reels structure, Advantage+ and manual learning discipline.

## Intake

- Objective (traffic, leads, sales, awareness, messages)
- Pixel + events verified, CAPI if scale justifies
- Creative assets or brief (video first)
- Audience seeds (customer lists, lookalikes, interests)

## Deliverable

Campaign structure doc: campaigns by objective, ad sets with audience + budget, 3–5 creatives per set with primary texts, headlines, descriptions, placements strategy, and the measurement plan (pixel events, CAPI, post-ID rules).

## Procedure

1. Choose campaign objective to match the business event (sales objective for sales — not traffic).
2. Structure: CBO for scale on proven winners, ABO for testing new audiences.
3. Define audiences: broad (let the algorithm work) + interest stacks + 1–3% lookalikes from buyers. Andromeda-era: creative-is-targeting — broad audience plus variant angles does the targeting work (source: `coreyhaines31/marketingskills` paid ads, G3 #13).
4. Brief 3–5 creatives per ad set: video-first (hook < 3s), 1:1 and 9:16 variants. Ground every creative in offer/proof/verbatim inputs — no invented claims (source: `coreyhaines31/marketingskills` paid ads, G3 #15).
5. Write primary text to the placement (feed short, story native); headline carries the offer.
6. Set placements: Advantage+ once stable; manual (feed+stories+reels) for control.
7. Learning discipline: do not touch budget/creative for ~50 conversions or 7 days.
8. Verify pixel events + Conversions API before launch; set a post-ID rule for social proof.
9. Hold out 10–20% of budget as control; graduate proven winners to an evergreen campaign and backfill new tests behind them.
10. Size tests by absolute MDE (percentage-point shift), not relative lift alone; fix sample size up front and do not peek early.
11. **Meta Cold-Start Contract (Learning Phase Ramp)**:
    - **Minimum Budget Pacing**: Set starting ad set daily budgets to at least $5 \times$ target CPA to ensure the algorithm can exit the learning phase (50 conversions/week).
    - **Funnel Step-Down Fallback**: If the terminal conversion event (e.g., `Purchase`) generates $< 15$ events/week during initial launch, step down the optimization event to `Add to Cart` or `Initiate Checkout` to build pixel attribution density before graduating to terminal purchase bidding.
    - **Creative Fatigue Defense**: Launch with maximum 3–5 active creative variations per ad set. Never launch 10+ variants simultaneously in a cold ad set, which fragments impressions and prevents any single creative from exiting the learning phase.
12. **6-Part Direct-Response Ad Script Architecture** (one script adapts across UGC video, animated story, and static — keep all 6 parts in order, and test across distinct *segments, problems, desires, hooks, mechanisms, proof, and CTAs*):
    - **1. First 3s (dual visual + verbal hook — Mute Test)**: Frame 1 shows the *problem* visually before word 1 (never a product shot on white or a logo animation). Open with an **odd, exact detail** (Santos, Leve & Pratkanis 1994: `"17 cents?"` 42.5% vs `"any change?"` 15.3%) or a verbatim 1–3★ review line; use concrete words buyers can picture (Packard & Berger 2021).
    - **2. Make them feel understood (3-Nods Rule)**: Paint 3 lived scenes, skip abstract feeling words (`"cross the street when another dog shows up"` > `"walks are stressful"`), keep words simple (`"use"` > `"utilize"`). **The product appears after the 3rd nod, never before.**
    - **3. Why nothing worked before**: Agree with what they blame, then hand them the missing piece; pre-empt the cheap-version objection (*"a cheap [version] won't fix it because [missing piece]"*).
    - **4. Proof + One Small Flaw (Pratfall Effect)**: Lead with peer-matched proof, then admit one real small flaw early (Aronson, Willerman & Floyd 1966; Spiegel Research Center 2017: purchase likelihood peaks at **4.0–4.7★**, drops at perfect `5.0`).
    - **5. Price (Big Ask Needs a Real Reason)**: On a big ask, empty `"because"` performs the same as no reason (Langer, Blank & Chanowitz 1978: `24%` vs `42%` with a real reason). State: *"It's [price] because [what the money actually pays for]. That's less than [what the problem already costs them]."*
    - **6. Close (Outcome Guarantee + Tiny First Step)**: Replace *"not happy? full refund"* (pictures unhappiness) with **outcome + timeline** (`"[Result] within [time], or every dollar back"`, window longer than time-to-result), plus a low-friction first step (Cialdini & Schroeder 1976 *"even a penny helps"*: `28.6%` → `50%` participation).
    - **Cross-Format & Pre-Publish Traps**: Align image, headline, and body on **one idea**; read every line out loud; borrow ad patterns from *another niche at a similar price* (never clone direct rivals). Kill the 5 beginner traps: product in frame 1 · unpicturable words · big price with empty reason · copying direct competitors · image and text fighting each other.

## Quality gate

- [ ] Objective matches the business event being optimized.
- [ ] 3–5 creatives per ad set; at least one video; landing page delivers the exact outcome promised in the ad.
- [ ] Every ad creative passes the 6-part order, Mute Test, 3-Nods rule (product after nod 3), real-reason pricing, outcome+timeline guarantee, tiny first step, read-aloud check, and 5-trap scan.
- [ ] Pixel + events verified; CAPI when spend justifies it.
- [ ] No mid-learning edits planned.
- [ ] Lookalike/audience sources ≥ 100 records or use broad.
- [ ] Holdout control reserved (10–20%); winner-graduation path to evergreen defined.
- [ ] Guardrails checked — a CTR win that tanks CVR is not a winner; absolute MDE and no-peeking rule honored.
- [ ] Meta Cold-Start Contract honored: ad set budget $\ge 5 \times$ target CPA; funnel step-down ready if terminal volume $< 15$/week.

## Sources

- `@HamptonAc_` (`2136852194049585259`, 12-page guide: *"How to Write an Ad That Actually Sells"*, citing Santos/Leve/Pratkanis 1994, Packard/Berger 2021, Aronson/Willerman/Floyd 1966, Spiegel Research Center 2017, Langer/Blank/Chanowitz 1978, Cialdini/Schroeder 1976) — promotions excluded; no branded third-party animation styles adopted.
- `@theprasad_` (`2135700524372754942`, ad copy test axes & ad-to-landing promise match).
- `coreyhaines31/marketingskills` paid ads (G3 #13, G3 #15).

Reference URLs provided for this mode are listed here. When a cited source conflicts with a default above, the source wins — record the override and why.
