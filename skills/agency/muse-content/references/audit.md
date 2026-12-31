# audit — content audit mode

## When to Use

- **Content-quality audit**: Verify published content meets editorial standards
- **Fact-verification audit**: Check all claims have cited sources

## Checklist

### Editorial & Verification
- [ ] All published content passes `humanize` anti-slop scan
- [ ] Every factual claim has a source citation (URL or doc reference)
- [ ] No AI-tell patterns (significance inflation, forced triads, synonym cycling)
- [ ] Content matches brand voice guide (and holds the 4 binary voice sliders without template sameness)
- [ ] Readability score within target range (Flesch 60+ for web)
- [ ] No outdated statistics or data (>1 year old without "as of" date)
- [ ] All images have alt text and attribution (if required)
- [ ] Internal links use descriptive anchor text
- [ ] Content calendar updated with publication dates
- [ ] Content-to-claims ledger (`evidence-ledger`) reconciled

### Conversion & Copywriting Gates (`copy.md`)
- [ ] **Proof not skipped**: conversion assets never jump straight from claim/problem to CTA; Proof-of-Problem present where skeptics need it
- [ ] **Proof placement & peer match**: proof sits inline next to the claim it supports (not isolated solely in a bottom testimonial row) and matches the buyer's stage/size
- [ ] **Cross-journey message & proof-anchor match**: ad, email, and landing page repeat the exact promised outcome and reuse one verified core proof fact
- [ ] **PDP buyer-friction sequence**: checkout/product pages answer *What is it / Will it fit / When does it arrive / What if I hate it* (plain returns sentence beside price: days + return postage) without a bloated Problem wall
- [ ] **Case study baseline & confounders**: starting point volume, timeframe, and "what else changed" sit beside every headline result
- [ ] **Authentic urgency/scarcity only**: every deadline, cohort cap, or stock count is real and current (zero recycled `"7 left"` claims)
- [ ] **Craft check**: opening leads with the best part; features translated into lived moments/avoided friction; `"you"` outweighs `"we"`; CTAs state the specific outcome; weak verbs sharpened without hype
- [ ] **Harry Dry 3-Test & Swap Test**: key lines are visualisable, falsifiable, and could not be pasted onto a rival's site unchanged
- [ ] **AIDA sentence-label check & 10-Law pass**: zero dead sentences, no `A→A` skips, Pratfall/Precision/Price-the-Problem anchoring verified, Backward Induction ends on one clear action
- [ ] **Blind Skeptical `BUYER` Gate** (for high-stakes campaigns/ads/scripts): a fresh reviewer seeing *only* the finished asset (never team reasoning) marks `STOPPED` or `SCROLLED`, flags the exact line where interest died and the exact unbelieved claim, and marks missing facts `NEEDS INFO`; cap at 3 rewrite rounds, then pivot the angle
- [ ] **Ad-to-Page Minimalism & Fix-Order Triage** (paid landing pages, most expensive ad first): read ad line 1 + page line 1 aloud side by side (must sound like one company); confirm 7-block minimal order, ≤3-field form, no top nav exit links, 7 deletions cleared (rotating banner, stock photos, `"Learn more"`, 9-field form, logo wall, 2s popup, mission block), and mobile-data phone test passed; diagnose in order (`bounce → line 1`, `read-no-click → offer/price`, `click-no-finish → form`)

## Severity & routing

| Severity | Action | Route to |
|:---|:---|:---|
| Uncited claim | `PROPOSE-DIFF` | `evidence-ledger` (add receipt) |
| Skipped proof / fake scarcity | `PROPOSE-DIFF` | `content` `copy` (add inline proof or remove fake urgency) |
| Cross-journey message mismatch | `PROPOSE-DIFF` | `content` `copy` / `launch` (align outcome promise + proof anchor) |
| Template sameness / weak verbs / feature-dump | `AUTO-REPAIR` | `content` `copy` + `humanize` (rewrite with VoC + lived moments) |
| Failed Swap Test / unfalsifiable claim / `SCROLLED` buyer verdict | `PROPOSE-DIFF` | `content` `copy` (max 3 rounds; pivot angle after round 3; mark missing facts `NEEDS INFO`) |
| AI slop detected | `AUTO-REPAIR` | `humanize` (rewrite) |
| Outdated statistic | `AUTO-REPAIR` | update + add "as of" date |
| Brand voice violation | `REPORT-ONLY` | `content` (revision) |
| Broken internal link | `AUTO-REPAIR` | `seo` audit |

## Output

`.agents/artifacts/audit-content-<ts>.md` with findings table per canonical spec: `skills/references/audit-mode-guidance.md`.

## Sources

- `content/SKILL.md` — the department contract this audit verifies
- `references/copy.md` — conversion proof, PDP, lived-moment, scarcity, 10-Law, Harry Dry 3-Test, and craft gates
- `muse-gauntlet-loop` (`bar-selection-and-blind-critique.md`) — blind skeptical `BUYER` critic gate (pattern distilled from `@coolerwave` `2138244097705914612`, stripped of Grok hype)
- `@codyschneider` (`2137941754049417239`) — paid landing-page minimalism, 7 deletions, and fix-order triage (`graphed.com` promo excluded)
- `skills/references/audit-mode-guidance.md` — companion authority referenced above
