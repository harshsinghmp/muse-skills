# ux-writing — In-product interface copy: labels, errors, empty states, onboarding, notifications.

## Critical rules

- Own **in-product copy only**: labels, buttons, forms/help/errors, dialogs,
  empty/loading/success states, onboarding, notifications, permissions/consent,
  and localization notes. Marketing/landing/long-form copy belongs to
  `muse-content:copy`.
- Voice and terminology come from `branding` or the client brand source. Never
  invent a new voice over an existing brand; ask once if no voice source exists.
- Copy-first: write the real message and next action before layout. No lorem,
  no filler vocabulary, no vague apology.
- AI-assisted in-product copy uses `templates/prompt-library.md` §8 with
  `scripts/prompt-craft.ts compile`/`edit`: one-line purpose, REQUIRED DESIGN
  SYSTEM block from the validated contract, numbered copy structure; targeted
  edits state location, style, behaviour, and
  `Only this change, preserve everything else.` Apply the real-state rule
  (elements driven by real conditions or values stay; honest placeholders over
  invented data, badges, numbers, or claims; one deliberate direction and focal
  moment) and brand-system guidance (one anchor idea at variable intensity,
  utility restraint, reserve the palette for the platform, one dominant hue and
  silhouette per sub-brand, keep the wordmark fixed).
- Error copy names what happened, why if known, and exactly what to do next.
  Empty states invite the first useful action. Success confirms the outcome.
- Keep terminology consistent across labels, buttons, toasts, and docs. One
  action keeps one name through the whole flow.
- Label buttons with specific verbs; destructive actions are distinct. Never
  use placeholder text as a label. Never promise behavior the product lacks.
- Interface copy meets WCAG 2.2 AA: labels/errors programmatically associated,
  no colour-only or icon-only meaning, plain-language next steps, and copy that
  survives 200% zoom, 320 reflow, localization expansion, and screen readers.
- Mark localization risks (length, pluralization, gender, date/currency/name
  order); do not silently assume one grammar.

## Intake

Minimum inputs: screen/flow and the user's goal; audience and context (first
use, hurry, expert, error recovery); brand voice/terminology source; existing
copy or component labels; character/length constraints; localization locales.

Defaults if missing: concise neutral plain language, sentence case, active
voice, second person. Ask at most one question — only when wrong tone/terminology
or regulatory wording would make the copy unusable.

## Deliverable

A copy deck mapped to interface location, with:

1. Copy-first message summary (user problem -> action -> outcome).
2. Location table: screen/component, key, current copy, proposed copy, notes.
3. Strings for labels, buttons, helper text, errors, empty/loading/success
   states, onboarding steps, notifications, and consent/permission prompts.
4. Terminology glossary and voice notes (do/don't examples in context).
5. Localization notes and length/character counts where UI constrains them.
6. Checks table with `PASS / FAIL / NOT RUN / N/A` and explicit gaps.

## Procedure

1. State the screen's job and primary action; identify the moment of highest
   confusion or user anxiety.
2. Identify the terminology and tone source; mark assumptions when absent.
3. Write the core message first (headline/label, action, outcome), then helper
   and error copy; verify the next action is obvious without layout.
4. Map each string to its component/state and check length against real UI
   bounds; flag truncation/wrap risks.
5. Rewrite generic or robotic strings into specific, human, actionable language;
   remove filler vocabulary and duplicated meaning.
6. Check consistency, accessibility (accessible names/descriptions, error
   summary association), and localization pluralization/placeholder rules.
7. Run `interface-patterns.md` §1–§2 checks for state/feedback clarity and
   `ui.md` if copy is delivered with a visual pass.

## Mode-specific checks

- [ ] Every string maps to a named screen/state and an explicit user action.
- [ ] Primary CTA is specific; destructive copy is separate and unambiguous.
- [ ] Errors say cause + fix; empty states prompt the first action; loading and
      success states confirm status.
- [ ] Terminology is consistent across labels, actions, notifications, and docs.
- [ ] Accessible names, error associations, and helper text are specified.
- [ ] Localization risks (plurals, length, placeholders, order) are marked.
- [ ] No marketing claims, invented capabilities, or unverified promises.
- [ ] AI-assisted copy records compile/edit receipt, REQUIRED DESIGN SYSTEM block,
      real-state decisions, brand-system constraints, and named human curation
      (`PASS / REVISE / REJECT`).
- [ ] Every check has a receipt or is explicitly `NOT RUN`; status vocabulary
      is `PASS / FAIL / NOT RUN / N/A` with evidence labels
      `Verified / Not tested / Inferred / Blocked`.
- [ ] Strings checked at 1440/390/320/768/1280/1920 where UI width constrains
      wrap or truncation; copy-only deliverables mark layout/performance QA
      `N/A` with reason; web-rendered strings follow the 2027 web standard.

## Routing

- Full brand voice, tone, naming, and messaging system -> `branding`.
- Visual layout and component design around the copy -> `ui` or `wireframe`.
- Landing page, email, blog, or campaign copy -> `muse-content:copy`.
- UX flow/IA or research questions -> `ux`; clickable validation -> `prototype`.
- AI conversation/assistant behavioural copy and uncertainty states -> `ux`
  (AI-product sub-workflow) with `interface-patterns.md` §1/§5.

Anti-triggers: marketing slogans, long-form SEO content, legal contract drafting.

## Support refs

Load only the linked sections:

- `visual-foundations.md` §7 (copy-first and typographic framing)
- `interface-patterns.md` §1 (states and feedback), §2 (actions/forms), §5
  (feedback/errors/alerts)
- `evidence-protocol.md` §1 (status vocabulary and honest claims)
- `templates/prompt-library.md` (design-request compiler section) and
  `scripts/prompt-craft.ts compile`/`edit` for AI-assisted copy requests and
  targeted edits
- `web-standards-2027.md` §1 Applicability/N/A, §4 Fluid sizing/type, §8 Accessibility, §10 QA/evidence
- `design-critic-2027.md` §5 Findings, §6 Labels
