#!/usr/bin/env bun

/**
 * 🎨 brand-assets.ts — Brand Immersion & Adaptive Asset Scaffolding Engine
 *
 * Implements:
 * 1. Brand Immersion CSS scaffolding (::selection, scrollbars, :focus-visible)
 * 2. Adaptive Dark/Light SVG Favicon & site.webmanifest generation
 * 3. Pre-launch brand aesthetic audit
 *
 * Usage:
 *   bun brand-assets.ts [--scaffold-css] [--scaffold-favicon] [--audit] [--name <brand>] [--color <hex/oklch>] [--json]
 */

process.on("unhandledRejection", (reason, _promise) => {
  console.error("Unhandled Rejection:", reason);
  process.exit(1);
});

import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { parseArgs } from "node:util";

export interface ImmersionCssOptions {
  highlightBg?: string;
  highlightText?: string;
  focusRingColor?: string;
  scrollbarColor?: string;
}

export interface FaviconOptions {
  brandName?: string;
  shortName?: string;
  lightFill?: string;
  darkFill?: string;
  themeColor?: string;
  bgColor?: string;
}

export type AuditStatus = "PASS" | "FAIL" | "NOT RUN" | "N/A";

export interface ContrastMeasurement {
  pair: string;
  foreground: string | null;
  background: string | null;
  ratio: number | null;
  required: number;
  status: AuditStatus;
  evidence: string;
  reason?: string;
}

export interface AuditProbe {
  check: string;
  status: AuditStatus;
  evidence: string;
  reason?: string;
}

export interface BrandAuditResult {
  passed: boolean;
  pass: boolean;
  score: number;
  checks: {
    selectionStyling: boolean;
    customScrollbars: boolean;
    focusVisibleRing: boolean;
    adaptiveFaviconSvg: boolean;
    webAppManifest: boolean;
  };
  /** Four-status vocabulary mirror of `checks` (`PASS | FAIL | NOT RUN | N/A`). */
  statuses: {
    selectionStyling: AuditStatus;
    customScrollbars: AuditStatus;
    focusVisibleRing: AuditStatus;
    adaptiveFaviconSvg: AuditStatus;
    webAppManifest: AuditStatus;
  };
  /** Inspected file or observation backing each status. */
  evidence: {
    selectionStyling: string;
    customScrollbars: string;
    focusVisibleRing: string;
    adaptiveFaviconSvg: string;
    webAppManifest: string;
  };
  contrast: {
    status: AuditStatus;
    pairs: ContrastMeasurement[];
    evidence: string;
  };
  /** Checks that could not be executed, each with a concrete reason. */
  notRun: AuditProbe[];
  criticalFailure: boolean;
  criticalFailures: string[];
  details: string[];
}

function pickHighlightText(background: string): string {
  const light = contrastRatio(background, "#ffffff");
  const dark = contrastRatio(background, "#111827");
  if (light !== null && dark !== null) return light >= dark ? "#ffffff" : "#111827";
  if (light !== null) return "#ffffff";
  if (dark !== null) return "#111827";
  return "oklch(0.15 0.05 85)";
}

export function generateImmersionCss(opts?: ImmersionCssOptions): string {
  const bg = opts?.highlightBg || "oklch(0.85 0.15 85)";
  const text = opts?.highlightText || (opts?.highlightBg ? pickHighlightText(opts.highlightBg) : "oklch(0.15 0.05 85)");
  const ring = opts?.focusRingColor || "oklch(0.6 0.2 260)";
  const scrollbar = opts?.scrollbarColor || "oklch(0.7 0.02 240 / 0.5)";

  return `/**
 * 🎨 Brand Immersion Micro-Interactions
 * Invariants: selection contrast (AA+), usable custom scrollbars, :focus-visible offset ring.
 */

::selection {
  background-color: var(--color-brand-highlight, ${bg});
  color: var(--color-brand-foreground, ${text});
}

* {
  scrollbar-width: auto;
  scrollbar-color: var(--color-border-subtle, ${scrollbar}) transparent;
}

*::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}

*::-webkit-scrollbar-track {
  background: transparent;
}

*::-webkit-scrollbar-thumb {
  background-color: var(--color-border-subtle, ${scrollbar});
  border-radius: 9999px;
}

:focus-visible {
  outline: 2px solid var(--color-focus-ring, ${ring});
  outline-offset: 2px;
  border-radius: inherit;
}

:focus:not(:focus-visible) {
  outline: none;
}
`;
}

export function generateAdaptiveFaviconSvg(opts?: FaviconOptions): string {
  const lightFill = opts?.lightFill || "#111827";
  const darkFill = opts?.darkFill || "#f9fafb";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <style>
    :root { fill: ${lightFill}; }
    @media (prefers-color-scheme: dark) { :root { fill: ${darkFill}; } }
  </style>
  <path d="M16 2L2 9l14 7 14-7-14-7zM2 23l14 7 14-7v-6l-14 7-14-7v6z"/>
</svg>
`;
}

export function generateWebManifest(opts?: FaviconOptions): string {
  const name = opts?.brandName || "Brand Name";
  const shortName = opts?.shortName || name.split(" ")[0] || "Brand";
  const themeColor = opts?.themeColor || "#ffffff";
  const bgColor = opts?.bgColor || "#ffffff";

  return JSON.stringify(
    {
      name,
      short_name: shortName,
      icons: [
        { src: "/favicon.svg", type: "image/svg+xml", sizes: "any" },
        { src: "/apple-touch-icon.png", type: "image/png", sizes: "180x180" },
      ],
      theme_color: themeColor,
      background_color: bgColor,
      display: "standalone",
    },
    null,
    2,
  );
}

export interface ScaffoldOptions {
  css?: ImmersionCssOptions;
  favicon?: FaviconOptions;
  /** Overwrite existing generated files. Defaults to false. */
  force?: boolean;
  /** Report the target files without writing or creating directories. */
  dryRun?: boolean;
}

export interface ScaffoldResult {
  success: boolean;
  dryRun: boolean;
  cssPath: string;
  faviconPath: string;
  manifestPath: string;
  filesCreated: string[];
  filesPlanned: string[];
  filesOverwritten: string[];
  /** Existing target files that block a non-force scaffold. */
  existingFiles: string[];
}

function guardScaffold(
  paths: string[],
  opts?: Pick<ScaffoldOptions, "force" | "dryRun">,
): Pick<ScaffoldResult, "success" | "dryRun" | "filesCreated" | "filesPlanned" | "filesOverwritten" | "existingFiles"> {
  const existingFiles = paths.filter((file) => existsSync(file));
  const dryRun = opts?.dryRun === true;
  return {
    success: existingFiles.length === 0 || opts?.force === true,
    dryRun,
    filesCreated: [],
    filesPlanned: paths,
    filesOverwritten: [],
    existingFiles,
  };
}

export function scaffoldBrandAssets(targetDir: string, opts?: ScaffoldOptions): ScaffoldResult {
  const publicDir = join(targetDir, "public");
  const cssDir = existsSync(join(targetDir, "src/styles")) ? join(targetDir, "src/styles") : join(targetDir, "styles");

  const cssPath = join(cssDir, "brand-immersion.css");
  const faviconPath = join(publicDir, "favicon.svg");
  const manifestPath = join(publicDir, "site.webmanifest");
  const paths = [cssPath, faviconPath, manifestPath];
  const guard = guardScaffold(paths, opts);

  if (!guard.success || guard.dryRun) {
    return { ...guard, cssPath, faviconPath, manifestPath };
  }

  if (!existsSync(publicDir)) {
    mkdirSync(publicDir, { recursive: true });
  }
  if (!existsSync(cssDir)) {
    mkdirSync(cssDir, { recursive: true });
  }

  writeFileSync(cssPath, generateImmersionCss(opts?.css), "utf8");
  writeFileSync(faviconPath, generateAdaptiveFaviconSvg(opts?.favicon), "utf8");
  writeFileSync(manifestPath, generateWebManifest(opts?.favicon), "utf8");

  return {
    ...guard,
    success: true,
    cssPath,
    faviconPath,
    manifestPath,
    filesCreated: paths,
    filesOverwritten: guard.existingFiles,
  };
}

type Rgb = { r: number; g: number; b: number };

function parseColor(raw: string): Rgb | null {
  const value = raw.trim().toLowerCase();
  if (!value || value === "transparent" || value === "inherit" || value === "currentcolor") return null;
  // Resolve var(--token, fallback) to its fallback; an unresolved variable
  // cannot be measured statically and must report NOT RUN rather than pass.
  const varMatch = value.match(/^var\(\s*--[^,]+,\s*(.+)\)$/);
  if (varMatch) return parseColor(varMatch[1]);

  const hex = value.match(/^#([0-9a-f]{3,8})$/);
  if (hex) {
    const h = hex[1];
    if (h.length === 3 || h.length === 4) {
      return { r: parseInt(h[0] + h[0], 16), g: parseInt(h[1] + h[1], 16), b: parseInt(h[2] + h[2], 16) };
    }
    if (h.length === 6 || h.length === 8) {
      return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
    }
    return null;
  }

  const rgb = value.match(/^rgba?\(([^)]+)\)$/);
  if (rgb) {
    const parts = rgb[1]
      .split(/[\s,/]+/)
      .filter(Boolean)
      .slice(0, 3);
    if (parts.length !== 3) return null;
    const nums = parts.map((part) => (part.endsWith("%") ? (parseFloat(part) / 100) * 255 : parseFloat(part)));
    if (nums.some((n) => Number.isNaN(n))) return null;
    return { r: nums[0], g: nums[1], b: nums[2] };
  }

  const hsl = value.match(/^hsla?\(([^)]+)\)$/);
  if (hsl) {
    const parts = hsl[1].split(/[\s,/]+/).filter(Boolean);
    if (parts.length < 3) return null;
    const h = ((parseFloat(parts[0]) % 360) + 360) % 360;
    const s = parseFloat(parts[1]) / 100;
    const l = parseFloat(parts[2]) / 100;
    if ([h, s, l].some((n) => Number.isNaN(n))) return null;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    const [r1, g1, b1] =
      h < 60
        ? [c, x, 0]
        : h < 120
          ? [x, c, 0]
          : h < 180
            ? [0, c, x]
            : h < 240
              ? [0, x, c]
              : h < 300
                ? [x, 0, c]
                : [c, 0, x];
    return { r: (r1 + m) * 255, g: (g1 + m) * 255, b: (b1 + m) * 255 };
  }

  const oklch = value.match(/^oklch\(([^)]+)\)$/);
  if (oklch) {
    const parts = oklch[1].split(/[\s,/]+/).filter(Boolean);
    if (parts.length < 3) return null;
    const L = parts[0].endsWith("%") ? parseFloat(parts[0]) / 100 : parseFloat(parts[0]);
    const C = parseFloat(parts[1]);
    const H = parseFloat(parts[2]);
    if ([L, C, H].some((n) => Number.isNaN(n))) return null;
    const rad = (H * Math.PI) / 180;
    const a = C * Math.cos(rad);
    const b = C * Math.sin(rad);
    const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
    const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
    const s_ = L - 0.0894841775 * a - 1.291485548 * b;
    const l = l_ ** 3;
    const m = m_ ** 3;
    const sv = s_ ** 3;
    const linear = [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * sv,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * sv,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * sv,
    ];
    const gamma = linear.map((channel) => {
      const clamped = Math.min(1, Math.max(0, channel));
      return clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * clamped ** (1 / 2.4) - 0.055;
    });
    const [r, g, bl] = gamma.map((channel) => channel * 255);
    return { r, g: g, b: bl };
  }

  return null;
}

function relativeLuminance({ r, g, b }: Rgb): number {
  const channel = (value: number) => {
    const v = Math.min(1, Math.max(0, value / 255));
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(foreground: string, background: string): number | null {
  const fg = parseColor(foreground);
  const bg = parseColor(background);
  if (!fg || !bg) return null;
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  return Math.round(ratio * 100) / 100;
}

function extractBlock(
  contents: Array<{ file: string; css: string }>,
  selector: RegExp,
): { file: string; block: string } | null {
  for (const entry of contents) {
    const clean = entry.css.replace(/\/\*[\s\S]*?\*\//g, "");
    const match = clean.match(selector);
    if (match) return { file: entry.file, block: match[1] };
  }
  return null;
}

function declaration(block: string, property: string): string | null {
  const regex = new RegExp(`(?:^|[;{\\s])${property}\\s*:\\s*([^;]+)`, "i");
  const match = block.match(regex);
  return match ? match[1].replace(/!important/i, "").trim() : null;
}

function extractColorValue(raw: string | null): string | null {
  if (!raw) return null;
  const varMatch = raw.match(/var\(\s*--[^,]+,\s*(.+)\)\s*$/);
  if (varMatch) return extractColorValue(varMatch[1].trim());
  const token = raw.match(/(?:#[0-9a-f]{3,8}|(?:rgb|rgba|hsl|hsla|oklch)\([^)]*\))/i);
  return token ? token[0].trim() : raw.trim();
}

export function auditBrandAesthetics(targetDir: string): BrandAuditResult {
  const checks = {
    selectionStyling: false,
    customScrollbars: false,
    focusVisibleRing: false,
    adaptiveFaviconSvg: false,
    webAppManifest: false,
  };
  const details: string[] = [];
  const cssFiles: Array<{ file: string; css: string }> = [];
  const supportEvidence: Record<string, string> = {};
  let scrollbarUsable = true;
  let scrollbarIssue = "";

  // 1. Audit CSS files
  function scanCss(dir: string) {
    if (!existsSync(dir)) return;
    try {
      const entries = readdirSync(dir);
      for (const entry of entries) {
        if (entry === "node_modules" || entry === ".git" || entry === "dist" || entry === ".agents") continue;
        const full = join(dir, entry);
        try {
          const st = statSync(full);
          if (st.isDirectory()) {
            scanCss(full);
          } else if (entry.endsWith(".css") || entry.endsWith(".scss")) {
            const content = readFileSync(full, "utf8");
            cssFiles.push({ file: relative(targetDir, full), css: content });
            if (content.includes("::selection")) {
              checks.selectionStyling = true;
              supportEvidence.selectionStyling ??= `${relative(targetDir, full)} contains a ::selection rule`;
            }
            if (content.includes("scrollbar-width") || content.includes("scrollbar-color")) {
              checks.customScrollbars = true;
              supportEvidence.customScrollbars ??= `${relative(targetDir, full)} tokenizes scrollbar width/color`;
              if (/scrollbar-width\s*:\s*thin\b/i.test(content)) {
                scrollbarUsable = false;
                scrollbarIssue ||= "scrollbar-width: thin reduces the draggable target";
              }
              const smallThumb = content.match(/::-webkit-scrollbar[^{]*\{[^}]*(?:width|height)\s*:\s*([1-7])px/i);
              if (smallThumb) {
                scrollbarUsable = false;
                scrollbarIssue ||= `::-webkit-scrollbar thumb is only ${smallThumb[1]}px`;
              }
            }
            if (content.includes(":focus-visible")) {
              checks.focusVisibleRing = true;
              supportEvidence.focusVisibleRing ??= `${relative(targetDir, full)} defines :focus-visible styling`;
            }
          }
        } catch {
          // Skip inaccessible or broken symlinks
        }
      }
    } catch {
      // Skip inaccessible directory
    }
  }

  scanCss(targetDir);

  if (checks.selectionStyling) {
    details.push("✅ ::selection brand styling found");
  } else {
    details.push("⚠️ Missing ::selection brand styling (defaults to OS blue)");
  }

  if (checks.customScrollbars && scrollbarUsable) {
    details.push("✅ Branded scrollbars configured with usable thumb size");
  } else if (checks.customScrollbars) {
    details.push(`⚠️ Custom scrollbar CSS is not usability-safe: ${scrollbarIssue}`);
  } else {
    details.push("ℹ️ Native scrollbars retained (optional brand expression; N/A)");
  }

  if (checks.focusVisibleRing) {
    details.push("✅ :focus-visible keyboard focus ring configured");
  } else {
    details.push("⚠️ Missing :focus-visible offset ring standard");
  }

  // 2. Audit Favicon & Webmanifest
  const publicDir = existsSync(join(targetDir, "public")) ? join(targetDir, "public") : targetDir;

  const faviconPath = join(publicDir, "favicon.svg");
  if (existsSync(faviconPath)) {
    const svg = readFileSync(faviconPath, "utf8");
    if (svg.includes("prefers-color-scheme") || svg.includes("@media")) {
      checks.adaptiveFaviconSvg = true;
      supportEvidence.adaptiveFaviconSvg = `${relative(targetDir, faviconPath)} declares a prefers-color-scheme/@media rule`;
      details.push("✅ Adaptive dark/light SVG favicon detected");
    } else {
      supportEvidence.adaptiveFaviconSvg = `${relative(targetDir, faviconPath)} exists but lacks a prefers-color-scheme media query`;
      details.push("⚠️ favicon.svg exists but lacks prefers-color-scheme media query");
    }
  } else {
    supportEvidence.adaptiveFaviconSvg = `public/favicon.svg not found in ${relative(".", targetDir) || "."}`;
    details.push("⚠️ Missing public/favicon.svg");
  }

  const manifestPath = join(publicDir, "site.webmanifest");
  if (existsSync(manifestPath)) {
    try {
      const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as { name?: string; short_name?: string };
      checks.webAppManifest = typeof manifest.name === "string" && typeof manifest.short_name === "string";
      supportEvidence.webAppManifest = checks.webAppManifest
        ? `${relative(targetDir, manifestPath)} parsed with name="${manifest.name}" short_name="${manifest.short_name}"`
        : `${relative(targetDir, manifestPath)} is missing name or short_name`;
      if (checks.webAppManifest) details.push("✅ site.webmanifest present with brand metadata");
      else details.push("⚠️ site.webmanifest lacks name/short_name metadata");
    } catch {
      supportEvidence.webAppManifest = `${relative(targetDir, manifestPath)} is not valid JSON`;
      details.push("⚠️ site.webmanifest is not valid JSON");
    }
  } else {
    supportEvidence.webAppManifest = "public/site.webmanifest not found";
    details.push("⚠️ Missing public/site.webmanifest");
  }

  // 3. Contrast evidence (static CSS parsing; never claim rendered verification)
  const selection = extractBlock(cssFiles, /::selection\s*\{([^}]*)\}/);
  const focus = extractBlock(cssFiles, /:focus-visible\s*\{([^}]*)\}/);
  const body = extractBlock(cssFiles, /(?:body|:root)\s*\{([^}]*)\}/);
  const surface =
    extractColorValue(
      declaration(body?.block ?? "", "background-color") ?? declaration(body?.block ?? "", "background"),
    ) ?? "#ffffff";
  const surfaceAssumed =
    !body || !(declaration(body.block, "background-color") ?? declaration(body.block, "background"));
  const pairs: ContrastMeasurement[] = [];

  if (!selection) {
    pairs.push({
      pair: "selection text on highlight",
      foreground: null,
      background: null,
      ratio: null,
      required: 4.5,
      status: "N/A",
      evidence: "No ::selection rule found to measure",
      reason: "No ::selection rule found; contrast measurement not applicable.",
    });
  } else {
    const fg = extractColorValue(declaration(selection.block, "color"));
    const bg = extractColorValue(
      declaration(selection.block, "background-color") ?? declaration(selection.block, "background"),
    );
    const ratio = fg && bg ? contrastRatio(fg, bg) : null;
    pairs.push({
      pair: "selection text on highlight",
      foreground: fg,
      background: bg,
      ratio,
      required: 4.5,
      status: ratio === null ? "NOT RUN" : ratio >= 4.5 ? "PASS" : "FAIL",
      evidence:
        ratio === null
          ? `Could not resolve selection foreground/background colors from ${selection.file}`
          : `${selection.file} ::selection contrast ${ratio}:1 (foreground ${fg} on background ${bg}, required 4.5:1)`,
      ...(ratio === null ? { reason: "Unresolvable CSS color value; measure with a browser contrast tool." } : {}),
    });
  }

  if (!focus) {
    pairs.push({
      pair: "focus ring on surface",
      foreground: null,
      background: null,
      ratio: null,
      required: 3,
      status: "N/A",
      evidence: "No :focus-visible rule found to measure",
      reason: "No :focus-visible rule found; contrast measurement not applicable.",
    });
  } else {
    const outline = declaration(focus.block, "outline-color") ?? declaration(focus.block, "outline");
    const ringColor = extractColorValue(outline);
    const ratio = ringColor ? contrastRatio(ringColor, surface) : null;
    pairs.push({
      pair: "focus ring on surface",
      foreground: ringColor,
      background: surface,
      ratio,
      required: 3,
      status: ratio === null ? "NOT RUN" : ratio >= 3 ? "PASS" : "FAIL",
      evidence:
        ratio === null
          ? `Could not resolve focus ring color from ${focus.file}`
          : `${focus.file} :focus-visible contrast ${ratio}:1 (ring ${ringColor} on surface ${surface}${surfaceAssumed ? " assumed default surface" : ""}, required 3:1)`,
      ...(ratio === null ? { reason: "Unresolvable CSS color value; measure with a browser contrast tool." } : {}),
    });
  }

  const measured = pairs.filter((pair) => pair.status !== "N/A" && pair.status !== "NOT RUN");
  const contrastStatus: AuditStatus = measured.some((pair) => pair.status === "FAIL")
    ? "FAIL"
    : measured.length === 0
      ? pairs.some((pair) => pair.status === "NOT RUN")
        ? "NOT RUN"
        : "N/A"
      : measured.length === pairs.length
        ? "PASS"
        : pairs.some((pair) => pair.status === "NOT RUN")
          ? "NOT RUN"
          : "PASS";

  const statuses: BrandAuditResult["statuses"] = {
    selectionStyling: checks.selectionStyling ? "PASS" : "FAIL",
    customScrollbars: checks.customScrollbars ? (scrollbarUsable ? "PASS" : "FAIL") : "N/A",
    focusVisibleRing: checks.focusVisibleRing ? "PASS" : "FAIL",
    adaptiveFaviconSvg: checks.adaptiveFaviconSvg ? "PASS" : "FAIL",
    webAppManifest: checks.webAppManifest ? "PASS" : "FAIL",
  };

  const evidence: BrandAuditResult["evidence"] = {
    selectionStyling: supportEvidence.selectionStyling ?? "No ::selection rule found in scanned CSS files",
    customScrollbars:
      supportEvidence.customScrollbars ??
      "No custom scrollbar CSS; native scrollbars retained (optional brand expression, N/A)",
    focusVisibleRing: supportEvidence.focusVisibleRing ?? "No :focus-visible rule found in scanned CSS files",
    adaptiveFaviconSvg: supportEvidence.adaptiveFaviconSvg ?? "public/favicon.svg not found",
    webAppManifest: supportEvidence.webAppManifest ?? "public/site.webmanifest not found",
  };

  const notRun: AuditProbe[] = [];
  for (const pair of pairs) {
    if (pair.status === "NOT RUN") {
      notRun.push({
        check: pair.pair,
        status: "NOT RUN",
        evidence: pair.evidence,
        reason: pair.reason ?? "Measurement unavailable in static audit.",
      });
    }
  }
  notRun.push({
    check: "renderedFocusVisibility",
    status: "NOT RUN",
    evidence: "Static CSS audit only; no rendered browser capture performed",
    reason: "No browser render; verify focus-visible clipping and computed styles in a browser.",
  });

  const criticalFailures: string[] = [];
  if (!checks.selectionStyling) criticalFailures.push("selectionStyling");
  if (!checks.focusVisibleRing) criticalFailures.push("focusVisibleRing");
  if (checks.customScrollbars && !scrollbarUsable) criticalFailures.push("customScrollbars");
  for (const pair of pairs) {
    if (pair.status === "FAIL") criticalFailures.push(`contrast:${pair.pair}`);
  }
  const criticalFailure = criticalFailures.length > 0;

  // Native scrollbars are acceptable; only count scrollbar styling when the
  // project opted into custom scrollbar CSS.
  const requiredPassed = [
    checks.selectionStyling,
    checks.focusVisibleRing,
    checks.adaptiveFaviconSvg,
    checks.webAppManifest,
  ].filter(Boolean).length;
  const optionalScrollbarCount = checks.customScrollbars ? 1 : 0;
  const optionalScrollbarPassed = checks.customScrollbars && scrollbarUsable ? 1 : 0;
  const totalWeighted = 4 + optionalScrollbarCount;
  let score = Math.round(((requiredPassed + optionalScrollbarPassed) / totalWeighted) * 100);
  if (criticalFailure) score = Math.min(score, 79);
  const passed = score >= 80 && !criticalFailure;

  return {
    passed,
    pass: passed,
    score,
    checks,
    statuses,
    evidence,
    contrast: {
      status: contrastStatus,
      pairs,
      evidence: pairs
        .map((pair) => `${pair.pair}: ${pair.status}${pair.ratio !== null ? ` (${pair.ratio}:1)` : ""}`)
        .join("; "),
    },
    notRun,
    criticalFailure,
    criticalFailures,
    details,
  };
}

if (import.meta.main) {
  const { values, positionals } = parseArgs({
    args: process.argv.slice(2),
    options: {
      "scaffold-css": { type: "boolean", default: false },
      "scaffold-favicon": { type: "boolean", default: false },
      scaffold: { type: "boolean", default: false },
      audit: { type: "boolean", default: false },
      force: { type: "boolean", default: false },
      "dry-run": { type: "boolean", default: false },
      name: { type: "string" },
      "short-name": { type: "string" },
      color: { type: "string" },
      "primary-color": { type: "string" },
      "theme-color": { type: "string" },
      "bg-color": { type: "string" },
      "project-dir": { type: "string" },
      json: { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
    allowPositionals: true,
  });

  const rawDir = values["project-dir"] || positionals[0];
  const targetDir = rawDir ? resolve(process.cwd(), rawDir) : process.cwd();

  const primaryColor = values["primary-color"] || values.color;
  const brandName = values.name;
  const shortName = values["short-name"];
  const themeColor = values["theme-color"];
  const bgColor = values["bg-color"];

  if (values.help) {
    console.log(`
🎨 brand-assets.ts — Brand Immersion & Adaptive Asset Scaffolding Engine

Usage:
  bun brand-assets.ts [targetDir] [options]

Commands:
  --scaffold         Scaffold full brand asset suite (CSS, adaptive favicon, webmanifest)
  --scaffold-css     Scaffold brand-immersion.css (::selection, scrollbars, :focus-visible)
  --scaffold-favicon Scaffold adaptive SVG favicon and site.webmanifest
  --audit            Audit project directory for brand immersion and asset standards

Options:
  --project-dir <path>  Target directory (alternative to positional argument)
  --name <brand>        Brand name for metadata and manifests
  --short-name <short>  Short brand name for manifest
  --color <hex/oklch>   Primary accent color
  --primary-color <val> Primary brand color
  --theme-color <val>   Theme color for browser chrome
  --bg-color <val>      Background color for webmanifest
  --force               Overwrite existing generated brand assets
  --dry-run             Show target files without writing or creating directories
  --json                Output machine-readable JSON
  -h, --help            Show this help message
`);
    process.exit(0);
  }

  if (values.audit) {
    const res = auditBrandAesthetics(targetDir);
    if (values.json) {
      console.log(JSON.stringify(res, null, 2));
    } else {
      console.log(`\n🎨 Brand Aesthetics Audit Score: ${res.score}/100 (${res.passed ? "PASS" : "WARN"})`);
      for (const d of res.details) {
        console.log(`  ${d}`);
      }
    }
    process.exit(res.passed ? 0 : 1);
  }

  if (values.scaffold || (values["scaffold-css"] && values["scaffold-favicon"])) {
    const res = scaffoldBrandAssets(targetDir, {
      favicon: { brandName, shortName, themeColor, bgColor, lightFill: primaryColor },
      css: { highlightBg: primaryColor, focusRingColor: primaryColor },
      force: values.force,
      dryRun: values["dry-run"],
    });
    if (values.json) {
      console.log(JSON.stringify(res, null, 2));
    } else if (!res.success) {
      console.log(`\n⚠️  Refusing to overwrite existing brand assets:`);
      for (const file of res.existingFiles) console.log(`  ${file}`);
      console.log("  Re-run with --force to overwrite, or choose a different project directory.");
    } else if (res.dryRun) {
      console.log(`\n🎨 Brand Assets Dry Run (no files written):`);
      for (const file of res.filesPlanned) console.log(`  ${file}`);
      if (res.existingFiles.length > 0) console.log("  --force is required to overwrite the existing files above.");
    } else {
      console.log(`\n🎨 Brand Assets Scaffolding Complete:`);
      console.log(`  CSS:      ${res.cssPath}`);
      console.log(`  Favicon:  ${res.faviconPath}`);
      console.log(`  Manifest: ${res.manifestPath}`);
      if (res.filesOverwritten.length > 0) console.log(`  Overwrote: ${res.filesOverwritten.length} existing file(s)`);
    }
    process.exit(res.success ? 0 : 1);
  }

  if (values["scaffold-css"]) {
    const css = generateImmersionCss({ highlightBg: primaryColor, focusRingColor: primaryColor });
    const outPath = join(targetDir, "brand-immersion.css");
    const guard = guardScaffold([outPath], { force: values.force, dryRun: values["dry-run"] });
    if (guard.success && !guard.dryRun) writeFileSync(outPath, css, "utf8");
    const result = { ...guard, path: outPath };
    if (values.json) {
      console.log(JSON.stringify(result, null, 2));
    } else if (!guard.success) {
      console.log(`\n⚠️  Refusing to overwrite existing brand asset: ${outPath}`);
      console.log("  Re-run with --force to overwrite, or choose a different path.");
    } else if (guard.dryRun) {
      console.log(`\n🎨 Brand Immersion CSS dry run: ${outPath}`);
    } else {
      console.log(`\n🎨 Brand Immersion CSS written to ${outPath}`);
    }
    process.exit(guard.success ? 0 : 1);
  }

  if (values["scaffold-favicon"]) {
    const svg = generateAdaptiveFaviconSvg({ lightFill: primaryColor });
    const manifest = generateWebManifest({ brandName, shortName, themeColor, bgColor });
    const svgPath = join(targetDir, "favicon.svg");
    const manifestPath = join(targetDir, "site.webmanifest");
    const guard = guardScaffold([svgPath, manifestPath], { force: values.force, dryRun: values["dry-run"] });
    if (guard.success && !guard.dryRun) {
      writeFileSync(svgPath, svg, "utf8");
      writeFileSync(manifestPath, manifest, "utf8");
    }
    const result = { ...guard, svgPath, manifestPath };
    if (values.json) {
      console.log(JSON.stringify(result, null, 2));
    } else if (!guard.success) {
      console.log(`\n⚠️  Refusing to overwrite existing brand assets:`);
      for (const file of guard.existingFiles) console.log(`  ${file}`);
      console.log("  Re-run with --force to overwrite, or choose a different path.");
    } else if (guard.dryRun) {
      console.log(`\n🎨 Favicon/manifest dry run:`);
      for (const file of guard.filesPlanned) console.log(`  ${file}`);
    } else {
      console.log(`\n🎨 Adaptive Favicon written to ${svgPath}`);
      console.log(`🎨 Web Manifest written to ${manifestPath}`);
    }
    process.exit(guard.success ? 0 : 1);
  }

  // Default: run audit
  const res = auditBrandAesthetics(targetDir);
  if (values.json) {
    console.log(JSON.stringify(res, null, 2));
  } else {
    console.log(`\n🎨 Brand Aesthetics Audit Score: ${res.score}/100 (${res.passed ? "PASS" : "WARN"})`);
    for (const d of res.details) {
      console.log(`  ${d}`);
    }
  }
  process.exit(res.passed ? 0 : 1);
}
