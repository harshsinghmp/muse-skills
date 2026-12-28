# 🎨 refactor:ui — User Interface & Visual Heuristics Refactoring Playbook

> **Executive Scope**: Visual hierarchy, atomic design heuristics, contrast parity, spacing scales, and typography refinement based on Wathan & Schoger's *Refactoring UI* and modern CSS container queries.

---

## 1. The 10 Atomic UI Heuristics

Every UI refactoring pass verifies these 10 invariants:

1. **Visual Hierarchy & Weight**: Primary actions stand out clearly; secondary elements are de-emphasized. Do not rely on color alone—use size, weight, contrast, and spacing.
2. **Typography Scale**: Establish a modular type scale (e.g., 12, 14, 16, 20, 24, 32, 48px). Limit weights to 2-3 (Regular, Medium/Semibold, Bold). Never arbitrarily set font sizes.
3. **Color Palette & Lightness**: Use a disciplined gray palette (5-7 tones) with a single dominant primary accent. Avoid raw `#000000` text on pure white.
4. **Spacing & Whitespace Rhythm**: All margins and paddings must snap to a strict 4px/8px scale (`4, 8, 12, 16, 24, 32, 48, 64px`). Give elements room to breathe; increase whitespace before adding borders.
5. **Button Hierarchy**: Primary action has solid high-contrast fill; secondary has subtle neutral background or border; tertiary is ghost/text-only. Only ONE primary button per viewport quadrant.
6. **Eliminating Visual Clutter**: Remove unnecessary borders, divider lines, and card containers. Use whitespace and background tone shifts to group related items.
7. **Intentional Empty States**: Empty states must inform, reassure, and provide an instant call-to-action to create the first item.
8. **Elevation & Shadows**: Shadows must be soft, diffuse, and directional (e.g. `box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.05)`). Dark mode uses elevation lightness rather than drop shadows.
9. **Contrast & WCAG 2.2 AA Parity**: Minimum 4.5:1 contrast for regular text; 3:1 for large text and interactive UI controls. Run `bun skills/design-interface/muse-refactor/scripts/check-contrast.ts "<fg>" "<bg>" [--large|--ui] [--aaa]` to verify.
10. **Alignment & Optical Grouping**: Align labels with inputs; keep text left-aligned for scannability; group labels closer to their inputs than to the preceding field.

---

## 2. 5-Step UI Refactor Protocol

When refactoring a screen or component:
1. **Strip Color to Grayscale**: Ensure the layout, contrast, and hierarchy work without color.
2. **Standardize Spacing**: Replace ad-hoc margins/paddings with strict 8px tokens.
3. **Clean Up Borders & Boxes**: Delete redundant border lines; rely on spacing and subtle surface fills.
4. **Enforce 5-State Interactive Gate**: Check default, hover, active/pressed, focus-visible, and disabled states.
5. **Responsive & Container Query Pass**: Convert static breakpoint layouts into fluid container queries (`@container (min-width: 400px)`).

---

## 3. Automation Tools
```bash
# Scan layout anti-patterns:
bun skills/design-interface/muse-refactor/scripts/audit-ui.ts <file_or_dir>

# Verify WCAG contrast compliance:
bun skills/design-interface/muse-refactor/scripts/check-contrast.ts "#111827" "#ffffff" --large
```


## 4. UI Cleanup Workflow

Use this when cleaning up an existing interface from a design audit, a design contract, or a visual-polish request:

1. **Validate the contract**: read `.agents/brand/design-contract.json` and run `bun skills/agency-delivery/muse-design/scripts/design-contract.ts validate <contract>`; if missing or `FAIL`, stop and route to `branding`/`scope`.
2. **Read the audit**: copy finding IDs from `.agents/audits/<artifact>-audit.md` (append-only; never overwrite it). Record `Keep` items and their evidence; never remove a protected item.
3. **Capture baseline**: receipts at 1440, 390, and 320 mandatory plus 768, 1280, and 1920 for claimed-responsive pages; run `tell-scan.ts check` and contrast checks on any color change.
4. **Clean in order**: map findings to steps, strip color to grayscale, align spacing/radii/shadows to named tokens, remove border/box clutter, tighten type hierarchy, enforce the 5-state gate, then work through responsive reflow (320, 200% zoom, safe areas, logical properties).
5. **After evidence**: capture the same views, rerun `tell-scan.ts`, and run `design-contract.ts diff <before> <after>`; any contrast drop, token removal, new validation error, or behavior change is `FAIL`.
6. **Validate the plan**: follow `templates/ui-cleanup.md` and run `bun skills/design-interface/muse-refactor/scripts/cleanup-plan.ts check <plan.json> [--json] [--strict] [--out <file>]`; the validator never captures pixels or judges visuals and always reports the tool boundary `NOT RUN`.

Route behavior/code changes to `muse-webdev` or a separate feature PR; route design decisions, fresh audits, and scroll/motion review to `muse-design`.
