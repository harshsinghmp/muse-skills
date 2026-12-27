# audit — animate audit mode

## When to Use

- **Motion audit**: Verify animations respect reduced-motion, stay within performance budget
- **Accessibility audit**: Check for vestibular-disorder triggers

## Checklist

- [ ] All animations respect `prefers-reduced-motion: reduce`
- [ ] No animation causes layout shift (only `transform`/`opacity` animated)
- [ ] Animation durations within the canonical scale in `principles.md` §3 (micro/state ≤200ms, press ≤160ms, popover/modal 200–400ms, large/route ≤500ms with justification)
- [ ] No scroll-jack or content hiding
- [ ] Tab-focus indicators visible on animated elements
- [ ] No infinite loops without user control (pause/reverse)
- [ ] Performance: jank-free at mid-range mobile (check with gauntlet-loop visual gate)

## Severity & routing

| Severity | Action | Route to |
|:---|:---|:---|
| Reduced-motion ignored | `AUTO-REPAIR` | `muse-animate` (add media query) |
| Layout-shift-inducing animation | `PROPOSE-DIFF` | `muse-refactor` |
| Duration outside the canonical scale (`principles.md` §3) for UI feedback | `AUTO-REPAIR` | `muse-animate` (tighten to the matching tier) |
| Vestibular trigger risk | `PROPOSE-DIFF` | `muse-design` (redesign motion) |

## Output

`.agents/artifacts/audit-animate-<ts>.md` with findings table per canonical spec: `skills/references/audit-mode-guidance.md`.

## Sources

- `skills/design-interface/muse-animate/SKILL.md` — the department contract this audit verifies
- `skills/references/audit-mode-guidance.md` — companion authority referenced above
