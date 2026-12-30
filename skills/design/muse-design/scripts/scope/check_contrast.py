#!/usr/bin/env python3
"""
check_contrast.py — WCAG 2.2 contrast ratio for hex, RGB, or OKLCH colour pairs

Computes the contrast ratio for given foreground/background pairs and reports
pass/fail for WCAG 2.2 AA and AAA, for normal and large text. OKLCH values are
converted through linear sRGB to relative luminance; OKLCH lightness is never
used as a contrast approximation.

Thresholds (WCAG 2.2):
    - AA normal text:  >= 4.5:1
    - AA large text:   >= 3.0:1  (>= 18pt or >= 14pt bold)
    - AAA normal text: >= 7.0:1
    - AAA large text:  >= 4.5:1
    - Non-text controls/focus: >= 3.0:1

APCA Lc is also reported as an optional perceptual sanity check (0.1.9-era
formula). It is informational only: WCAG 2.2 AA remains the compliance gate.

Usage:
    python check_contrast.py --pair "#111827,#FFFFFF"
    python check_contrast.py --pair "oklch(0.22 0.015 250),oklch(0.99 0.005 250)"
    python check_contrast.py --pair "#111827,#FFFFFF" --json
    python check_contrast.py --pairs-file pairs.txt --output ./design-a11y.md

A pairs file contains one `fg,bg` line per pair, with optional `# comment`
after a `#` character and optional `:label` suffix. Empty and comment-only
lines are ignored.

Stdlib only. No pip install required.
"""

import argparse
import json
import math
import re
import sys
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass


Color = tuple[float, float, float]  # sRGB channels in 0..255


def parse_hex(hex_str: str) -> Color:
    """Accept '#RGB', '#RRGGBB', 'RGB', 'RRGGBB'. Return (r, g, b) ints."""
    s = hex_str.strip().lstrip("#")
    if len(s) == 3:
        s = "".join(ch * 2 for ch in s)
    if len(s) != 6 or any(c not in "0123456789abcdefABCDEF" for c in s):
        raise ValueError(f"Invalid hex color: {hex_str!r}")
    return int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16)


def parse_rgb(value: str) -> Color:
    match = re.fullmatch(r"rgba?\(([^)]+)\)", value.strip(), re.I)
    if not match:
        raise ValueError(f"Invalid rgb color: {value!r}")
    parts = [p for p in re.split(r"[\s,/]+", match.group(1).strip()) if p][:3]
    if len(parts) != 3:
        raise ValueError(f"Invalid rgb color: {value!r}")
    nums = [
        (float(p[:-1]) / 100 * 255) if p.endswith("%") else float(p)
        for p in parts
    ]
    if any(not math.isfinite(n) for n in nums):
        raise ValueError(f"Invalid rgb color: {value!r}")
    return max(0.0, min(255.0, nums[0])), max(0.0, min(255.0, nums[1])), max(0.0, min(255.0, nums[2]))


def parse_oklch(value: str) -> Color:
    match = re.fullmatch(
        r"oklch\(\s*([\d.]+%?)\s+([\d.]+%?)\s+([\d.]+)(?:deg)?(?:\s*/\s*[\d.]+%?)?\s*\)",
        value.strip(),
        re.I,
    )
    if not match:
        raise ValueError(f"Invalid OKLCH color: {value!r}")
    l_raw, c_raw, h_raw = match.groups()
    l = float(l_raw[:-1]) / 100 if l_raw.endswith("%") else float(l_raw)
    c = (float(c_raw[:-1]) / 100) * 0.4 if c_raw.endswith("%") else float(c_raw)
    h = float(h_raw)
    rad = math.radians(h)
    a = c * math.cos(rad)
    b = c * math.sin(rad)
    l_ = l + 0.3963377774 * a + 0.2158037573 * b
    m_ = l - 0.1055613458 * a - 0.0638541728 * b
    s_ = l - 0.0894841775 * a - 1.291485548 * b
    l3, m3, s3 = l_**3, m_**3, s_**3
    linear = (
        4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3,
        -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3,
        -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3,
    )
    channels = []
    for channel in linear:
        clamped = max(0.0, min(1.0, channel))
        gamma = 12.92 * clamped if clamped <= 0.0031308 else 1.055 * clamped ** (1 / 2.4) - 0.055
        channels.append(gamma * 255)
    return channels[0], channels[1], channels[2]


def parse_color(value: str) -> Color:
    raw = value.strip()
    if raw.startswith("#") or re.fullmatch(r"[0-9a-fA-F]{3}|[0-9a-fA-F]{6}", raw):
        return parse_hex(raw)
    if re.match(r"rgba?\(", raw, re.I):
        return parse_rgb(raw)
    if re.match(r"oklch\(", raw, re.I):
        return parse_oklch(raw)
    raise ValueError(
        f"Unsupported color {value!r}; use hex, rgb(), or opaque oklch()"
    )


def srgb_channel(c8: float) -> float:
    """Linearize a single sRGB channel (0..255) per WCAG."""
    c = c8 / 255.0
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def relative_luminance(rgb: Color) -> float:
    """WCAG relative luminance from sRGB channels."""
    r, g, b = rgb
    return 0.2126 * srgb_channel(r) + 0.7152 * srgb_channel(g) + 0.0722 * srgb_channel(b)


def contrast_ratio(fg: Color, bg: Color) -> float:
    """WCAG contrast ratio. Returns a float in [1.0, 21.0]."""
    l1 = relative_luminance(fg)
    l2 = relative_luminance(bg)
    lighter, darker = (l1, l2) if l1 >= l2 else (l2, l1)
    return (lighter + 0.05) / (darker + 0.05)


def grade(ratio: float) -> dict:
    return {
        "AA_normal": ratio >= 4.5,
        "AA_large": ratio >= 3.0,
        "AAA_normal": ratio >= 7.0,
        "AAA_large": ratio >= 4.5,
        "AA_non_text": ratio >= 3.0,
    }


def _apca_y(rgb: Color) -> float:
    r, g, b = (channel / 255.0 for channel in rgb)
    return 0.2126729 * r**2.4 + 0.7151522 * g**2.4 + 0.0721750 * b**2.4


def apca_contrast(fg: Color, bg: Color) -> float:
    """APCA 0.1.9-era perceptual contrast estimate (Lc, absolute magnitude)."""
    txt_y = _apca_y(fg)
    bg_y = _apca_y(bg)
    blk_thrs, blk_clmp = 0.022, 1.414
    txt_y = txt_y if txt_y > blk_thrs else txt_y + (blk_thrs - txt_y) ** blk_clmp
    bg_y = bg_y if bg_y > blk_thrs else bg_y + (blk_thrs - bg_y) ** blk_clmp
    if abs(bg_y - txt_y) < 0.0005:
        return 0.0
    if bg_y > txt_y:
        sapc = (bg_y**0.56 - txt_y**0.57) * 1.14
        output = 0.0 if sapc < 0.1 else sapc - 0.027
    else:
        sapc = (bg_y**0.65 - txt_y**0.62) * 1.14
        output = 0.0 if sapc > -0.1 else sapc + 0.027
    return abs(output * 100)


def pair_result(fg_raw: str, bg_raw: str, label: str | None = None) -> dict:
    fg = parse_color(fg_raw)
    bg = parse_color(bg_raw)
    ratio = contrast_ratio(fg, bg)
    return {
        "label": label,
        "fg": fg_raw,
        "bg": bg_raw,
        "ratio": round(ratio, 2),
        "grades": grade(ratio),
        "apca_lc": round(apca_contrast(fg, bg), 1),
        "apca_note": "Informational APCA estimate only; WCAG 2.2 AA remains the compliance gate.",
    }


def parse_pair_arg(s: str) -> tuple[str, str, str | None]:
    """Parse 'FG,BG' or 'FG,BG[:label]' while allowing spaces in functions."""
    raw = s.strip()
    label = None
    if ":" in raw:
        maybe, maybe_label = raw.rsplit(":", 1)
        if maybe_label.strip() and "(" not in maybe_label:
            raw, label = maybe, maybe_label.strip() or None
    # Split on the comma separating the two colour functions/values.
    depth = 0
    split_at = -1
    for i, ch in enumerate(raw):
        if ch == "(":
            depth += 1
        elif ch == ")":
            depth = max(0, depth - 1)
        elif ch == "," and depth == 0:
            split_at = i
            break
    if split_at == -1:
        raise argparse.ArgumentTypeError(
            f"Expected 'FG,BG' or 'FG,BG:label', got: {s!r}"
        )
    fg = raw[:split_at].strip()
    bg = raw[split_at + 1 :].strip()
    if not fg or not bg:
        raise argparse.ArgumentTypeError(
            f"Expected 'FG,BG' or 'FG,BG:label', got: {s!r}"
        )
    return fg, bg, label


def load_pairs_file(path: str) -> list[tuple[str, str, str | None]]:
    pairs = []
    for raw_line in Path(path).read_text(encoding="utf-8").splitlines():
        line = re.split(r"\s+#", raw_line, maxsplit=1)[0].strip()
        if not line:
            continue
        pairs.append(parse_pair_arg(line))
    return pairs


def tick(passed: bool) -> str:
    return "✅" if passed else "❌"


def format_markdown(results, title="WCAG 2.2 Contrast Check") -> str:
    lines = [
        f"# {title}",
        "",
        "Thresholds: **AA normal** ≥ 4.5:1 · **AA large** ≥ 3:1 · "
        "**AAA normal** ≥ 7:1 · **AAA large** ≥ 4.5:1 · **AA non-text** ≥ 3:1",
        "",
        "APCA Lc is optional informational evidence only; WCAG 2.2 AA remains the compliance gate.",
        "",
        "| Pair | FG | BG | Ratio | AA normal | AA large | AAA normal | AAA large | AA non-text | APCA Lc (info) |",
        "|---|---|---|---|---|---|---|---|---|---|",
    ]
    for r in results:
        label = r["label"] or f"`{r['fg']}` on `{r['bg']}`"
        g = r["grades"]
        lines.append(
            f"| {label} | `{r['fg']}` | `{r['bg']}` | {r['ratio']}:1 | "
            f"{tick(g['AA_normal'])} | {tick(g['AA_large'])} | "
            f"{tick(g['AAA_normal'])} | {tick(g['AAA_large'])} | {tick(g['AA_non_text'])} | {r['apca_lc']} |"
        )
    lines.append("")
    return "\n".join(lines)


def main() -> None:
    parser = argparse.ArgumentParser(
        description="WCAG 2.2 contrast checker for hex, RGB, or OKLCH colour pairs (stdlib only).",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=__doc__,
    )
    parser.add_argument(
        "--pair",
        action="append",
        default=[],
        type=parse_pair_arg,
        metavar="FG,BG[:label]",
        help="A foreground/background pair (hex, rgb(), or oklch()). May be repeated.",
    )
    parser.add_argument(
        "--pairs-file",
        default=None,
        help="Path to a file with one 'fg,bg[:label]' pair per line.",
    )
    parser.add_argument("--json", dest="as_json", action="store_true", help="Emit JSON instead of markdown.")
    parser.add_argument("--output", "-o", default=None, help="Output file path; prints to stdout if omitted.")
    parser.add_argument("--title", default="WCAG 2.2 Contrast Check", help="Heading title for markdown report.")

    args = parser.parse_args()
    pairs = list(args.pair)
    if args.pairs_file:
        pairs.extend(load_pairs_file(args.pairs_file))
    if not pairs:
        parser.error("Provide at least one --pair or use --pairs-file.")

    try:
        results = [pair_result(fg, bg, label) for fg, bg, label in pairs]
    except ValueError as e:
        print(f"Error: {e}", file=sys.stderr)
        sys.exit(2)

    output = json.dumps({"results": results}, indent=2) if args.as_json else format_markdown(results, args.title)
    if args.output:
        out_path = Path(args.output)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(output, encoding="utf-8")
        print(f"Wrote {len(results)} pair(s) to {out_path}", file=sys.stderr)
    else:
        print(output)


if __name__ == "__main__":
    main()
