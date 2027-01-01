---
name: muse-content
aliases: ["content-studio", "copywriting", "blogging", "email-marketing", "video-scripting", "podcast", "editorial", "vsl", "vsl-scripting", "ugc", "ugc-scripts", "creator-brief", "content"]
description: "Full content studio: SEO-aware blog posts, conversion and brand copy, email campaigns, video scripts, podcast episodes, customer case studies, prose humanization, high-converting video sales letters, thumbnail prompts, and direct-response UGC video scripts — routed through fourteen modes, with generated-media guardrails, provenance, rights, and disclosure for video, UGC, and thumbnails. Use when asked to write a blog post or article, draft website or landing copy, build an email sequence, script a video, produce a podcast, document a customer story, script a VSL, draft UGC scripts and creator briefs, craft thumbnail prompts, or remove AI-sounding prose from a draft. Not for organic social posts (smm) or ad copy (paidads)."
argument-hint: "[blog|copy|email|video|podcast|case-study|humanize|thumbnails|launch|vsl|ugc|audit|frontmatter-guard|voice-archetypes]"
user-invocable: true
version: 2.1.0
author: Harsh Singh
license: Apache-2.0
platforms: [macos, linux, windows]
category: agency
metadata:
  category: agency
  priority: 29
  aliases: ["content-studio", "copywriting", "blogging", "email-marketing", "video-scripting", "podcast", "editorial", "content"]
  suggested_skills: ["muse-seo", "muse-design", "muse-humanize", "muse-smm"]
  hermes:
    tags: ["content", "blog", "copywriting", "email", "video", "podcast", "case-study", "humanize", "seo-writing", "landing-page", "newsletter", "editorial", "prose", "frontmatter-guard", "yaml-linter"]
    related_skills: ["muse-seo", "muse-design", "muse-humanize", "muse-smm"]
    suggested_skills: ["muse-seo", "muse-design", "muse-humanize", "muse-smm"]
    requires_tools: ["bash", "view_file", "write_to_file", "replace_file_content", "run_command", "grep_search"]
  openclaw:
    category: agency
    suggested_skills: ["muse-seo", "muse-design", "muse-humanize", "muse-smm"]
    primary_triggers: ["write a blog post", "landing page copy", "email sequence", "video script", "podcast script", "podcast episode", "case study", "humanize this", "remove AI writing", "content calendar writing", "lint frontmatter", "fix frontmatter", "yaml frontmatter error"]
    requires_tools: ["bash", "view_file", "write_to_file", "replace_file_content", "run_command", "grep_search"]
  compatibility: [hermes, openclaw, claude-code, codex, cursor, gemini-cli, opencode]
---

# ✍️ muse-content — Content Studio Department

One head skill for content. Every piece starts from a source of truth — a keyword, a customer outcome, a product fact — and ends with a specific reader taking a specific action. Generic prose ranks nowhere and converts nobody. Facts before adjectives; clarity before cleverness.

**Universal Copywriting & SEO/AEO Mandate**: All copy creation across every mode (landing pages, emails, blogs, video scripts, launches) must strictly follow an appropriate battle-tested copywriting formula from `copy.md` (e.g. AIDA, PAS, QUEST, ACCA, 4 Ps, Star-Story-Solution). All public-facing content MUST be dual-optimized for traditional Search Engine Optimization (SEO) and modern AI Engine Optimization (AEO: ChatGPT Search, Perplexity, Gemini AI Overviews, Claude) enforcing CORE-EEAT, 18-token standalone quotability, and answer-first structuring.

---

## Modes

Every invocation resolves to exactly **one** mode. Match the request, then load only the matched reference:

| Mode | Trigger phrases | Behavior | Reference |
|:---|:---|:---|:---|
| **blog** | "blog post", "article", "pillar page", "write an SEO article" | SEO-aware blog post from a keyword brief and search intent | [references/blog.md](references/blog.md) |
| **copy** | "landing page copy", "website copy", "product copy", "hero copy" | Conversion-focused website, landing, and product copy with frontmatter syntax protection | [references/copy.md](references/copy.md) & [references/frontmatter-guard.md](references/frontmatter-guard.md) |
| **email** | "email sequence", "welcome email", "newsletter", "lifecycle email" | Lifecycle and campaign email sequences | [references/email.md](references/email.md) |
| **video** | "video script", "youtube script", "explainer video", "reel script", "heyframes" | Video creation & editing: short-form Reels/Shorts/TikTok, long-form YouTube essays, HeyFrames reframing/clipping, hooks, and shot direction | [references/video.md](references/video.md) |
| **podcast** | "podcast", "podcast script", "show notes", "guest interview", "podcast episode" | Full podcast lifecycle: show concept, guest prep, interview & solo scripting, audio specs (-16 LUFS), show notes, and chaptering | [references/podcast.md](references/podcast.md) |
| **case-study** | "case study", "success story", "customer story" | Customer case study: outcome, proof, and narrative | [references/case-study.md](references/case-study.md) |
| **humanize** | "humanize this", "remove AI writing", "make it sound natural", "de-slop" | Editorial pass removing AI-sounding prose without changing facts or voice | [references/humanize.md](references/humanize.md) |
| **thumbnails** | "youtube thumbnail", "thumbnail prompt", "high-CTR thumbnail" | High-CTR YouTube thumbnail generation and prompt engineering | [references/thumbnails.md](references/thumbnails.md) |
| **launch** | "product launch", "launch announcement", "feature release", "launch copy" | Launch copy kit: headline, offer, key messages, and channel-ready assets | [references/launch.md](references/launch.md) |
| **vsl** | "vsl script", "video sales letter", "vsl storyboard", "vsl framework", "sales script", "6-beat script" | High-converting Video Sales Letter (VSL) scripts, 6-beat narrative spine, and two-column A/V storyboards | [references/vsl.md](references/vsl.md) |
| **ugc** | "ugc script", "ugc creator brief", "user generated content", "ugc storyboard", "tiktok ad script", "reels ad script" | Direct-response UGC video scripts, 4-hook variations, 5-beat narrative storyboards, and creator briefs | [references/ugc.md](references/ugc.md) |
| **audit** | "audit content", "content audit", "fact check", "slop audit", "style guide audit" | Content-quality audit (anti-slop scan, fact verification, brand voice, readability) | [references/audit.md](references/audit.md) |
| **frontmatter-guard** | "frontmatter-guard" | Unquoted YAML Syntax Protection & Frontmatter Sanitizer | [references/frontmatter-guard.md](references/frontmatter-guard.md) |
| **voice-archetypes** | "voice-archetypes" | Newsletter Archetype Defaults | [references/voice-archetypes.md](references/voice-archetypes.md) |

Only the resolved mode's reference is loaded — the rest stay on disk, saving tokens on every run.

---


### Support references (load on topic)

Loadable by topic; also routable as `/content-<file>` commands (not separate routed modes):

- [voice-archetypes.md](references/voice-archetypes.md)

## When to Use

- Writing SEO-aware blog posts, articles, or pillar pages.
- Drafting website, landing page, or product copy.
- Building email campaigns and lifecycle sequences.
- Scripting video content for YouTube, social, or product, or editing with HeyFrames.
- Producing podcasts: guest prep, show notes, audio specs (-16 LUFS), and episode scripting.
- Documenting a customer case study or success story.
- Editing a draft to remove AI-sounding prose.
- Announcing a product or feature launch.

### Anti-Triggers

- Organic social posts, captions, and calendars → `smm`.
- Paid ad copy and hooks → `paidads`.
- Keyword research and technical SEO → `seo`.
- Visual design of the page the copy sits on → `design`.

---

## Quick Reference

### Source-first ladder (decide before any mode)

| Situation | Anchor the piece to |
|:---|:---|
| SEO/blog | A keyword cluster and the searcher's intent (`seo` provides the brief) |
| Landing/product copy | A verified product fact and the objection it removes |
| Email | A lifecycle moment and the one action it earns |
| Video | A hook and the single payoff the viewer came for |
| Case study | A named customer outcome with numbers and a quote |

Rule: no piece ships without a named reader, one action, and at least one verifiable source fact.

### Verification gate (every mode)

- Reader, action, and source facts are explicit; positioning locked before tactics.
- Proof is never skipped: Proof-of-Problem where skeptics need it, placed inline beside the claim it backs up, peer-matched where possible, and carried as one consistent proof anchor across ad → email → landing page.
- Cross-journey message match holds (landing page repeats the exact promised outcome); copy is judged by downstream conversion (booked calls, trials, revenue), never clicks alone.
- Claims are real, sourced, and not inflated; urgency/scarcity is authentic and verifiable (zero recycled fake stock or seat counts).
- Features translate into lived-moment outcomes or avoided friction; opening leads with the best part; copy speaks to one person (`"you"` > `"we"`) using VoC phrasing and specific outcome CTAs.
- E-commerce/checkout PDPs use the 4-question buyer-friction sequence (`What is it / Will it fit / When does it arrive / What if I hate it`) without a Problem wall, placing returns in one plain sentence beside price.
- The mode's own quality gate passed; humanize pass run on any AI-drafted prose before delivery (de-homogenize formula phrasing).

### Suite contracts

- Keyword briefs and intent → `seo` (content mode).
- Layout the copy lives in → `design` (ui mode).
- Post-AI-slop editorial pass → `humanize` (or content's humanize mode).

### Media generation rules for video, UGC, and thumbnails

`video`, `ugc`, and `thumbnails` carry the generated-media rules from
`muse-design` (`skills/design/muse-design/templates/media-generation.md`)
and validate written briefs with
`bun skills/design/muse-design/scripts/media-brief.ts check`:

- **Brief + relevance first**: use/placement, audience, one claim, real copy, format/aspect/safe zones, must-show/avoid, brand tokens, licence/terms, disclosure; drop assets that do not strengthen the claim or beat; no fake customer/testimonial, endorsement, or misleading outcome.
- **Prompt guardrails**: observable traits plus explicit negatives; no living-artist styles or imitation wording, no third-party brands/logos/characters/trade dress, no unlicensed likeness or voice. For emotional payoff/testimonial content use a real subject with consent.
- **Real text and UI**: overlay copy, captions, and product UI in the editor; verify spelling, contrast, legibility at target size, and safe zones; captions/text alternatives cover meaningful speech and sound.
- **Provenance, rights, disclosure**: asset log (asset, tool/model, prompt reference, seed/version, date, licence/terms, output path); reference rights and creator releases/consent on file; attribution metadata only where required; synthetic-media disclosure recorded; flag rights, never claim legal clearance.
- **Human review boundary**: named curator inspects frames/assets, measures audio levels, and states audio-by-ear status (`NOT RUN` if unheard); record `PASS / FAIL / NOT RUN / N/A` with receipts and six-field findings; the offline validator never generates media, inspects pixels, listens to audio, or clears rights.

### AEO Schema & Quotability Tooling

- **Generate Structured Schema**: `bun skills/agency/muse-content/scripts/aeo-schema.ts --generate-schema <faq|article|organization> [--title "..." --author "..."]`
- **Audit Quotability & Schema**: `bun skills/agency/muse-content/scripts/aeo-schema.ts --audit-quotability <file.md> [--json]`

### Frontmatter Syntax Guard & Sanitizer Tooling

- **Lint Frontmatter**: `bun skills/agency/muse-content/scripts/frontmatter-guard.ts --lint <path> [--json]`
- **Auto-Fix Frontmatter**: `bun skills/agency/muse-content/scripts/frontmatter-guard.ts --fix <path>`

---

## Operational Safety

Before any write, delete, remote, or history-rewriting action, follow the shared
contract in [secure operations](../../references/secure-operations.md)
(`skills/references/secure-operations.md`): state the blast radius, dry-run when
possible, snapshot, get explicit approval, verify, and keep the rollback ready.
Never echo a credential, even partially: print `[REDACTED] <sha256:8>`. Never hide
a mutation failure with `|| true` or `2>/dev/null`.

---

## Procedure

1. **Intake.** identify the single reader, the one action the piece must drive, and the source facts available — before writing; content without a reader and a source is filler.
2. **Resolve the mode.** Match the request against the mode table; exactly one mode. Ambiguous → ask one question, then proceed.
3. **Execute the mode playbook.** Load `references/<mode>.md` and follow its Intake → Deliverable → Procedure → Quality gate in order. For `video`, `ugc`, and `thumbnails`, load the media generation rules (`skills/design/muse-design/templates/media-generation.md`) whenever generated/edited media is involved and validate briefs with `media-brief.ts`.
4. **Gate and deliver.** Pass this file's Verification checklist plus the mode's quality gate, then deliver the artifact where the client expects it.

---

## Pitfalls

- Writing to a topic instead of a reader — no anchor, no traction.
- Leading with the brand instead of the reader's problem.
- Unverified or inflated claims ('revolutionary', 'world-class').
- SEO keyword stuffing that destroys readability.
- Shipping AI-drafted prose with tell-tale formulaic patterns.
- One CTA too many — decide the single action per piece; vague CTAs (`Learn more`, `Submit`) instead of specific outcomes.
- Skipping proof, quarantining all testimonials in a bottom row, or breaking the proof anchor / message match between ad, email, and landing page.
- Putting a Problem wall on a checkout/PDP page instead of answering fit, delivery, and plain-sentence returns beside the price.
- Recycled fake scarcity (`"7 left"` every month) or template-sameness copy that reads like an unedited framework fill-in-the-blank.
- Leading with chronological backstory or brand features instead of the best outcome moment and customer vernacular (`"you"` > `"we"`).
- Ignoring the format (a 2,000-word blog as an email, a skimmable page as a wall of text).
- Generating thumbnails, video, or UGC assets without a relevance gate, brief, explicit prompt negatives, provenance asset log, reference rights, likeness/voice consent, or synthetic-media disclosure; requesting living-artist styles, third-party brands/characters/logos, or unlicensed likeness/voice; faking testimonials/results; baking text/captions into generated frames; or claiming visual/audio/rights clearance from an offline validator.

---

## Verification

- [ ] Reader, action, and source facts stated before writing.
- [ ] Every claim traceable to a fact or source.
- [ ] No inflated significance language.
- [ ] Humanize pass run on any AI-drafted text.
- [ ] Frontmatter syntax verified (`frontmatter-guard.ts --lint`) with colons, curly braces, and symbols properly quoted in YAML frontmatter.
- [ ] One primary, specific-outcome CTA per piece; cross-journey message match and one consistent verified proof anchor hold across ad, email, and landing page (proof inline beside claims, never skipped).
- [ ] Authentic urgency/scarcity only; features translated to lived-moment outcomes; PDP uses the 4-question buyer-friction sequence without a Problem wall.
- [ ] Structure and length match the format.
- [ ] Internal links / references included where relevant (SEO modes).
- [ ] Video, UGC, and thumbnail work using generated/edited media records a validated media brief, relevance verdict, prompt negatives (no living-artist styles, third-party brands/characters, or unlicensed likeness/voice), editor-overlaid real text/captions, asset log/provenance, reference rights, consent/releases, attribution where required, disclosure line, measured audio levels, explicit audio-by-ear status, and honest `NOT RUN` boundaries; no fake customer/testimonial or legal-clearance claim.
