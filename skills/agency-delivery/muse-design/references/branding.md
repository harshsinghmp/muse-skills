# branding — Brand identity system: from logo+brief to tokens, assets rules, and voice guidelines.

## Intake

- Approved logo (or run `logo` mode first)
- Brand personality and positioning
- Existing assets to respect (site, deck, packaging)
- Audience and cultural context

## Deliverable

`.agents/brand/visual-identity.md`, `.agents/brand/voice.md`, and DTCG design tokens in `.agents/brand/tokens/` (or master `.agents/context/brand.md`): color system with roles, type pairing and scale, spacing/radius/elevation, imagery direction, voice principles, and do/don't rules.

## Procedure

1. Derive strategy first: category, audience, emotional promise, core metaphor, what to avoid — one ownable idea every token must serve.
2. For greenfield exploration: generate 3+ genuinely independent directions from subject evidence (not mutations of one layout), present them visually before any rationale, and lock exactly one with the human before systematizing — tokens record a committed language, never generate it.
3. Map the decider, approvers, and actual approval path (mark unstated roles or paths `ASSUMED`/`UNKNOWN`), and keep a backup evidence slide ready: objection, proof receipt, tradeoff, ask.
4. Derive the color system from the mark: primary roles, neutrals ramp, semantic set; OKLCH with hex equivalents. Default heuristics (override when brand evidence supports it): one accent, saturation < 80%, a single gray family, off-black instead of pure `#000000`.
5. Choose the type pairing (display + text) and scale (1.25 ratio default heuristic, override with evidence); state fallbacks.
6. Define spacing, radius, and elevation scales to match the brand feel (sharp = technical, rounded = friendly).
7. Set imagery direction: photography style, illustration rules, iconography weight.
8. Write voice principles in 3–5 rules with good/bad example pairs. Ban AI-copy clichés (Elevate, Seamless, Unleash, Next-Gen, Delve), lorem placeholders, and fake-round data — plain specific copy with realistic detail.
9. Emit `.agents/brand/visual-identity.md`, `voice.md`, and tokens in `.agents/brand/tokens/`; contrast-check every default text/background pair.
10. For reference-inspired identity explores, extract hierarchy/pacing/contrast principles only — never copy identity, assets, or copy; control and disclose closeness to the reference (keeper: mengto/generate-reference-inspired-brand-worlds).

## Quality gate

- [ ] Tokens complete: color, type, space, radius — semantically named, not decoratively.
- [ ] Every default text/background pair passes AA.
- [ ] Voice rules have concrete good/bad examples.
- [ ] No invented values where an existing brand asset was provided.
- [ ] Approval map records decider/approvers and actual path, and backup evidence slide is ready before direction sign-off (or `N/A` with reason when no approval gate).
- [ ] Applied-asset audit passes: palette, type/weight, logo clear space, contrast minimums, imagery style, voice match, no prohibited uses.
- [ ] Approval sign-off: correct format/resolution/naming, file size within platform limits; imagery licensed with provenance kept; no trademark/copy violations or unsupported claims.

## Routing

- Existing-site rebrand triage (audit → targeted upgrades, no rewrite) → `refactor-ui` (improve/polish modes).
- Tokens must be extracted from a live reference first → `design`, then return here.

## Support refs

Load only the linked sections:

- `visual-foundations.md` §2 Colour, §3 Typography, §9 Styleguide checklist
- `interface-patterns.md` §2 Controls/forms, §9 Measurements
- `evidence-protocol.md` §1 Status vocabulary, §5 Before/after diffs
- `decision-adoption.md` §1 Decision and stakeholder map, §2 Incentive and business-model fit, §4 Objection and evidence pack
- `templates/decision-brief.md` for high-stakes identity direction gates; `templates/handoff-packet.md` for the brand-to-engineering handoff and readiness gate

## Sources

Reference URLs provided for this mode are listed here. When a cited source conflicts with a default above, the source wins — record the override and why.
