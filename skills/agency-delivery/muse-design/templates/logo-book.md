# Logo book — brief, measured references, six directions, usage rules, and package

Use for any logo or mark commission. Keep one logo book at
`.agents/brand/logo-book.md`; it records decisions and evidence, never a legal
clearance claim. Pair with `scripts/logo-geometry.ts` (`measure`, `compare`,
`sheet`) and `templates/prompt-library.md` for AI-assisted exploration.
Generated marks are junior drafts; a named human curator remains responsible.

## 1. Intake

| Field | Record | Missing-data label |
|:---|:---|:---|
| Product and category | What the organisation makes, for whom, and the category shorthand | `UNKNOWN` |
| Core idea | The one ownable idea every mark direction must answer | `ASSUMED` |
| References or mood | 3–6 supplied references, described by measured traits only; never name third-party reference brands in outputs | `NOT SUPPLIED` |
| Placement contexts | Favicon 16px, app icon, header lockup, print, merch, signage, dark surfaces | `ASSUMED` |
| Colour limits | Allowed colourways, mono/one-colour constraints, required light/dark behaviour | `ASSUMED` |
| Existing brand constraints | Fixed assets, legacy marks, design-system authority (primary + at most one secondary), taste `Bans / Keep / Off` | `NONE` |
| Approved scope | Validated thesis and `Allowed patterns` when explicit patterns are requested; revision mode `replace` or `branch` | `NO THESIS` |
| Curator and approver | Named decision owner and approval sentence | `UNKNOWN` |

## 2. Reference trait analysis

Measure each reference separately; never copy outlines, assets, or layouts.
Describe traits in words and numbers, not third-party names:

| Trait | How to describe it | Example note |
|:---|:---|:---|
| Weight | Thin / regular / heavy / variable; ink density | "dense heavy geometric body, density ~0.35" |
| Stroke | Uniform / modulated / tapered; minimum stroke at 16px | "uniform 10-unit stroke, ~1.6px at 16px" |
| Counters | None / single / multiple; enclosed transparent negative space | "one circular counter; risks closing at 16px" |
| Corners | Sharp / soft / mixed; curved-versus-linear command ratio | "rounded construction, curved ratio ~0.9" |
| Balance | Symmetric / asymmetric; centroid offset from bounding-box centre | "near-centred horizontally, slight optical lift" |
| Spacing | Margins, clear space, lockup rhythm | "tight icon spacing; no internal padding" |

Run `measure` on each supplied reference and on each direction. Treat the output
as a deterministic geometry approximation, not a renderer or optical proof.

## 3. Six distinct directions

Document all six before selection. Cover at least one modified or
traced-with-disclosed-origin mark, at least one geometric or constructed mark,
and at least one wordmark with character. Each direction answers the core idea
differently; mutations of one layout do not count.

| # | Type | One-line idea | Construction notes | 16px / mono proxy | Light / dark contrast | Nearest reference distance | Human verdict |
|:---|:---|:---|:---|:---|:---|:---|:---|
| 1 | Modified / traced (origin disclosed) | | | `PASS / FAIL` | `PASS / FAIL` | `DISTINCT / REVIEW / TOO_CLOSE` | `KEEP / REWORK / DROP` |
| 2 | Geometric / constructed | | | `PASS / FAIL` | `PASS / FAIL` | `DISTINCT / REVIEW / TOO_CLOSE` | `KEEP / REWORK / DROP` |
| 3 | Wordmark with character | | | `PASS / FAIL` | `PASS / FAIL` | `DISTINCT / REVIEW / TOO_CLOSE` | `KEEP / REWORK / DROP` |
| 4 | | | | `PASS / FAIL` | `PASS / FAIL` | `DISTINCT / REVIEW / TOO_CLOSE` | `KEEP / REWORK / DROP` |
| 5 | | | | `PASS / FAIL` | `PASS / FAIL` | `DISTINCT / REVIEW / TOO_CLOSE` | `KEEP / REWORK / DROP` |
| 6 | | | | `PASS / FAIL` | `PASS / FAIL` | `DISTINCT / REVIEW / TOO_CLOSE` | `KEEP / REWORK / DROP` |

Trace disclosure wording: "This direction modifies a supplied reference; the
traced origin is recorded here and the outline was redrawn rather than copied."
If the nearest verdict is `TOO_CLOSE` (or `REVIEW` with no human justification),
redraw and re-check before keeping the direction. Distance only compares the
shapes tested; it is not trademark clearance.

## 4. Selection and usage rules

- Selected direction and rationale, tied back to the core idea and audience.
- Approval sentence quoted verbatim; note `replace` or `branch` when revising an
  approved version and present up to three options before structural edits.
- Clear space: define the `x` unit and minimum margin on all sides.
- Minimum sizes: favicon 16px, app icon, header, print (state each unit).
- Misuse list: no stretch, rotation, recolour, outline, drop shadow, busy-image
  overlay, or low-contrast placement.
- Colourways: primary, mono, reversed, and light/dark backgrounds; state which
  paint pair meets the 3:1 contrast proxy and which rendered checks are NOT RUN.
- Lockups: primary horizontal, stacked, icon/monogram, wordmark; show spacing.

## 5. Package manifest

| Deliverable | Required | Evidence / note |
|:---|:---|:---|
| Master SVG | Vector source for each lockup and colourway | Construction notes, viewBox, clear space |
| Raster exports | PNG at 16, 32, 64, 128, 256, 512 px | Generated where a rasteriser ran; otherwise `NOT RUN` |
| Favicon set | 16px and 32px favicon plus manifest source where web applies | Non-web marks mark page matrix `N/A` with reason |
| Lockups and colourways | Primary, stacked, icon/monogram, mono, reversed | All variants present, not only the hero lockup |
| Font licence notes | Typeface names, licences, and web-embedding limits | Unlicensed fonts fail the gate |
| `brand.json` | Mark paths, lockups, colours, clear space, minimum sizes | Matches supplied tokens; no invented brand values |
| Preview sheet | Static HTML from `logo-geometry.ts sheet` | 16/32/64/128/256px on light and dark plus mono proxy |
| Placement mockups | Logo book mockups showing the mark in each agreed placement context (favicon, app icon, header lockup, print, merch, signage) | Rendered mockup or annotated placement spec; label draft/preview honestly |
| Trademark search sheet | Terms, classes, geographies, and search status | Marked `NOT RUN` until the owner or legal professional searches |

## 6. Geometry checks and receipts

| Check | Command or method | Status vocabulary | Evidence label |
|:---|:---|:---|:---|
| Vector ink present | `logo-geometry.ts measure <mark.svg>` | `PASS / FAIL` | Measured |
| Stroke and ink span at 16px | `measure` small-size proxy | `PASS / FAIL / N/A` | Measured geometry proxy |
| Light/dark contrast proxy | `measure` paint contrast | `PASS / FAIL / NOT RUN` | Measured paint ratio |
| Nearest-reference distance | `logo-geometry.ts compare <candidate> --references <a,b>` | `DISTINCT / REVIEW / TOO_CLOSE` | Measured against supplied references |
| Static preview sheet | `logo-geometry.ts sheet <mark.svg> --out <preview.html>` | Static sheet generated | Preview artifact |
| Rendered 16px optical legibility | Human review of rendered previews at 16/32px, mono and colour | `PASS / FAIL / NOT RUN` | Verified or Not tested |
| Optical balance and spacing rhythm | Human optical review; centroid report is an aid | `PASS / FAIL / NOT RUN` | Verified or Not tested |
| Trademark clearance | Separate search by owner or legal professional | `NOT RUN` here | Blocked / outside skill |

Use `PASS / FAIL / NOT RUN / N/A` for every claim; a check passes only when it
actually ran. Geometry output never substitutes for rendered review.

## 7. Trademark search sheet

This is a search worksheet, not legal advice or a clearance opinion. Record:

- Proposed mark names, word marks, and logo variants to search.
- Relevant goods/services classes and target geographies supplied by the owner.
- Search status for each row: `NOT RUN` until searched; then `FOUND` / `CLEAR
  IN SCOPE` / `CONFLICT`, with the searcher and date.
- Known conflicts and the owner decision. Never write "legally cleared",
  "trademark safe", or "approved by counsel" unless a qualified professional
  supplied that conclusion in writing.

## 8. Honesty checklist

- [ ] Six distinct directions documented, including the required spread and any
      traced origin disclosure.
- [ ] Measured reference traits described without naming third-party references.
- [ ] Nearest-reference distance checked; `TOO_CLOSE` directions redrawn before
      selection, and no legal-clearance claim anywhere.
- [ ] Selected direction has clear space, minimum sizes, misuse list, variants,
      colourways, and rendered preview status.
- [ ] Package manifest complete; font licences stated; `brand.json` consistent
      with supplied tokens.
- [ ] Rendered 16px, mono, optical, and trademark checks reported as `PASS`,
      `FAIL`, or `NOT RUN` with reasons and evidence labels.
