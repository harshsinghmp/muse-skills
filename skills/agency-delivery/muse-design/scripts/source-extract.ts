#!/usr/bin/env bun

/**
 * source-extract.ts — offline, read-only source extraction into the canonical design contract.
 *
 * Commands:
 *   bun source-extract.ts extract <source...> [--contract <file>] [--report <file>] [--json]
 *     [--name <name>] [--date <YYYY-MM-DD>] [--color-delta <number>] [--primary <token>]
 *
 * Inputs are local CSS files, HTML snapshots (inline styles and local stylesheets only),
 * DTCG-style token JSON, or saved CSS-variable extractor output. The extractor never
 * fetches remote content, never edits source files, separates intended theme definitions
 * from shipped overrides, folds near-duplicate colours (OKLab distance), marks unobserved
 * hover/focus/breakpoint/state values UNKNOWN, and emits a contract that validates with
 * design-contract.ts. Missing, unreadable, or unparseable sources fail loudly.
 */

import {
  type Dirent,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  type Stats,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, extname, isAbsolute, relative, resolve, sep } from "node:path";
import { parseArgs } from "node:util";
import {
  CANONICAL_SECTIONS,
  CONTRACT_SCHEMA,
  contrastRatio,
  isRecord,
  TOKEN_TYPES,
  type ValidationReport,
  validateDesignContract,
} from "./design-contract";

const SUPPORTED_EXTENSIONS = new Set([".css", ".html", ".htm", ".json"]);
const SKIP_DIRECTORIES = new Set(["node_modules", ".git", "dist", ".next", "coverage"]);
const COLOR_PROPERTIES = new Set([
  "color",
  "background",
  "background-color",
  "border",
  "border-color",
  "border-top",
  "border-right",
  "border-bottom",
  "border-left",
  "outline",
  "outline-color",
  "fill",
  "stroke",
  "box-shadow",
  "text-decoration-color",
  "caret-color",
  "accent-color",
  "column-rule-color",
]);
const COLOR_VALUE_RE = /#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)|oklch\([^)]*\)/gi;
const DIMENSION_VALUE_RE =
  /^(?:0|-?(?:\d+|\d*\.\d+)(?:px|rem|em|%|vw|vh|vmin|vmax|dvw|dvh|svh|lvh|cqw|cqh|ch|ex|pt|cm|mm|in)|(?:calc|clamp|min|max)\(.+\))$/i;
const SHADOW_VALUE_RE = /(?:^|\s)(?:-?\d*\.?\d+)(?:px|rem|em)\s+/;
const TIME_VALUE_RE = /^\d*\.?\d+(?:m?s)$/i;
const SECTION_TITLES: Record<(typeof CANONICAL_SECTIONS)[number], string> = {
  rationale: "Rationale and authority",
  tokens: "Tokens",
  typography: "Typography",
  components: "Components",
  accessibility: "Accessibility",
  governance: "Governance",
  evidence: "Evidence",
};
const STATE_PATTERNS: Array<{ key: string; label: string; pattern: RegExp }> = [
  { key: "hover", label: "hover", pattern: /:hover\b/i },
  { key: "focus", label: "focus", pattern: /:focus(?:-visible|-within)?\b/i },
  { key: "active", label: "active", pattern: /:active\b/i },
  {
    key: "disabled",
    label: "disabled",
    pattern: /:disabled\b|\[disabled(?:=[^\]]*)?\]|\[aria-disabled(?:=[^\]]*)?\]/i,
  },
  {
    key: "loading",
    label: "loading",
    pattern: /\[aria-busy(?:=[^\]]*)?\]|\[data-loading(?:=[^\]]*)?\]|\.(?:is-)?loading\b/i,
  },
  { key: "empty", label: "empty", pattern: /\[data-empty(?:=[^\]]*)?\]|\.(?:is-)?empty\b/i },
  {
    key: "error",
    label: "error",
    pattern: /\[aria-invalid(?:=[^\]]*)?\]|\[data-error(?:=[^\]]*)?\]|\.(?:is-)?error\b/i,
  },
];
const WIDTH_MEDIA_RE = /@(?:media|container)[^{]*\((?:min|max)-width\s*:/i;

export class SourceExtractionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SourceExtractionError";
  }
}

export interface SourceLocation {
  file: string;
  line: number;
  selector?: string;
}

export interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface Oklab {
  L: number;
  a: number;
  b: number;
}

interface RawDeclaration {
  property: string;
  value: string;
  selector: string;
  atContext: string[];
  location: SourceLocation;
  origin: "css" | "inline-style" | "json";
}

interface RawTokenDefinition {
  key: string;
  name: string;
  cssName?: string;
  rawValue: unknown;
  typeHint?: string;
  roleHint?: string;
  escapeHatch?: unknown;
  categoryHint?: string;
  theme: string;
  location: SourceLocation;
  order: number;
}

export interface ExtractedToken {
  path: string;
  name: string;
  cssName?: string;
  type: string;
  role: string;
  value: unknown;
  normalizedValue: string;
  originalValue: string;
  theme: string;
  location: SourceLocation;
  aliasOf?: string;
  foldedInto?: string;
  description?: string;
  escapeHatch?: unknown;
}

export interface OmittedColor {
  token: string;
  name: string;
  cssName?: string;
  value: string;
  normalized: string;
  originalValue: string;
  alpha: number;
  role: string;
  location: SourceLocation;
  reason: string;
}

export interface OverrideRecord {
  kind:
    | "custom-property-override"
    | "literal-color"
    | "inline-style"
    | "stylesheet-alternative"
    | "cascade-redefinition";
  property: string;
  value: string;
  normalizedColor?: string;
  selector?: string;
  location: SourceLocation;
  reason: string;
}

export interface DuplicateColorGroup {
  canonical: { token: string; value: string; normalized: string; location: SourceLocation };
  folded: Array<{ token: string; value: string; normalized: string; delta: number; location: SourceLocation }>;
  maxDelta: number;
  tolerance: number;
}

export interface StateObservation {
  status: "OBSERVED" | "UNKNOWN";
  evidence: SourceLocation[];
  reason: string;
}

export interface ContrastFailure {
  name: string;
  foreground: string;
  background: string;
  kind: "text" | "ui";
  ratio: number | null;
  required: number;
  reason: string;
}

export interface SourceExtractionReport {
  ok: boolean;
  sources: string[];
  contractTheme: string;
  themes: Record<
    string,
    { count: number; definitions: Array<{ name: string; value: string; location: SourceLocation }> }
  >;
  tokens: ExtractedToken[];
  omittedColors: OmittedColor[];
  overrides: OverrideRecord[];
  duplicateColors: DuplicateColorGroup[];
  states: Record<string, StateObservation>;
  observedBreakpoints: string[];
  contrastFailures: ContrastFailure[];
  gaps: string[];
  contractValidation: ValidationReport;
}

export interface ExtractionOptions {
  name?: string;
  date?: string;
  colorDelta?: number;
  primary?: string;
}

export interface ExtractionResult {
  report: SourceExtractionReport;
  contract: Record<string, unknown>;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function lineCountBefore(text: string, offset: number): number {
  let lines = 0;
  for (let index = 0; index < offset; index++) {
    if (text.charCodeAt(index) === 10) lines += 1;
  }
  return lines;
}

function normalizeWhitespace(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function sanitizeSlug(value: string): string {
  const slug = value
    .replace(/^--/, "")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
  return slug || "token";
}

function parseAlpha(raw: string): number {
  const value = raw.trim();
  if (value.endsWith("%")) return clamp(Number.parseFloat(value.slice(0, -1)) / 100, 0, 1);
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? clamp(parsed, 0, 1) : 1;
}

function parseRgbChannel(raw: string): number {
  const value = raw.trim();
  if (value.endsWith("%")) return clamp((Number.parseFloat(value.slice(0, -1)) / 100) * 255, 0, 255);
  return clamp(Number.parseFloat(value), 0, 255);
}

function hslToRgb(hue: number, saturation: number, lightness: number): { r: number; g: number; b: number } {
  const h = ((hue % 360) + 360) % 360;
  const s = clamp(saturation, 0, 1);
  const l = clamp(lightness, 0, 1);
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let rp = 0;
  let gp = 0;
  let bp = 0;
  if (h < 60) [rp, gp, bp] = [c, x, 0];
  else if (h < 120) [rp, gp, bp] = [x, c, 0];
  else if (h < 180) [rp, gp, bp] = [0, c, x];
  else if (h < 240) [rp, gp, bp] = [0, x, c];
  else if (h < 300) [rp, gp, bp] = [x, 0, c];
  else [rp, gp, bp] = [c, 0, x];
  return { r: (rp + m) * 255, g: (gp + m) * 255, b: (bp + m) * 255 };
}

function oklchToRgb(lightness: number, chroma: number, hue: number): { r: number; g: number; b: number } {
  const hRad = (hue * Math.PI) / 180;
  const a = chroma * Math.cos(hRad);
  const b = chroma * Math.sin(hRad);
  const l_ = lightness + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = lightness - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = lightness - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  const linear = {
    r: 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    g: -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    b: -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  };
  const gamma = (channel: number) => {
    const c = clamp(channel, 0, 1);
    return 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
  };
  return { r: gamma(linear.r), g: gamma(linear.g), b: gamma(linear.b) };
}

function parseColorToRgba(raw: string): Rgba | null {
  const value = raw.trim().toLowerCase();
  if (!value || ["transparent", "inherit", "currentcolor", "unset", "initial", "none", "auto"].includes(value)) {
    return null;
  }
  const hex = value.match(/^#([0-9a-f]{3,8})$/);
  if (hex) {
    const h = hex[1];
    if (h.length === 3 || h.length === 4) {
      return {
        r: Number.parseInt(h[0] + h[0], 16),
        g: Number.parseInt(h[1] + h[1], 16),
        b: Number.parseInt(h[2] + h[2], 16),
        a: h.length === 4 ? Number.parseInt(h[3] + h[3], 16) / 255 : 1,
      };
    }
    if (h.length === 6 || h.length === 8) {
      return {
        r: Number.parseInt(h.slice(0, 2), 16),
        g: Number.parseInt(h.slice(2, 4), 16),
        b: Number.parseInt(h.slice(4, 6), 16),
        a: h.length === 8 ? Number.parseInt(h.slice(6, 8), 16) / 255 : 1,
      };
    }
    return null;
  }
  const rgb = value.match(/^rgba?\(([^)]+)\)$/);
  if (rgb) {
    const parts = rgb[1].split(/[\s,/]+/).filter(Boolean);
    if (parts.length < 3) return null;
    return {
      r: parseRgbChannel(parts[0]),
      g: parseRgbChannel(parts[1]),
      b: parseRgbChannel(parts[2]),
      a: parts.length > 3 ? parseAlpha(parts[3]) : 1,
    };
  }
  const hsl = value.match(/^hsla?\(([^)]+)\)$/);
  if (hsl) {
    const parts = hsl[1].split(/[\s,/]+/).filter(Boolean);
    if (parts.length < 3) return null;
    const hue = Number.parseFloat(parts[0]);
    const saturation = Number.parseFloat(parts[1]) / 100;
    const lightness = Number.parseFloat(parts[2]) / 100;
    if (![hue, saturation, lightness].every(Number.isFinite)) return null;
    const { r, g, b } = hslToRgb(hue, saturation, lightness);
    return { r, g, b, a: parts.length > 3 ? parseAlpha(parts[3]) : 1 };
  }
  const oklch = value.match(/^oklch\(([^)]+)\)$/);
  if (oklch) {
    const parts = oklch[1].split(/[\s/]+/).filter(Boolean);
    if (parts.length < 3) return null;
    const rawL = parts[0];
    const lightness = rawL.endsWith("%") ? Number.parseFloat(rawL.slice(0, -1)) / 100 : Number.parseFloat(rawL);
    const rawC = parts[1];
    const chroma = rawC.endsWith("%") ? (Number.parseFloat(rawC.slice(0, -1)) / 100) * 0.4 : Number.parseFloat(rawC);
    const hue = Number.parseFloat(parts[2]);
    if (![lightness, chroma, hue].every(Number.isFinite)) return null;
    const { r, g, b } = oklchToRgb(lightness, chroma, hue);
    return { r, g, b, a: parts.length > 3 ? parseAlpha(parts[3]) : 1 };
  }
  return null;
}

function rgbaToHex(color: Rgba): string {
  const component = (value: number) =>
    Math.round(clamp(value, 0, 255))
      .toString(16)
      .padStart(2, "0")
      .toUpperCase();
  const base = `#${component(color.r)}${component(color.g)}${component(color.b)}`;
  if (color.a < 0.9995) {
    const alpha = Math.round(clamp(color.a, 0, 1) * 255)
      .toString(16)
      .padStart(2, "0")
      .toUpperCase();
    return `${base}${alpha}`;
  }
  return base;
}

function rgbaToOklab(color: Rgba): Oklab {
  const linear = (channel: number) => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const r = linear(color.r);
  const g = linear(color.g);
  const b = linear(color.b);
  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;
  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);
  return {
    L: 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_,
    a: 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_,
    b: 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_,
  };
}

export function colorDistance(left: Rgba, right: Rgba): number {
  const a = rgbaToOklab(left);
  const b = rgbaToOklab(right);
  return Math.hypot(a.L - b.L, a.a - b.a, a.b - b.b);
}

export function normalizeColor(raw: string): string | null {
  const parsed = parseColorToRgba(raw);
  return parsed ? rgbaToHex(parsed) : null;
}

function stripCssComments(css: string): string {
  let output = "";
  let index = 0;
  while (index < css.length) {
    const start = css.indexOf("/*", index);
    if (start === -1) {
      output += css.slice(index);
      break;
    }
    output += css.slice(index, start);
    const end = css.indexOf("*/", start + 2);
    const commentEnd = end === -1 ? css.length : end + 2;
    for (let cursor = start; cursor < commentEnd; cursor++) {
      output += css[cursor] === "\n" ? "\n" : " ";
    }
    index = commentEnd;
  }
  return output;
}

function findBlockEnd(text: string, openIndex: number): number {
  let depth = 0;
  let quote = "";
  for (let index = openIndex; index < text.length; index++) {
    const char = text[index];
    if (quote) {
      if (char === "\\" && quote !== "") index += 1;
      else if (char === quote) quote = "";
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === "{") depth += 1;
    else if (char === "}") {
      depth -= 1;
      if (depth === 0) return index;
    }
  }
  return text.length - 1;
}

function splitDeclarations(block: string): Array<{ property: string; value: string; offset: number }> {
  const declarations: Array<{ property: string; value: string; offset: number }> = [];
  let start = 0;
  let depth = 0;
  let quote = "";
  for (let index = 0; index <= block.length; index++) {
    const char = block[index];
    if (quote) {
      if (char === "\\") index += 1;
      else if (char === quote) quote = "";
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === "(") depth += 1;
    else if (char === ")") depth = Math.max(0, depth - 1);
    if ((char === ";" && depth === 0) || index === block.length) {
      const fragment = block.slice(start, index);
      const colon = fragment.indexOf(":");
      if (colon > 0) {
        const rawProperty = fragment.slice(0, colon).trim();
        const rawValue = fragment
          .slice(colon + 1)
          .replace(/!important/gi, "")
          .trim();
        if (rawProperty && rawValue) {
          const leading = fragment.length - fragment.trimStart().length;
          declarations.push({ property: rawProperty.toLowerCase(), value: rawValue, offset: start + leading });
        }
      }
      start = index + 1;
    }
  }
  return declarations;
}

function themeModeFor(selector: string, atContext: string[]): string | null {
  const atText = atContext.join(" ").toLowerCase();
  const selectorText = selector.trim().toLowerCase();
  const dataTheme = selectorText.match(/\[data-(?:theme|mode)\s*=\s*["']?([^\]"']+)/);
  if (dataTheme) return dataTheme[1].replace(/[^a-z0-9_-]/g, "");
  if (/\bdark\b/.test(selectorText) || /prefers-color-scheme\s*:\s*dark/.test(atText)) return "dark";
  if (/\blight\b/.test(selectorText) || /prefers-color-scheme\s*:\s*light/.test(atText)) return "light";
  return null;
}

function isThemeRule(selector: string, atContext: string[]): { theme: string } | null {
  const trimmed = selector.trim();
  if (!trimmed) return null;
  if (atContext.some((entry) => /^@theme\b/i.test(entry))) {
    return { theme: themeModeFor("", atContext) ?? "default" };
  }
  const parts = trimmed.split(",").map((part) => part.trim());
  const themeParts = parts.filter((part) =>
    /^(?::root|:host|html|html:root|html\.dark|html\.light|body\.theme|\.theme|\.dark|\.light|\[data-(?:theme|mode)[^\]]*\])(?:\[[^\]]*\])?$/i.test(
      part,
    ),
  );
  if (themeParts.length === 0) return null;
  return { theme: themeModeFor(themeParts.join(","), atContext) ?? "default" };
}

interface CssSink {
  declarations: RawDeclaration[];
  observedStates: Map<string, SourceLocation[]>;
  observedBreakpoints: Array<{ query: string; location: SourceLocation }>;
}

function registerSelectorEvidence(sink: CssSink, selector: string, atContext: string[], location: SourceLocation) {
  for (const state of STATE_PATTERNS) {
    if (state.pattern.test(selector)) {
      const list = sink.observedStates.get(state.key) ?? [];
      list.push({ ...location, selector });
      sink.observedStates.set(state.key, list);
    }
  }
  for (const entry of atContext) {
    if (WIDTH_MEDIA_RE.test(entry)) {
      sink.observedBreakpoints.push({ query: entry, location: { ...location, selector: entry } });
    }
  }
}

function parseCssBlock(
  rawText: string,
  file: string,
  startLine: number,
  atContext: string[],
  sink: CssSink,
  origin: "css" | "inline-style" = "css",
): void {
  const text = stripCssComments(rawText);
  let index = 0;
  let prelude = "";
  let preludeStart = 0;
  while (index < text.length) {
    const char = text[index];
    if (char === "}" || char === ";") {
      if (char === "}" && prelude.trim() && !prelude.trim().startsWith("@")) {
        // tolerate stray declarations outside a block
      }
      index += 1;
      prelude = "";
      preludeStart = index;
      continue;
    }
    if (char === "{") {
      const selector = normalizeWhitespace(prelude);
      const close = findBlockEnd(text, index);
      const inner = text.slice(index + 1, close);
      const innerLine = startLine + lineCountBefore(text, index + 1);
      if (selector.startsWith("@")) {
        const atName = selector.split(/[\s(]/)[0].toLowerCase();
        if (
          ["@keyframes", "@-webkit-keyframes", "@-moz-keyframes", "@font-face", "@property", "@page"].includes(atName)
        ) {
          // Not a token or override block for extraction.
        } else if (atName === "@theme") {
          const innerText = stripCssComments(inner);
          const declarations = splitDeclarations(innerText);
          for (const declaration of declarations) {
            sink.declarations.push({
              property: declaration.property,
              value: declaration.value,
              selector: "@theme",
              atContext: [...atContext, selector],
              location: { file, line: innerLine + lineCountBefore(innerText, declaration.offset), selector: "@theme" },
              origin,
            });
          }
        } else {
          parseCssBlock(inner, file, innerLine, [...atContext, selector], sink, origin);
        }
      } else {
        const innerText = stripCssComments(inner);
        const declarations = splitDeclarations(innerText);
        const ruleLocation: SourceLocation = {
          file,
          line: startLine + lineCountBefore(text, preludeStart),
          selector,
        };
        registerSelectorEvidence(sink, selector, atContext, ruleLocation);
        for (const declaration of declarations) {
          const location: SourceLocation = {
            file,
            line: innerLine + lineCountBefore(innerText, declaration.offset),
            selector,
          };
          registerSelectorEvidence(sink, selector, atContext, location);
          if (declaration.property.startsWith("--") && atContext.some((entry) => /^@theme\b/i.test(entry))) {
            sink.declarations.push({
              property: declaration.property,
              value: declaration.value,
              selector,
              atContext,
              location,
              origin,
            });
          } else {
            sink.declarations.push({
              property: declaration.property,
              value: declaration.value,
              selector,
              atContext,
              location,
              origin,
            });
          }
        }
      }
      index = close + 1;
      prelude = "";
      preludeStart = index;
      continue;
    }
    if (!prelude.trim() && !/\s/.test(char)) preludeStart = index;
    prelude += char;
    index += 1;
  }
}

function readTextFile(file: string, label: string): string {
  let stat: Stats;
  try {
    stat = statSync(file);
  } catch (error) {
    throw new SourceExtractionError(`Cannot read ${label} "${file}": ${(error as Error).message}`);
  }
  if (!stat.isFile()) {
    throw new SourceExtractionError(`Cannot read ${label} "${file}": not a regular file`);
  }
  let content: string;
  try {
    content = readFileSync(file, "utf8");
  } catch (error) {
    throw new SourceExtractionError(`Cannot read ${label} "${file}": ${(error as Error).message}`);
  }
  if (content.trim() === "") {
    throw new SourceExtractionError(`Cannot read ${label} "${file}": file is empty`);
  }
  return content;
}

function collectSourcePaths(inputs: string[]): string[] {
  const paths: string[] = [];
  const seen = new Set<string>();
  const addFile = (file: string) => {
    const resolved = resolve(file);
    if (seen.has(resolved)) return;
    seen.add(resolved);
    const extension = extname(resolved).toLowerCase();
    if (!SUPPORTED_EXTENSIONS.has(extension)) {
      throw new SourceExtractionError(
        `Unsupported source "${file}": expected one of ${[...SUPPORTED_EXTENSIONS].join(", ")}`,
      );
    }
    paths.push(resolved);
  };
  const walk = (directory: string) => {
    let entries: Dirent[];
    try {
      entries = readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    } catch (error) {
      throw new SourceExtractionError(`Cannot read source directory "${directory}": ${(error as Error).message}`);
    }
    let found = 0;
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (SKIP_DIRECTORIES.has(entry.name)) continue;
        found += walk(`${directory}/${entry.name}`);
      } else if (entry.isFile() && SUPPORTED_EXTENSIONS.has(extname(entry.name).toLowerCase())) {
        addFile(`${directory}/${entry.name}`);
        found += 1;
      }
    }
    return found;
  };
  for (const input of inputs) {
    const resolved = resolve(input);
    if (!existsSync(resolved)) {
      throw new SourceExtractionError(`Cannot read source "${input}": path does not exist`);
    }
    let stat: Stats;
    try {
      stat = statSync(resolved);
    } catch (error) {
      throw new SourceExtractionError(`Cannot read source "${input}": ${(error as Error).message}`);
    }
    if (stat.isDirectory()) {
      const count = walk(resolved);
      if (count === 0) {
        throw new SourceExtractionError(
          `Cannot read source directory "${input}": no supported files (${[...SUPPORTED_EXTENSIONS].join(", ")})`,
        );
      }
    } else if (stat.isFile()) {
      addFile(resolved);
    } else {
      throw new SourceExtractionError(`Cannot read source "${input}": not a file or directory`);
    }
  }
  return paths;
}

function parseHtmlAttributes(tag: string): Record<string, string> {
  const attributes: Record<string, string> = {};
  const attributeRe = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;
  for (const match of tag.matchAll(attributeRe)) {
    attributes[match[1].toLowerCase()] = match[2] ?? match[3] ?? match[4] ?? "";
  }
  return attributes;
}

function parseCssDeclarationsAsOverrides(
  selector: string,
  declarationsText: string,
  file: string,
  line: number,
  sink: CssSink,
  origin: "inline-style" | "css",
): void {
  for (const declaration of splitDeclarations(declarationsText)) {
    sink.declarations.push({
      property: declaration.property,
      value: declaration.value,
      selector,
      atContext: [],
      location: { file, line, selector },
      origin,
    });
  }
}

function parseHtmlSource(htmlFile: string, sink: CssSink, parsedCss: Set<string>, discovered: string[]): void {
  const raw = readTextFile(htmlFile, "source");
  const html = raw.replace(/<!--[\s\S]*?-->/g, (comment) => comment.replace(/[^\n]/g, " "));
  const styleRe = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
  for (const match of html.matchAll(styleRe)) {
    const content = match[1];
    const contentStart = (match.index ?? 0) + match[0].indexOf(">") + 1;
    parseCssBlock(content, htmlFile, 1 + lineCountBefore(html, contentStart), [], sink);
  }
  const linkRe = /<link\b[^>]*>/gi;
  for (const match of html.matchAll(linkRe)) {
    const attributes = parseHtmlAttributes(match[0]);
    const rel = (attributes.rel ?? "").toLowerCase().split(/\s+/);
    if (!rel.includes("stylesheet") || !attributes.href) continue;
    const href = attributes.href.trim();
    if (!href || href.startsWith("data:") || href.startsWith("#")) continue;
    if (/^(?:https?:)?\/\//i.test(href)) {
      throw new SourceExtractionError(
        `Cannot read external stylesheet "${href}" referenced by "${htmlFile}": capture it locally and pass it as a source`,
      );
    }
    const hrefPath = href.split(/[?#]/)[0];
    if (
      !hrefPath ||
      /^[a-z][a-z0-9+.-]*:/i.test(hrefPath) ||
      isAbsolute(hrefPath) ||
      hrefPath.startsWith("/") ||
      hrefPath.startsWith("\\")
    ) {
      throw new SourceExtractionError(
        `Cannot read linked stylesheet "${href}" referenced by "${htmlFile}": use a relative .css path inside the snapshot directory`,
      );
    }
    if (extname(hrefPath).toLowerCase() !== ".css") {
      throw new SourceExtractionError(
        `Cannot read linked stylesheet "${href}" referenced by "${htmlFile}": linked stylesheets must be local .css files`,
      );
    }
    const snapshotDir = dirname(htmlFile);
    const linked = resolve(snapshotDir, hrefPath);
    const relativePath = relative(snapshotDir, linked);
    if (!relativePath || relativePath === ".." || relativePath.startsWith(`..${sep}`) || isAbsolute(relativePath)) {
      throw new SourceExtractionError(
        `Cannot read linked stylesheet "${href}" referenced by "${htmlFile}": path escapes the snapshot directory`,
      );
    }
    if (!existsSync(linked)) {
      throw new SourceExtractionError(`Cannot read linked stylesheet "${linked}" referenced by "${htmlFile}"`);
    }
    const realSnapshotDir = realpathSync(snapshotDir);
    const realLinked = realpathSync(linked);
    const realRelativePath = relative(realSnapshotDir, realLinked);
    if (
      !realRelativePath ||
      realRelativePath === ".." ||
      realRelativePath.startsWith(`..${sep}`) ||
      isAbsolute(realRelativePath)
    ) {
      throw new SourceExtractionError(
        `Cannot read linked stylesheet "${href}" referenced by "${htmlFile}": path escapes the snapshot directory`,
      );
    }
    if (parsedCss.has(linked)) continue;
    parsedCss.add(linked);
    const css = readTextFile(linked, "source");
    if (!discovered.includes(linked)) discovered.push(linked);
    parseCssBlock(css, linked, 1, [], sink);
  }
  const inlineStyleRe = /\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
  for (const match of html.matchAll(inlineStyleRe)) {
    const declarationsText = match[1] ?? match[2] ?? "";
    const offset = match.index ?? 0;
    const selectorMatch = html.slice(0, offset).match(/<([a-zA-Z][\w-]*)\b[^>]*$/);
    const selector = selectorMatch ? `${selectorMatch[1].toLowerCase()}[style]` : "<inline style>";
    parseCssDeclarationsAsOverrides(
      selector,
      declarationsText,
      htmlFile,
      1 + lineCountBefore(html, offset),
      sink,
      "inline-style",
    );
  }
}

function collectTokensFromTree(
  node: unknown,
  pathSegments: string[],
  definitions: RawTokenDefinition[],
  location: SourceLocation,
  nextOrder: () => number,
  options: { extractorOutput?: boolean; groupHint?: string; typeHint?: string } = {},
): void {
  if (Array.isArray(node)) {
    if (pathSegments.length === 0) return;
    definitions.push({
      key: pathSegments.join("."),
      name: pathSegments.join("."),
      rawValue: node,
      theme: "default",
      location,
      order: nextOrder(),
    });
    return;
  }
  if (node === null || typeof node !== "object") return;
  const record = node as Record<string, unknown>;
  if (options.extractorOutput && typeof record.value === "string" && pathSegments.length > 0) {
    const name = pathSegments[pathSegments.length - 1];
    definitions.push({
      key: name,
      name,
      cssName: name.startsWith("--") ? name : `--${name}`,
      rawValue: record.value,
      categoryHint: options.groupHint,
      theme: "default",
      location,
      order: nextOrder(),
    });
    return;
  }
  const inheritedType = typeof record.$type === "string" ? record.$type : options.typeHint;
  if (Object.hasOwn(record, "$value")) {
    const path = pathSegments.join(".");
    const extensions =
      isRecord(record.$extensions) && isRecord(record.$extensions["muse-design-contract"])
        ? record.$extensions["muse-design-contract"]
        : {};
    const roleHint =
      typeof record.role === "string" ? record.role : typeof extensions.role === "string" ? extensions.role : undefined;
    const escapeHatch = Object.hasOwn(record, "escapeHatch") ? record.escapeHatch : extensions.escapeHatch;
    definitions.push({
      key: path,
      name: path,
      rawValue: record.$value,
      typeHint: inheritedType,
      roleHint,
      ...(escapeHatch !== undefined ? { escapeHatch } : {}),
      theme: "default",
      location,
      order: nextOrder(),
    });
    return;
  }
  for (const [key, value] of Object.entries(record)) {
    if (key.startsWith("$") || key === "role" || key === "escapeHatch") continue;
    if (key === "_meta" || key === "alternatives" || key === "source") continue;
    collectTokensFromTree(value, [...pathSegments, key], definitions, location, nextOrder, {
      ...options,
      ...(options.extractorOutput
        ? { extractorOutput: true, groupHint: pathSegments.length === 1 ? pathSegments[0] : options.groupHint }
        : {}),
      ...(inheritedType !== undefined ? { typeHint: inheritedType } : {}),
    });
  }
}

function parseJsonSource(
  jsonFile: string,
  definitions: RawTokenDefinition[],
  overrides: OverrideRecord[],
  nextOrder: () => number,
): void {
  const content = readTextFile(jsonFile, "source");
  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch (error) {
    throw new SourceExtractionError(`Cannot parse JSON source "${jsonFile}": ${(error as Error).message}`);
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new SourceExtractionError(`Cannot parse JSON source "${jsonFile}": expected a JSON object`);
  }
  const record = parsed as Record<string, unknown>;
  const location: SourceLocation = { file: jsonFile, line: 1, selector: "json" };

  // Saved CSS-variable extractor output: { tokens: { color: { name: { value, alternatives? } } }, _meta }
  if (record.tokens && typeof record.tokens === "object" && !Array.isArray(record.tokens)) {
    const extractorOutput = Object.values(record.tokens as Record<string, unknown>).some((group) => {
      if (!group || typeof group !== "object") return false;
      return Object.values(group as Record<string, unknown>).some(
        (entry) => entry && typeof entry === "object" && typeof (entry as Record<string, unknown>).value === "string",
      );
    });
    if (extractorOutput) {
      collectTokensFromTree(record.tokens, [], definitions, location, nextOrder, { extractorOutput: true });
      for (const [groupName, group] of Object.entries(record.tokens as Record<string, unknown>)) {
        if (!group || typeof group !== "object") continue;
        for (const [name, entry] of Object.entries(group as Record<string, unknown>)) {
          if (!entry || typeof entry !== "object") continue;
          const alternatives = (entry as Record<string, unknown>).alternatives;
          if (!Array.isArray(alternatives)) continue;
          for (const alternative of alternatives) {
            if (typeof alternative !== "string") continue;
            overrides.push({
              kind: "stylesheet-alternative",
              property: name.startsWith("--") ? name : `--${name}`,
              value: alternative,
              normalizedColor: normalizeColor(alternative) ?? undefined,
              selector: groupName,
              location,
              reason: "Alternate value recorded across stylesheets; treated as a shipped override until resolved.",
            });
          }
        }
      }
      return;
    }
  }

  // Design-contract token map: { tokens: { color: { primary: { $type, $value, role } } } }
  if (record.tokens && typeof record.tokens === "object" && !Array.isArray(record.tokens)) {
    collectTokensFromTree(record.tokens, [], definitions, location, nextOrder);
    if (definitions.length > 0) return;
  }

  // DTCG-style tree or flat token map.
  collectTokensFromTree(record, [], definitions, location, nextOrder);
  if (definitions.length === 0) {
    throw new SourceExtractionError(`Cannot parse JSON source "${jsonFile}": no tokens found`);
  }
}

function inferColorRole(name: string): string {
  const n = name.toLowerCase();
  if (/on-primary|primary[-_.]?(?:foreground|fg)/.test(n)) return "on-primary";
  if (/primary[-_.]?hover/.test(n)) return "primary-hover";
  if (/primary[-_.]?(?:alt|alternate|variant|soft)/.test(n)) return "primary-alt";
  if (/(^|[-_.])primary([-_.]|$)/.test(n) && !/(hover|active|foreground|on|text|bg|background|muted)/.test(n))
    return "primary";
  if (/text[-_.]?muted|muted[-_.]?(text|fg|foreground)/.test(n) || /(^|[-_.])muted($|[-_.])/.test(n)) {
    return "text-muted";
  }
  if (/surface/.test(n)) return "surface";
  if (/background|(^|[-_.])bg($|[-_.])/.test(n)) return "background";
  if (/border/.test(n)) return "border";
  if (/focus|ring/.test(n)) return "focus";
  if (/danger|error|destructive/.test(n)) return "danger";
  if (/success/.test(n)) return "success";
  if (/warning/.test(n)) return "warning";
  if (/text|foreground|(^|[-_.])fg($|[-_.])/.test(n)) return "text";
  return `color-${sanitizeSlug(n)}`;
}

function inferFontRole(name: string): string {
  const n = name.toLowerCase();
  if (/display|heading|title|serif|decorative/.test(n)) return "typography-display";
  if (/body|base|sans|text|copy/.test(n)) return "typography-body";
  return "typography-family";
}

function inferTypeFromRaw(rawValue: unknown, name: string, typeHint?: string, categoryHint?: string): string | null {
  if (typeHint && (TOKEN_TYPES as readonly string[]).includes(typeHint)) return typeHint;
  const n = name.toLowerCase();
  if (Array.isArray(rawValue)) {
    if (rawValue.every((entry) => typeof entry === "string")) return "fontFamily";
    if (rawValue.length === 4 && rawValue.every((entry) => typeof entry === "number")) return "cubicBezier";
    return null;
  }
  if (typeof rawValue === "number") {
    if (/weight/.test(n) && rawValue >= 1 && rawValue <= 1000) return "fontWeight";
    return "number";
  }
  if (typeof rawValue !== "string") return null;
  const value = rawValue.trim();
  if (!value) return null;
  if (/^var\(\s*--[^,)]+(?:,\s*[^)]+)?\)$/.test(value) || /^\{[A-Za-z0-9][A-Za-z0-9_.-]*\}$/.test(value)) {
    return typeHint ?? "";
  }
  if (/cubic-bezier\(/.test(value)) return "cubicBezier";
  if (TIME_VALUE_RE.test(value)) return "duration";
  if (normalizeColor(value)) {
    if (/shadow/.test(n) && SHADOW_VALUE_RE.test(value)) return "shadow";
    return "color";
  }
  if (/shadow|elevation/.test(n) && SHADOW_VALUE_RE.test(value)) return "shadow";
  if (/font-family|typeface|font-stack/.test(n)) return "fontFamily";
  if (
    /font|family/.test(n) &&
    (/[,"']/.test(value) || /\b(?:serif|sans-serif|monospace|system-ui|cursive|fantasy)\b/.test(value))
  ) {
    return "fontFamily";
  }
  if (/weight/.test(n) && /^(?:[1-9]00|normal|bold|lighter|bolder)$/i.test(value)) return "fontWeight";
  if (/line-height|leading/.test(n)) return /^\d*\.?\d+$/.test(value) ? "number" : "dimension";
  if (categoryHint) {
    const hint = categoryHint.toLowerCase();
    if (hint === "color") return "color";
    if (hint === "spacing" || hint === "radius" || hint === "breakpoint" || hint === "typography") {
      if (hint === "typography" && /family/.test(n)) return "fontFamily";
      return "dimension";
    }
    if (hint === "shadow") return "shadow";
    if (hint === "duration") return "duration";
  }
  if (DIMENSION_VALUE_RE.test(value)) return "dimension";
  if (/^-?\d+(?:\.\d+)?$/.test(value)) return "number";
  if (/^\d+px\s+\w+\s+/.test(value)) return "border";
  if (/^\d*\.?\d+m?s\s+/.test(value)) return "transition";
  return null;
}

function contractPathForToken(name: string, cssName: string | undefined, type: string, categoryHint?: string): string {
  const lowered = name.toLowerCase();
  const hasCssPrefix = Boolean(cssName);
  if (!hasCssPrefix) {
    // JSON paths are already structured; keep them as contract paths.
    return name
      .split(".")
      .map((segment) => segment.replace(/^--/, ""))
      .map((segment) => segment.replace(/[^A-Za-z0-9_-]+/g, "-"))
      .filter(Boolean)
      .join(".");
  }
  const base = lowered
    .replace(/^--/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const stripPrefix = (prefixes: string[]) => {
    for (const prefix of prefixes) {
      if (base.startsWith(prefix) && base.length > prefix.length) return base.slice(prefix.length);
    }
    return base;
  };
  const group = categoryHint?.toLowerCase();
  if (type === "color" || group === "color") {
    const slug = stripPrefix(["color-", "colors-", "colour-", "c-"]);
    return `color.${slug}`;
  }
  if (type === "fontFamily") {
    const slug = stripPrefix(["font-family-", "font-", "typeface-", "type-", "family-"]);
    return `typography.family.${slug}`;
  }
  if (type === "fontWeight") {
    const slug = stripPrefix(["font-weight-", "weight-"]);
    return `typography.weight.${slug}`;
  }
  if (type === "dimension" && /^(?:font-size-|text-size-|text-)/.test(base)) {
    return `typography.size.${stripPrefix(["font-size-", "text-size-", "text-"])}`;
  }
  if (/^(?:font-size-|text-size-)/.test(base)) return `typography.size.${stripPrefix(["font-size-", "text-size-"])}`;
  if (/^(?:line-height-|leading-)/.test(base)) return `typography.leading.${stripPrefix(["line-height-", "leading-"])}`;
  if (/^(?:letter-spacing-|tracking-)/.test(base))
    return `typography.tracking.${stripPrefix(["letter-spacing-", "tracking-"])}`;
  if (type === "shadow" || /shadow|elevation/.test(base)) {
    return `shadow.${stripPrefix(["shadow-", "elevation-"])}`;
  }
  if (
    type === "duration" ||
    type === "cubicBezier" ||
    type === "transition" ||
    /duration|transition|ease|easing|delay/.test(base)
  ) {
    return `motion.${stripPrefix(["duration-", "motion-", "transition-", "ease-", "easing-"])}`;
  }
  if (/radius|rounded/.test(base)) return `radius.${stripPrefix(["radius-", "border-radius-", "rounded-"])}`;
  if (/breakpoint|screen|viewport|container/.test(base)) {
    return `breakpoint.${stripPrefix(["breakpoint-", "screen-", "viewport-", "container-"])}`;
  }
  if (type === "fontFamily" || type === "fontWeight" || type === "number" || type === "dimension") {
    if (/space|spacing|gap|padding|margin|inset/.test(base)) {
      return `space.${stripPrefix(["space-", "spacing-", "gap-", "padding-", "margin-", "inset-"])}`;
    }
  }
  if (group === "spacing") return `space.${stripPrefix(["space-", "spacing-"])}`;
  if (group === "radius") return `radius.${stripPrefix(["radius-"])}`;
  if (group === "shadow") return `shadow.${stripPrefix(["shadow-"])}`;
  if (group === "typography") return `typography.${stripPrefix(["font-", "typography-"])}`;
  if (type === "shadow") return `shadow.${base}`;
  return `other.${base}`;
}

function inferRole(type: string, name: string, roleHint?: string): string {
  if (roleHint?.trim()) return roleHint.trim();
  if (type === "color") return inferColorRole(name);
  if (type === "fontFamily") return inferFontRole(name);
  if (type === "fontWeight") return "fontWeight";
  if (type === "shadow") return "elevation";
  if (type === "duration") return "motion-speed";
  if (type === "cubicBezier") return "motion-easing";
  if (type === "transition") return "transition";
  if (type === "border") return "border";
  const lowered = name.toLowerCase();
  if (/radius|rounded/.test(lowered)) return "radius";
  if (/breakpoint|screen|viewport/.test(lowered)) return "breakpoint";
  if (/line-height|leading/.test(lowered)) return "lineHeight";
  if (/letter-spacing|tracking/.test(lowered)) return "letterSpacing";
  if (/font-size|text-size/.test(lowered) || /^--?text-(?:xs|sm|base|lg|xl|2xl|3xl|4xl|\d+)/.test(lowered)) {
    return "fontSize";
  }
  if (/space|spacing|gap|padding|margin|inset/.test(lowered)) return "space";
  if (/font|family/.test(lowered)) return "typography-family";
  return type === "number" ? "number" : "dimension";
}

function uniquePath(base: string, existing: Set<string>): string {
  if (!existing.has(base)) return base;
  let suffix = 2;
  while (existing.has(`${base}-${suffix}`)) suffix += 1;
  return `${base}-${suffix}`;
}

function normalizeTokenValue(
  type: string,
  rawValue: unknown,
  _name: string,
): { value: unknown; normalized: string } | null {
  if (typeof rawValue === "string") {
    const trimmed = rawValue.trim();
    if (type === "color") {
      const color = parseColorToRgba(trimmed);
      if (!color) return null;
      const hex = rgbaToHex(color);
      return { value: hex, normalized: hex };
    }
    if (type === "fontFamily") {
      const families = trimmed
        .split(",")
        .map((entry) => entry.trim().replace(/^["']|["']$/g, ""))
        .filter(Boolean);
      if (families.length === 0) return null;
      return { value: families, normalized: families.join(", ") };
    }
    if (type === "fontWeight") {
      if (/^\d+$/.test(trimmed)) return { value: Number.parseInt(trimmed, 10), normalized: trimmed };
      return { value: trimmed.toLowerCase(), normalized: trimmed.toLowerCase() };
    }
    if (type === "duration") return { value: trimmed, normalized: trimmed };
    if (type === "cubicBezier") {
      const match = trimmed.match(/cubic-bezier\(([^)]+)\)/i);
      if (!match) return null;
      const numbers = match[1].split(",").map((entry) => Number.parseFloat(entry.trim()));
      if (numbers.length !== 4 || numbers.some((entry) => !Number.isFinite(entry))) return null;
      return { value: numbers, normalized: numbers.join(", ") };
    }
    if (type === "number") {
      if (/^-?\d+(?:\.\d+)?$/.test(trimmed)) {
        return { value: Number.parseFloat(trimmed), normalized: trimmed };
      }
      return { value: trimmed, normalized: trimmed };
    }
    if (["dimension", "shadow", "border", "transition", "strokeStyle", "gradient", "typography"].includes(type)) {
      return { value: trimmed, normalized: trimmed };
    }
    return { value: trimmed, normalized: trimmed };
  }
  if (Array.isArray(rawValue)) {
    if (type === "fontFamily" && rawValue.every((entry) => typeof entry === "string")) {
      return { value: rawValue, normalized: rawValue.join(", ") };
    }
    if (type === "cubicBezier" && rawValue.length === 4 && rawValue.every((entry) => typeof entry === "number")) {
      return { value: rawValue, normalized: rawValue.join(", ") };
    }
    return null;
  }
  if (typeof rawValue === "number") {
    if (type === "fontWeight" || type === "number" || type === "duration") {
      return { value: rawValue, normalized: String(rawValue) };
    }
  }
  return null;
}

function extractVarReference(rawValue: unknown): { name: string; fallback?: string } | null {
  if (typeof rawValue !== "string") return null;
  const value = rawValue.trim();
  const match = value.match(/^var\(\s*(--[A-Za-z0-9_-]+)\s*(?:,\s*([^)]+))?\)$/);
  if (!match) return null;
  return { name: match[1], fallback: match[2]?.trim() };
}

function extractBraceReference(rawValue: unknown): string | null {
  if (typeof rawValue !== "string") return null;
  const match = rawValue.trim().match(/^\{([A-Za-z0-9][A-Za-z0-9_.-]*)\}$/);
  return match ? match[1] : null;
}

function markOverrideFromDeclaration(
  declaration: RawDeclaration,
  overrides: OverrideRecord[],
  themeTokens: Map<string, RawTokenDefinition>,
): void {
  const { property, value, selector, location } = declaration;
  if (property.startsWith("--")) {
    const intended = themeTokens.get(property);
    const isInline = declaration.origin === "inline-style";
    const reason = isInline
      ? `Inline style overrides intended token ${property}; keep out of the canonical theme.`
      : intended
        ? `Intended token ${property} is redefined outside theme definitions at ${selector}.`
        : `Custom property ${property} is declared outside intended theme definitions at ${selector}.`;
    overrides.push({
      kind: isInline ? "inline-style" : "custom-property-override",
      property,
      value,
      normalizedColor: normalizeColor(value) ?? undefined,
      selector,
      location,
      reason,
    });
    return;
  }
  if (!COLOR_PROPERTIES.has(property)) return;
  const colors = value.match(COLOR_VALUE_RE) ?? [];
  for (const color of colors) {
    const normalized = normalizeColor(color);
    if (!normalized) continue;
    overrides.push({
      kind: declaration.origin === "inline-style" ? "inline-style" : "literal-color",
      property,
      value,
      normalizedColor: normalized,
      selector,
      location,
      reason:
        declaration.origin === "inline-style"
          ? "Literal colour in an inline style bypasses the intended token layer."
          : `Literal colour in a non-theme rule at ${selector} bypasses the intended token layer.`,
    });
  }
}

export function extractSources(inputs: string[], options: ExtractionOptions = {}): ExtractionResult {
  if (!Array.isArray(inputs) || inputs.length === 0) {
    throw new SourceExtractionError("No source paths provided.");
  }
  const files = collectSourcePaths(inputs);
  const sink: CssSink = {
    declarations: [],
    observedStates: new Map(),
    observedBreakpoints: [],
  };
  const definitions: RawTokenDefinition[] = [];
  const overrides: OverrideRecord[] = [];
  const parsedCss = new Set<string>();
  let order = 0;
  const nextOrder = () => {
    order += 1;
    return order;
  };

  for (const file of files) {
    const extension = extname(file).toLowerCase();
    if (extension === ".json") {
      parseJsonSource(file, definitions, overrides, nextOrder);
      continue;
    }
    if (extension === ".html" || extension === ".htm") {
      parseHtmlSource(file, sink, parsedCss, files);
      continue;
    }
    if (parsedCss.has(file)) continue;
    parsedCss.add(file);
    const css = readTextFile(file, "source");
    parseCssBlock(css, file, 1, [], sink);
  }

  const themeDefs = new Map<string, Map<string, RawTokenDefinition>>();
  const alternateThemes = new Map<string, Array<{ name: string; value: string; location: SourceLocation }>>();

  // JSON definitions are always intended default-theme tokens.
  for (const definition of definitions) {
    const theme = definition.theme || "default";
    const map = themeDefs.get(theme) ?? new Map<string, RawTokenDefinition>();
    map.set(definition.key, definition);
    themeDefs.set(theme, map);
  }

  for (const declaration of sink.declarations) {
    if (declaration.property.startsWith("--")) {
      const theme = isThemeRule(declaration.selector, declaration.atContext);
      if (theme) {
        const map = themeDefs.get(theme.theme) ?? new Map<string, RawTokenDefinition>();
        const existing = map.get(declaration.property);
        if (existing) {
          const previous = typeof existing.rawValue === "string" ? existing.rawValue : String(existing.rawValue);
          const normalizedPrevious = normalizeColor(previous) ?? previous;
          const normalizedNext = normalizeColor(declaration.value) ?? declaration.value;
          if (normalizedPrevious !== normalizedNext) {
            overrides.push({
              kind: "cascade-redefinition",
              property: declaration.property,
              value: declaration.value,
              normalizedColor: normalizeColor(declaration.value) ?? undefined,
              selector: declaration.selector,
              location: declaration.location,
              reason: `Later theme definition replaces "${previous}" within theme ${theme.theme}; resolved to the later value.`,
            });
          }
        }
        map.set(declaration.property, {
          key: declaration.property,
          name: declaration.property,
          cssName: declaration.property,
          rawValue: declaration.value,
          theme: theme.theme,
          location: declaration.location,
          order: nextOrder(),
        });
        themeDefs.set(theme.theme, map);
      }
    }
  }

  const defaultThemeMap = themeDefs.get("default") ?? new Map<string, RawTokenDefinition>();
  const contractTheme =
    defaultThemeMap.size > 0 ? "default" : ([...themeDefs.keys()].find((theme) => theme !== "theme") ?? "default");
  const contractRaw = themeDefs.get(contractTheme);
  if (!contractRaw || contractRaw.size === 0) {
    throw new SourceExtractionError(
      `No intended theme or token definitions found in ${files.join(", ")}; capture :root/:host tokens or token JSON.`,
    );
  }

  // Build the theme index and map intended tokens for override classification.
  const themeSummary: SourceExtractionReport["themes"] = {};
  for (const [theme, map] of themeDefs.entries()) {
    const list = [...map.values()]
      .sort((a, b) => a.order - b.order)
      .map((definition) => ({
        name: definition.name,
        value: typeof definition.rawValue === "string" ? definition.rawValue : JSON.stringify(definition.rawValue),
        location: definition.location,
      }));
    themeSummary[theme] = { count: list.length, definitions: list };
    if (theme !== contractTheme) alternateThemes.set(theme, list);
  }

  for (const declaration of sink.declarations) {
    if (isThemeRule(declaration.selector, declaration.atContext)) continue;
    markOverrideFromDeclaration(declaration, overrides, contractRaw);
  }

  const gaps: string[] = [];
  const fatalGaps: string[] = [];
  const addGap = (message: string, fatal = true) => {
    gaps.push(message);
    if (fatal) fatalGaps.push(message);
  };
  const tokens: ExtractedToken[] = [];
  const explicitRoleTokens = new Set<ExtractedToken>();
  const existingPaths = new Set<string>();
  const pendingAliases: Array<{
    token: ExtractedToken;
    raw: unknown;
    location: SourceLocation;
    definition: RawTokenDefinition;
    provisionalType: string;
  }> = [];

  for (const definition of [...contractRaw.values()].sort((a, b) => a.order - b.order)) {
    const inferred =
      inferTypeFromRaw(definition.rawValue, definition.name, definition.typeHint, definition.categoryHint) ?? "";
    const aliasRef = extractVarReference(definition.rawValue);
    const braceRef = extractBraceReference(definition.rawValue);
    if (aliasRef || braceRef || inferred === "") {
      if (!aliasRef && !braceRef && inferred === "") {
        addGap(
          `${definition.location.file}:${definition.location.line}: token "${definition.name}" has an unrecognized value type; skipped.`,
        );
        continue;
      }
      const provisionalType =
        inferred && (TOKEN_TYPES as readonly string[]).includes(inferred) ? inferred : "typography";
      const categoryHint = definition.categoryHint ?? definition.theme;
      const basePath = contractPathForToken(definition.name, definition.cssName, provisionalType, categoryHint);
      const path = uniquePath(basePath, existingPaths);
      existingPaths.add(path);
      const token: ExtractedToken = {
        path,
        name: definition.name,
        cssName: definition.cssName,
        type: provisionalType,
        role: definition.roleHint?.trim() ?? "",
        value: undefined,
        normalizedValue: "",
        originalValue:
          typeof definition.rawValue === "string" ? definition.rawValue : JSON.stringify(definition.rawValue),
        theme: contractTheme,
        location: definition.location,
        ...(definition.escapeHatch !== undefined ? { escapeHatch: definition.escapeHatch } : {}),
      };
      tokens.push(token);
      if (definition.roleHint?.trim()) explicitRoleTokens.add(token);
      pendingAliases.push({
        token,
        raw: definition.rawValue,
        location: definition.location,
        definition,
        provisionalType,
      });
      continue;
    }
    const normalized = normalizeTokenValue(inferred, definition.rawValue, definition.name);
    if (!normalized) {
      addGap(
        `${definition.location.file}:${definition.location.line}: token "${definition.name}" value "${String(definition.rawValue)}" does not match type ${inferred}; skipped.`,
      );
      continue;
    }
    const basePath = contractPathForToken(definition.name, definition.cssName, inferred, definition.categoryHint);
    const path = uniquePath(basePath, existingPaths);
    existingPaths.add(path);
    const token: ExtractedToken = {
      path,
      name: definition.name,
      cssName: definition.cssName,
      type: inferred,
      role: inferRole(inferred, definition.name, definition.roleHint),
      value: normalized.value,
      normalizedValue: normalized.normalized,
      originalValue:
        typeof definition.rawValue === "string" ? definition.rawValue : JSON.stringify(definition.rawValue),
      theme: contractTheme,
      location: definition.location,
      ...(definition.escapeHatch !== undefined ? { escapeHatch: definition.escapeHatch } : {}),
    };
    if (definition.roleHint?.trim()) explicitRoleTokens.add(token);
    tokens.push(token);
  }

  const byCssName = new Map<string, ExtractedToken>();
  const byPath = new Map<string, ExtractedToken>();
  for (const token of tokens) {
    if (token.cssName) byCssName.set(token.cssName, token);
    byPath.set(token.path, token);
  }

  const resolveAliasToken = (token: ExtractedToken, depth = 0, visited = new Set<string>()): boolean => {
    if (depth > 12 || visited.has(token.path)) return false;
    const entry = pendingAliases.find((item) => item.token === token);
    if (!entry) return true;
    visited.add(token.path);
    const varRef = extractVarReference(entry.raw);
    const braceRef = extractBraceReference(entry.raw);
    let target: ExtractedToken | undefined;
    if (varRef) {
      target = byCssName.get(varRef.name);
      if (!target) {
        const fallback = varRef.fallback;
        if (fallback) {
          const type = inferTypeFromRaw(fallback, token.name) ?? token.type;
          const normalized = normalizeTokenValue(type, fallback, token.name);
          if (normalized) {
            token.type = type;
            token.value = normalized.value;
            token.normalizedValue = normalized.normalized;
            token.role = inferRole(type, token.name, token.role);
            return true;
          }
        }
        return false;
      }
    } else if (braceRef) {
      target = byPath.get(braceRef);
      if (!target) return false;
    } else {
      return false;
    }
    if (target === token) return false;
    if (target.value === undefined && !resolveAliasToken(target, depth + 1, visited)) return false;
    if (target.type && target.type !== "typography" && target.type !== token.type && token.type !== "typography") {
      // Keep the target type for aliases; the validator requires matching types.
    }
    token.type = target.type;
    token.value = `{${target.path}}`;
    token.normalizedValue = `{${target.path}}`;
    token.aliasOf = target.path;
    token.role = inferRole(target.type, token.name, token.role);
    return true;
  };

  const unresolvedTokens = new Set<ExtractedToken>();
  for (const pending of pendingAliases) {
    if (!resolveAliasToken(pending.token)) {
      addGap(
        `${pending.location.file}:${pending.location.line}: token "${pending.token.name}" references an unresolved value "${String(pending.raw)}"; not invented.`,
      );
      unresolvedTokens.add(pending.token);
    }
  }
  for (let index = tokens.length - 1; index >= 0; index--) {
    if (unresolvedTokens.has(tokens[index])) tokens.splice(index, 1);
  }

  // Recompute alias paths from their resolved type so a CSS alias such as
  // `--button-bg: var(--color-primary)` lands in `color.*`, not `other.*`.
  const renames = new Map<string, string>();
  for (const pending of pendingAliases) {
    const { token } = pending;
    if (unresolvedTokens.has(token) || token.type === pending.provisionalType) continue;
    existingPaths.delete(token.path);
    const basePath = contractPathForToken(token.name, token.cssName, token.type, pending.definition.categoryHint);
    const nextPath = uniquePath(basePath, existingPaths);
    existingPaths.add(nextPath);
    if (nextPath !== token.path) renames.set(token.path, nextPath);
  }
  if (renames.size > 0) {
    const remap = (path: string) => renames.get(path) ?? path;
    for (const token of tokens) {
      token.path = remap(token.path);
      if (token.aliasOf) token.aliasOf = remap(token.aliasOf);
      if (typeof token.value === "string" && token.value.startsWith("{") && token.value.endsWith("}")) {
        const next = `{${remap(token.value.slice(1, -1))}}`;
        token.value = next;
        token.normalizedValue = next;
      }
    }
  }
  byPath.clear();
  for (const token of tokens) byPath.set(token.path, token);

  // Omit translucent colors (alpha < 1) from the opaque-only contract; record them in the report and gaps.
  const omittedColors: OmittedColor[] = [];
  const translucent = new Set<ExtractedToken>();
  for (const token of tokens) {
    if (token.type !== "color") continue;
    const resolved = resolveColorValue(token, byPath);
    if (!resolved) continue;
    const color = parseColorToRgba(resolved);
    if (!color || color.a >= 0.9995) continue;
    translucent.add(token);
  }
  if (translucent.size > 0) {
    for (const token of tokens) {
      if (!translucent.has(token)) continue;
      const resolved = resolveColorValue(token, byPath) ?? String(token.value);
      const color = parseColorToRgba(resolved);
      const alpha = color?.a ?? 1;
      const normalized = color ? rgbaToHex(color) : token.normalizedValue;
      omittedColors.push({
        token: token.path,
        name: token.name,
        ...(token.cssName ? { cssName: token.cssName } : {}),
        value: String(token.value),
        normalized,
        originalValue: token.originalValue,
        alpha,
        role: token.role,
        location: token.location,
        reason:
          "Translucent color is recorded here and in gaps; omitted from contract tokens and contrast pairs so validation stays opaque-only.",
      });
      addGap(
        `${token.location.file}:${token.location.line}: translucent color token "${token.path}" (${token.originalValue}; normalized ${normalized}, alpha ${alpha.toFixed(2)}) omitted from contract tokens and contrast pairs; recorded in omittedColors.`,
        false,
      );
    }
    for (let index = tokens.length - 1; index >= 0; index--) {
      if (translucent.has(tokens[index])) tokens.splice(index, 1);
    }
    for (const omitted of omittedColors) existingPaths.delete(omitted.token);
    byPath.clear();
    for (const token of tokens) byPath.set(token.path, token);
  }

  // Roles: primary and typography requirements from the canonical contract.
  const colorTokens = tokens.filter((token) => token.type === "color");
  if (colorTokens.length === 0) {
    throw new SourceExtractionError("No color tokens found in the intended theme; cannot assign a primary role.");
  }
  if (options.primary) {
    const wanted = options.primary.trim().toLowerCase();
    const match = tokens.find(
      (token) =>
        token.type === "color" &&
        (token.path.toLowerCase() === wanted ||
          token.name.toLowerCase() === wanted ||
          token.cssName?.toLowerCase() === wanted ||
          token.cssName?.toLowerCase() === `--${wanted}`),
    );
    if (!match) {
      throw new SourceExtractionError(`Primary token "${options.primary}" was not found in the extracted theme.`);
    }
    for (const token of tokens) {
      if (token.role === "primary" && token !== match)
        token.role =
          inferColorRole(token.name) === "primary"
            ? `color-${sanitizeSlug(token.name)}-alt`
            : inferColorRole(token.name);
    }
    match.role = "primary";
  } else {
    const primaries = tokens.filter((token) => token.type === "color" && token.role === "primary");
    if (primaries.length === 0) {
      throw new SourceExtractionError(
        'No color token with a primary role was found; name one "primary" or pass --primary <token-name-or-path>.',
      );
    }
    for (const extra of primaries.slice(1)) extra.role = `color-${sanitizeSlug(extra.name)}-alt`;
  }
  const primaryToken = tokens.find((token) => token.role === "primary");
  if (primaryToken?.type !== "color") {
    throw new SourceExtractionError("Primary role must resolve to a color token.");
  }
  const fontTokens = tokens.filter((token) => token.type === "fontFamily");
  if (fontTokens.length === 0) {
    throw new SourceExtractionError(
      "No fontFamily token found in the intended theme; capture font-family declarations or token JSON before writing the contract.",
    );
  }
  for (const token of fontTokens) {
    if (!explicitRoleTokens.has(token)) token.role = inferFontRole(token.name);
  }

  // Near-duplicate colour dedupe (OKLab distance) for literal colour tokens.
  const tolerance = options.colorDelta ?? 0.02;
  const roleRank = (role: string): number => {
    const normalized = role.toLowerCase();
    if (normalized === "primary") return 0;
    if (normalized === "surface" || normalized === "background") return 1;
    if (normalized === "text" || normalized === "text-muted") return 2;
    if (normalized === "border") return 3;
    if (normalized === "focus") return 4;
    if (normalized === "on-primary") return 5;
    return 6;
  };
  const colorOrder = [...colorTokens]
    .filter((token) => typeof token.value === "string" && !token.value.startsWith("{"))
    .sort((a, b) => {
      const rankDiff = roleRank(a.role) - roleRank(b.role);
      if (rankDiff !== 0) return rankDiff;
      return a.path.localeCompare(b.path);
    });
  const duplicateColors: DuplicateColorGroup[] = [];
  const foldedMap = new Map<string, string>();
  for (const token of colorOrder) {
    const rgba = parseColorToRgba(String(token.value));
    if (!rgba) continue;
    let group = duplicateColors.find((candidate) => {
      const canonicalRgba = parseColorToRgba(candidate.canonical.value);
      if (!canonicalRgba) return false;
      if (Math.abs(canonicalRgba.a - rgba.a) > 0.02) return false;
      return colorDistance(canonicalRgba, rgba) <= tolerance;
    });
    if (!group) {
      group = {
        canonical: {
          token: token.path,
          value: String(token.value),
          normalized: token.normalizedValue,
          location: token.location,
        },
        folded: [],
        maxDelta: 0,
        tolerance,
      };
      duplicateColors.push(group);
    } else {
      const canonicalRgba = parseColorToRgba(group.canonical.value) as Rgba;
      const delta = colorDistance(canonicalRgba, rgba);
      group.folded.push({
        token: token.path,
        value: String(token.value),
        normalized: token.normalizedValue,
        delta,
        location: token.location,
      });
      group.maxDelta = Math.max(group.maxDelta, delta);
      token.foldedInto = group.canonical.token;
      token.value = `{${group.canonical.token}}`;
      token.normalizedValue = `{${group.canonical.token}}`;
      token.aliasOf = group.canonical.token;
      token.description = `Near-duplicate colour folded into {${group.canonical.token}} (OKLab delta ${delta.toFixed(4)}).`;
      foldedMap.set(token.path, group.canonical.token);
    }
  }

  for (let index = duplicateColors.length - 1; index >= 0; index--) {
    if (duplicateColors[index].folded.length === 0) duplicateColors.splice(index, 1);
  }

  // Re-point any aliases that targeted a folded token to the canonical token.
  for (const token of tokens) {
    if (typeof token.value === "string" && token.value.startsWith("{") && token.value.endsWith("}")) {
      const target = token.value.slice(1, -1);
      const canonical = foldedMap.get(target);
      if (canonical && canonical !== token.path) {
        token.value = `{${canonical}}`;
        token.normalizedValue = `{${canonical}}`;
        token.aliasOf = canonical;
      }
    }
  }

  // States observation map.
  const states: Record<string, StateObservation> = {};
  const stateKeys = [...STATE_PATTERNS.map((entry) => entry.key), "breakpoint"];
  const uniqueLocations = (locations: SourceLocation[]) => {
    const seen = new Set<string>();
    return locations.filter((location) => {
      const key = `${location.file}:${location.line}:${location.selector ?? ""}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };
  for (const key of stateKeys) {
    let evidence: SourceLocation[] = [];
    if (key === "breakpoint") {
      evidence = uniqueLocations(sink.observedBreakpoints.map((entry) => entry.location));
    } else {
      evidence = uniqueLocations(sink.observedStates.get(key) ?? []);
    }
    states[key] =
      evidence.length > 0
        ? {
            status: "OBSERVED",
            evidence,
            reason: `Observed ${key} evidence in captured source; per-component values not present in evidence remain UNKNOWN.`,
          }
        : {
            status: "UNKNOWN",
            evidence: [],
            reason: `No ${key} rule observed in captured source; mark ${key} values UNKNOWN rather than inventing them.`,
          };
  }
  const observedBreakpoints = [...new Set(sink.observedBreakpoints.map((entry) => entry.query))];

  // Contrast pairs from role/name heuristics.
  interface ContrastPair {
    name: string;
    foreground: string;
    background: string;
    kind: "text" | "ui";
  }
  const tokensForBasis = tokens.filter((token) => token.type === "color");
  const leafOf = (token: ExtractedToken) => token.path.split(".").pop()?.toLowerCase() ?? "";
  const matches = (token: ExtractedToken, candidates: string[]) => {
    const role = token.role.toLowerCase();
    const leaf = leafOf(token);
    const name = token.name.toLowerCase();
    return candidates.some(
      (candidate) =>
        role === candidate ||
        leaf === candidate ||
        name === candidate ||
        name === `--${candidate}` ||
        name === `color-${candidate}`,
    );
  };
  const findColor = (candidates: string[]) => tokensForBasis.find((token) => matches(token, candidates));
  const surface = findColor(["surface", "background", "bg", "surface-base"]);
  const text = findColor(["text", "foreground", "fg", "text-primary", "body-text"]);
  const muted = findColor(["text-muted", "muted", "muted-foreground", "muted-text"]);
  const onPrimary = findColor(["on-primary", "primary-foreground", "primary-fg"]);
  const focus = findColor(["focus", "ring", "focus-ring"]);
  const border = findColor(["border"]);
  const contrastPairs: ContrastPair[] = [];
  const contrastFailures: ContrastFailure[] = [];
  const addPair = (
    name: string,
    foregroundToken: ExtractedToken | undefined,
    backgroundToken: ExtractedToken | undefined,
    kind: "text" | "ui",
  ) => {
    if (!foregroundToken || !backgroundToken) return;
    if (foregroundToken.path === backgroundToken.path) return;
    const foreground = `{${foregroundToken.path}}`;
    const background = `{${backgroundToken.path}}`;
    if (
      contrastPairs.some((pair) => pair.foreground === foreground && pair.background === background) ||
      contrastFailures.some((pair) => pair.foreground === foreground && pair.background === background)
    ) {
      return;
    }
    const fgValue = resolveColorValue(foregroundToken, byPath);
    const bgValue = resolveColorValue(backgroundToken, byPath);
    const ratio = fgValue && bgValue ? contrastRatio(fgValue, bgValue) : null;
    const required = kind === "text" ? 4.5 : 3;
    if (ratio !== null && ratio >= required) {
      contrastPairs.push({ name, foreground, background, kind });
      return;
    }
    contrastFailures.push({
      name,
      foreground,
      background,
      kind,
      ratio,
      required,
      reason:
        ratio === null
          ? "Contrast could not be measured from opaque resolved colours; excluded from the contract."
          : `Measures ${ratio.toFixed(2)}:1, below the ${required}:1 minimum; excluded from the contract and recorded for remediation.`,
    });
  };
  addPair("body text on surface", text, surface, "text");
  addPair("muted text on surface", muted, surface, "text");
  addPair("primary action text on primary", onPrimary, primaryToken, "text");
  addPair("focus ring on surface", focus, surface, "ui");
  addPair("border on surface", border, surface, "ui");
  if (contrastPairs.length === 0) {
    throw new SourceExtractionError(
      "No observable text/background colour role pair was found; cannot write a contrast-valid contract without inventing roles.",
    );
  }
  const contrastSummary = contrastPairs
    .map((pair) => {
      const fgToken = byPath.get(pair.foreground.slice(1, -1));
      const bgToken = byPath.get(pair.background.slice(1, -1));
      const fgValue = fgToken ? resolveColorValue(fgToken, byPath) : null;
      const bgValue = bgToken ? resolveColorValue(bgToken, byPath) : null;
      const ratio = fgValue && bgValue ? contrastRatio(fgValue, bgValue) : null;
      return `${pair.name} (${ratio !== null ? `${ratio.toFixed(2)}:1` : "NOT RUN"})`;
    })
    .join(", ");
  const contrastFailureSummary = contrastFailures
    .map(
      (failure) =>
        `${failure.name} (${failure.ratio !== null ? `${failure.ratio.toFixed(2)}:1` : "NOT RUN"}, ${failure.reason})`,
    )
    .join("; ");

  const sourceList = files.join(", ");
  const unknownStates = stateKeys.filter((key) => states[key].status === "UNKNOWN");
  const observedStates = stateKeys.filter((key) => states[key].status === "OBSERVED");
  const stateEvidenceText =
    unknownStates.length > 0 ? `Unobserved states marked UNKNOWN: ${unknownStates.join(", ")}.` : "";
  const observedText = observedStates.length > 0 ? `Observed in captured source: ${observedStates.join(", ")}.` : "";
  const tokensRefs = tokens.map((token) => `{${token.path}}`).join(", ");
  const typographyRefs = tokens
    .filter((token) => token.type === "fontFamily" || /^typography/.test(token.path))
    .map((token) => `{${token.path}}`)
    .join(", ");
  const foldedCount = duplicateColors.reduce((sum, group) => sum + group.folded.length, 0);
  const modeNote =
    alternateThemes.size > 0
      ? `Additional intended theme definitions captured separately: ${[...alternateThemes.keys()].join(", ")}.`
      : "No separate alternate theme definitions were captured.";
  const bodyFont = fontTokens.find((token) => token.role === "typography-body") ?? fontTokens[0];

  const sections = CANONICAL_SECTIONS.map((id) => {
    let body = "";
    if (id === "rationale") {
      body = `Read-only extraction from ${sourceList} separates intended theme definitions from shipped overrides, folds near-duplicate colours to one canonical value, and marks unobserved hover, focus, breakpoint, and state values UNKNOWN instead of inventing them. Confirm inferred roles before adoption; the primary action colour is {${primaryToken.path}} and body typography starts at {${bodyFont.path}}.`;
    } else if (id === "tokens") {
      body = `Every extracted token is listed here for traceability: ${tokensRefs}. Values are normalised from the source (colours as uppercase hex, exact or near-duplicate colours aliased to their canonical token); overrides are recorded in the extraction report and never promoted silently.`;
    } else if (id === "typography") {
      body = `Typography tokens extracted from the source: ${typographyRefs || `{${bodyFont.path}}`}. Weights, sizes, and responsive type steps not observed in the captured evidence remain UNKNOWN and must not be guessed.`;
    } else if (id === "components") {
      body = `No component bindings are invented during extraction. Bind observed component rules in uikit after confirming roles; ${foldedCount} near-duplicate colour definition(s) were folded into canonical tokens rather than duplicated.`;
    } else if (id === "accessibility") {
      body = `Contrast pairs measured by the contract validator from extracted roles: ${contrastSummary}.${contrastFailures.length > 0 ? ` FAIL - below-threshold candidate pairs were excluded from the contract and must be fixed before adoption: ${contrastFailureSummary}.` : ""} Unobserved hover, focus, and breakpoint values stay UNKNOWN. Required review views remain 1440, 390, 320, 768, 1280, and 1920 CSS px with WCAG 2.2 AA, targets of at least 24x24 CSS px (44-48 preferred), and p75 LCP <=2.5s, INP <=200ms, CLS <=0.1.`;
    } else if (id === "governance") {
      body = `Intended theme definitions win over shipped overrides; overrides stay in the extraction report until a named revision adopts them. Fail loudly when a declared source cannot be read. Skip repo-wide UI initialisation for fixed-canvas graphics or decks unless brand matching is explicitly requested. Roles inferred from token names are unverified until a human confirms them; ${modeNote}`;
    } else if (id === "evidence") {
      body = `Sources: ${sourceList}. Intended tokens: ${tokens.length}; shipped overrides: ${overrides.length}; colour duplicate groups: ${duplicateColors.length} (folded ${foldedCount}). ${stateEvidenceText} ${observedText} Validate with scripts/design-contract.ts validate and record PASS / FAIL / NOT RUN / N/A plus evidence labels.`;
    }
    return { id, title: SECTION_TITLES[id], body: normalizeWhitespace(body) };
  });

  const contractTokens: Record<string, unknown> = {};
  for (const token of tokens) {
    const segments = token.path.split(".");
    let node = contractTokens;
    for (let index = 0; index < segments.length - 1; index++) {
      const segment = segments[index];
      if (!node[segment] || typeof node[segment] !== "object") node[segment] = {};
      node = node[segment] as Record<string, unknown>;
    }
    const leaf: Record<string, unknown> = {
      $type: token.type,
      $value: token.value,
      role: token.role,
    };
    if (token.description) leaf.$description = token.description;
    if (token.escapeHatch !== undefined) leaf.escapeHatch = token.escapeHatch;
    node[segments[segments.length - 1]] = leaf;
  }

  const contract: Record<string, unknown> = {
    schema: CONTRACT_SCHEMA,
    name: options.name ?? "Extracted Design Contract",
    version: "1.0.0",
    updated: options.date ?? new Date().toISOString().slice(0, 10),
    rationale: `Extracted read-only from captured source with intended theme definitions separated from shipped overrides, near-duplicate colours folded to canonical tokens, and unobserved states marked UNKNOWN. Primary action colour: {${primaryToken.path}}; body type: {${bodyFont.path}}.`,
    sections,
    tokens: contractTokens,
    contrastPairs,
  };

  const validation = validateDesignContract(contract);
  const report: SourceExtractionReport = {
    ok: validation.ok && fatalGaps.length === 0,
    sources: files,
    contractTheme,
    themes: themeSummary,
    tokens,
    omittedColors,
    overrides,
    duplicateColors,
    states,
    observedBreakpoints,
    contrastFailures,
    gaps,
    contractValidation: validation,
  };

  if (!validation.ok) {
    throw new ContractValidationError(
      `Extracted contract failed validation (${validation.summary.errors} error(s)): ${validation.issues
        .filter((issue) => issue.severity === "error")
        .slice(0, 4)
        .map((issue) => `${issue.code} at ${issue.path}`)
        .join("; ")}`,
      report,
      contract,
    );
  }
  return { report, contract };
}

export class ContractValidationError extends SourceExtractionError {
  report: SourceExtractionReport;
  contract: Record<string, unknown>;
  constructor(message: string, report: SourceExtractionReport, contract: Record<string, unknown>) {
    super(message);
    this.name = "ContractValidationError";
    this.report = report;
    this.contract = contract;
  }
}

function resolveColorValue(token: ExtractedToken, byPath: Map<string, ExtractedToken>, depth = 0): string | null {
  if (depth > 8) return null;
  if (typeof token.value === "string" && token.value.startsWith("{") && token.value.endsWith("}")) {
    const target = byPath.get(token.value.slice(1, -1));
    return target ? resolveColorValue(target, byPath, depth + 1) : null;
  }
  return typeof token.value === "string" ? token.value : null;
}

const USAGE = `Usage:
  bun source-extract.ts extract <source...> [options]

Sources:
  Local .css files, .html/.htm snapshots (inline styles and local stylesheets only),
  DTCG-style .json token trees, or saved CSS-variable extractor JSON output.

Options:
  --contract <file>       Write the validated canonical design contract JSON
  --report <file>         Write the extraction report JSON (intended tokens, overrides, colours, states)
  --name <name>           Contract name (default: Extracted Design Contract)
  --date <YYYY-MM-DD>     Contract updated date (default: today)
  --color-delta <number>  OKLab distance tolerance for near-duplicate colours (default: 0.02)
  --primary <token>       Token name or path to assign the single primary role
  --json                  Print a machine-readable summary
  -h, --help              Show this help

The extractor is offline and read-only: it never fetches remote content and fails loudly on
missing, unreadable, or unparseable sources. Unobserved hover, focus, breakpoint, and state
values are marked UNKNOWN.`;

function cli(): void {
  const parseCli = () => {
    try {
      return parseArgs({
        args: process.argv.slice(2),
        options: {
          contract: { type: "string" },
          report: { type: "string" },
          name: { type: "string" },
          date: { type: "string" },
          "color-delta": { type: "string" },
          primary: { type: "string" },
          json: { type: "boolean", default: false },
          help: { type: "boolean", short: "h", default: false },
        },
        allowPositionals: true,
      });
    } catch (error) {
      console.error(`source-extract: ${(error as Error).message}`);
      console.error(USAGE);
      process.exit(2);
    }
  };
  const { values, positionals } = parseCli();
  if (values.help) {
    console.log(USAGE);
    return;
  }
  const sources = positionals[0] === "extract" ? positionals.slice(1) : positionals;
  if (sources.length === 0) {
    console.error("source-extract: provide at least one source path.");
    console.error(USAGE);
    process.exit(2);
  }
  const colorDelta = values["color-delta"] !== undefined ? Number.parseFloat(values["color-delta"]) : undefined;
  if (colorDelta !== undefined && !Number.isFinite(colorDelta)) {
    console.error("source-extract: --color-delta must be a finite number.");
    process.exit(2);
  }
  if (values.date && !/^\d{4}-\d{2}-\d{2}$/.test(values.date)) {
    console.error("source-extract: --date must use YYYY-MM-DD.");
    process.exit(2);
  }
  try {
    const result = extractSources(sources, {
      name: values.name,
      date: values.date,
      colorDelta,
      primary: values.primary,
    });
    if (values.contract) {
      mkdirSync(dirname(resolve(values.contract)), { recursive: true });
      writeFileSync(resolve(values.contract), `${JSON.stringify(result.contract, null, 2)}\n`, "utf8");
    }
    if (values.report) {
      mkdirSync(dirname(resolve(values.report)), { recursive: true });
      writeFileSync(resolve(values.report), `${JSON.stringify(result.report, null, 2)}\n`, "utf8");
    }
    const { report } = result;
    if (values.json) {
      console.log(
        JSON.stringify(
          {
            ok: report.ok,
            sources: report.sources,
            contractTheme: report.contractTheme,
            tokenCount: report.tokens.length,
            omittedColorCount: report.omittedColors.length,
            overrideCount: report.overrides.length,
            duplicateColorGroups: report.duplicateColors,
            states: report.states,
            observedBreakpoints: report.observedBreakpoints,
            contrastFailures: report.contrastFailures,
            gaps: report.gaps,
            contractValidation: {
              ok: report.contractValidation.ok,
              tokens: report.contractValidation.tokens,
              sections: report.contractValidation.sections,
              summary: report.contractValidation.summary,
            },
            contractPath: values.contract ? resolve(values.contract) : null,
            reportPath: values.report ? resolve(values.report) : null,
          },
          null,
          2,
        ),
      );
    } else {
      console.log(`Source extraction: ${report.ok ? "PASS" : "FAIL"}`);
      console.log(`Sources: ${report.sources.join(", ")}`);
      console.log(
        `Intended tokens: ${report.tokens.length} (theme ${report.contractTheme}); shipped overrides: ${report.overrides.length}`,
      );
      console.log(
        `Duplicate colour groups: ${report.duplicateColors.length} (folded ${report.duplicateColors.reduce((sum, group) => sum + group.folded.length, 0)})`,
      );
      console.log(
        `States: ${Object.entries(report.states)
          .map(([key, state]) => `${key} ${state.status}`)
          .join(", ")}`,
      );
      console.log(
        `Contract validation: ${report.contractValidation.ok ? "PASS" : "FAIL"} (errors ${report.contractValidation.summary.errors}, warnings ${report.contractValidation.summary.warnings})`,
      );
      if (values.contract) console.log(`Contract: ${resolve(values.contract)}`);
      if (values.report) console.log(`Report: ${resolve(values.report)}`);
      if (report.gaps.length > 0) {
        console.log("Gaps:");
        for (const gap of report.gaps) console.log(`- ${gap}`);
      }
    }
    if (!report.ok) process.exit(1);
  } catch (error) {
    if (error instanceof Error) {
      console.error(`source-extract: ${error.message}`);
    } else {
      console.error(`source-extract: ${String(error)}`);
    }
    process.exit(1);
  }
}

if (import.meta.main) cli();
