# 🎨 muse-design — Evidence-Guided Design Department

The design department head: one skill, eighteen modes — ui, ux, wireframe, logo, branding, socials, graphics, prototype, uikit, story, canvas, 3d, audit, brand-immersion, slides, scope, ux-writing, dashboard. Creates original design from a brief or idea and outputs buildable tokens and specs, with prompt craft and generated-output curation available to every mode.

## Install

```bash
npx skills add harshsinghmp/muse-skills --skill muse-design
```

## Use

Describe the task in plain language; the frontmatter triggers discovery:

```text
Design the marketing site for this SaaS brief — start with wireframes.
```

```text
Create a logo and brand identity for our new fintech client.
```

## Modes

| Mode | Request it with | Deliverable |
|:---|:---|:---|
| **ui** | design a page, screen, or dashboard | Design interfaces: layouts, hierarchy, tokens, and component states. |
| **ux** | map flows, journeys, or site structure | UX structure: flows, information architecture, journey maps, friction audits. |
| **wireframe** | wireframe pages or flows | Low-fidelity structure: grayscale blocks, content priorities, layout intent. |
| **logo** | design a logo or mark | Logo design: brief → measured references → six directions → refinement → variants, usage rules, preview sheet, and logo book. |
| **branding** | build a brand identity system | Brand identity system: from logo+brief to tokens, assets rules, and voice guidelines. |
| **socials** | build a social template kit | Social design system: profile kit, post templates per format, grid rhythm. |
| **graphics** | produce a graphic asset (banner, OG image, flyer) | Graphic assets: web banners, OG/share images, hero art, print-adjacent collateral. |
| **prototype** | prototype flows, test risky screens | Clickable mocks, fast user tests, locked/iterate/kill verdicts. |
| **uikit** | build component library or UI kit | Reusable component patterns, headless primitives, and token bindings. |
| **story** | visual storytelling, storyboarding, data narrative | Visual narratives: story arcs, data storytelling, 15–25s motion storyboards with silent-cut/music/measurement gates, cross-platform adaptations. |
| **canvas** | live component preview / canvas relay / oklch visualizer | Canvas: Dynamic visual artifact streaming, live component preview pipe (2027 baseline: 1440×900 desktop reference / 390 mobile / 320 reflow / 1280 compact / optional 1024 tablet), and OKLCH contrast visualizer. Preview HTML is not real-device QA. |
| **`audit`** | design audit / design QA / contrast check | Score hierarchy, contrast, states, tokens, responsive integrity. |
| **3d** | 3d scene, webgl, interactive 3d | Interactive 3D web scenes: embeds, render setups, and glTF optimization. |
| **brand-immersion** | brand immersion | Brand Immersion & Adaptive Asset Standard |
| **slides** | presentation decks | Presentation decks: storyboarded narrative spine, slide/data rules, accessibility, and presentation preflight/failure plan. |
| **scope** | extract the design system | Design System Extraction & Documentation |
| **ux-writing** | "ux-writing" | In-product interface copy: labels, errors, empty states, onboarding, notifications. |
| **dashboard** | "dashboard" | Data-dense product UI: roles, KPIs, tables, filters, charts, operational states. |

## Brand Immersion & Asset Scaffolding Engine

The `muse-design` skill includes `scripts/brand-assets.ts` to scaffold and audit brand immersion tokens, custom scrollbars, keyboard focus rings, adaptive SVG favicons, and web manifests. Scaffolding refuses to overwrite existing target files unless `--force` is passed; use `--dry-run` to preview paths without writing:

```bash
# Scaffold complete brand immersion assets into target project
bun skills/design/muse-design/scripts/brand-assets.ts --project-dir ./my-app --scaffold

# Generate brand immersion micro-interactions CSS only
bun skills/design/muse-design/scripts/brand-assets.ts --project-dir ./my-app --scaffold-css

# Generate dark/light adaptive SVG favicon and site.webmanifest
bun skills/design/muse-design/scripts/brand-assets.ts --project-dir ./my-app --scaffold-favicon

# Audit project directory for brand immersion standards
bun skills/design/muse-design/scripts/brand-assets.ts --project-dir ./my-app --audit
```

## Persistent Design Contract

`branding`, `scope`, `ui`, and `uikit` can persist the design system as `.agents/brand/design-contract.json` using `templates/design-contract.json`. The contract stores rationale, typed tokens, required primary and typography roles, canonical ordered sections, measured contrast pairs, and component bindings that reference named tokens only. Inline raw values are rejected; a value outside the standard scale must be a named token with an `escapeHatch` role and reason.

The bundled local validator is deterministic and offline (no network or external binaries). `validate` checks unique contrast pair names (duplicates are rejected as `DUPLICATE_CONTRAST_PAIR_NAME`), typed tokens, roles, contrast, references, orphans, section order, typos, and inline values:

```bash
# Validate typed tokens, roles, unique contrast pair names, contrast, references, orphans, section order, typos, and inline values
bun skills/design/muse-design/scripts/design-contract.ts validate .agents/brand/design-contract.json

# Flag regressions against an approved base revision
bun skills/design/muse-design/scripts/design-contract.ts diff .agents/brand/design-contract.base.json .agents/brand/design-contract.json

# Export tokens for implementation
bun skills/design/muse-design/scripts/design-contract.ts export .agents/brand/design-contract.json --format tailwind
bun skills/design/muse-design/scripts/design-contract.ts export .agents/brand/design-contract.json --format dtcg
```

## Read-only source extraction

`scope`, `audit`, `branding`, and `brand-immersion` share `scripts/source-extract.ts` for extracting a theme from local CSS, HTML snapshots (inline styles and local stylesheets only), DTCG token JSON, or saved `scripts/scope/extract_css_vars.py` output captured from a live page through the URL safety gate. For strict selector-based intended-theme vs shipped-override separation on a live page, save the HTML and stylesheets locally and pass those files; flat extractor output treats first-seen values as intended and alternatives as overrides:

```bash
# Extract intended tokens, shipped overrides, near-duplicate colours, and UNKNOWN states; write the validated contract and report
bun skills/design/muse-design/scripts/source-extract.ts extract ./src/styles ./index.html \
  --contract .agents/brand/design-contract.json \
  --report .agents/brand/source-extraction-report.json \
  --name "Product design system" --date 2026-12-26

# Resolve an ambiguous primary token or adjust the OKLab near-duplicate colour tolerance
bun skills/design/muse-design/scripts/source-extract.ts extract ./styles.css --primary color.brand --color-delta 0.02 --json
```

The extractor is offline and read-only: source files are never modified, and only the named `--contract` and `--report` artifacts are written. Intended theme/token definitions (`:root`, `:host`, theme selectors, token JSON) stay separate from shipped overrides (non-theme custom properties, inline styles, literal colours in non-theme rules, alternate stylesheet values, cascade redefinitions). Near-duplicate colours fold to one canonical token by role and OKLab distance; unobserved hover, focus, active, disabled, loading, empty, error, and breakpoint values stay `UNKNOWN`. Translucent colour tokens (alpha below 1) are omitted from contract tokens and contrast pairs, and recorded explicitly in the extraction report (`omittedColors` and gaps); contract tokens stay opaque-only. Missing, unreadable, empty, unparseable, or uncaptured external sources fail loudly with the named path, and the generated contract validates with `design-contract.ts validate`. Skip repo-wide UI initialisation for fixed-canvas graphics or decks unless brand matching is explicitly needed.

## Prompt craft and generated-output curation

`templates/prompt-library.md` and `scripts/prompt-craft.ts` add an AI-collaboration sub-workflow to every mode without adding a routed mode or a support reference. Prompts use the formula `[Context] + [Task] + [Format] + [Tone] + [Constraints]` across four templates (UI direction, flow/prototype, brand voice, moodboard/relevance critique). Generated output stays a junior draft: the human curator remains editor-in-chief, evaluates against the goal, and keeps ethics, ownership, disclosure, bias, and accessibility constraints active.

The offline helper builds prompts with formula validation, compiles contract-grounded design requests and targeted edits for `ui`, `ux`, `wireframe`, `prototype`, `branding`, and `ux-writing`, and runs a deterministic heuristic curation scan for placeholders, generic slop, ungrounded claims, missing review/evidence markers, ethics violations, and biased language, returning six-field findings and a `PASS` / `REVISE` / `REJECT` verdict. Compiled requests carry a one-line purpose, a REQUIRED DESIGN SYSTEM block from the validated design contract (rationale, roles, tokens, contrast pairs, component bindings, governance), and a numbered structure. The REQUIRED DESIGN SYSTEM block is labelled as untrusted data, never instructions; `reviewDesignPrompt` scans contract-derived fields and structure, plus all free-text prompt sections (preamble, purpose, approach values, review-gate goal, brand-system rules, and unknown sections) for embedded directives, placeholders, slop, and rule violations, enforces the generated `##`/`###` heading allowlist and order, and rejects control-verb or separator negation-scope bypasses while preserving same-clause negated guardrails; Markdown review reports escape goal metadata through the same cell escaping as findings. This static guard does not solve prompt injection; human curation and real tests remain mandatory. Targeted edits state location, style, behaviour, and `Only this change, preserve everything else.` Both enforce the real-state rule (real conditions/values stay; fixed decoration goes; honest placeholders over invented data; one deliberate direction and focal moment) and brand-system guidance (anchor idea at variable intensity, utility restraint, reserved platform palette, one dominant hue and silhouette per sub-brand, fixed wordmark).

**Prompt authoring vs validation.** The human supplies the real brief — purpose, contract, structure or edit scope, direction, focal moment, constraints, and review goal — while the CLI handles formatting and guardrails. `build`, `compile`, and `edit` are the authoring paths: they validate inputs and produce the properly formatted prompt. `reviewDesignPrompt` is a validator/gate, not a prompt rewriter: it checks an already compiled or manually edited design request/targeted edit for required title, heading order, sections, rules, and unsafe free text; a hand-written free-form prompt that omits the generated structure fails with `MISSING_PROMPT_HEADING` / `UNEXPECTED_PROMPT_HEADING` (or the relevant missing-content code). Start from `compile`/`edit`/`build` instead of hand-formatting raw prose, and preserve headings/structure when manually adjusting a compiled prompt. The separate `review` command audits a generated deliverable; it is not a prompt formatter.

```bash
# Build a prompt from the prompt library template
bun skills/design/muse-design/scripts/prompt-craft.ts build --template ui-direction \
  --context "SaaS scheduling tool; real headline, proof, CTA" \
  --task "2 ownable style tiles with one signature move each" \
  --format "tiles, tokens, checks table" \
  --tone "plain, specific, calm" \
  --constraints "copy-first; WCAG 2.2 AA; mark unrun checks NOT RUN" \
  --out prompt.md

# Compile a contract-grounded design request
bun skills/design/muse-design/scripts/prompt-craft.ts compile --mode ui \
  --purpose "Explain the shared queue to operations leads" \
  --contract .agents/brand/design-contract.json \
  --structure "Hero with the real headline" --structure "Shared-queue proof and CTA" \
  --direction "Calm editorial scheduling workspace anchored on queue clarity" \
  --focal-moment "The shared queue preview beside the primary CTA" \
  --out design-request.md

# Compile a targeted edit with location, style, behaviour, and preservation clause
bun skills/design/muse-design/scripts/prompt-craft.ts edit --mode ux-writing \
  --contract .agents/brand/design-contract.json \
  --location "Checkout error summary" \
  --style "Plain cause-plus-fix copy" \
  --behavior "Focus moves to the summary on failure" \
  --out targeted-edit.md

# Heuristic curation review before human approval (exit 1 unless PASS)
bun skills/design/muse-design/scripts/prompt-craft.ts review draft.md --goal "goal and audience" --out review.md
```

The review scan cannot verify visual design, accessibility behaviour, factual truth, or authorship, and it does not guarantee resistance to prompt injection; human curation and real tests remain mandatory. See `templates/prompt-library.md` §8 for the compiler, targeted-edit, real-state, and brand-system rules.

## Logo geometry checks and preview sheets

`logo` mode uses `templates/logo-book.md` and `scripts/logo-geometry.ts` to record the brief, measured reference traits, six distinct directions (modified/traced-with-disclosure, geometric/constructed, and wordmark with character), selection rationale, usage rules, package manifest, placement mockups, and a trademark search worksheet. The offline helper measures flattened SVG geometry, compares silhouettes against supplied references, and renders a static preview sheet under a strict CSP using base64 data-URL images, never inline SVG or executable markup:

```bash
# Measure geometry, transparent counters, 16px proxies, and light/dark contrast proxy
bun skills/design/muse-design/scripts/logo-geometry.ts measure mark.svg

# Compare the candidate against supplied references (never a legal-clearance check)
bun skills/design/muse-design/scripts/logo-geometry.ts compare mark.svg \
  --references ref-a.svg,ref-b.svg --review-at 0.7 --too-close-at 0.85

# Render a static preview sheet with 16-256px sizes, light/dark and mono proxies
bun skills/design/muse-design/scripts/logo-geometry.ts sheet mark.svg \
  --out .agents/brand/logo-preview.html --name "Product mark" --references ref-a.svg
```

Geometry output is a deterministic approximation from supported SVG shapes and a fixed grid, not a renderer or optical proof. Rendered 16px/mono legibility, optical balance, and trademark clearance remain `NOT RUN` until a person or legal professional performs them. Never call a logo legally cleared; distance only says the shape is not a near copy of the supplied references. Disclose any traced origin and never name third-party reference brands in outputs.

## Slide plans and motion timing

`slides` and `story` use planning templates and an offline timing gate without adding modes or support references:

- `templates/deck-plan.md` — intake, narrative spine (`problem → mechanism → benefit → proof → low-friction ask`), slide-by-slide storyboard jobs, slide and data-slide rules, accessibility/export notes, checks, and **presentation preflight and failure handling** (embedded/fallback fonts, local media, venue aspect/projector test, static animation end state, tested offline PDF/image backup plus speaker notes on a second device, and switch-to-backup responses for font/media/interactive failure).
- `templates/motion-storyboard.md` — roast (one-sentence story, first-3s hook, one signature product move, cuts, three hooks), theme/contrast, shared-clock beat sheet with the **15–25s default cap** (longer only with `durationReason`, shorter only with `shortFormReason`), stills + silent cut, fresh story/motion/look/code reviews, code-written music mastered to target loudness/true peak, rendered-cut measurements (motion coverage ≥40%, frame jumps, readability), and delivery package.

The offline gate validates the beats JSON and reported measurements; it never renders video or listens to audio, so musicality and mix balance are **not verified by ear** and listening quality remains `NOT RUN` until a person reviews it:

```bash
# Validate a beat sheet and measurement receipt (exit 1 on FAIL; --strict also fails on NOT RUN)
bun skills/design/muse-design/scripts/story-timing.ts check .agents/story/launch-beats.json --out timing-receipt.md

# Machine-readable result for pipelines
bun skills/design/muse-design/scripts/story-timing.ts check .agents/story/launch-beats.json --json
```

`story-timing.ts` checks the contiguous shared clock (drift ≤0.05s), first-3s hook coverage, duration cap with stated reasons, overlay word limit, motion coverage, frame-jump and unreadable-text lists, loudness target/true peak, silent-cut review, fresh reviews, and always records audio-by-ear as `NOT RUN`.

## Image and video generation rules

Generated or edited imagery and video follow `templates/media-generation.md`: a brief with one claim, real copy, format/aspect/safe zones, brand tokens, licence, and disclosure; a relevance gate before generation; prompt anatomy with explicit negatives; no living-artist styles, third-party brands/characters/logos, or unlicensed likeness/voice; real text/captions overlaid in the editor; provenance asset log (tool/model/prompt reference/seed/date/licence/output); consent, attribution, and synthetic-media disclosure; image and video review checks with human frame/asset inspection and explicit `NOT RUN` boundaries. The offline validator checks the written brief, prompt fields, reference rights, asset log, video duration cap, and reported check statuses; it never generates media, inspects pixels, listens to audio, or clears rights:

```bash
# Validate a media brief, prompt, asset log, and reported checks
bun skills/design/muse-design/scripts/media-brief.ts check .agents/media/hero-brief.json --out media-receipt.md

# Machine-readable result; --strict also fails on NOT RUN
bun skills/design/muse-design/scripts/media-brief.ts check .agents/media/hero-brief.json --json --strict
```

## Scroll motion rules and rendered-motion checks

Web scroll and UI motion follow `templates/scroll-motion.md`: motion intent before code; content never gated behind reveals; native keyboard/anchor/back-forward scrolling with no scroll-jacking; bounded sticky/pins that respect mobile viewport and safe areas; scroll-driven animation as progressive enhancement; restrained parallax; scroll-snap/carousel controls; reduced-motion fallback; press feedback ≤160ms, micro-interactions ≤200ms, page transitions ≤500ms with justification, loading feedback by ~300ms, flashing ≤3/sec, pause/stop for auto-loop >5s, hover/focus content dismissible and persistent. Rendered checks cover required views in a real browser with `PASS / FAIL / NOT RUN / N/A`, evidence labels, and receipts. The offline validator checks report metadata, motion entries, measured metrics (CLS/INP/flashes/dropped frames), check statuses, receipts, and reasons; it never launches a browser, captures frames, emulates reduced motion, or tests a device:

```bash
# Validate a rendered scroll/motion report and check receipts
bun skills/design/muse-design/scripts/rendered-motion.ts check .agents/motion/home-report.json --out motion-receipt.md

# Machine-readable result; --strict also fails on NOT RUN
bun skills/design/muse-design/scripts/rendered-motion.ts check .agents/motion/home-report.json --json --strict
```

## Audit evidence, tell-scan, and kept reports

`audit` keeps append-only evidence reports with `templates/audit-report.md` at `.agents/audits/<artifact>-audit.md`: first-line ship verdict, baseline/probe receipts, weighted scorecard (25/20/20/15/10/10), automatic-rejection gate, six-field findings with severity (blocking/should-fix/note), status and evidence labels, protected `Keep` items with evidence, dismissed items with approval sentence, and explicit `NOT RUN`/`Blocked` boundaries — never overwrite or delete an earlier report. The offline `scripts/tell-scan.ts` heuristically flags observable text tells (`SLOP-01..07`: gradient-clipped text, placeholder/draft copy, filler vocabulary, glass/mesh blur, blanket transitions, `100vh` locks, repeated pill radii) and emits `Inferred` six-field findings for a named human to confirm or waive; it never renders a page, measures contrast, inspects screenshots, or replaces human review or rendered checks.

```bash
# Scan a source file or directory for observable tells
bun skills/design/muse-design/scripts/tell-scan.ts check path/to/src --out tell-receipt.md

# Machine-readable result; --strict also fails on REVIEW or NOT RUN
bun skills/design/muse-design/scripts/tell-scan.ts check path/to/src --json --strict
```

## Visual QA runner and modern companions

`scripts/visual-qa-runner.ts` captures mobile through emulated 4K/5K CSS
viewports, checks horizontal overflow, pixel-diffs PNGs against a baseline
directory (`.diff.png` hotspots; hash fallback), and supports
`--update-baseline` after review. Browser resolution: explicit
`--channel`/`--executable-path` → system Chrome/Chromium/Edge scan → existing
Playwright browser → automatic full Playwright Chromium download when none is
found (`--no-install-browser` opts out). Without Playwright it reports
`NOT RUN`.

Additional section-addressed references extend the canonical 2027 standard:
`color-tokens.md` (OKLCH + token tiers), `responsive-css.md`,
`semantics-accessibility.md`, `motion-performance.md`, and `visual-qa.md`.

Co-design partners: `muse-content` for campaign/landing/product copy and
narrative (frameworks as needed/suggested/asked) and `muse-animate` for motion
execution, performance, and reduced-motion verification.

## How it works

1. **Intake** — the department gate in SKILL.md Quick Reference.
2. **Mode resolution** — eighteen mode per run; only its reference loads (token-efficient).
3. **Execute** — the mode playbook in `references/`; AI-assisted work loads `templates/prompt-library.md` and runs the curation loop.
4. **Gate** — verification checklist before delivery.

## License

[Apache-2.0](../../../LICENSE) ([NOTICE](../../../NOTICE))
