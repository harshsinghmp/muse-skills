#!/usr/bin/env python3
"""
verify_design.py — Audit a design-tokens.json against the live URL it came from

Takes a previously-generated `design-tokens.json` (DTCG format) and a URL, fetches
the current CSS custom properties from the live site, and reports drift:

- **MATCH**: token value still present in the live CSS exactly as declared
- **CHANGED**: token's colour is no longer in the CSS at the same value (possibly
  renamed or recoloured); hex and OKLCH are normalised to sRGB for comparison
- **NEW**: CSS custom property in the live site whose value is NOT in the design-tokens.json
  (possibly a token added since the last extraction)
- **NOT RUN**: declared value could not be normalised (for example alpha/color-mix());
  verify in a browser rather than treating it as a match

This is the audit tool — answer to "is the design.md I wrote three months ago still
accurate?" If the brand evolved, you'll see the drift. If the brand is stable, you'll
see all-match.

Usage:
    python verify_design.py design-tokens.json <site-url>
    python verify_design.py design-tokens.json <site-url> --output ./drift.md
    python verify_design.py design-tokens.json <site-url> --json

Stdlib only. No pip install required.
"""

import argparse
import ipaddress
import json
import re
import socket
import sys
from pathlib import Path
from urllib import error as urlerror
from urllib import request as urlrequest
from urllib.parse import urljoin, urlparse

if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
if hasattr(sys.stderr, "reconfigure"):
    try:
        sys.stderr.reconfigure(encoding="utf-8")
    except Exception:
        pass


USER_AGENT = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/120.0.0.0 Safari/537.36"
)

ALLOW_LOCAL = False
MAX_FETCH_BYTES = 5 * 1024 * 1024


class _NoRedirect(urlrequest.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        raise urlerror.HTTPError(req.full_url, code, "redirects are not allowed", headers, fp)


def _address_forbidden(ip):
    if ip.is_loopback:
        return not ALLOW_LOCAL
    return (
        ip.is_private
        or ip.is_link_local
        or ip.is_multicast
        or ip.is_reserved
        or ip.is_unspecified
    )


def validate_public_url(url):
    """Reject non-http(s), userinfo, and any private/loopback/link-local/metadata answer."""
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https"):
        raise ValueError("only http and https URLs are allowed")
    if parsed.username or parsed.password:
        raise ValueError("userinfo is not allowed")
    host = parsed.hostname
    if not host:
        raise ValueError("missing host")
    port = parsed.port or (443 if parsed.scheme == "https" else 80)
    try:
        infos = socket.getaddrinfo(host, port, proto=socket.IPPROTO_TCP)
    except socket.gaierror as exc:
        raise ValueError(f"host does not resolve: {exc}") from exc
    if not infos:
        raise ValueError("host has no addresses")
    for info in infos:
        ip = ipaddress.ip_address(info[4][0])
        if _address_forbidden(ip):
            raise ValueError(f"address {ip} is private, loopback, link-local, or metadata")
    return parsed


CSS_VAR_RE = re.compile(
    r"--([A-Za-z0-9_-]+)\s*:\s*([^;}]+?)\s*(?:!important\s*)?(?:;|(?=\}))",
    re.DOTALL,
)
LINK_HREF_RE = re.compile(
    r'<link\s+[^>]*rel=["\']?stylesheet["\']?[^>]*>',
    re.IGNORECASE,
)
HREF_ATTR_RE = re.compile(r'href=["\']([^"\']+)["\']', re.IGNORECASE)
STYLE_BLOCK_RE = re.compile(
    r"<style\b[^>]*>(.*?)</style>",
    re.IGNORECASE | re.DOTALL,
)
HEX_RE = re.compile(r"#([0-9a-fA-F]{3,8})")
OKLCH_RE = re.compile(
    r"oklch\(\s*([\d.]+%?)\s+([\d.]+%?)\s+([\d.]+)(?:deg)?(?:\s*/\s*[\d.]+%?)?\s*\)",
    re.IGNORECASE,
)


def http_get(url, timeout=15):
    try:
        validate_public_url(url)
    except ValueError as exc:
        print(f"   warn: refusing {url}: {exc}", file=sys.stderr)
        return None
    req = urlrequest.Request(url, headers={"User-Agent": USER_AGENT})
    opener = urlrequest.build_opener(_NoRedirect)
    try:
        with opener.open(req, timeout=timeout) as resp:
            charset = resp.headers.get_content_charset() or "utf-8"
            data = resp.read(MAX_FETCH_BYTES + 1)
            if len(data) > MAX_FETCH_BYTES:
                print(f"   warn: refusing {url}: response exceeds {MAX_FETCH_BYTES} bytes", file=sys.stderr)
                return None
            return data.decode(charset, errors="replace")
    except (urlerror.URLError, urlerror.HTTPError, TimeoutError, OSError) as e:
        print(f"   warn: failed to fetch {url}: {e}", file=sys.stderr)
        return None


def fetch_live_css_vars(url, timeout=15):
    """Reproduces extract_css_vars logic to get the live var set as {name: value}."""
    html = http_get(url, timeout=timeout)
    if html is None:
        return None
    vars_map = {}
    # Inline <style> blocks
    for css in STYLE_BLOCK_RE.findall(html):
        for name, raw_value in CSS_VAR_RE.findall(css):
            vars_map.setdefault(name, " ".join(raw_value.split()))
    # Linked stylesheets
    for link_tag in LINK_HREF_RE.findall(html):
        m = HREF_ATTR_RE.search(link_tag)
        if not m:
            continue
        href = m.group(1).strip()
        if href.startswith(("data:", "javascript:", "#")):
            continue
        absolute = urljoin(url, href)
        css_text = http_get(absolute, timeout=timeout)
        if css_text is None:
            continue
        for name, raw_value in CSS_VAR_RE.findall(css_text):
            vars_map.setdefault(name, " ".join(raw_value.split()))
    return vars_map


def normalize_hex(s):
    """Normalize hex strings for comparison: #ff0080 == #FF0080 == #ff0080ff (alpha stripped)."""
    m = HEX_RE.fullmatch(s.strip()) if isinstance(s, str) else None
    if not m:
        return s.strip().lower() if isinstance(s, str) else s
    h = m.group(1).lower()
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    if len(h) == 8 and h.endswith("ff"):
        h = h[:6]
    return f"#{h}"


def oklch_to_hex(match):
    """Convert an OKLCH match into an equivalent sRGB hex for value-level drift matching."""
    import math

    l_raw, c_raw, h_raw = match.groups()
    l = float(l_raw[:-1]) / 100 if l_raw.endswith("%") else float(l_raw)
    c = (float(c_raw[:-1]) / 100) * 0.4 if c_raw.endswith("%") else float(c_raw)
    rad = math.radians(float(h_raw))
    a, b = c * math.cos(rad), c * math.sin(rad)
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
        channels.append(round(max(0.0, min(1.0, gamma)) * 255))
    return "#" + "".join(f"{c:02x}" for c in channels)


def normalize_color(value):
    """Return a canonical hex for opaque hex or OKLCH values, else None."""
    if not isinstance(value, str):
        return None
    raw = value.strip()
    if HEX_RE.fullmatch(raw):
        return normalize_hex(raw)
    match = OKLCH_RE.fullmatch(raw)
    if match:
        return oklch_to_hex(match)
    return None


def colors_in_css(raw_value):
    """Extract canonical hex colours from a CSS value containing hex and/or OKLCH."""
    values = set()
    for m in HEX_RE.finditer(raw_value):
        values.add(normalize_hex(f"#{m.group(1)}"))
    for m in OKLCH_RE.finditer(raw_value):
        values.add(oklch_to_hex(m))
    return values


def walk_dtcg_tokens(obj, path=""):
    """
    Recursively walk a DTCG tokens document. Yield (dotted_path, value, type) tuples
    for every leaf that has a $value.
    """
    if isinstance(obj, dict):
        if "$value" in obj:
            yield path, obj["$value"], obj.get("$type")
        else:
            for key, val in obj.items():
                if key.startswith("$"):
                    continue
                sub_path = f"{path}.{key}" if path else key
                yield from walk_dtcg_tokens(val, sub_path)


def compare(declared_tokens, live_css):
    """
    Build a drift report. Token-by-token: is its value still in the live CSS?

    Strategy: for each declared colour token (hex or OKLCH), check whether ANY live
    CSS var has that same normalized colour. Match by VALUE, not by name (names may
    differ between "primary" in DTCG and "--ds-gray-1000" in CSS). Unsupported or
    non-opaque values are reported as NOT RUN rather than silently passing.

    Returns dict:
      {
        "matches": [(token_path, value, css_names), ...],
        "changed": [(token_path, declared_value), ...],
        "new":     [(value, css_names), ...],
        "not_run": [(token_path, value), ...],
      }
    """
    declared_color_tokens = []
    not_run = []
    for path, value, type_ in declared_tokens:
        normalized = normalize_color(value)
        if normalized:
            declared_color_tokens.append((path, normalized))
        elif isinstance(value, str):
            not_run.append((path, value))

    live_values = {}
    for name, raw_val in live_css.items():
        for canonical in colors_in_css(raw_val):
            live_values.setdefault(canonical, set()).add(name)

    matches = []
    changed = []
    for path, color_val in declared_color_tokens:
        if color_val in live_values:
            matches.append((path, color_val, sorted(live_values[color_val])[:3]))
        else:
            changed.append((path, color_val))

    declared_set = {v for _, v in declared_color_tokens}
    new = []
    for color_val, css_names in live_values.items():
        if color_val not in declared_set:
            new.append((color_val, sorted(css_names)[:3]))

    return {"matches": matches, "changed": changed, "new": new, "not_run": not_run}


def format_markdown(report, tokens_file, url):
    lines = [
        f"# Design drift report",
        "",
        f"- **Tokens file**: `{tokens_file}`",
        f"- **Live URL**: {url}",
        f"- **Generated by**: `scripts/verify_design.py`",
        "",
        "---",
        "",
        f"## Summary",
        "",
        f"| Status | Count |",
        f"|---|---|",
        f"| ✅ Match (declared token value still present in live CSS) | {len(report['matches'])} |",
        f"| ⚠ Changed (declared value no longer found) | {len(report['changed'])} |",
        f"| 🆕 New (live CSS value not in your tokens file) | {len(report['new'])} |",
        f"| ⏸ NOT RUN (unsupported/non-opaque declared value) | {len(report.get('not_run', []))} |",
        "",
    ]
    if report.get("not_run"):
        lines.append("## ⏸ NOT RUN — unsupported declared values")
        lines.append("")
        lines.append("These values could not be normalised to an opaque hex/OKLCH comparison; verify them in a browser or extend the token extractor before claiming drift status.")
        lines.append("")
        lines.append("| Token path | Declared value |")
        lines.append("|---|---|")
        for path, val in sorted(report["not_run"]):
            lines.append(f"| `{path}` | `{val}` |")
        lines.append("")
    if report["changed"]:
        lines.append("## ⚠ Changed — declared values not found in live CSS")
        lines.append("")
        lines.append("These tokens are in your design-tokens.json but their values no longer")
        lines.append("appear in any live CSS variable. The brand may have evolved, the variable")
        lines.append("may have been renamed, or the color may have shifted.")
        lines.append("")
        lines.append("| Token path | Declared value |")
        lines.append("|---|---|")
        for path, val in sorted(report["changed"]):
            lines.append(f"| `{path}` | `{val}` |")
        lines.append("")

    if report["new"]:
        lines.append("## 🆕 New — live CSS values not in your tokens file")
        lines.append("")
        lines.append("These colours appear in the live CSS but were not declared in your")
        lines.append("design-tokens.json. They may be additions since the last extraction, or")
        lines.append("internal values not deemed token-worthy. Sample CSS variable names shown.")
        lines.append("")
        lines.append("| Colour (normalised sRGB hex) | Sample CSS var(s) using it |")
        lines.append("|---|---|")
        for val, css_names in sorted(report["new"]):
            sample = ", ".join(f"`--{n}`" for n in css_names[:2])
            lines.append(f"| `{val}` | {sample} |")
        lines.append("")

    if report["matches"]:
        lines.append("## ✅ Matches — declared tokens still in live CSS")
        lines.append("")
        lines.append("<details><summary>Show full list ({} tokens)</summary>".format(len(report["matches"])))
        lines.append("")
        lines.append("| Token path | Value | Sample matching CSS var(s) |")
        lines.append("|---|---|---|")
        for path, val, css_names in sorted(report["matches"]):
            sample = ", ".join(f"`--{n}`" for n in css_names[:2])
            lines.append(f"| `{path}` | `{val}` | {sample} |")
        lines.append("")
        lines.append("</details>")
        lines.append("")

    if not report["changed"]:
        lines.append("## Verdict")
        lines.append("")
        lines.append("**No drift detected on declared tokens.** The brand's published values still")
        lines.append("match the design-tokens.json. The `New` section, if populated, just shows")
        lines.append("which live CSS values weren't part of your original extraction scope.")
    else:
        lines.append("## Verdict")
        lines.append("")
        lines.append(f"**{len(report['changed'])} declared token(s) drifted.** Review the Changed section")
        lines.append("above and update `design-tokens.json` (and the `design.md` it backs) to reflect")
        lines.append("the brand's current state. Then re-run this script to confirm clean.")

    return "\n".join(lines) + "\n"


def main():
    parser = argparse.ArgumentParser(
        description=(
            "Audit a design-tokens.json against the live URL. "
            "Reports drift between declared values and live CSS."
        ),
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=__doc__,
    )
    parser.add_argument("tokens", help="Path to a design-tokens.json file (DTCG format)")
    parser.add_argument("url", help="URL to verify against")
    parser.add_argument("--output", "-o", default=None,
                        help="Markdown output path. If omitted, prints to stdout.")
    parser.add_argument("--json", dest="as_json", action="store_true",
                        help="Emit JSON instead of markdown.")
    parser.add_argument("--timeout", type=int, default=15,
                        help="HTTP timeout per request (default: 15).")
    parser.add_argument("--allow-local", action="store_true",
                        help="Allow loopback hosts for local development "
                             "(private/link-local/metadata stay blocked).")
    args = parser.parse_args()
    global ALLOW_LOCAL
    ALLOW_LOCAL = args.allow_local

    tokens_path = Path(args.tokens)
    if not tokens_path.exists():
        print(f"Tokens file not found: {tokens_path}", file=sys.stderr)
        sys.exit(2)

    try:
        validate_public_url(args.url)
    except ValueError as exc:
        print(f"Refusing URL: {exc}", file=sys.stderr)
        sys.exit(2)

    try:
        tokens_doc = json.loads(tokens_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        print(f"Could not parse tokens file as JSON: {e}", file=sys.stderr)
        sys.exit(2)

    declared = list(walk_dtcg_tokens(tokens_doc))
    print(f"Walked {len(declared)} tokens from {tokens_path}", file=sys.stderr)

    print(f"Fetching live CSS from {args.url}...", file=sys.stderr)
    live = fetch_live_css_vars(args.url, timeout=args.timeout)
    if live is None:
        print("Could not fetch the URL. Aborting.", file=sys.stderr)
        sys.exit(1)
    print(f"Fetched {len(live)} live CSS custom properties", file=sys.stderr)

    report = compare(declared, live)

    if args.as_json:
        out = json.dumps({
            "tokens_file": str(tokens_path),
            "url": args.url,
            "matches": [{"path": p, "value": v} for p, v, _ in report["matches"]],
            "changed": [{"path": p, "declared_value": v} for p, v in report["changed"]],
            "new": [{"value": v, "css_names": n} for v, n in report["new"]],
        }, indent=2)
    else:
        out = format_markdown(report, tokens_path, args.url)

    if args.output:
        out_path = Path(args.output)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(out, encoding="utf-8")
        print(f"Wrote drift report to {out_path}", file=sys.stderr)
    else:
        print(out)

    if report["changed"]:
        sys.exit(1)
    sys.exit(0)


if __name__ == "__main__":
    main()
