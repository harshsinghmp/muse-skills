# ✍️ muse-content — Content Studio Department

The content studio department head: one skill, fourteen modes — blog, copy, email, video, podcast, case-study, humanize, thumbnails, launch, vsl, ugc, audit, frontmatter-guard, voice-archetypes. Source-anchored writing, then an editorial pass that keeps it human.

## Install

```bash
npx skills add harshsinghmp/muse-skills --skill muse-content
```

## Use

Describe the task in plain language; the frontmatter triggers discovery:

```text
Write a 1,500-word SEO blog post on React Server Components for our dev blog.
```

```text
Record a podcast episode outline with broadcast engineering standards, or run a copywriting audit.
```

## Modes

| Mode | Request it with | Deliverable |
|:---|:---|:---|
| **blog** | SEO blog post or article | Blog: intent-matched, SEO-aware articles from a keyword brief. |
| **copy** | website / landing page copy | Copy: hero, feature, and CTA copy built around one action, with frontmatter syntax protection. |
| **email** | email campaign or sequence | Email: sequences and campaigns with one action per send. |
| **video** | video script | Video: hook, structure, and shot direction for the target platform. |
| **case-study** | customer case study | Case study: a before/after customer story with real numbers and a quote. |
| **humanize** | prose humanization | Humanize: strip AI-sounding patterns while locking facts and voice. |
| **launch** | product / feature launch | Launch: headline, offer, key messages, and channel-ready assets. |
| **podcast** | podcast script & audio engineering | Podcast: multi-segment interview/solo scripts with EBU R128 loudness standards. |
| **thumbnails** | high-CTR youtube thumbnails | Thumbnails: generation prompts, composition hierarchies, and CTR split-testing. |
| **vsl** | video sales letter script | VSL: 6-beat narrative spine, 3-second retention hook, and two-column A/V storyboards. |
| **ugc** | direct-response UGC script / creator brief | UGC: 4-hook matrix, 5-beat narrative storyboard spine, 9:16 vertical safe zones, and creator production briefs. |
| **audit** | content & copy audit | Audit: readability metrics, hook strength, and conversion leak detection. |
| **frontmatter-guard** | Unquoted YAML Syntax Protection & Frontmatter Sanitizer | [references/frontmatter-guard.md](references/frontmatter-guard.md) |
| **voice-archetypes** | Newsletter Archetype Defaults | [references/voice-archetypes.md](references/voice-archetypes.md) |

## Media rules for video, UGC, and thumbnails

The `video`, `ugc`, and `thumbnails` modes carry the generated-media rules from `muse-design` (`templates/media-generation.md`, validated by `scripts/media-brief.ts check`): brief/relevance gate before spending credits (use/placement, audience, one claim, real copy, format/safe zones, licence, disclosure); observable-trait prompts with explicit negative constraints (no living-artist styles, third-party brands/characters/logos, or unlicensed likeness/voice); real text, captions, and product UI overlaid in the editor with safe-zone checks; video shot/continuity checks and 15–25s design-workflow default with recorded `durationReason`; provenance asset log (tool/model/prompt reference/seed/date/licence/output); reference rights and creator releases/consent; attribution only where required; synthetic-media disclosure; human frame/asset review with measured audio and explicit audio-by-ear status; honest `NOT RUN` boundaries; never claims legal clearance or fakes customer proof.

## How it works

1. **Intake** — the department gate in SKILL.md Quick Reference.
2. **Mode resolution** — fourteen mode per run; only its reference loads (token-efficient).
3. **Execute** — the mode playbook in `references/`.
4. **Gate** — verification checklist before delivery.

## License

[Apache-2.0](../../../LICENSE) ([NOTICE](../../../NOTICE))
