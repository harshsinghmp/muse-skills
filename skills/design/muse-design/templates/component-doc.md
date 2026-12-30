# Component doc — source-traced nine-heading contract

Use for component-library documentation and system audits. Fill from code,
props, stories/examples, and real uses; mark guesses and missing evidence. Do
not invent variants or states from absence.

## 1. Purpose

What the component is for, the user problem it solves, and when not to use it.

## 2. Usage rules

| Rule | Condition | Action | Reason | Evidence | Breaking "don't" snippet |
|---|---|---|---|---|---|
| e.g., destructive action | when action removes data | require confirmation or undo | prevents accidental loss | source/test link | code snippet showing the forbidden pattern |

- Preferred usage:
- Avoid / anti-patterns:

## 3. Anatomy

| Part / slot | Required? | Notes |
|---|---|---|
| Root / container | | |
| Label / content | | |
| Icon / media | | |
| Helper / error text | | |
| Actions | | |

## 4. Props, variants, and sizes

Document only observed props, variants, sizes, defaults, and constraints. Cite
source paths and line numbers; list conflicts between code, stories, and docs.

## 5. States

Cover default, hover, focus-visible, active/pressed, disabled, loading, empty,
success, error, and selected where applicable. Use the state matrix template
for viewport and input-mode coverage.

## 6. Accessibility

- Semantic role / element:
- Accessible name and description rules:
- Keyboard path (Tab/Shift+Tab/Enter/Space/Escape/Arrow keys):
- Focus-visible style and offset:
- Contrast pairs and minimum targets:
- Motion / reduced-motion behavior:
- Known limitations / `NOT RUN` checks:

## 7. Content and terminology

Labels, capitalization, error/helper copy rules, localization and length notes,
and terminology consistency with the wider product.

## 8. Tokens and styling

Map every visual value to a semantic token role (colour, type, spacing,
radius, elevation, motion). Flag raw values that bypass tokens and record
intentional exceptions.

## 9. Source trace, examples, and last verified

- Code source(s) / commit or file:line:
- Stories / tests / docs:
- Real product uses (at least two):
- Conflicts or gaps found:
- Last verified date + verifier role + check result:
