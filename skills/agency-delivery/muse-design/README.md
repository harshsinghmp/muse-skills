# 🎨 design

The design department head: one skill, eighteen modes — ui, ux, wireframe, logo, branding, socials, graphics, prototype, uikit, story, canvas, 3d, audit, brand-immersion, slides, scope, ux-writing, dashboard. Creates original design from a brief or idea and outputs buildable tokens and specs.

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
| **logo** | design a logo or mark | Logo design: brief → concept territories → refinement → variants and usage rules. |
| **branding** | build a brand identity system | Brand identity system: from logo+brief to tokens, assets rules, and voice guidelines. |
| **socials** | build a social template kit | Social design system: profile kit, post templates per format, grid rhythm. |
| **graphics** | produce a graphic asset (banner, OG image, flyer) | Graphic assets: web banners, OG/share images, hero art, print-adjacent collateral. |
| **prototype** | prototype flows, test risky screens | Clickable mocks, fast user tests, locked/iterate/kill verdicts. |
| **uikit** | build component library or UI kit | Reusable component patterns, headless primitives, and token bindings. |
| **story** | visual storytelling, storyboarding, data narrative | Visual narratives: story arcs, video storyboards, data infographics, cross-platform visual adaptations. |
| **canvas** | live component preview / canvas relay / oklch visualizer | Canvas: Dynamic visual artifact streaming, live component preview pipe (2027 baseline: 1440×900 desktop reference / 390 mobile / 320 reflow / 1280 compact / optional 1024 tablet), and OKLCH contrast visualizer. Preview HTML is not real-device QA. |
| **`audit`** | design audit / design QA / contrast check | Score hierarchy, contrast, states, tokens, responsive integrity. |
| **3d** | 3d scene, webgl, interactive 3d | Interactive 3D web scenes: embeds, render setups, and glTF optimization. |
| **brand-immersion** | brand immersion | Brand Immersion & Adaptive Asset Standard |
| **slides** | presentation decks | Presentation Decks, Slide Layouts & Narrative Pitch Structures |
| **scope** | extract the design system | Design System Extraction & Documentation |
| **ux-writing** | "ux-writing" | In-product interface copy: labels, errors, empty states, onboarding, notifications. |
| **dashboard** | "dashboard" | Data-dense product UI: roles, KPIs, tables, filters, charts, operational states. |

## Brand Immersion & Asset Scaffolding Engine

The `design` skill includes `scripts/brand-assets.ts` to scaffold and audit brand immersion tokens, custom scrollbars, keyboard focus rings, adaptive SVG favicons, and web manifests. Scaffolding refuses to overwrite existing target files unless `--force` is passed; use `--dry-run` to preview paths without writing:

```bash
# Scaffold complete brand immersion assets into target project
bun skills/agency-delivery/muse-design/scripts/brand-assets.ts --project-dir ./my-app --scaffold

# Generate brand immersion micro-interactions CSS only
bun skills/agency-delivery/muse-design/scripts/brand-assets.ts --project-dir ./my-app --scaffold-css

# Generate dark/light adaptive SVG favicon and site.webmanifest
bun skills/agency-delivery/muse-design/scripts/brand-assets.ts --project-dir ./my-app --scaffold-favicon

# Audit project directory for brand immersion standards
bun skills/agency-delivery/muse-design/scripts/brand-assets.ts --project-dir ./my-app --audit
```

## Persistent Design Contract

`branding`, `scope`, `ui`, and `uikit` can persist the design system as `.agents/brand/design-contract.json` using `templates/design-contract.json`. The contract stores rationale, typed tokens, required primary and typography roles, canonical ordered sections, measured contrast pairs, and component bindings that reference named tokens only. Inline raw values are rejected; a value outside the standard scale must be a named token with an `escapeHatch` role and reason.

The bundled local validator is deterministic and offline (no network or external binaries):

```bash
# Validate typed tokens, roles, contrast, references, orphans, section order, typos, and inline values
bun skills/agency-delivery/muse-design/scripts/design-contract.ts validate .agents/brand/design-contract.json

# Flag regressions against an approved base revision
bun skills/agency-delivery/muse-design/scripts/design-contract.ts diff .agents/brand/design-contract.base.json .agents/brand/design-contract.json

# Export tokens for implementation
bun skills/agency-delivery/muse-design/scripts/design-contract.ts export .agents/brand/design-contract.json --format tailwind
bun skills/agency-delivery/muse-design/scripts/design-contract.ts export .agents/brand/design-contract.json --format dtcg
```

## How it works

1. **Intake** — the department gate in SKILL.md Quick Reference.
2. **Mode resolution** — eighteen mode per run; only its reference loads (token-efficient).
3. **Execute** — the mode playbook in `references/`.
4. **Gate** — verification checklist before delivery.

## License

[Apache-2.0](../../../LICENSE) ([NOTICE](../../../NOTICE))
