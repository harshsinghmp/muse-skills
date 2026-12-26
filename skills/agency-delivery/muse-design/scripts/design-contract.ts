#!/usr/bin/env bun

/**
 * design-contract.ts — offline validator, diff, and exporter for persistent design contracts.
 *
 * Commands:
 *   bun design-contract.ts validate <contract.json> [--json]
 *   bun design-contract.ts diff <before.json> <after.json> [--json]
 *   bun design-contract.ts export <contract.json> --format tailwind|dtcg [--out <file>]
 *
 * Uses only local Node/Bun APIs. Makes no network requests and calls no external binaries.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { parseArgs } from "node:util";

export const CONTRACT_SCHEMA = "muse-design-contract/1";

export const CANONICAL_SECTIONS = [
  "rationale",
  "tokens",
  "typography",
  "components",
  "accessibility",
  "governance",
  "evidence",
] as const;

export const TOKEN_TYPES = [
  "color",
  "dimension",
  "fontFamily",
  "fontWeight",
  "number",
  "shadow",
  "duration",
  "cubicBezier",
  "strokeStyle",
  "border",
  "gradient",
  "typography",
  "transition",
] as const;

const ROOT_KEYS = [
  "schema",
  "name",
  "version",
  "updated",
  "rationale",
  "sections",
  "tokens",
  "contrastPairs",
  "components",
];

const PROSE_TYPOS: Record<string, string> = {
  contrat: "contract",
  typograpy: "typography",
  acessibility: "accessibility",
  accessibilty: "accessibility",
  governace: "governance",
  evidance: "evidence",
  componant: "component",
  componet: "component",
  esacpe: "escape",
  seperate: "separate",
  recieve: "receive",
  occured: "occurred",
  definately: "definitely",
  recomend: "recommend",
  enviroment: "environment",
  raidus: "radius",
  colorr: "color",
  primry: "primary",
  spacng: "spacing",
};

export type IssueSeverity = "error" | "warning";

export interface ContractIssue {
  code: string;
  severity: IssueSeverity;
  path: string;
  message: string;
  suggestion?: string;
}

export interface ContrastMeasurement {
  name: string;
  foreground: string;
  background: string;
  kind: string;
  required: number;
  ratio: number | null;
  status: "PASS" | "FAIL" | "NOT RUN";
}

export interface ValidationReport {
  ok: boolean;
  schema: string | null;
  tokens: number;
  sections: string[];
  primaryRole: string | null;
  typographyRoles: string[];
  contrast: ContrastMeasurement[];
  issues: ContractIssue[];
  summary: { errors: number; warnings: number };
}

export interface DiffItem {
  type: string;
  path: string;
  message: string;
  before?: unknown;
  after?: unknown;
}

export interface DiffReport {
  ok: boolean;
  regressions: DiffItem[];
  changes: DiffItem[];
  additions: DiffItem[];
  before: ValidationReport;
  after: ValidationReport;
}

interface TokenRecord {
  path: string;
  type: string;
  value: unknown;
  role: string;
  description?: string;
  escapeHatch?: unknown;
  raw: Record<string, unknown>;
}

interface Rgb {
  r: number;
  g: number;
  b: number;
}

const EXACT_REF_RE = /^\{([A-Za-z0-9][A-Za-z0-9_.-]*)\}$/;
const ANY_REF_RE = /\{([A-Za-z0-9][A-Za-z0-9_.-]*)\}/g;
const DIMENSION_RE =
  /^(?:0|-?(?:\d+|\d*\.\d+)(?:px|rem|em|%|vw|vh|vmin|vmax|dvw|dvh|svh|lvh|cqw|cqh|ch|ex|pt|cm|mm|in)|(?:calc|clamp|min|max|var)\(.+\))$/i;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function editDistance(left: string, right: string): number {
  const a = left.toLowerCase();
  const b = right.toLowerCase();
  const rows = a.length + 1;
  const cols = b.length + 1;
  const matrix: number[][] = Array.from({ length: rows }, () => Array.from({ length: cols }, () => 0));
  for (let i = 0; i < rows; i++) matrix[i][0] = i;
  for (let j = 0; j < cols; j++) matrix[0][j] = j;
  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(matrix[i - 1][j] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j - 1] + cost);
    }
  }
  return matrix[a.length][b.length];
}

function closestMatch(value: string, candidates: Iterable<string>, maxDistance = 2): string | null {
  let best: string | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const candidate of candidates) {
    const distance = editDistance(value, candidate);
    const allowance = Math.max(maxDistance, Math.floor(candidate.length / 3));
    if (distance <= allowance && distance < bestDistance) {
      best = candidate;
      bestDistance = distance;
    }
  }
  return best;
}

function tokenReferences(text: string): string[] {
  return [...text.matchAll(ANY_REF_RE)].map((match) => match[1]);
}

function exactReference(value: unknown): string | null {
  if (typeof value !== "string") return null;
  return value.match(EXACT_REF_RE)?.[1] ?? null;
}

function parseColor(raw: string): Rgb | null {
  const value = raw.trim().toLowerCase();
  if (!value || value === "transparent" || value === "inherit" || value === "currentcolor") return null;
  const varMatch = value.match(/^var\(\s*--[^,]+,\s*(.+)\)$/);
  if (varMatch) return parseColor(varMatch[1]);

  const hex = value.match(/^#([0-9a-f]{3,8})$/);
  if (hex) {
    const h = hex[1];
    const parseAlpha = (alpha: string) => parseInt(alpha.length === 1 ? alpha + alpha : alpha, 16) / 255;
    if (h.length === 3) {
      return { r: parseInt(h[0] + h[0], 16), g: parseInt(h[1] + h[1], 16), b: parseInt(h[2] + h[2], 16) };
    }
    if (h.length === 4) {
      if (parseAlpha(h[3]) < 1) return null;
      return { r: parseInt(h[0] + h[0], 16), g: parseInt(h[1] + h[1], 16), b: parseInt(h[2] + h[2], 16) };
    }
    if (h.length === 6) {
      return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
    }
    if (h.length === 8) {
      if (parseAlpha(h.slice(6, 8)) < 1) return null;
      return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
    }
  }

  const rgb = value.match(/^rgba?\(([^)]+)\)$/);
  if (rgb) {
    const parts = rgb[1].split(/[\s,/]+/).filter(Boolean);
    if (parts.length < 3) return null;
    const channel = (part: string) => (part.endsWith("%") ? (parseFloat(part) / 100) * 255 : parseFloat(part));
    const r = channel(parts[0]);
    const g = channel(parts[1]);
    const b = channel(parts[2]);
    const alpha =
      parts[3] === undefined ? 1 : parts[3].endsWith("%") ? parseFloat(parts[3]) / 100 : parseFloat(parts[3]);
    if ([r, g, b, alpha].some((n) => Number.isNaN(n)) || alpha < 1) return null;
    return { r, g, b };
  }

  const hsl = value.match(/^hsla?\(([^)]+)\)$/);
  if (hsl) {
    const parts = hsl[1].split(/[\s,/]+/).filter(Boolean);
    if (parts.length < 3) return null;
    const h = ((parseFloat(parts[0]) % 360) + 360) % 360;
    const s = parseFloat(parts[1]) / 100;
    const l = parseFloat(parts[2]) / 100;
    const alpha =
      parts[3] === undefined ? 1 : parts[3].endsWith("%") ? parseFloat(parts[3]) / 100 : parseFloat(parts[3]);
    if ([h, s, l, alpha].some((n) => Number.isNaN(n)) || alpha < 1) return null;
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
    const l = parts[0].endsWith("%") ? parseFloat(parts[0]) / 100 : parseFloat(parts[0]);
    const c = parts[1].endsWith("%") ? (parseFloat(parts[1]) / 100) * 0.4 : parseFloat(parts[1]);
    const h = parseFloat(parts[2]);
    const alpha =
      parts[3] === undefined ? 1 : parts[3].endsWith("%") ? parseFloat(parts[3]) / 100 : parseFloat(parts[3]);
    if ([l, c, h, alpha].some((n) => Number.isNaN(n)) || alpha < 1) return null;
    const rad = (h * Math.PI) / 180;
    const a = c * Math.cos(rad);
    const b = c * Math.sin(rad);
    const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
    const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
    const s_ = l - 0.0894841775 * a - 1.291485548 * b;
    const l3 = l_ ** 3;
    const m3 = m_ ** 3;
    const s3 = s_ ** 3;
    const linear = [
      4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3,
      -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3,
      -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3,
    ];
    const gamma = linear.map((channel) => {
      const clamped = Math.min(1, Math.max(0, channel));
      return clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * clamped ** (1 / 2.4) - 0.055;
    });
    return { r: gamma[0] * 255, g: gamma[1] * 255, b: gamma[2] * 255 };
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

function collectTokens(tokensNode: unknown, issues: ContractIssue[]): Map<string, TokenRecord> {
  const tokens = new Map<string, TokenRecord>();
  if (!isRecord(tokensNode)) {
    issues.push({
      code: "MISSING_TOKENS",
      severity: "error",
      path: "tokens",
      message: "Contract must declare a tokens object with at least one typed token.",
    });
    return tokens;
  }

  const walk = (node: Record<string, unknown>, prefix: string[]) => {
    for (const [key, value] of Object.entries(node)) {
      if (key.startsWith("$")) continue;
      const path = [...prefix, key].join(".");
      if (!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(key)) {
        issues.push({
          code: "INVALID_TOKEN_NAME",
          severity: "error",
          path: `tokens.${path}`,
          message: `Token name "${key}" must use letters, digits, hyphens, or underscores.`,
        });
        continue;
      }
      if (isRecord(value) && Object.hasOwn(value, "$value")) {
        tokens.set(path, extractToken(path, value, issues));
      } else if (isRecord(value)) {
        const children = Object.keys(value).filter((child) => !child.startsWith("$"));
        if (children.length === 0) {
          issues.push({
            code: "EMPTY_TOKEN_GROUP",
            severity: "warning",
            path: `tokens.${path}`,
            message: `Token group "${path}" contains no tokens.`,
          });
        } else {
          walk(value, [...prefix, key]);
        }
      } else {
        issues.push({
          code: "INVALID_TOKEN_GROUP",
          severity: "error",
          path: `tokens.${path}`,
          message: `Token group "${path}" must be an object or a token leaf with $value and $type.`,
        });
      }
    }
  };

  walk(tokensNode, []);
  if (tokens.size === 0) {
    issues.push({
      code: "MISSING_TOKENS",
      severity: "error",
      path: "tokens",
      message: "Contract must declare at least one typed token.",
    });
  }
  return tokens;
}

function extractToken(path: string, raw: Record<string, unknown>, issues: ContractIssue[]): TokenRecord {
  const type = typeof raw.$type === "string" ? raw.$type.trim() : "";
  const role = typeof raw.role === "string" ? raw.role.trim() : "";
  const description = typeof raw.$description === "string" ? raw.$description.trim() : undefined;
  const value = raw.$value;
  const fieldPath = `tokens.${path}`;

  if (!type) {
    issues.push({
      code: "MISSING_TOKEN_TYPE",
      severity: "error",
      path: fieldPath,
      message: `Token "${path}" requires a $type.`,
    });
  } else if (!(TOKEN_TYPES as readonly string[]).includes(type)) {
    const suggestion = closestMatch(type, TOKEN_TYPES, 2);
    issues.push({
      code: suggestion ? "TYPO" : "INVALID_TOKEN_TYPE",
      severity: "error",
      path: fieldPath,
      message: suggestion
        ? `Token "${path}" uses unknown $type "${type}"; possible typo for "${suggestion}".`
        : `Token "${path}" uses unsupported $type "${type}".`,
      ...(suggestion ? { suggestion } : {}),
    });
  }

  if (!role) {
    issues.push({
      code: "MISSING_TOKEN_ROLE",
      severity: "error",
      path: fieldPath,
      message: `Token "${path}" requires a non-empty role.`,
    });
  }

  if (value === undefined) {
    issues.push({
      code: "MISSING_TOKEN_VALUE",
      severity: "error",
      path: fieldPath,
      message: `Token "${path}" requires a $value.`,
    });
  } else {
    validateTokenValue(path, type, value, fieldPath, issues);
  }

  if (Object.hasOwn(raw, "escapeHatch")) {
    const escapeHatch = raw.escapeHatch;
    if (!isRecord(escapeHatch) || !isNonEmptyString(escapeHatch.role) || !isNonEmptyString(escapeHatch.reason)) {
      issues.push({
        code: "INVALID_ESCAPE_HATCH",
        severity: "error",
        path: fieldPath,
        message: `Token "${path}" escapeHatch must declare both a non-empty role and reason.`,
      });
    }
  }

  return { path, type, value, role, description, escapeHatch: raw.escapeHatch, raw };
}

function validateTokenValue(
  path: string,
  type: string,
  value: unknown,
  fieldPath: string,
  issues: ContractIssue[],
): void {
  if (exactReference(value)) return;
  const invalid = (expected: string) =>
    issues.push({
      code: "INVALID_TOKEN_VALUE",
      severity: "error",
      path: fieldPath,
      message: `Token "${path}" of type "${type}" must have ${expected}.`,
    });

  switch (type) {
    case "color":
      if (typeof value !== "string" || !parseColor(value)) {
        invalid("a valid color (hex, rgb, hsl, or oklch) or alias");
      }
      break;
    case "dimension":
      if (typeof value !== "string" || !DIMENSION_RE.test(value.trim())) {
        invalid("a CSS dimension, fluid expression, 0, or alias");
      }
      break;
    case "fontFamily":
      if (
        !(
          isNonEmptyString(value) ||
          (Array.isArray(value) && value.length > 0 && value.every((item) => isNonEmptyString(item)))
        )
      ) {
        invalid("a font-family string, non-empty string array, or alias");
      }
      break;
    case "fontWeight":
      if (
        !(
          (typeof value === "number" && Number.isFinite(value) && value >= 1 && value <= 1000) ||
          (typeof value === "string" &&
            (/^\d+$/.test(value) || ["normal", "bold", "lighter", "bolder"].includes(value.toLowerCase())))
        )
      ) {
        invalid("a numeric weight, keyword, or alias");
      }
      break;
    case "number":
      if (
        !(typeof value === "number" && Number.isFinite(value)) &&
        !(typeof value === "string" && value.trim() !== "")
      ) {
        invalid("a finite number or alias");
      }
      break;
    case "shadow":
      if (!(isNonEmptyString(value) || Array.isArray(value) || isRecord(value))) {
        invalid("a shadow string, array, object, or alias");
      }
      break;
    case "duration":
      if (
        !(
          (typeof value === "number" && Number.isFinite(value) && value >= 0) ||
          (typeof value === "string" && /^\d+(?:\.\d+)?m?s$/i.test(value.trim()))
        )
      ) {
        invalid("a duration in ms/s or alias");
      }
      break;
    case "cubicBezier":
      if (
        !(
          Array.isArray(value) &&
          value.length === 4 &&
          value.every((item) => typeof item === "number" && Number.isFinite(item))
        )
      ) {
        invalid("a four-number cubic-bezier array or alias");
      }
      break;
    default:
      if (value === null || value === undefined) invalid("a non-null value or alias");
      break;
  }
}

function resolveTokenValue(
  path: string,
  tokens: Map<string, TokenRecord>,
  chain: string[] = [],
): { value?: unknown; missing?: string; cycle?: boolean } {
  const token = tokens.get(path);
  if (!token) return { missing: path };
  if (chain.includes(path)) return { cycle: true };
  const alias = exactReference(token.value);
  if (!alias) return { value: token.value };
  return resolveTokenValue(alias, tokens, [...chain, path]);
}

function validateSections(
  raw: unknown,
  issues: ContractIssue[],
): { ids: string[]; bodies: Array<{ id: string; text: string }> } {
  const ids: string[] = [];
  const bodies: Array<{ id: string; text: string }> = [];
  if (!Array.isArray(raw)) {
    issues.push({
      code: "MISSING_SECTIONS",
      severity: "error",
      path: "sections",
      message: "Contract must declare sections in canonical order.",
    });
    return { ids, bodies };
  }

  const typoFor = new Set<string>();
  raw.forEach((item, index) => {
    const path = `sections[${index}]`;
    if (!isRecord(item)) {
      issues.push({
        code: "INVALID_SECTION",
        severity: "error",
        path,
        message: "Each section must be an object with id, title, and body.",
      });
      return;
    }
    const rawId = typeof item.id === "string" ? item.id.trim().toLowerCase() : "";
    if (!rawId) {
      issues.push({
        code: "INVALID_SECTION",
        severity: "error",
        path,
        message: "Each section requires a non-empty id.",
      });
      return;
    }
    if (!(CANONICAL_SECTIONS as readonly string[]).includes(rawId)) {
      const suggestion = closestMatch(rawId, CANONICAL_SECTIONS, 2);
      if (suggestion) {
        typoFor.add(suggestion);
        issues.push({
          code: "TYPO",
          severity: "error",
          path,
          message: `Unknown section id "${rawId}"; possible typo for "${suggestion}".`,
          suggestion,
        });
      } else {
        issues.push({
          code: "UNKNOWN_SECTION",
          severity: "error",
          path,
          message: `Unknown section id "${rawId}". Canonical sections: ${CANONICAL_SECTIONS.join(", ")}.`,
        });
      }
      return;
    }
    if (ids.includes(rawId)) {
      issues.push({
        code: "DUPLICATE_SECTION",
        severity: "error",
        path,
        message: `Section "${rawId}" appears more than once.`,
      });
      return;
    }
    ids.push(rawId);
    if (!isNonEmptyString(item.title)) {
      issues.push({
        code: "MISSING_SECTION_TITLE",
        severity: "error",
        path: `${path}.title`,
        message: `Section "${rawId}" requires a non-empty title.`,
      });
    }
    if (!isNonEmptyString(item.body)) {
      issues.push({
        code: "MISSING_SECTION_BODY",
        severity: "error",
        path: `${path}.body`,
        message: `Section "${rawId}" requires a non-empty body.`,
      });
    } else {
      bodies.push({ id: rawId, text: item.body });
    }
  });

  for (const canonical of CANONICAL_SECTIONS) {
    if (!ids.includes(canonical) && !typoFor.has(canonical)) {
      issues.push({
        code: "MISSING_SECTION",
        severity: "error",
        path: "sections",
        message: `Missing canonical section "${canonical}".`,
      });
    }
  }

  const expectedOrder = CANONICAL_SECTIONS.filter((id) => ids.includes(id));
  if (ids.length > 1 && ids.join("|") !== expectedOrder.join("|")) {
    issues.push({
      code: "SECTION_ORDER",
      severity: "error",
      path: "sections",
      message: `Sections must follow canonical order: ${CANONICAL_SECTIONS.join(" -> ")}. Found: ${ids.join(" -> ")}.`,
    });
  }

  return { ids, bodies };
}

function checkReferencesInText(
  text: string,
  path: string,
  tokens: Map<string, TokenRecord>,
  issues: ContractIssue[],
  used: Set<string>,
): void {
  for (const ref of tokenReferences(text)) {
    if (tokens.has(ref)) {
      used.add(ref);
      continue;
    }
    const suggestion = closestMatch(ref, tokens.keys(), 2);
    issues.push({
      code: "BROKEN_TOKEN_REFERENCE",
      severity: "error",
      path,
      message: suggestion
        ? `Broken token reference "{${ref}}"; possible typo for "{${suggestion}}".`
        : `Broken token reference "{${ref}}" does not resolve to a declared token.`,
      ...(suggestion ? { suggestion } : {}),
    });
  }
}

function validateContrastPairs(
  raw: unknown,
  tokens: Map<string, TokenRecord>,
  issues: ContractIssue[],
  used: Set<string>,
): ContrastMeasurement[] {
  const measurements: ContrastMeasurement[] = [];
  if (!Array.isArray(raw) || raw.length === 0) {
    issues.push({
      code: "MISSING_CONTRAST_PAIRS",
      severity: "error",
      path: "contrastPairs",
      message: "Contract must declare at least one contrastPairs entry.",
    });
    return measurements;
  }

  const seenNames = new Set<string>();
  raw.forEach((item, index) => {
    const path = `contrastPairs[${index}]`;
    if (!isRecord(item)) {
      issues.push({
        code: "INVALID_CONTRAST_PAIR",
        severity: "error",
        path,
        message: "Contrast pair must be an object with foreground, background, and kind.",
      });
      return;
    }
    const name = isNonEmptyString(item.name) ? item.name.trim() : `contrast pair ${index + 1}`;
    if (seenNames.has(name)) {
      issues.push({
        code: "DUPLICATE_CONTRAST_PAIR_NAME",
        severity: "error",
        path: `${path}.name`,
        message: `Contrast pair name "${name}" is duplicated; each contrast pair must have a unique name after trimming.`,
      });
    } else {
      seenNames.add(name);
    }
    const rawKind = isNonEmptyString(item.kind) ? item.kind.trim() : "text";
    const normalizedKind = rawKind.toLowerCase();
    const thresholds: Record<string, number> = { text: 4.5, largetext: 3, ui: 3, graphic: 3 };
    const threshold = thresholds[normalizedKind];
    if (threshold === undefined) {
      const kinds = ["text", "largeText", "ui", "graphic"];
      const suggestion = closestMatch(rawKind, kinds, 2);
      issues.push({
        code: suggestion ? "TYPO" : "INVALID_CONTRAST_KIND",
        severity: "error",
        path: `${path}.kind`,
        message: suggestion
          ? `Unknown contrast kind "${rawKind}"; possible typo for "${suggestion}".`
          : `Unknown contrast kind "${rawKind}". Use text, largeText, ui, or graphic.`,
        ...(suggestion ? { suggestion } : {}),
      });
    }
    const required = threshold ?? 4.5;
    const foregroundRef = exactReference(item.foreground);
    const backgroundRef = exactReference(item.background);
    let foregroundValue: unknown;
    let backgroundValue: unknown;

    for (const [side, ref] of [
      ["foreground", foregroundRef],
      ["background", backgroundRef],
    ] as const) {
      if (!ref) {
        issues.push({
          code: "INLINE_VALUE",
          severity: "error",
          path: `${path}.${side}`,
          message: `Contrast pair "${name}" ${side} must reference a named token instead of an inline value.`,
        });
        continue;
      }
      if (!tokens.has(ref)) {
        const suggestion = closestMatch(ref, tokens.keys(), 2);
        issues.push({
          code: "BROKEN_TOKEN_REFERENCE",
          severity: "error",
          path: `${path}.${side}`,
          message: suggestion
            ? `Broken token reference "{${ref}}"; possible typo for "{${suggestion}}".`
            : `Broken token reference "{${ref}}" does not resolve to a declared token.`,
          ...(suggestion ? { suggestion } : {}),
        });
        continue;
      }
      used.add(ref);
      const resolved = resolveTokenValue(ref, tokens);
      if (resolved.cycle) {
        issues.push({
          code: "TOKEN_ALIAS_CYCLE",
          severity: "error",
          path: `${path}.${side}`,
          message: `Token "{${ref}}" participates in a circular alias.`,
        });
      } else if (side === "foreground") {
        foregroundValue = resolved.value;
      } else {
        backgroundValue = resolved.value;
      }
    }

    let ratio: number | null = null;
    let status: ContrastMeasurement["status"] = "NOT RUN";
    if (typeof foregroundValue === "string" && typeof backgroundValue === "string") {
      ratio = contrastRatio(foregroundValue, backgroundValue);
      if (ratio === null) {
        issues.push({
          code: "INVALID_CONTRAST_COLOR",
          severity: "error",
          path,
          message: `Contrast pair "${name}" could not resolve to measurable opaque colors (${foregroundValue} on ${backgroundValue}).`,
        });
        status = "FAIL";
      } else {
        status = ratio >= required ? "PASS" : "FAIL";
        if (status === "FAIL") {
          issues.push({
            code: "CONTRAST_FAILURE",
            severity: "error",
            path,
            message: `Contrast pair "${name}" measures ${ratio}:1, below the ${required}:1 minimum for ${rawKind}.`,
          });
        }
      }
    } else if (foregroundRef && backgroundRef) {
      issues.push({
        code: "INVALID_CONTRAST_COLOR",
        severity: "error",
        path,
        message: `Contrast pair "${name}" must resolve through color tokens.`,
      });
      status = "FAIL";
    }

    measurements.push({
      name,
      foreground: typeof item.foreground === "string" ? item.foreground : "",
      background: typeof item.background === "string" ? item.background : "",
      kind: rawKind,
      required,
      ratio,
      status,
    });
  });

  return measurements;
}

function validateComponents(
  raw: unknown,
  tokens: Map<string, TokenRecord>,
  issues: ContractIssue[],
  used: Set<string>,
): void {
  if (raw === undefined) return;
  if (!isRecord(raw)) {
    issues.push({
      code: "INVALID_COMPONENTS",
      severity: "error",
      path: "components",
      message: "components must be an object keyed by component name.",
    });
    return;
  }

  const walk = (node: unknown, path: string) => {
    if (typeof node === "string") {
      const ref = exactReference(node);
      if (!ref) {
        issues.push({
          code: "INLINE_VALUE",
          severity: "error",
          path,
          message: `Inline value "${node}" is forbidden; declare a named token (with escapeHatch role and reason if outside scale) and reference it as {token.path}.`,
        });
        for (const embedded of tokenReferences(node))
          checkReferencesInText(`{${embedded}}`, path, tokens, issues, used);
        return;
      }
      if (!tokens.has(ref)) {
        const suggestion = closestMatch(ref, tokens.keys(), 2);
        issues.push({
          code: "BROKEN_TOKEN_REFERENCE",
          severity: "error",
          path,
          message: suggestion
            ? `Broken token reference "{${ref}}"; possible typo for "{${suggestion}}".`
            : `Broken token reference "{${ref}}" does not resolve to a declared token.`,
          ...(suggestion ? { suggestion } : {}),
        });
      } else {
        used.add(ref);
      }
      return;
    }
    if (Array.isArray(node)) {
      node.forEach((entry, index) => {
        walk(entry, `${path}[${index}]`);
      });
      return;
    }
    if (isRecord(node)) {
      for (const [key, value] of Object.entries(node)) {
        if (key.startsWith("$")) continue;
        walk(value, `${path}.${key}`);
      }
      return;
    }
    issues.push({
      code: "INLINE_VALUE",
      severity: "error",
      path,
      message: "Component bindings must be named-token references; inline primitives are forbidden.",
    });
  };

  for (const [component, value] of Object.entries(raw)) {
    if (!isRecord(value)) {
      issues.push({
        code: "INVALID_COMPONENT",
        severity: "error",
        path: `components.${component}`,
        message: "Each component must be an object of token bindings.",
      });
      continue;
    }
    walk(value, `components.${component}`);
  }
}

function scanProseTypos(text: string, path: string, issues: ContractIssue[]): void {
  for (const [typo, correction] of Object.entries(PROSE_TYPOS)) {
    const pattern = new RegExp(`\\b${typo}\\b`, "i");
    if (pattern.test(text)) {
      issues.push({
        code: "PROSE_TYPO",
        severity: "error",
        path,
        message: `Possible typo "${typo}"; did you mean "${correction}"?`,
        suggestion: correction,
      });
    }
  }
}

export function validateDesignContract(contract: unknown): ValidationReport {
  const issues: ContractIssue[] = [];
  const add = (issue: ContractIssue) => issues.push(issue);
  const used = new Set<string>();
  let schema: string | null = null;
  let primaryRole: string | null = null;
  const typographyRoles: string[] = [];

  if (!isRecord(contract)) {
    add({
      code: "INVALID_CONTRACT",
      severity: "error",
      path: "$",
      message: "Design contract must be a JSON object.",
    });
    return finishReport(issues, {
      schema,
      tokens: 0,
      sections: [],
      primaryRole,
      typographyRoles,
      contrast: [],
    });
  }

  for (const key of Object.keys(contract)) {
    if (ROOT_KEYS.includes(key)) continue;
    const suggestion = closestMatch(key, ROOT_KEYS, 2);
    if (suggestion) {
      add({
        code: "TYPO",
        severity: "error",
        path: key,
        message: `Unknown top-level key "${key}"; possible typo for "${suggestion}".`,
        suggestion,
      });
    } else if (!key.startsWith("$")) {
      add({
        code: "UNKNOWN_ROOT_KEY",
        severity: "warning",
        path: key,
        message: `Unknown top-level key "${key}" is ignored by the validator.`,
      });
    }
  }

  if (typeof contract.schema === "string") {
    schema = contract.schema;
    if (!/^muse-design-contract\/\d+$/.test(schema)) {
      add({
        code: "INVALID_SCHEMA",
        severity: "error",
        path: "schema",
        message: `Unsupported schema "${schema}"; expected "${CONTRACT_SCHEMA}".`,
      });
    }
  } else {
    add({
      code: "MISSING_SCHEMA",
      severity: "warning",
      path: "schema",
      message: `Contract does not declare schema "${CONTRACT_SCHEMA}".`,
    });
  }

  if (!isNonEmptyString(contract.rationale)) {
    add({
      code: "MISSING_RATIONALE",
      severity: "error",
      path: "rationale",
      message: "Contract requires a non-empty rationale explaining the chosen direction.",
    });
  } else {
    scanProseTypos(contract.rationale, "rationale", issues);
  }

  const sections = validateSections(contract.sections, issues);
  for (const body of sections.bodies) scanProseTypos(body.text, `sections.${body.id}.body`, issues);

  const tokens = collectTokens(contract.tokens, issues);

  for (const token of tokens.values()) {
    const alias = exactReference(token.value);
    if (!alias) continue;
    if (!tokens.has(alias)) {
      const suggestion = closestMatch(alias, tokens.keys(), 2);
      add({
        code: "BROKEN_TOKEN_REFERENCE",
        severity: "error",
        path: `tokens.${token.path}`,
        message: suggestion
          ? `Broken token alias "{${alias}}"; possible typo for "{${suggestion}}".`
          : `Broken token alias "{${alias}}" does not resolve to a declared token.`,
        ...(suggestion ? { suggestion } : {}),
      });
      continue;
    }
    used.add(alias);
    const resolved = resolveTokenValue(token.path, tokens);
    if (resolved.cycle) {
      add({
        code: "TOKEN_ALIAS_CYCLE",
        severity: "error",
        path: `tokens.${token.path}`,
        message: `Token alias "{${alias}}" creates a circular reference.`,
      });
      continue;
    }
    const target = tokens.get(alias);
    if (target && token.type && target.type && token.type !== target.type) {
      add({
        code: "TOKEN_ALIAS_TYPE_MISMATCH",
        severity: "error",
        path: `tokens.${token.path}`,
        message: `Token "${token.path}" aliases "${alias}" of type "${target.type}" from type "${token.type}".`,
      });
    }
  }

  const primaryTokens = [...tokens.values()].filter((token) => token.role.toLowerCase() === "primary");
  if (primaryTokens.length === 0) {
    add({
      code: "MISSING_PRIMARY_ROLE",
      severity: "error",
      path: "tokens",
      message: 'Contract requires a color token with role "primary".',
    });
  } else {
    const primary = primaryTokens[0];
    primaryRole = primary.path;
    if (primaryTokens.length > 1) {
      add({
        code: "DUPLICATE_PRIMARY_ROLE",
        severity: "error",
        path: `tokens.${primary.path}`,
        message: `Exactly one token may carry role "primary"; found ${primaryTokens.map((token) => token.path).join(", ")}.`,
      });
    }
    if (primary.type !== "color") {
      add({
        code: "INVALID_PRIMARY_ROLE",
        severity: "error",
        path: `tokens.${primary.path}`,
        message: `Primary role must be assigned to a color token, not type "${primary.type}".`,
      });
    }
  }

  for (const token of tokens.values()) {
    if (
      /^typography/i.test(token.role) ||
      ["fontFamily", "fontSize", "fontWeight", "lineHeight"].includes(token.role)
    ) {
      typographyRoles.push(token.path);
    }
  }
  const hasFontFamily = [...tokens.values()].some((token) => token.type === "fontFamily" && token.role);
  if (!hasFontFamily || typographyRoles.length === 0) {
    add({
      code: "MISSING_TYPOGRAPHY_ROLE",
      severity: "error",
      path: "tokens",
      message: "Contract requires fontFamily tokens with typography roles (e.g. typography-display, typography-body).",
    });
  }

  for (const body of sections.bodies) {
    checkReferencesInText(body.text, `sections.${body.id}.body`, tokens, issues, used);
  }
  for (const token of tokens.values()) {
    if (typeof token.value === "string" && !exactReference(token.value)) {
      checkReferencesInText(token.value, `tokens.${token.path}`, tokens, issues, used);
    }
  }

  const contrast = validateContrastPairs(contract.contrastPairs, tokens, issues, used);
  if (contract.components !== undefined) {
    validateComponents(contract.components, tokens, issues, used);
  }

  for (const token of tokens.values()) {
    if (!used.has(token.path)) {
      add({
        code: "ORPHANED_TOKEN",
        severity: "error",
        path: `tokens.${token.path}`,
        message: `Token "${token.path}" is not referenced by any section, token alias, contrast pair, or component.`,
      });
    }
  }

  return finishReport(issues, {
    schema,
    tokens: tokens.size,
    sections: sections.ids,
    primaryRole,
    typographyRoles,
    contrast,
  });
}

function finishReport(
  rawIssues: ContractIssue[],
  data: Pick<ValidationReport, "schema" | "tokens" | "sections" | "primaryRole" | "typographyRoles" | "contrast">,
): ValidationReport {
  const seen = new Set<string>();
  const issues: ContractIssue[] = [];
  for (const issue of rawIssues) {
    const key = `${issue.code}|${issue.path}|${issue.message}`;
    if (seen.has(key)) continue;
    seen.add(key);
    issues.push(issue);
  }
  const errors = issues.filter((issue) => issue.severity === "error").length;
  const warnings = issues.filter((issue) => issue.severity === "warning").length;
  return {
    ok: errors === 0,
    ...data,
    issues,
    summary: { errors, warnings },
  };
}

export function validateDesignContractFile(filePath: string): ValidationReport {
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(filePath, "utf8"));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const issues: ContractIssue[] = [
      {
        code: "INVALID_JSON",
        severity: "error",
        path: filePath,
        message: `Unable to read design contract JSON: ${message}`,
      },
    ];
    return finishReport(issues, {
      schema: null,
      tokens: 0,
      sections: [],
      primaryRole: null,
      typographyRoles: [],
      contrast: [],
    });
  }
  return validateDesignContract(parsed);
}

function rawSections(contract: unknown): Array<{ id: string; title: string; body: string }> {
  if (!isRecord(contract) || !Array.isArray(contract.sections)) return [];
  return contract.sections
    .filter((item): item is Record<string, unknown> => isRecord(item))
    .filter((item) => typeof item.id === "string")
    .map((item) => ({
      id: String(item.id).trim().toLowerCase(),
      title: typeof item.title === "string" ? item.title : "",
      body: typeof item.body === "string" ? item.body : "",
    }));
}

function rawTokenMap(contract: unknown): Map<string, TokenRecord> {
  return collectTokens(isRecord(contract) ? contract.tokens : undefined, []);
}

function componentBindings(contract: unknown): Map<string, unknown> {
  const bindings = new Map<string, unknown>();
  if (!isRecord(contract) || !isRecord(contract.components)) return bindings;
  const walk = (node: unknown, path: string): void => {
    if (isRecord(node)) {
      for (const [key, value] of Object.entries(node)) {
        if (key.startsWith("$")) continue;
        walk(value, `${path}.${key}`);
      }
      return;
    }
    if (Array.isArray(node)) {
      node.forEach((value, index) => {
        walk(value, `${path}[${index}]`);
      });
      return;
    }
    bindings.set(path, node);
  };
  for (const [component, value] of Object.entries(contract.components)) {
    walk(value, `components.${component}`);
  }
  return bindings;
}

export function diffDesignContracts(before: unknown, after: unknown): DiffReport {
  const regressions: DiffItem[] = [];
  const changes: DiffItem[] = [];
  const additions: DiffItem[] = [];
  const beforeReport = validateDesignContract(before);
  const afterReport = validateDesignContract(after);
  const beforeTokens = rawTokenMap(before);
  const afterTokens = rawTokenMap(after);

  for (const [path, token] of beforeTokens) {
    const next = afterTokens.get(path);
    if (!next) {
      regressions.push({
        type: "TOKEN_REMOVED",
        path: `tokens.${path}`,
        message: `Token "${path}" was removed.`,
        before: token.raw,
      });
      continue;
    }
    if (token.type !== next.type) {
      regressions.push({
        type: "TOKEN_TYPE_CHANGED",
        path: `tokens.${path}`,
        message: `Token "${path}" changed type from "${token.type}" to "${next.type}".`,
        before: token.type,
        after: next.type,
      });
    }
    if (token.role !== next.role) {
      regressions.push({
        type: "TOKEN_ROLE_CHANGED",
        path: `tokens.${path}`,
        message: `Token "${path}" changed role from "${token.role}" to "${next.role}".`,
        before: token.role,
        after: next.role,
      });
    }
    if (JSON.stringify(token.value) !== JSON.stringify(next.value)) {
      changes.push({
        type: "TOKEN_VALUE_CHANGED",
        path: `tokens.${path}`,
        message: `Token "${path}" value changed.`,
        before: token.value,
        after: next.value,
      });
    }
    const beforeEscape = JSON.stringify(token.escapeHatch ?? null);
    const afterEscape = JSON.stringify(next.escapeHatch ?? null);
    if (beforeEscape !== afterEscape) {
      if (beforeEscape !== "null" && afterEscape === "null") {
        regressions.push({
          type: "ESCAPE_HATCH_REMOVED",
          path: `tokens.${path}`,
          message: `Token "${path}" lost its escapeHatch role/reason.`,
        });
      } else {
        changes.push({
          type: "ESCAPE_HATCH_CHANGED",
          path: `tokens.${path}`,
          message: `Token "${path}" escapeHatch metadata changed.`,
          before: token.escapeHatch,
          after: next.escapeHatch,
        });
      }
    }
  }
  for (const [path, token] of afterTokens) {
    if (!beforeTokens.has(path)) {
      additions.push({
        type: "TOKEN_ADDED",
        path: `tokens.${path}`,
        message: `Token "${path}" was added.`,
        after: token.value,
      });
    }
  }

  const beforeSections = rawSections(before);
  const afterSections = rawSections(after);
  const beforeSectionIds = beforeSections.map((section) => section.id);
  const afterSectionIds = afterSections.map((section) => section.id);
  const beforeSectionMap = new Map(beforeSections.map((section) => [section.id, section]));
  const afterSectionMap = new Map(afterSections.map((section) => [section.id, section]));
  for (const id of beforeSectionIds) {
    if (!afterSectionMap.has(id)) {
      regressions.push({
        type: "SECTION_REMOVED",
        path: `sections.${id}`,
        message: `Section "${id}" was removed.`,
      });
    } else {
      const prior = beforeSectionMap.get(id);
      const next = afterSectionMap.get(id);
      if (prior && next && (prior.title !== next.title || prior.body !== next.body)) {
        changes.push({
          type: "SECTION_CHANGED",
          path: `sections.${id}`,
          message: `Section "${id}" title or body changed.`,
          before: prior.body,
          after: next.body,
        });
      }
    }
  }
  for (const id of afterSectionIds) {
    if (!beforeSectionMap.has(id)) {
      additions.push({ type: "SECTION_ADDED", path: `sections.${id}`, message: `Section "${id}" was added.` });
    }
  }
  const beforeOrder = beforeSectionIds.filter((id) => afterSectionIds.includes(id));
  const afterOrder = afterSectionIds.filter((id) => beforeSectionIds.includes(id));
  if (beforeOrder.join("|") !== afterOrder.join("|")) {
    regressions.push({
      type: "SECTION_ORDER_CHANGED",
      path: "sections",
      message: `Section order changed from ${beforeOrder.join(" -> ")} to ${afterOrder.join(" -> ")}.`,
      before: beforeOrder,
      after: afterOrder,
    });
  }

  const indexContrastPairs = (measurements: ContrastMeasurement[]) => {
    const occurrences = new Map<string, number>();
    const indexed = new Map<string, { name: string; pair: ContrastMeasurement }>();
    for (const pair of measurements) {
      const occurrence = occurrences.get(pair.name) ?? 0;
      occurrences.set(pair.name, occurrence + 1);
      indexed.set(JSON.stringify([pair.name, occurrence]), { name: pair.name, pair });
    }
    return indexed;
  };
  const beforePairs = indexContrastPairs(beforeReport.contrast);
  const afterPairs = indexContrastPairs(afterReport.contrast);
  for (const [key, { name, pair }] of beforePairs) {
    const next = afterPairs.get(key)?.pair;
    if (!next) {
      regressions.push({
        type: "CONTRAST_PAIR_REMOVED",
        path: `contrastPairs.${name}`,
        message: `Contrast pair "${name}" was removed.`,
      });
      continue;
    }
    if (pair.ratio !== null && next.ratio !== null && next.ratio < pair.ratio - 0.001) {
      regressions.push({
        type: "CONTRAST_REGRESSION",
        path: `contrastPairs.${name}`,
        message: `Contrast ratio for "${name}" dropped from ${pair.ratio}:1 to ${next.ratio}:1.`,
        before: pair.ratio,
        after: next.ratio,
      });
    } else if (
      pair.foreground !== next.foreground ||
      pair.background !== next.background ||
      pair.kind !== next.kind ||
      pair.required !== next.required ||
      pair.ratio !== next.ratio
    ) {
      changes.push({
        type: "CONTRAST_CHANGED",
        path: `contrastPairs.${name}`,
        message: `Contrast pair "${name}" changed (${pair.ratio ?? "NOT RUN"}:1 to ${next.ratio ?? "NOT RUN"}:1).`,
        before: pair.ratio,
        after: next.ratio,
      });
    }
  }
  for (const [key, { name, pair }] of afterPairs) {
    if (!beforePairs.has(key)) {
      additions.push({
        type: "CONTRAST_PAIR_ADDED",
        path: `contrastPairs.${name}`,
        message: `Contrast pair "${name}" was added (${pair.ratio ?? "NOT RUN"}:1).`,
      });
    }
  }

  const beforeBindings = componentBindings(before);
  const afterBindings = componentBindings(after);
  for (const [path, value] of beforeBindings) {
    if (!afterBindings.has(path)) {
      regressions.push({
        type: "COMPONENT_FIELD_REMOVED",
        path,
        message: `Component binding "${path}" was removed.`,
        before: value,
      });
      continue;
    }
    const next = afterBindings.get(path);
    if (JSON.stringify(value) !== JSON.stringify(next)) {
      const priorRef = exactReference(value);
      const nextRef = exactReference(next);
      if (priorRef && !nextRef) {
        regressions.push({
          type: "INLINE_VALUE_REGRESSION",
          path,
          message: `Component binding "${path}" changed from token reference "{${priorRef}}" to an inline value.`,
          before: value,
          after: next,
        });
      } else {
        changes.push({
          type: "COMPONENT_CHANGED",
          path,
          message: `Component binding "${path}" changed.`,
          before: value,
          after: next,
        });
      }
    }
  }
  for (const [path, value] of afterBindings) {
    if (!beforeBindings.has(path)) {
      additions.push({
        type: "COMPONENT_FIELD_ADDED",
        path,
        message: `Component binding "${path}" was added.`,
        after: value,
      });
    }
  }

  const beforeErrors = new Set(
    beforeReport.issues
      .filter((issue) => issue.severity === "error")
      .map((issue) => `${issue.code}|${issue.path}|${issue.message}`),
  );
  const afterErrors = new Set(
    afterReport.issues
      .filter((issue) => issue.severity === "error")
      .map((issue) => `${issue.code}|${issue.path}|${issue.message}`),
  );
  for (const issue of afterReport.issues) {
    if (issue.severity !== "error") continue;
    const key = `${issue.code}|${issue.path}|${issue.message}`;
    if (!beforeErrors.has(key)) {
      regressions.push({
        type: "NEW_VALIDATION_ERROR",
        path: issue.path,
        message: `[${issue.code}] ${issue.message}`,
      });
    }
  }
  for (const issue of beforeReport.issues) {
    if (issue.severity !== "error") continue;
    const key = `${issue.code}|${issue.path}|${issue.message}`;
    if (!afterErrors.has(key)) {
      changes.push({
        type: "VALIDATION_ERROR_RESOLVED",
        path: issue.path,
        message: `[${issue.code}] resolved: ${issue.message}`,
      });
    }
  }

  return {
    ok: regressions.length === 0,
    regressions,
    changes,
    additions,
    before: beforeReport,
    after: afterReport,
  };
}

function formatCssValue(value: unknown): string {
  if (Array.isArray(value)) {
    if (value.every((item) => typeof item === "number")) return `cubic-bezier(${value.join(", ")})`;
    return value
      .map((item) => {
        const text = String(item);
        return /\s/.test(text) && !text.startsWith('"') && !text.startsWith("'") ? `"${text}"` : text;
      })
      .join(", ");
  }
  if (isRecord(value)) return JSON.stringify(value);
  return String(value);
}

function tailwindName(path: string, token: TokenRecord): string {
  const slug = (prefix: string) =>
    path
      .replace(new RegExp(`^${prefix}[.-]?`), "")
      .replace(/\./g, "-")
      .replace(/^-+/, "");
  if (token.type === "color") return `--color-${slug("color")}`;
  if (path.startsWith("typography.family.")) return `--font-${slug("typography.family")}`;
  if (token.type === "fontFamily") return `--font-${slug("font.family")}`;
  if (path.startsWith("typography.size.")) return `--text-${slug("typography.size")}`;
  if (token.role === "fontSize") return `--text-${slug("typography.size")}`;
  if (path.startsWith("typography.weight.")) return `--font-weight-${slug("typography.weight")}`;
  if (token.role === "fontWeight") return `--font-weight-${slug("typography.weight")}`;
  if (path.startsWith("typography.leading.")) return `--leading-${slug("typography.leading")}`;
  if (token.role === "lineHeight") return `--leading-${slug("typography.leading")}`;
  if (path.startsWith("space.")) return `--spacing-${slug("space")}`;
  if (path.startsWith("radius.")) return `--radius-${slug("radius")}`;
  if (path.startsWith("shadow.")) return `--shadow-${slug("shadow")}`;
  if (path.startsWith("size.")) return `--size-${slug("size")}`;
  if (path.startsWith("motion.duration")) return `--duration-${slug("motion.duration")}`;
  if (path.startsWith("motion.easing")) return `--ease-${slug("motion.easing")}`;
  if (token.type === "duration") return `--duration-${slug("motion")}`;
  if (token.type === "cubicBezier") return `--ease-${slug("motion")}`;
  if (token.type === "shadow") return `--shadow-${slug("shadow")}`;
  if (token.type === "fontWeight") return `--font-weight-${slug("typography")}`;
  if (token.type === "fontFamily") return `--font-${slug("typography")}`;
  return `--${token.type}-${slug("")}`.replace(/-+$/g, "");
}

export function toTailwindContract(contract: unknown): string {
  const report = validateDesignContract(contract);
  const tokens = rawTokenMap(contract);
  const lines = ["/* Generated offline from the persistent design contract. */", "@theme {"];
  for (const token of tokens.values()) {
    const resolved = resolveTokenValue(token.path, tokens);
    const value = resolved.value ?? token.value;
    lines.push(`  ${tailwindName(token.path, token)}: ${formatCssValue(value)};`);
  }
  lines.push("}");
  if (!report.ok) {
    lines.unshift(`/* WARNING: contract validation reported ${report.summary.errors} error(s). */`);
  }
  return `${lines.join("\n")}\n`;
}

function setNested(root: Record<string, unknown>, segments: string[], token: Record<string, unknown>): void {
  let cursor = root;
  segments.forEach((segment, index) => {
    if (index === segments.length - 1) {
      cursor[segment] = token;
      return;
    }
    if (!isRecord(cursor[segment])) cursor[segment] = {};
    cursor = cursor[segment] as Record<string, unknown>;
  });
}

export function toDtcgContract(contract: unknown): string {
  const tokens = rawTokenMap(contract);
  const out: Record<string, unknown> = {};
  const rationale = isRecord(contract) && typeof contract.rationale === "string" ? contract.rationale : "";
  const name = isRecord(contract) && typeof contract.name === "string" ? contract.name : "";
  out.$extensions = {
    "muse-design-contract": {
      schema: isRecord(contract) && typeof contract.schema === "string" ? contract.schema : CONTRACT_SCHEMA,
      ...(name ? { name } : {}),
      ...(rationale ? { rationale } : {}),
    },
  };
  for (const token of tokens.values()) {
    const entry: Record<string, unknown> = {
      $type: token.type,
      $value: token.value,
      $description: token.description || token.role,
    };
    const extension: Record<string, unknown> = { role: token.role };
    if (token.escapeHatch) extension.escapeHatch = token.escapeHatch;
    entry.$extensions = { "muse-design-contract": extension };
    setNested(out, token.path.split("."), entry);
  }
  return `${JSON.stringify(out, null, 2)}\n`;
}

export function exportDesignContract(contract: unknown, format: string): string {
  if (format === "tailwind") return toTailwindContract(contract);
  if (format === "dtcg") return toDtcgContract(contract);
  throw new Error(`Unsupported export format "${format}". Use tailwind or dtcg.`);
}

export function exportDesignContractFile(filePath: string, format: string, outPath?: string): string {
  const contract = JSON.parse(readFileSync(filePath, "utf8"));
  const output = exportDesignContract(contract, format);
  if (outPath) {
    const target = resolve(outPath);
    const directory = dirname(target);
    if (!existsSync(directory)) mkdirSync(directory, { recursive: true });
    writeFileSync(target, output, "utf8");
  }
  return output;
}

function printReport(report: ValidationReport, json: boolean): void {
  if (json) {
    console.log(JSON.stringify(report, null, 2));
    return;
  }
  const verdict = report.ok ? "PASS" : "FAIL";
  console.log(`Design contract: ${verdict}`);
  console.log(
    `  Tokens: ${report.tokens} | Sections: ${report.sections.length}/7 | Contrast pairs: ${report.contrast.length} | Errors: ${report.summary.errors} | Warnings: ${report.summary.warnings}`,
  );
  if (report.primaryRole) console.log(`  Primary role: ${report.primaryRole}`);
  if (report.typographyRoles.length > 0) console.log(`  Typography roles: ${report.typographyRoles.join(", ")}`);
  for (const pair of report.contrast) {
    const measured = pair.ratio === null ? "NOT RUN" : `${pair.ratio}:1`;
    console.log(`  [${pair.status}] ${pair.name}: ${measured} (minimum ${pair.required}:1)`);
  }
  for (const issue of report.issues) {
    const suggestion = issue.suggestion ? ` Suggestion: ${issue.suggestion}.` : "";
    console.log(`  ${issue.severity.toUpperCase()} [${issue.code}] ${issue.path}: ${issue.message}${suggestion}`);
  }
}

function printDiff(diff: DiffReport, json: boolean): void {
  if (json) {
    console.log(JSON.stringify(diff, null, 2));
    return;
  }
  console.log(`Design contract diff: ${diff.ok ? "PASS (no regressions)" : "FAIL (regressions found)"}`);
  for (const [label, items] of [
    ["Regressions", diff.regressions],
    ["Changes", diff.changes],
    ["Additions", diff.additions],
  ] as const) {
    console.log(`  ${label}: ${items.length}`);
    for (const item of items) console.log(`    - [${item.type}] ${item.path}: ${item.message}`);
  }
}

function usage(): string {
  return [
    "Usage:",
    "  bun design-contract.ts validate <contract.json> [--json]",
    "  bun design-contract.ts diff <before.json> <after.json> [--json]",
    "  bun design-contract.ts export <contract.json> --format tailwind|dtcg [--out <file>]",
  ].join("\n");
}

if (import.meta.main) {
  const { values, positionals } = parseArgs({
    args: process.argv.slice(2),
    allowPositionals: true,
    options: {
      json: { type: "boolean", default: false },
      format: { type: "string" },
      out: { type: "string" },
      help: { type: "boolean", short: "h", default: false },
    },
  });
  const first = positionals[0];
  if (values.help || !first) {
    console.log(usage());
    process.exit(values.help ? 0 : 1);
  }
  const command = ["validate", "check", "diff", "export"].includes(first) ? first : "validate";
  const args = command === first ? positionals.slice(1) : positionals;

  try {
    if (command === "validate" || command === "check") {
      const file = args[0];
      if (!file) {
        console.error(usage());
        process.exit(1);
      }
      const report = validateDesignContractFile(resolve(file));
      printReport(report, Boolean(values.json));
      process.exit(report.ok ? 0 : 1);
    }
    if (command === "diff") {
      const [beforePath, afterPath] = args;
      if (!beforePath || !afterPath) {
        console.error(usage());
        process.exit(1);
      }
      const before = JSON.parse(readFileSync(resolve(beforePath), "utf8"));
      const after = JSON.parse(readFileSync(resolve(afterPath), "utf8"));
      const diff = diffDesignContracts(before, after);
      printDiff(diff, Boolean(values.json));
      process.exit(diff.ok ? 0 : 1);
    }
    const file = args[0];
    if (!file) {
      console.error(usage());
      process.exit(1);
    }
    const positionalFormat = args[1] === "dtcg" || args[1] === "tailwind" ? args[1] : undefined;
    const format = values.format ?? positionalFormat ?? "tailwind";
    if (format !== "tailwind" && format !== "dtcg") {
      console.error(`Unsupported export format "${format}". Use tailwind or dtcg.`);
      process.exit(1);
    }
    const output = exportDesignContractFile(resolve(file), format, values.out);
    if (values.out) {
      console.log(`Exported ${format} tokens to ${resolve(values.out)}`);
    } else {
      process.stdout.write(output);
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}
