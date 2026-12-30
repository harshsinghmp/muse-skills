#!/usr/bin/env bun
/**
 * canvas-relay.ts: Dynamic Visual Artifact Streaming & Canvas Relay Engine
 *
 * Implements CNV-001 through CNV-004:
 *   - CNV-001: Live Component Preview Pipe (streaming responsive sandboxed HTML preview)
 *   - CNV-002: Dynamic OKLCH Palette Visualizer (contrast calculation, WCAG AAA validation, CSS tokens)
 *   - CNV-003: Interactive Mermaid Graph Exporter (syntax audit, syntax sanitization, HTML exporter)
 *   - CNV-004: Token-Gated Visual Sandbox Isolation (CSP fences, zero-credential DOM scrubbing)
 *
 * Usage:
 *   bun canvas-relay.ts --preview-component --input <component.html> [--viewport mobile|tablet|desktop] [--json]
 *   Viewports: mobile 390, tablet 1024, desktop 1440 (2027 reference), fluid 0 (100%)
 *   bun canvas-relay.ts --audit-palette --input <palette.json> [--json]
 *   bun canvas-relay.ts --export-mermaid --input <graph.mmd> [--output <file.html>] [--mermaid-runtime <local-runtime.js>] [--json]
 *   bun canvas-relay.ts --audit-sandbox --input <page.html> [--json]
 */

import { randomBytes } from "node:crypto";
import fs from "node:fs";
import { parseArgs } from "node:util";

// =========================================================================
// Interfaces & Types
// =========================================================================

export type ViewportMode =
  "mobile" | "tablet" | "compact" | "desktop" | "large" | "ultrawide" | "uhd" | "4k" | "5k" | "fluid";

export type ContrastLevel = "normal-text" | "large-text" | "non-text";

export interface ContrastPair {
  foreground: string;
  background: string;
  label?: string;
  theme?: "light" | "dark";
  level?: ContrastLevel;
}

export interface PreviewInput {
  componentCode: string;
  viewport?: ViewportMode;
  theme?: "light" | "dark" | "system";
  includeTailwind?: boolean;
}

export interface PreviewBundle {
  previewId: string;
  viewport: ViewportMode;
  viewportWidthPx: number;
  renderedHtml: string;
  cspPolicy: string;
  isSandboxed: boolean;
  includeTailwind: boolean;
  utilityCss: string;
  createdAt: string;
}

export interface OklchColorToken {
  name: string;
  oklchValue: string; // e.g. "oklch(0.65 0.24 260)"
  approximateHex?: string;
  role: "primary" | "secondary" | "accent" | "surface" | "text" | "muted";
}

export interface OklchPaletteConfig {
  paletteName: string;
  tokens: OklchColorToken[];
  pairs?: ContrastPair[];
}

export interface ColorAuditResult {
  tokenName: string;
  oklchValue: string;
  role: string;
}

export interface ContrastAuditResult {
  foreground: string;
  background: string;
  label: string;
  theme?: "light" | "dark";
  level: ContrastLevel;
  requiredRatio: number;
  ratio: number | null;
  status: "PASS" | "FAIL" | "NOT RUN";
  note?: string;
}

export interface OklchPaletteReport {
  paletteName: string;
  totalTokens: number;
  tokensAudit: ColorAuditResult[];
  contrastPairs: ContrastAuditResult[];
  allCompliant: boolean;
  cssCustomProperties: string;
  summary: string;
}

export interface MermaidExportOptions {
  /** Caller-supplied local Mermaid runtime source (inlined with the CSP nonce). */
  localRuntime?: string;
  /** Path to a local Mermaid runtime file; read offline and inlined with the CSP nonce. */
  runtimePath?: string;
}

export interface MermaidExportResult {
  graphType: string;
  isValid: boolean;
  errors: string[];
  nodeCount: number;
  edgeCount: number;
  renderMode: "local-runtime" | "source-only";
  exportedHtml: string;
  summary: string;
}

export interface SandboxViolation {
  ruleId: string;
  description: string;
  target: string;
}

export interface SandboxSecurityReport {
  isSecure: boolean;
  cspEnforced: boolean;
  hasCredentialLeaks: boolean;
  violations: SandboxViolation[];
  summary: string;
}

// =========================================================================
// CNV-001: Self-Contained Local Utility CSS (Semantic CSS First)
// =========================================================================

const SPACING_SCALE: Record<string, string> = {
  px: "1px",
  "0": "0px",
  "0.5": "0.125rem",
  "1": "0.25rem",
  "1.5": "0.375rem",
  "2": "0.5rem",
  "2.5": "0.625rem",
  "3": "0.75rem",
  "3.5": "0.875rem",
  "4": "1rem",
  "5": "1.25rem",
  "6": "1.5rem",
  "7": "1.75rem",
  "8": "2rem",
  "9": "2.25rem",
  "10": "2.5rem",
  "11": "2.75rem",
  "12": "3rem",
  "14": "3.5rem",
  "16": "4rem",
  "20": "5rem",
  "24": "6rem",
  "28": "7rem",
  "32": "8rem",
  "36": "9rem",
  "40": "10rem",
  "44": "11rem",
  "48": "12rem",
  "52": "13rem",
  "56": "14rem",
  "60": "15rem",
  "64": "16rem",
  "72": "18rem",
  "80": "20rem",
  "96": "24rem",
};

const SPACING_PROPERTIES: Record<string, string> = {
  p: "padding",
  px: "padding-inline",
  py: "padding-block",
  pt: "padding-top",
  pr: "padding-right",
  pb: "padding-bottom",
  pl: "padding-left",
  ps: "padding-inline-start",
  pe: "padding-inline-end",
  m: "margin",
  mx: "margin-inline",
  my: "margin-block",
  mt: "margin-top",
  mr: "margin-right",
  mb: "margin-bottom",
  ml: "margin-left",
  ms: "margin-inline-start",
  me: "margin-inline-end",
  gap: "gap",
  "gap-x": "column-gap",
  "gap-y": "row-gap",
};

const SHADE_KEYS = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"] as const;
const COLOR_SCALES: Record<string, readonly string[]> = {
  slate: [
    "#f8fafc",
    "#f1f5f9",
    "#e2e8f0",
    "#cbd5e1",
    "#94a3b8",
    "#64748b",
    "#475569",
    "#334155",
    "#1e293b",
    "#0f172a",
    "#020617",
  ],
  gray: [
    "#f9fafb",
    "#f3f4f6",
    "#e5e7eb",
    "#d1d5db",
    "#9ca3af",
    "#6b7280",
    "#4b5563",
    "#374151",
    "#1f2937",
    "#111827",
    "#030712",
  ],
  zinc: [
    "#fafafa",
    "#f4f4f5",
    "#e4e4e7",
    "#d4d4d8",
    "#a1a1aa",
    "#71717a",
    "#52525b",
    "#3f3f46",
    "#27272a",
    "#18181b",
    "#09090b",
  ],
  neutral: [
    "#fafafa",
    "#f5f5f5",
    "#e5e5e5",
    "#d4d4d4",
    "#a3a3a3",
    "#737373",
    "#525252",
    "#404040",
    "#262626",
    "#171717",
    "#0a0a0a",
  ],
  stone: [
    "#fafaf9",
    "#f5f5f4",
    "#e7e5e4",
    "#d6d3d1",
    "#a8a29e",
    "#78716c",
    "#57534e",
    "#44403c",
    "#292524",
    "#1c1917",
    "#0c0a09",
  ],
  red: [
    "#fef2f2",
    "#fee2e2",
    "#fecaca",
    "#fca5a5",
    "#f87171",
    "#ef4444",
    "#dc2626",
    "#b91c1c",
    "#991b1b",
    "#7f1d1d",
    "#450a0a",
  ],
  orange: [
    "#fff7ed",
    "#ffedd5",
    "#fed7aa",
    "#fdba74",
    "#fb923c",
    "#f97316",
    "#ea580c",
    "#c2410c",
    "#9a3412",
    "#7c2d12",
    "#431407",
  ],
  amber: [
    "#fffbeb",
    "#fef3c7",
    "#fde68a",
    "#fcd34d",
    "#fbbf24",
    "#f59e0b",
    "#d97706",
    "#b45309",
    "#92400e",
    "#78350f",
    "#451a03",
  ],
  yellow: [
    "#fefce8",
    "#fef9c3",
    "#fef08a",
    "#fde047",
    "#facc15",
    "#eab308",
    "#ca8a04",
    "#a16207",
    "#854d0e",
    "#713f12",
    "#422006",
  ],
  lime: [
    "#f7fee7",
    "#ecfccb",
    "#d9f99d",
    "#bef264",
    "#a3e635",
    "#84cc16",
    "#65a30d",
    "#4d7c0f",
    "#3f6212",
    "#365314",
    "#1a2e05",
  ],
  green: [
    "#f0fdf4",
    "#dcfce7",
    "#bbf7d0",
    "#86efac",
    "#4ade80",
    "#22c55e",
    "#16a34a",
    "#15803d",
    "#166534",
    "#14532d",
    "#052e16",
  ],
  emerald: [
    "#ecfdf5",
    "#d1fae5",
    "#a7f3d0",
    "#6ee7b7",
    "#34d399",
    "#10b981",
    "#059669",
    "#047857",
    "#065f46",
    "#064e3b",
    "#022c22",
  ],
  teal: [
    "#f0fdfa",
    "#ccfbf1",
    "#99f6e4",
    "#5eead4",
    "#2dd4bf",
    "#14b8a6",
    "#0d9488",
    "#0f766e",
    "#115e59",
    "#134e4a",
    "#042f2e",
  ],
  cyan: [
    "#ecfeff",
    "#cffafe",
    "#a5f3fc",
    "#67e8f9",
    "#22d3ee",
    "#06b6d4",
    "#0891b2",
    "#0e7490",
    "#155e75",
    "#164e63",
    "#083344",
  ],
  sky: [
    "#f0f9ff",
    "#e0f2fe",
    "#bae6fd",
    "#7dd3fc",
    "#38bdf8",
    "#0ea5e9",
    "#0284c7",
    "#0369a1",
    "#075985",
    "#0c4a6e",
    "#082f49",
  ],
  blue: [
    "#eff6ff",
    "#dbeafe",
    "#bfdbfe",
    "#93c5fd",
    "#60a5fa",
    "#3b82f6",
    "#2563eb",
    "#1d4ed8",
    "#1e40af",
    "#1e3a8a",
    "#172554",
  ],
  indigo: [
    "#eef2ff",
    "#e0e7ff",
    "#c7d2fe",
    "#a5b4fc",
    "#818cf8",
    "#6366f1",
    "#4f46e5",
    "#4338ca",
    "#3730a3",
    "#312e81",
    "#1e1b4b",
  ],
  violet: [
    "#f5f3ff",
    "#ede9fe",
    "#ddd6fe",
    "#c4b5fd",
    "#a78bfa",
    "#8b5cf6",
    "#7c3aed",
    "#6d28d9",
    "#5b21b6",
    "#4c1d95",
    "#2e1065",
  ],
  purple: [
    "#faf5ff",
    "#f3e8ff",
    "#e9d5ff",
    "#d8b4fe",
    "#c084fc",
    "#a855f7",
    "#9333ea",
    "#7e22ce",
    "#6b21a8",
    "#581c87",
    "#3b0764",
  ],
  fuchsia: [
    "#fdf4ff",
    "#fae8ff",
    "#f5d0fe",
    "#f0abfc",
    "#e879f9",
    "#d946ef",
    "#c026d3",
    "#a21caf",
    "#86198f",
    "#701a75",
    "#4a044e",
  ],
  pink: [
    "#fdf2f8",
    "#fce7f3",
    "#fbcfe8",
    "#f9a8d4",
    "#f472b6",
    "#ec4899",
    "#db2777",
    "#be185d",
    "#9d174d",
    "#831843",
    "#500724",
  ],
  rose: [
    "#fff1f2",
    "#ffe4e6",
    "#fecdd3",
    "#fda4af",
    "#fb7185",
    "#f43f5e",
    "#e11d48",
    "#be123c",
    "#9f1239",
    "#881337",
    "#4c0519",
  ],
};

const NAMED_COLORS: Record<string, string> = {
  white: "#ffffff",
  black: "#000000",
  transparent: "transparent",
  current: "currentColor",
  inherit: "inherit",
};

const TEXT_SIZES: Record<string, string> = {
  xs: "font-size: 0.75rem; line-height: 1rem;",
  sm: "font-size: 0.875rem; line-height: 1.25rem;",
  base: "font-size: 1rem; line-height: 1.5rem;",
  lg: "font-size: 1.125rem; line-height: 1.75rem;",
  xl: "font-size: 1.25rem; line-height: 1.75rem;",
  "2xl": "font-size: 1.5rem; line-height: 2rem;",
  "3xl": "font-size: 1.875rem; line-height: 2.25rem;",
  "4xl": "font-size: 2.25rem; line-height: 2.5rem;",
  "5xl": "font-size: 3rem; line-height: 1;",
  "6xl": "font-size: 3.75rem; line-height: 1;",
  "7xl": "font-size: 4.5rem; line-height: 1;",
  "8xl": "font-size: 6rem; line-height: 1;",
  "9xl": "font-size: 8rem; line-height: 1;",
};

const FONT_WEIGHTS: Record<string, string> = {
  thin: "100",
  extralight: "200",
  light: "300",
  normal: "400",
  medium: "500",
  semibold: "600",
  bold: "700",
  extrabold: "800",
  black: "900",
};

const FONT_FAMILIES: Record<string, string> = {
  sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  serif: "Georgia, Cambria, 'Times New Roman', Times, serif",
  mono: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
};

const RADIUS_SCALE: Record<string, string> = {
  none: "0px",
  sm: "0.125rem",
  DEFAULT: "0.25rem",
  md: "0.375rem",
  lg: "0.5rem",
  xl: "0.75rem",
  "2xl": "1rem",
  "3xl": "1.5rem",
  full: "9999px",
};

const SHADOW_SCALE: Record<string, string> = {
  DEFAULT: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
  sm: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
  md: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
  lg: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
  xl: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
  "2xl": "0 25px 50px -12px rgb(0 0 0 / 0.25)",
  inner: "inset 0 2px 4px 0 rgb(0 0 0 / 0.05)",
  none: "0 0 #0000",
};

const MAX_WIDTH_SCALE: Record<string, string> = {
  xs: "20rem",
  sm: "24rem",
  md: "28rem",
  lg: "32rem",
  xl: "36rem",
  "2xl": "42rem",
  "3xl": "48rem",
  "4xl": "56rem",
  "5xl": "64rem",
  "6xl": "72rem",
  "7xl": "80rem",
  none: "none",
  full: "100%",
  prose: "65ch",
};

const BREAKPOINT_CONDITIONS: Record<string, string> = {
  sm: "(min-width: 40rem)",
  md: "(min-width: 48rem)",
  lg: "(min-width: 64rem)",
  xl: "(min-width: 80rem)",
  "2xl": "(min-width: 96rem)",
};

const PSEUDO_VARIANTS: Record<string, string> = {
  hover: ":hover",
  focus: ":focus",
  "focus-visible": ":focus-visible",
  "focus-within": ":focus-within",
  active: ":active",
  disabled: ":disabled",
  visited: ":visited",
  checked: ":checked",
  first: ":first-child",
  last: ":last-child",
  odd: ":nth-child(odd)",
  even: ":nth-child(even)",
  empty: ":empty",
};

const STATIC_UTILITIES: Record<string, string> = {
  block: "display: block;",
  "inline-block": "display: inline-block;",
  inline: "display: inline;",
  flex: "display: flex;",
  "inline-flex": "display: inline-flex;",
  grid: "display: grid;",
  "inline-grid": "display: inline-grid;",
  contents: "display: contents;",
  hidden: "display: none;",
  "flex-row": "flex-direction: row;",
  "flex-row-reverse": "flex-direction: row-reverse;",
  "flex-col": "flex-direction: column;",
  "flex-col-reverse": "flex-direction: column-reverse;",
  "flex-wrap": "flex-wrap: wrap;",
  "flex-wrap-reverse": "flex-wrap: wrap-reverse;",
  "flex-nowrap": "flex-wrap: nowrap;",
  "flex-1": "flex: 1 1 0%;",
  "flex-auto": "flex: 1 1 auto;",
  "flex-initial": "flex: 0 1 auto;",
  "flex-none": "flex: none;",
  grow: "flex-grow: 1;",
  "grow-0": "flex-grow: 0;",
  shrink: "flex-shrink: 1;",
  "shrink-0": "flex-shrink: 0;",
  "items-start": "align-items: flex-start;",
  "items-end": "align-items: flex-end;",
  "items-center": "align-items: center;",
  "items-baseline": "align-items: baseline;",
  "items-stretch": "align-items: stretch;",
  "self-auto": "align-self: auto;",
  "self-start": "align-self: flex-start;",
  "self-end": "align-self: flex-end;",
  "self-center": "align-self: center;",
  "self-stretch": "align-self: stretch;",
  "justify-start": "justify-content: flex-start;",
  "justify-end": "justify-content: flex-end;",
  "justify-center": "justify-content: center;",
  "justify-between": "justify-content: space-between;",
  "justify-around": "justify-content: space-around;",
  "justify-evenly": "justify-content: space-evenly;",
  "justify-stretch": "justify-content: stretch;",
  "content-start": "align-content: flex-start;",
  "content-end": "align-content: flex-end;",
  "content-center": "align-content: center;",
  "content-between": "align-content: space-between;",
  "content-around": "align-content: space-around;",
  "content-evenly": "align-content: space-evenly;",
  "content-stretch": "align-content: stretch;",
  static: "position: static;",
  fixed: "position: fixed;",
  absolute: "position: absolute;",
  relative: "position: relative;",
  sticky: "position: sticky;",
  "overflow-auto": "overflow: auto;",
  "overflow-hidden": "overflow: hidden;",
  "overflow-clip": "overflow: clip;",
  "overflow-visible": "overflow: visible;",
  "overflow-scroll": "overflow: scroll;",
  "overflow-x-auto": "overflow-x: auto;",
  "overflow-x-hidden": "overflow-x: hidden;",
  "overflow-y-auto": "overflow-y: auto;",
  "overflow-y-hidden": "overflow-y: hidden;",
  "whitespace-normal": "white-space: normal;",
  "whitespace-nowrap": "white-space: nowrap;",
  "whitespace-pre": "white-space: pre;",
  "whitespace-pre-line": "white-space: pre-line;",
  "whitespace-pre-wrap": "white-space: pre-wrap;",
  "text-left": "text-align: left;",
  "text-center": "text-align: center;",
  "text-right": "text-align: right;",
  "text-justify": "text-align: justify;",
  "text-start": "text-align: start;",
  "text-end": "text-align: end;",
  "text-wrap": "text-wrap: wrap;",
  "text-nowrap": "text-wrap: nowrap;",
  "text-balance": "text-wrap: balance;",
  "text-pretty": "text-wrap: pretty;",
  "text-ellipsis": "text-overflow: ellipsis;",
  "text-clip": "text-overflow: clip;",
  "break-words": "overflow-wrap: break-word;",
  "break-all": "word-break: break-all;",
  "break-keep": "word-break: keep-all;",
  "break-normal": "overflow-wrap: normal; word-break: normal;",
  italic: "font-style: italic;",
  "not-italic": "font-style: normal;",
  uppercase: "text-transform: uppercase;",
  lowercase: "text-transform: lowercase;",
  capitalize: "text-transform: capitalize;",
  "normal-case": "text-transform: none;",
  underline: "text-decoration-line: underline;",
  overline: "text-decoration-line: overline;",
  "line-through": "text-decoration-line: line-through;",
  "no-underline": "text-decoration-line: none;",
  truncate: "overflow: hidden; text-overflow: ellipsis; white-space: nowrap;",
  "sr-only":
    "position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border-width: 0;",
  "not-sr-only":
    "position: static; width: auto; height: auto; padding: 0; margin: 0; overflow: visible; clip: auto; white-space: normal;",
  "pointer-events-none": "pointer-events: none;",
  "pointer-events-auto": "pointer-events: auto;",
  "select-none": "user-select: none;",
  "select-text": "user-select: text;",
  "select-all": "user-select: all;",
  "select-auto": "user-select: auto;",
  "cursor-pointer": "cursor: pointer;",
  "cursor-default": "cursor: default;",
  "cursor-not-allowed": "cursor: not-allowed;",
  "object-cover": "object-fit: cover;",
  "object-contain": "object-fit: contain;",
  "object-fill": "object-fit: fill;",
  "object-none": "object-fit: none;",
  "object-scale-down": "object-fit: scale-down;",
  "object-center": "object-position: center;",
  "object-top": "object-position: top;",
  "object-bottom": "object-position: bottom;",
  "object-left": "object-position: left;",
  "object-right": "object-position: right;",
  "aspect-square": "aspect-ratio: 1 / 1;",
  "aspect-video": "aspect-ratio: 16 / 9;",
  "aspect-auto": "aspect-ratio: auto;",
  "list-disc": "list-style-type: disc;",
  "list-decimal": "list-style-type: decimal;",
  "list-none": "list-style-type: none;",
  "list-inside": "list-style-position: inside;",
  "list-outside": "list-style-position: outside;",
  transition:
    "transition-property: color, background-color, border-color, opacity, box-shadow, transform; transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1); transition-duration: 150ms;",
  "transition-none": "transition-property: none;",
  "transition-colors":
    "transition-property: color, background-color, border-color; transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1); transition-duration: 150ms;",
  "transition-opacity":
    "transition-property: opacity; transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1); transition-duration: 150ms;",
  "transition-transform":
    "transition-property: transform; transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1); transition-duration: 150ms;",
  "transition-shadow":
    "transition-property: box-shadow; transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1); transition-duration: 150ms;",
  "border-solid": "border-style: solid;",
  "border-dashed": "border-style: dashed;",
  "border-dotted": "border-style: dotted;",
  "border-double": "border-style: double;",
  "border-hidden": "border-style: hidden;",
  "border-none": "border-style: none;",
  "outline-none": "outline: 2px solid transparent; outline-offset: 2px;",
  "outline-hidden": "outline: 2px solid transparent; outline-offset: 2px;",
  "bg-clip-text": "background-clip: text;",
  "bg-clip-border": "background-clip: border-box;",
  "bg-clip-padding": "background-clip: padding-box;",
  "bg-clip-content": "background-clip: content-box;",
  "bg-no-repeat": "background-repeat: no-repeat;",
  "bg-cover": "background-size: cover;",
  "bg-contain": "background-size: contain;",
  "bg-center": "background-position: center;",
  "mix-blend-multiply": "mix-blend-mode: multiply;",
  "mix-blend-screen": "mix-blend-mode: screen;",
  "blur-none": "filter: none;",
  "shadow-none": "box-shadow: 0 0 #0000;",
};

const SAFE_CSS_VALUE_RE = /^[a-zA-Z0-9#%().,\-+_/\s*]+$/;
const UNSAFE_BRACKET_FUNCTION_RE = /(?:url|image-set|expression)\s*\(/i;

function safeBracketValue(raw: string): string | null {
  if (!raw.startsWith("[") || !raw.endsWith("]")) return null;
  const value = raw.slice(1, -1).trim();
  if (!value || !SAFE_CSS_VALUE_RE.test(value)) return null;
  if (value.includes("/*") || value.includes("*/")) return null;
  if (UNSAFE_BRACKET_FUNCTION_RE.test(value)) return null;
  return value;
}

function resolveSpacing(raw: string): string | null {
  const arbitrary = safeBracketValue(raw);
  if (arbitrary) return arbitrary;
  return SPACING_SCALE[raw] ?? null;
}

function looksLikeColor(value: string): boolean {
  return /^(?:#|rgb|hsl|oklch|oklab|lab|lch|color-mix|var\()/i.test(value) || /^[a-z]+$/i.test(value);
}

function resolveColor(raw: string): string | null {
  if (NAMED_COLORS[raw]) return NAMED_COLORS[raw];
  const arbitrary = safeBracketValue(raw);
  if (arbitrary) return looksLikeColor(arbitrary) ? arbitrary : null;
  const [base, opacity, extra] = raw.split("/");
  if (extra !== undefined || !base) return null;
  let color: string | null = null;
  if (NAMED_COLORS[base]) color = NAMED_COLORS[base];
  else {
    const match = /^([a-z]+)-(\d{2,3})$/.exec(base);
    if (match) {
      const scale = COLOR_SCALES[match[1]];
      const index = SHADE_KEYS.indexOf(match[2] as (typeof SHADE_KEYS)[number]);
      if (scale && index >= 0) color = scale[index];
    }
  }
  if (!color) return null;
  if (!opacity) return color;
  const amount = /^\d{1,3}%?$/.test(opacity) ? Number.parseInt(opacity, 10) : Number.NaN;
  if (!Number.isFinite(amount) || amount < 0 || amount > 100) return null;
  return `color-mix(in oklch, ${color} ${amount}%, transparent)`;
}

function resolveDimension(raw: string): string | null {
  const arbitrary = safeBracketValue(raw);
  if (arbitrary) return arbitrary;
  if (raw === "full") return "100%";
  if (raw === "auto" || raw === "fit" || raw === "min" || raw === "max") return raw;
  const fraction = /^(\d+)\/(\d+)$/.exec(raw);
  if (fraction) {
    const numerator = Number.parseInt(fraction[1], 10);
    const denominator = Number.parseInt(fraction[2], 10);
    if (denominator > 0) return `calc(100% * ${numerator} / ${denominator})`;
  }
  return SPACING_SCALE[raw] ?? null;
}

interface UtilityRule {
  declarations: string;
  suffix?: string;
}

function compileUtilityCore(utility: string): UtilityRule | null {
  const staticDeclarations = STATIC_UTILITIES[utility];
  if (staticDeclarations) return { declarations: staticDeclarations };

  let negative = false;
  let name = utility;
  if (name.startsWith("-") && name.length > 1) {
    negative = true;
    name = name.slice(1);
  }

  const spacingMatch = /^(space-[xy]|gap-x|gap-y|gap|p[xytrblse]?|m[xytrblse]?)-(.+)$/.exec(name);
  if (spacingMatch) {
    const [, prefix, raw] = spacingMatch;
    if (negative && !prefix.startsWith("m") && !prefix.startsWith("space")) return null;
    const value = resolveSpacing(raw);
    if (!value) return null;
    const finalValue = negative && value !== "0" && value !== "0px" ? `calc(${value} * -1)` : value;
    if (prefix === "space-x" || prefix === "space-y") {
      return {
        declarations: `${prefix === "space-x" ? "margin-inline-start" : "margin-block-start"}: ${finalValue};`,
        suffix: " > :not([hidden]) ~ :not([hidden])",
      };
    }
    const property = SPACING_PROPERTIES[prefix];
    return property ? { declarations: `${property}: ${finalValue};` } : null;
  }

  const sizeMatch = /^(size|w|h|min-w|min-h|max-w|max-h)-(.+)$/.exec(name);
  if (sizeMatch) {
    if (negative) return null;
    const [, prefix, raw] = sizeMatch;
    if (prefix === "max-w" && MAX_WIDTH_SCALE[raw]) {
      return { declarations: `max-inline-size: ${MAX_WIDTH_SCALE[raw]};` };
    }
    if (raw === "screen") {
      const value = prefix === "h" || prefix === "min-h" ? "100dvh" : "100dvw";
      if (prefix === "size") return { declarations: `inline-size: 100dvw; block-size: 100dvh;` };
      if (prefix === "w") return { declarations: `inline-size: ${value};` };
      if (prefix === "h") return { declarations: `block-size: ${value};` };
      if (prefix === "min-w") return { declarations: "min-inline-size: 100dvw;" };
      if (prefix === "min-h") return { declarations: "min-block-size: 100dvh;" };
      if (prefix === "max-w") return { declarations: "max-inline-size: 100dvw;" };
      if (prefix === "max-h") return { declarations: "max-block-size: 100dvh;" };
    }
    const value = raw === "screen" ? null : resolveDimension(raw);
    if (!value) return null;
    if (prefix === "size") return { declarations: `inline-size: ${value}; block-size: ${value};` };
    const property: Record<string, string> = {
      w: "inline-size",
      h: "block-size",
      "min-w": "min-inline-size",
      "min-h": "min-block-size",
      "max-w": "max-inline-size",
      "max-h": "max-block-size",
    };
    return { declarations: `${property[prefix]}: ${value};` };
  }

  const gridCols = /^grid-cols-(.+)$/.exec(name);
  if (gridCols) {
    const raw = gridCols[1];
    const value = safeBracketValue(raw) ?? (/^\d{1,2}$/.test(raw) ? `repeat(${raw}, minmax(0, 1fr))` : null);
    return value ? { declarations: `grid-template-columns: ${value};` } : null;
  }
  const gridRows = /^grid-rows-(.+)$/.exec(name);
  if (gridRows) {
    const raw = gridRows[1];
    const value = safeBracketValue(raw) ?? (/^\d{1,2}$/.test(raw) ? `repeat(${raw}, minmax(0, 1fr))` : null);
    return value ? { declarations: `grid-template-rows: ${value};` } : null;
  }
  const colSpan = /^col-span-(\d{1,2}|full)$/.exec(name);
  if (colSpan) return { declarations: `grid-column: span ${colSpan[1]} / span ${colSpan[1]};` };
  const rowSpan = /^row-span-(\d{1,2}|full)$/.exec(name);
  if (rowSpan) return { declarations: `grid-row: span ${rowSpan[1]} / span ${rowSpan[1]};` };

  const insetMatch = /^(inset|inset-x|inset-y|top|right|bottom|left)-(.+)$/.exec(name);
  if (insetMatch) {
    const [, prefix, raw] = insetMatch;
    let value = resolveSpacing(raw);
    if (!value && raw === "full") value = "100%";
    if (!value && raw === "auto") value = "auto";
    if (!value) return null;
    const finalValue = negative && value !== "0" && value !== "0px" && value !== "auto" ? `calc(${value} * -1)` : value;
    const property: Record<string, string> = {
      inset: "inset",
      "inset-x": "inset-inline",
      "inset-y": "inset-block",
      top: "top",
      right: "right",
      bottom: "bottom",
      left: "left",
    };
    return { declarations: `${property[prefix]}: ${finalValue};` };
  }

  const zIndex = /^z-(\d{1,3}|auto)$/.exec(name);
  if (zIndex) return { declarations: `z-index: ${zIndex[1]};` };

  if (name === "border") return { declarations: "border-width: 1px;" };
  const borderSideWidth = /^border-([trblxy])$/.exec(name);
  if (borderSideWidth) {
    const side: Record<string, string> = {
      t: "border-top-width",
      r: "border-right-width",
      b: "border-bottom-width",
      l: "border-left-width",
      x: "border-inline-width",
      y: "border-block-width",
    };
    return { declarations: `${side[borderSideWidth[1]]}: 1px;` };
  }
  const borderWidth = /^border-(\d{1,2})$/.exec(name);
  if (borderWidth) return { declarations: `border-width: ${borderWidth[1]}px;` };
  const borderSideNumeric = /^border-([trblxy])-(\d{1,2})$/.exec(name);
  if (borderSideNumeric) {
    const side: Record<string, string> = {
      t: "border-top-width",
      r: "border-right-width",
      b: "border-bottom-width",
      l: "border-left-width",
      x: "border-inline-width",
      y: "border-block-width",
    };
    return { declarations: `${side[borderSideNumeric[1]]}: ${borderSideNumeric[2]}px;` };
  }
  const borderColor = /^border-(.+)$/.exec(name);
  if (borderColor) {
    const raw = borderColor[1];
    const color = resolveColor(raw);
    if (color) return { declarations: `border-color: ${color};` };
    const arbitrary = safeBracketValue(raw);
    if (arbitrary) return { declarations: `border-width: ${arbitrary};` };
  }

  if (name === "rounded") return { declarations: "border-radius: 0.25rem;" };
  const rounded = /^rounded(?:-(t|r|b|l|s|e|tl|tr|br|bl|ss|se|es|ee))?(?:-(.+))?$/.exec(name);
  if (rounded) {
    const [, side, raw] = rounded;
    const value = raw ? (safeBracketValue(raw) ?? RADIUS_SCALE[raw]) : RADIUS_SCALE.DEFAULT;
    if (!value) return null;
    const property: Record<string, string> = {
      t: "border-top-left-radius: VALUE; border-top-right-radius: VALUE;",
      r: "border-top-right-radius: VALUE; border-bottom-right-radius: VALUE;",
      b: "border-bottom-right-radius: VALUE; border-bottom-left-radius: VALUE;",
      l: "border-top-left-radius: VALUE; border-bottom-left-radius: VALUE;",
      s: "border-start-start-radius: VALUE; border-end-start-radius: VALUE;",
      e: "border-start-end-radius: VALUE; border-end-end-radius: VALUE;",
      tl: "border-top-left-radius: VALUE;",
      tr: "border-top-right-radius: VALUE;",
      br: "border-bottom-right-radius: VALUE;",
      bl: "border-bottom-left-radius: VALUE;",
      ss: "border-start-start-radius: VALUE;",
      se: "border-start-end-radius: VALUE;",
      es: "border-end-start-radius: VALUE;",
      ee: "border-end-end-radius: VALUE;",
    };
    if (side) {
      return { declarations: (property[side] ?? "").replaceAll("VALUE", value) };
    }
    return { declarations: `border-radius: ${value};` };
  }

  if (name === "shadow") return { declarations: `box-shadow: ${SHADOW_SCALE.DEFAULT};` };
  const shadow = /^shadow-(.+)$/.exec(name);
  if (shadow) {
    const raw = shadow[1];
    const value = safeBracketValue(raw) ?? SHADOW_SCALE[raw];
    return value ? { declarations: `box-shadow: ${value};` } : null;
  }

  if (name === "ring")
    return { declarations: "box-shadow: 0 0 0 3px color-mix(in oklch, currentColor 35%, transparent);" };
  const ringWidth = /^ring-(\d)$/.exec(name);
  if (ringWidth) {
    return {
      declarations: `box-shadow: 0 0 0 ${ringWidth[1]}px color-mix(in oklch, currentColor 35%, transparent);`,
    };
  }
  const ringColor = /^ring-(.+)$/.exec(name);
  if (ringColor) {
    const color = resolveColor(ringColor[1]);
    if (color) return { declarations: `--tw-ring-color: ${color};` };
  }

  if (name === "text" || name.startsWith("text-")) {
    const raw = name === "text" ? "" : name.slice("text-".length);
    if (TEXT_SIZES[raw]) return { declarations: TEXT_SIZES[raw] };
    const arbitrary = safeBracketValue(raw);
    if (arbitrary) {
      return { declarations: `${looksLikeColor(arbitrary) ? "color" : "font-size"}: ${arbitrary};` };
    }
    const color = resolveColor(raw);
    if (color) return { declarations: `color: ${color};` };
  }

  if (name.startsWith("bg-")) {
    const raw = name.slice("bg-".length);
    const arbitrary = safeBracketValue(raw);
    if (arbitrary) return looksLikeColor(arbitrary) ? { declarations: `background-color: ${arbitrary};` } : null;
    const color = resolveColor(raw);
    if (color) return { declarations: `background-color: ${color};` };
  }

  if (name.startsWith("font-")) {
    const raw = name.slice("font-".length);
    if (FONT_WEIGHTS[raw]) return { declarations: `font-weight: ${FONT_WEIGHTS[raw]};` };
    if (FONT_FAMILIES[raw]) return { declarations: `font-family: ${FONT_FAMILIES[raw]};` };
  }

  const leading = /^leading-(.+)$/.exec(name);
  if (leading) {
    const map: Record<string, string> = {
      none: "1",
      tight: "1.25",
      snug: "1.375",
      normal: "1.5",
      relaxed: "1.625",
      loose: "2",
    };
    const value = safeBracketValue(leading[1]) ?? map[leading[1]];
    if (value) return { declarations: `line-height: ${value};` };
  }
  const tracking = /^tracking-(.+)$/.exec(name);
  if (tracking) {
    const map: Record<string, string> = {
      tighter: "-0.05em",
      tight: "-0.025em",
      normal: "0em",
      wide: "0.025em",
      wider: "0.05em",
      widest: "0.1em",
    };
    const value = safeBracketValue(tracking[1]) ?? map[tracking[1]];
    if (value) return { declarations: `letter-spacing: ${value};` };
  }

  const opacity = /^opacity-(\d{1,3}|\[[^\]]+\])$/.exec(name);
  if (opacity) {
    const raw = opacity[1];
    const arbitrary = safeBracketValue(raw);
    const value = arbitrary ?? (Number.parseInt(raw, 10) / 100).toString();
    if (value) return { declarations: `opacity: ${value};` };
  }

  const duration = /^(?:duration|delay)-(\d{2,4}|\[[^\]]+\])$/.exec(name);
  if (duration) {
    const raw = duration[1];
    const arbitrary = safeBracketValue(raw);
    const value = arbitrary ?? `${Number.parseInt(raw, 10)}ms`;
    if (value && value !== "NaNms") return { declarations: `transition-duration: ${value};` };
  }
  const ease = /^ease-(linear|in|out|in-out|\[[^\]]+\])$/.exec(name);
  if (ease) {
    const map: Record<string, string> = {
      linear: "linear",
      in: "cubic-bezier(0.4, 0, 1, 1)",
      out: "cubic-bezier(0, 0, 0.2, 1)",
      "in-out": "cubic-bezier(0.4, 0, 0.2, 1)",
    };
    const value = safeBracketValue(ease[1]) ?? map[ease[1]];
    if (value) return { declarations: `transition-timing-function: ${value};` };
  }

  const translateX = /^translate-x-(.+)$/.exec(name);
  if (translateX) {
    const value = resolveSpacing(translateX[1]);
    if (value) return { declarations: `translate: ${negative ? `calc(${value} * -1)` : value} 0;` };
  }
  const translateY = /^translate-y-(.+)$/.exec(name);
  if (translateY) {
    const value = resolveSpacing(translateY[1]);
    if (value) return { declarations: `translate: 0 ${negative ? `calc(${value} * -1)` : value};` };
  }
  const scale = /^scale-(\d{1,3}|\[[^\]]+\])$/.exec(name);
  if (scale) {
    const raw = scale[1];
    const arbitrary = safeBracketValue(raw);
    const value = arbitrary ?? (Number.parseInt(raw, 10) / 100).toString();
    if (value) return { declarations: `scale: ${value};` };
  }
  const rotate = /^rotate-(\d{1,3}|\[[^\]]+\])$/.exec(name);
  if (rotate) {
    const raw = rotate[1];
    const arbitrary = safeBracketValue(raw);
    const value = arbitrary ?? `${Number.parseInt(raw, 10)}deg`;
    if (value && value !== "NaNdeg") return { declarations: `rotate: ${negative ? `calc(${value} * -1)` : value};` };
  }

  const aspect = /^aspect-(.+)$/.exec(name);
  if (aspect) {
    const arbitrary = safeBracketValue(aspect[1]);
    if (arbitrary) return { declarations: `aspect-ratio: ${arbitrary};` };
  }

  const gridArbitrary = /^(?:grid-cols|grid-rows|col-span|row-span)-(.+)$/.exec(name);
  if (gridArbitrary) {
    const arbitrary = safeBracketValue(gridArbitrary[1]);
    if (!arbitrary) return null;
    if (name.startsWith("grid-cols-")) return { declarations: `grid-template-columns: ${arbitrary};` };
    if (name.startsWith("grid-rows-")) return { declarations: `grid-template-rows: ${arbitrary};` };
    if (name.startsWith("col-span-")) return { declarations: `grid-column: span ${arbitrary} / span ${arbitrary};` };
    return { declarations: `grid-row: span ${arbitrary} / span ${arbitrary};` };
  }

  return null;
}

function splitUtilityVariants(token: string): string[] {
  const parts: string[] = [];
  let current = "";
  let bracketDepth = 0;
  for (const char of token) {
    if (char === "[") bracketDepth += 1;
    else if (char === "]" && bracketDepth > 0) bracketDepth -= 1;
    if (char === ":" && bracketDepth === 0) {
      parts.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  parts.push(current);
  return parts;
}

function cssEscapeClass(value: string): string {
  let escaped = value.replace(/([^a-zA-Z0-9_-])/g, "\\$1");
  if (/^[0-9]/.test(escaped)) escaped = `\\3${escaped[0]} ${escaped.slice(1)}`;
  return escaped;
}

function compileUtilityClass(token: string): string | null {
  if (!token || /[{}$<>"';]/.test(token)) return null;
  const parts = splitUtilityVariants(token);
  if (parts.length === 0) return null;
  const utility = parts.pop() ?? "";
  const variants = parts;
  const core = compileUtilityCore(utility);
  if (!core) return null;

  let ancestor = "";
  let pseudo = "";
  const media: string[] = [];
  for (const variant of variants) {
    if (BREAKPOINT_CONDITIONS[variant]) media.push(BREAKPOINT_CONDITIONS[variant]);
    else if (variant === "dark") media.push("(prefers-color-scheme: dark)");
    else if (PSEUDO_VARIANTS[variant]) pseudo += PSEUDO_VARIANTS[variant];
    else if (variant === "group-hover") ancestor = ".group:hover ";
    else if (variant === "group-focus") ancestor = ".group:focus ";
    else return null;
  }

  const suffix = core.suffix ?? "";
  const selector = `${ancestor}.${cssEscapeClass(token)}${suffix}${pseudo}`;
  let rule = `${selector} { ${core.declarations} }`;
  for (let index = media.length - 1; index >= 0; index -= 1) {
    rule = `@media ${media[index]} { ${rule} }`;
  }
  return rule;
}

function extractUtilityClasses(componentCode: string): string[] {
  const tokens = new Set<string>();
  const classAttribute = /\bclass(?:Name)?\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  for (const match of componentCode.matchAll(classAttribute)) {
    const value = match[1] ?? match[2] ?? "";
    for (const token of value.split(/\s+/)) {
      if (token.trim()) tokens.add(token.trim());
    }
  }
  return [...tokens].sort();
}

export function compileLocalUtilityCss(componentCode: string): string {
  const rules = extractUtilityClasses(componentCode)
    .map((token) => compileUtilityClass(token))
    .filter((rule): rule is string => rule !== null);
  if (rules.length === 0) return "";
  return [
    "/* Local utility CSS (Tailwind v4 preset-compatible subset; semantic CSS first, no network runtime). */",
    ...rules,
  ].join("\n");
}

interface CanvasHtmlTag {
  name: string;
  attrs: Map<string, string>;
  start: number;
  end: number;
}

const HTML_NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  AMP: "&",
  quot: '"',
  QUOT: '"',
  apos: "'",
  lt: "<",
  LT: "<",
  gt: ">",
  GT: ">",
  colon: ":",
  Tab: "\t",
  NewLine: "\n",
  sol: "/",
  bsol: "\\",
  semi: ";",
  plus: "+",
};

const HTML_ENTITY_REFERENCE_RE = /&#(?:[xX]([0-9a-fA-F]+)|([0-9]+));?|&([a-zA-Z][a-zA-Z0-9]*);/g;

function decodeHtmlCodePoint(code: number, fallback: string): string {
  return Number.isFinite(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : fallback;
}

function decodeHtmlEntities(value: string): string {
  return value.replace(
    HTML_ENTITY_REFERENCE_RE,
    (match, hex: string | undefined, decimal: string | undefined, name: string | undefined) => {
      if (hex !== undefined) return decodeHtmlCodePoint(Number.parseInt(hex, 16), match);
      if (decimal !== undefined) return decodeHtmlCodePoint(Number.parseInt(decimal, 10), match);
      if (name !== undefined) return HTML_NAMED_ENTITIES[name] ?? match;
      return match;
    },
  );
}

function isAmbiguousHtmlCodePoint(code: number): boolean {
  return (
    !Number.isFinite(code) ||
    code <= 0 ||
    code > 0x10ffff ||
    (code >= 0xd800 && code <= 0xdfff) ||
    (code >= 0x80 && code <= 0x9f)
  );
}

function hasUnresolvedHtmlEntities(value: string): boolean {
  let index = 0;
  while (index < value.length) {
    const amp = value.indexOf("&", index);
    if (amp === -1) return false;
    index = amp + 1;
    if (value[index] === "#") {
      index += 1;
      let isHex = false;
      if (value[index] === "x" || value[index] === "X") {
        isHex = true;
        index += 1;
      }
      const digitStart = index;
      while (index < value.length && (isHex ? /[0-9a-fA-F]/ : /[0-9]/).test(value[index] ?? "")) {
        index += 1;
      }
      if (index === digitStart) continue;
      const code = Number.parseInt(value.slice(digitStart, index), isHex ? 16 : 10);
      if (isAmbiguousHtmlCodePoint(code)) return true;
      if (value[index] === ";") index += 1;
      continue;
    }
    if (!/[a-zA-Z]/.test(value[index] ?? "")) continue;
    const nameStart = index;
    while (index < value.length && /[a-zA-Z0-9]/.test(value[index] ?? "")) index += 1;
    const name = value.slice(nameStart, index);
    if (value[index] === ";") {
      if (!Object.hasOwn(HTML_NAMED_ENTITIES, name)) return true;
      index += 1;
      continue;
    }
    if (value[index] !== "=") {
      return true;
    }
  }
  return false;
}

type CanvasHtmlToken =
  | { kind: "startTag"; tag: CanvasHtmlTag; selfClosing: boolean }
  | { kind: "endTag"; name: string; start: number; end: number }
  | { kind: "comment"; start: number; end: number }
  | { kind: "doctype"; start: number; end: number }
  | { kind: "text"; text: string; start: number; end: number }
  | { kind: "ambiguous"; reason: string; start: number; end: number };

const HTML_RAW_TEXT_ELEMENTS = new Set([
  "script",
  "style",
  "textarea",
  "title",
  "xmp",
  "iframe",
  "noembed",
  "noframes",
  "plaintext",
]);

const HTML_VOID_ELEMENTS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

const HTML_FOREIGN_BREAKOUT_ELEMENTS = new Set([
  "b",
  "big",
  "blockquote",
  "body",
  "br",
  "center",
  "code",
  "dd",
  "div",
  "dl",
  "dt",
  "em",
  "embed",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "head",
  "hr",
  "i",
  "img",
  "li",
  "listing",
  "menu",
  "meta",
  "nobr",
  "ol",
  "p",
  "pre",
  "ruby",
  "s",
  "small",
  "span",
  "strong",
  "strike",
  "sub",
  "sup",
  "table",
  "tt",
  "u",
  "ul",
  "var",
]);

const MATHML_TEXT_INTEGRATION_POINTS = new Set(["mi", "mo", "mn", "ms", "mtext"]);

type CanvasHtmlNamespace = "html" | "svg" | "math";

interface CanvasOpenElement {
  name: string;
  namespace: CanvasHtmlNamespace;
  htmlIntegrationPoint: boolean;
  mathTextIntegrationPoint: boolean;
}

function isHtmlBreakoutTag(tag: CanvasHtmlTag): boolean {
  if (HTML_FOREIGN_BREAKOUT_ELEMENTS.has(tag.name)) return true;
  return tag.name === "font" && (tag.attrs.has("color") || tag.attrs.has("face") || tag.attrs.has("size"));
}

function createOpenElement(tag: CanvasHtmlTag, namespace: CanvasHtmlNamespace): CanvasOpenElement {
  const encoding = asciiLower(tag.attrs.get("encoding") ?? "");
  const htmlIntegrationPoint =
    (namespace === "svg" && (tag.name === "foreignobject" || tag.name === "desc" || tag.name === "title")) ||
    (namespace === "math" &&
      tag.name === "annotation-xml" &&
      (encoding === "text/html" || encoding === "application/xhtml+xml"));
  return {
    name: tag.name,
    namespace,
    htmlIntegrationPoint,
    mathTextIntegrationPoint: namespace === "math" && MATHML_TEXT_INTEGRATION_POINTS.has(tag.name),
  };
}

function stackHasForeignContent(stack: CanvasOpenElement[]): boolean {
  return stack.some((element) => element.namespace !== "html");
}

const HEAD_ALLOWED_ELEMENTS = new Set([
  "base",
  "basefont",
  "bgsound",
  "link",
  "meta",
  "title",
  "noscript",
  "noframes",
  "style",
  "script",
  "template",
]);

const BENIGN_BEFORE_CSP = new Set(["html", "head", "meta", "title"]);

const HTML_TAG_NAME_RE = /^[a-zA-Z][a-zA-Z0-9-]*$/;

function isHtmlAsciiWhitespace(char: string | undefined): boolean {
  return char === " " || char === "\t" || char === "\n" || char === "\f" || char === "\r";
}

function asciiLower(value: string): string {
  return value.replace(/[A-Z]/g, (char) => char.toLowerCase());
}

function asciiTrim(value: string): string {
  return value.replace(/^[ \t\n\f\r]+/, "").replace(/[ \t\n\f\r]+$/, "");
}

function findHtmlBogusClose(html: string, from: number): number {
  const gt = html.indexOf(">", from);
  return gt === -1 ? html.length : gt + 1;
}

function parseEndTagAt(html: string, lt: number): CanvasHtmlToken {
  let cursor = lt + 2;
  const nameStart = cursor;
  if (!/[a-zA-Z]/.test(html[cursor] ?? "")) {
    return {
      kind: "ambiguous",
      reason: "malformed end tag",
      start: lt,
      end: findHtmlBogusClose(html, lt + 2),
    };
  }
  while (cursor < html.length) {
    const char = html[cursor];
    if (char === undefined || char === ">" || char === "/" || isHtmlAsciiWhitespace(char)) break;
    cursor += 1;
  }
  const rawName = html.slice(nameStart, cursor);
  if (!HTML_TAG_NAME_RE.test(rawName)) {
    return {
      kind: "ambiguous",
      reason: "nonstandard HTML end-tag name",
      start: lt,
      end: findHtmlBogusClose(html, cursor),
    };
  }
  let after = cursor;
  while (after < html.length && isHtmlAsciiWhitespace(html[after])) after += 1;
  if (html[after] === ">") {
    return { kind: "endTag", name: asciiLower(rawName), start: lt, end: after + 1 };
  }
  return {
    kind: "ambiguous",
    reason: "end tag with attributes, trailing solidus, or stray quote",
    start: lt,
    end: findHtmlBogusClose(html, cursor),
  };
}

function parseDoctypeToken(html: string, lt: number): CanvasHtmlToken {
  let cursor = lt + 9;
  while (cursor < html.length && isHtmlAsciiWhitespace(html[cursor])) cursor += 1;
  const nameStart = cursor;
  while (cursor < html.length) {
    const char = html[cursor];
    if (char === undefined || char === ">" || isHtmlAsciiWhitespace(char)) break;
    cursor += 1;
  }
  const name = html.slice(nameStart, cursor);
  if (!name) {
    if (html[cursor] === ">") return { kind: "doctype", start: lt, end: cursor + 1 };
    return {
      kind: "ambiguous",
      reason: "malformed doctype",
      start: lt,
      end: findHtmlBogusClose(html, cursor),
    };
  }
  if (!HTML_TAG_NAME_RE.test(name)) {
    return {
      kind: "ambiguous",
      reason: "nonstandard doctype name",
      start: lt,
      end: findHtmlBogusClose(html, cursor),
    };
  }
  while (cursor < html.length && isHtmlAsciiWhitespace(html[cursor])) cursor += 1;
  if (html[cursor] === ">") return { kind: "doctype", start: lt, end: cursor + 1 };
  return {
    kind: "ambiguous",
    reason: "doctype identifiers or stray quotes cannot be audited safely",
    start: lt,
    end: findHtmlBogusClose(html, cursor),
  };
}

type ParsedStartTag =
  | { kind: "startTag"; tag: CanvasHtmlTag; selfClosing: boolean }
  | { kind: "ambiguous"; reason: string; start: number; end: number };

function parseStartTagAt(html: string, lt: number): ParsedStartTag {
  let cursor = lt + 1;
  while (cursor < html.length) {
    const char = html[cursor];
    if (char === undefined || char === ">" || char === "/" || isHtmlAsciiWhitespace(char)) break;
    cursor += 1;
  }
  const rawName = html.slice(lt + 1, cursor);
  const tagName = asciiLower(rawName);
  const attrs = new Map<string, string>();
  const rawAttrs = new Map<string, string>();
  let selfClosing = false;
  let closed = false;
  let ambiguousReason: string | undefined;
  if (!HTML_TAG_NAME_RE.test(rawName)) {
    ambiguousReason = "nonstandard HTML tag name";
  }

  while (cursor < html.length) {
    while (cursor < html.length && isHtmlAsciiWhitespace(html[cursor])) cursor += 1;
    if (cursor >= html.length) break;

    const char = html[cursor];
    if (char === ">") {
      cursor += 1;
      closed = true;
      break;
    }
    if (char === "/") {
      if (html[cursor + 1] === ">") {
        selfClosing = true;
        cursor += 2;
        closed = true;
        break;
      }
      cursor += 1;
      continue;
    }

    const attrStart = cursor;
    while (cursor < html.length) {
      const attrChar = html[cursor];
      if (
        attrChar === undefined ||
        attrChar === "=" ||
        attrChar === "/" ||
        attrChar === ">" ||
        isHtmlAsciiWhitespace(attrChar)
      ) {
        break;
      }
      cursor += 1;
    }
    const attrName = asciiLower(html.slice(attrStart, cursor));
    if (!attrName) {
      ambiguousReason = ambiguousReason ?? "malformed attribute syntax";
      cursor += 1;
      continue;
    }
    while (cursor < html.length && isHtmlAsciiWhitespace(html[cursor])) cursor += 1;

    let attrValue = "";
    if (html[cursor] === "=") {
      cursor += 1;
      while (cursor < html.length && isHtmlAsciiWhitespace(html[cursor])) cursor += 1;
      const quote = html[cursor];
      if (quote === '"' || quote === "'") {
        cursor += 1;
        const valueStart = cursor;
        while (cursor < html.length && html[cursor] !== quote) cursor += 1;
        if (cursor >= html.length) {
          ambiguousReason = ambiguousReason ?? "unclosed quoted attribute value";
          attrValue = html.slice(valueStart);
        } else {
          attrValue = html.slice(valueStart, cursor);
          cursor += 1;
        }
      } else {
        const valueStart = cursor;
        while (cursor < html.length) {
          const valueChar = html[cursor];
          if (valueChar === undefined || valueChar === ">" || isHtmlAsciiWhitespace(valueChar)) break;
          cursor += 1;
        }
        attrValue = html.slice(valueStart, cursor);
      }
    }

    if (!attrs.has(attrName)) {
      rawAttrs.set(attrName, attrValue);
      attrs.set(attrName, decodeHtmlEntities(attrValue));
    }
  }

  const rawHttpEquiv = rawAttrs.get("http-equiv");
  if (rawHttpEquiv !== undefined && hasUnresolvedHtmlEntities(rawHttpEquiv)) {
    ambiguousReason = ambiguousReason ?? "unresolved HTML character reference in http-equiv attribute";
  }
  const rawEncoding = rawAttrs.get("encoding");
  if (tagName === "annotation-xml" && rawEncoding !== undefined && hasUnresolvedHtmlEntities(rawEncoding)) {
    ambiguousReason = ambiguousReason ?? "unresolved HTML character reference in encoding attribute";
  }
  const rawContent = rawAttrs.get("content");
  const decodedHttpEquiv = attrs.get("http-equiv");
  if (tagName === "meta" && rawContent !== undefined && decodedHttpEquiv !== undefined) {
    const normalizedHttpEquiv = decodedHttpEquiv.trim().toLowerCase();
    if (
      (normalizedHttpEquiv === "content-security-policy" || normalizedHttpEquiv === "refresh") &&
      hasUnresolvedHtmlEntities(rawContent)
    ) {
      ambiguousReason = ambiguousReason ?? "unresolved HTML character reference in meta content attribute";
    }
  }

  if (!closed && !ambiguousReason) ambiguousReason = "unclosed start tag";
  if (ambiguousReason) {
    return {
      kind: "ambiguous",
      reason: ambiguousReason,
      start: lt,
      end: cursor > lt ? cursor : Math.min(html.length, lt + 1),
    };
  }
  return {
    kind: "startTag",
    tag: { name: tagName, attrs, start: lt, end: cursor },
    selfClosing,
  };
}

function findRawTextEndTag(
  html: string,
  name: string,
  from: number,
): { status: "proper" | "ambiguous" | "none"; start: number; end: number } {
  let cursor = from;
  while (cursor < html.length) {
    const lt = html.indexOf("</", cursor);
    if (lt === -1) return { status: "none", start: html.length, end: html.length };
    const nameStart = lt + 2;
    if (!/[a-zA-Z]/.test(html[nameStart] ?? "")) {
      cursor = lt + 2;
      continue;
    }
    let nameEnd = nameStart;
    while (nameEnd < html.length) {
      const char = html[nameEnd];
      if (char === undefined || char === ">" || char === "/" || isHtmlAsciiWhitespace(char)) break;
      nameEnd += 1;
    }
    const candidate = asciiLower(html.slice(nameStart, nameEnd));
    if (candidate !== name) {
      const suffixChar = html[nameStart + name.length];
      if (candidate.startsWith(name) && nameEnd > nameStart + name.length && !/[a-zA-Z0-9-]/.test(suffixChar ?? "")) {
        return {
          status: "ambiguous",
          start: lt,
          end: findHtmlBogusClose(html, nameEnd),
        };
      }
      cursor = Math.max(nameEnd, lt + 2);
      continue;
    }
    let after = nameEnd;
    while (after < html.length && isHtmlAsciiWhitespace(html[after])) after += 1;
    if (html[after] === ">") {
      return { status: "proper", start: lt, end: after + 1 };
    }
    return {
      status: "ambiguous",
      start: lt,
      end: findHtmlBogusClose(html, nameEnd),
    };
  }
  return { status: "none", start: html.length, end: html.length };
}

function tokenizeCanvasHtml(html: string): CanvasHtmlToken[] {
  const tokens: CanvasHtmlToken[] = [];
  const pushText = (start: number, end: number) => {
    if (end > start) tokens.push({ kind: "text", text: html.slice(start, end), start, end });
  };
  const openElements: CanvasOpenElement[] = [];
  const processEndTag = (name: string): string | undefined => {
    if (!stackHasForeignContent(openElements)) {
      for (let depth = openElements.length - 1; depth >= 0; depth -= 1) {
        if (openElements[depth]?.name === name) {
          openElements.length = depth;
          break;
        }
      }
      return undefined;
    }
    let matchDepth = -1;
    for (let depth = openElements.length - 1; depth >= 0; depth -= 1) {
      if (openElements[depth]?.name === name) {
        matchDepth = depth;
        break;
      }
    }
    if (matchDepth === -1) {
      return `end tag </${name}> does not match an open foreign-content element`;
    }
    const matched = openElements[matchDepth];
    const crossed = openElements.slice(matchDepth + 1);
    if (
      (matched?.namespace === "html" && crossed.length > 0) ||
      crossed.some(
        (element) => element.namespace === "html" || element.htmlIntegrationPoint || element.mathTextIntegrationPoint,
      )
    ) {
      return `end tag </${name}> crosses an HTML integration point, HTML child, or ancestor in foreign content`;
    }
    openElements.length = matchDepth;
    return undefined;
  };
  let index = 0;

  while (index < html.length) {
    const lt = html.indexOf("<", index);
    if (lt === -1) {
      pushText(index, html.length);
      break;
    }
    if (lt > index) pushText(index, lt);

    if (html.startsWith("<!--", lt)) {
      if (html.startsWith("<!-->", lt) || html.startsWith("<!--->", lt)) {
        const end = html.startsWith("<!-->", lt) ? lt + 5 : lt + 6;
        tokens.push({ kind: "ambiguous", reason: "abruptly closed HTML comment", start: lt, end });
        index = end;
        continue;
      }
      const close = html.indexOf("-->", lt + 4);
      const bangClose = html.indexOf("--!>", lt + 4);
      if (bangClose !== -1 && (close === -1 || bangClose < close)) {
        tokens.push({
          kind: "ambiguous",
          reason: "HTML comment closed with --!>",
          start: lt,
          end: bangClose + 4,
        });
        index = bangClose + 4;
        continue;
      }
      const end = close === -1 ? html.length : close + 3;
      tokens.push({ kind: "comment", start: lt, end });
      index = end;
      continue;
    }

    if (/^<!\[CDATA\[/i.test(html.slice(lt, lt + 9))) {
      tokens.push({ kind: "ambiguous", reason: "CDATA section in HTML markup", start: lt, end: lt + 9 });
      index = lt + 9;
      continue;
    }

    if (/^<!doctype(?:[ \t\n\f\r]|>)/i.test(html.slice(lt, lt + 10))) {
      const doctype = parseDoctypeToken(html, lt);
      tokens.push(doctype);
      index = doctype.end;
      continue;
    }

    if (html.startsWith("<!", lt) || html.startsWith("<?", lt)) {
      const gt = html.indexOf(">", lt + 2);
      const end = gt === -1 ? html.length : gt + 1;
      tokens.push({ kind: "comment", start: lt, end });
      index = end;
      continue;
    }

    if (html.startsWith("</", lt)) {
      const endTag = parseEndTagAt(html, lt);
      index = endTag.end;
      if (endTag.kind === "endTag") {
        const ambiguousReason = processEndTag(endTag.name);
        if (ambiguousReason) {
          tokens.push({
            kind: "ambiguous",
            reason: ambiguousReason,
            start: endTag.start,
            end: endTag.end,
          });
        } else {
          tokens.push(endTag);
        }
      } else {
        tokens.push(endTag);
      }
      continue;
    }

    if (!/[a-zA-Z]/.test(html[lt + 1] ?? "")) {
      tokens.push({ kind: "text", text: "<", start: lt, end: lt + 1 });
      index = lt + 1;
      continue;
    }

    const parsed = parseStartTagAt(html, lt);
    if (parsed.kind === "ambiguous") {
      tokens.push(parsed);
      index = parsed.end;
      continue;
    }
    if (parsed.tag.name === "noscript") {
      tokens.push({
        kind: "ambiguous",
        reason: "noscript rawtext depends on scripting mode and cannot be audited safely",
        start: parsed.tag.start,
        end: parsed.tag.end,
      });
      index = parsed.tag.end;
      continue;
    }
    tokens.push({ kind: "startTag", tag: parsed.tag, selfClosing: parsed.selfClosing });
    index = parsed.tag.end;
    const name = parsed.tag.name;
    const current = openElements[openElements.length - 1];
    let processAsHtml = !current || current.namespace === "html" || current.htmlIntegrationPoint;
    if (!processAsHtml && current?.mathTextIntegrationPoint && name !== "mglyph" && name !== "malignmark") {
      processAsHtml = true;
    }
    if (!processAsHtml && current?.namespace === "math" && current.name === "annotation-xml" && name === "svg") {
      processAsHtml = true;
    }
    if (!processAsHtml && isHtmlBreakoutTag(parsed.tag)) {
      while (openElements.length > 0) {
        const active = openElements[openElements.length - 1];
        if (!active || active.namespace === "html" || active.htmlIntegrationPoint || active.mathTextIntegrationPoint) {
          break;
        }
        openElements.pop();
      }
      processAsHtml = true;
    }
    const insertionNamespace: CanvasHtmlNamespace = processAsHtml
      ? name === "svg"
        ? "svg"
        : name === "math"
          ? "math"
          : "html"
      : current?.namespace === "math"
        ? "math"
        : "svg";
    const isRawText = insertionNamespace === "html" && HTML_RAW_TEXT_ELEMENTS.has(name);
    if (!isRawText) {
      const isVoid = insertionNamespace === "html" && HTML_VOID_ELEMENTS.has(name);
      const selfClosesForeign = insertionNamespace !== "html" && parsed.selfClosing;
      if (!isVoid && !selfClosesForeign) {
        openElements.push(createOpenElement(parsed.tag, insertionNamespace));
      }
      continue;
    }

    if (name === "plaintext") {
      pushText(index, html.length);
      index = html.length;
      continue;
    }

    const rawEnd = findRawTextEndTag(html, name, index);
    const contentEnd = rawEnd.status === "none" ? html.length : rawEnd.start;
    if (name === "script" && html.slice(index, contentEnd).includes("<!--")) {
      tokens.push({
        kind: "ambiguous",
        reason: "script rawtext with HTML comment escape",
        start: index,
        end: contentEnd,
      });
    }
    if (rawEnd.status === "proper") {
      pushText(index, rawEnd.start);
      tokens.push({ kind: "endTag", name, start: rawEnd.start, end: rawEnd.end });
      index = rawEnd.end;
    } else if (rawEnd.status === "ambiguous") {
      tokens.push({
        kind: "ambiguous",
        reason: `rawtext end tag for <${name}> with attributes or trailing solidus`,
        start: rawEnd.start,
        end: rawEnd.end,
      });
      index = rawEnd.end;
    } else {
      pushText(index, html.length);
      index = html.length;
    }
  }

  return tokens;
}

function assertNoAmbiguousTokens(tokens: CanvasHtmlToken[], label: string): void {
  const ambiguous = tokens.find((token) => token.kind === "ambiguous");
  if (ambiguous && ambiguous.kind === "ambiguous") {
    throw new Error(`Unsafe canvas component markup (${label}): ${ambiguous.reason}.`);
  }
}

function stripPreviewNavigationTags(html: string): string {
  const tokens = tokenizeCanvasHtml(html);
  assertNoAmbiguousTokens(tokens, "preview input");
  const forbidden = tokens.filter(
    (token): token is Extract<CanvasHtmlToken, { kind: "startTag" }> =>
      token.kind === "startTag" && (token.tag.name === "meta" || token.tag.name === "base"),
  );
  let stripped = html;
  if (forbidden.length > 0) {
    let result = "";
    let cursor = 0;
    for (const token of forbidden) {
      if (token.tag.start < cursor) continue;
      result += html.slice(cursor, token.tag.start);
      cursor = token.tag.end;
    }
    stripped = result + html.slice(cursor);
  }
  const residualTags = tokenizeCanvasHtml(stripped);
  assertNoAmbiguousTokens(residualTags, "stripped preview");
  const residual = residualTags.find(
    (token) => token.kind === "startTag" && (token.tag.name === "meta" || token.tag.name === "base"),
  );
  if (residual) {
    throw new Error("Unsafe canvas component markup: meta/base navigation tags remain after stripping.");
  }
  return stripped;
}

const CSP_NONCE_OR_HASH_RE = /^'(?:nonce-[a-z0-9+/_-]+=*|sha(?:256|384|512)-[a-z0-9+/_-]+=*)'$/i;
const JAVASCRIPT_URL_ATTRS = new Set([
  "href",
  "src",
  "action",
  "formaction",
  "xlink:href",
  "poster",
  "cite",
  "data",
  "background",
  "longdesc",
  "usemap",
  "manifest",
  "codebase",
  "ping",
  "srcset",
]);

const CSP_KNOWN_DIRECTIVES = new Set([
  "default-src",
  "script-src",
  "script-src-elem",
  "script-src-attr",
  "object-src",
  "frame-src",
  "base-uri",
  "form-action",
  "style-src",
  "style-src-elem",
  "img-src",
  "font-src",
  "media-src",
  "connect-src",
  "worker-src",
  "child-src",
  "manifest-src",
  "prefetch-src",
  "report-uri",
  "report-to",
]);

function parseCspDirectives(policy: string): Map<string, string[]> {
  const directives = new Map<string, string[]>();
  for (const rawDirective of policy.split(";")) {
    const trimmed = asciiTrim(rawDirective);
    if (!trimmed) continue;
    const parts = trimmed.split(/[ \t\n\f\r]+/);
    const name = asciiLower(parts.shift() ?? "");
    if (name && !directives.has(name)) directives.set(name, parts);
  }
  return directives;
}

function auditStrictCsp(policy: string, violations: SandboxViolation[]): boolean {
  const before = violations.length;
  const directives = parseCspDirectives(policy);

  for (const directive of directives.keys()) {
    if (!CSP_KNOWN_DIRECTIVES.has(directive)) {
      violations.push({
        ruleId: "CNV-004",
        description: `CSP directive "${directive}" is not recognized by the canvas policy auditor; unknown directives are rejected.`,
        target: `meta:CSP:${directive}`,
      });
    }
  }

  const requireNone = (directive: string) => {
    const sources = directives.get(directive);
    if (sources?.length !== 1 || sources[0]?.toLowerCase() !== "'none'") {
      violations.push({
        ruleId: "CNV-004",
        description: `CSP ${directive} must be exactly 'none'.`,
        target: `meta:CSP:${directive}`,
      });
    }
  };

  requireNone("default-src");
  requireNone("object-src");
  requireNone("frame-src");
  requireNone("base-uri");
  requireNone("form-action");

  const auditScriptDirective = (directive: string, sources: string[] | undefined, allowNone: boolean) => {
    if (!sources || sources.length === 0) {
      violations.push({
        ruleId: "CNV-004",
        description: `CSP ${directive} is missing; allow only nonce, hash, or 'none' sources.`,
        target: `meta:CSP:${directive}`,
      });
      return;
    }
    if (allowNone && sources.length === 1 && sources[0]?.toLowerCase() === "'none'") return;
    for (const source of sources) {
      if (CSP_NONCE_OR_HASH_RE.test(source)) continue;
      const lower = source.toLowerCase();
      if (lower === "'unsafe-inline'") {
        violations.push({
          ruleId: "CNV-004",
          description: `CSP allows 'unsafe-inline' in ${directive}; use a nonce or hash instead.`,
          target: `meta:CSP:${directive}`,
        });
      } else if (lower === "'unsafe-eval'") {
        violations.push({
          ruleId: "CNV-004",
          description: `CSP allows 'unsafe-eval' in ${directive}; remove it.`,
          target: `meta:CSP:${directive}`,
        });
      } else {
        violations.push({
          ruleId: "CNV-004",
          description: `CSP ${directive} must allow only nonces or hashes; disallowed source "${source}".`,
          target: `meta:CSP:${directive}`,
        });
      }
    }
  };

  auditScriptDirective("script-src", directives.get("script-src"), true);
  const scriptSrcElem = directives.get("script-src-elem");
  if (scriptSrcElem !== undefined) {
    auditScriptDirective("script-src-elem", scriptSrcElem, true);
  }
  const scriptSrcAttr = directives.get("script-src-attr");
  if (scriptSrcAttr !== undefined) {
    if (scriptSrcAttr.length !== 1 || scriptSrcAttr[0]?.toLowerCase() !== "'none'") {
      violations.push({
        ruleId: "CNV-004",
        description: "CSP script-src-attr must be exactly 'none'; inline event handlers are not allowed.",
        target: "meta:CSP:script-src-attr",
      });
    }
  }

  const fetchAllowedSources: Record<string, Set<string>> = {
    "style-src": new Set(["'none'", "'self'", "'unsafe-inline'", "data:"]),
    "style-src-elem": new Set(["'none'", "'self'", "'unsafe-inline'", "data:"]),
    "img-src": new Set(["'none'", "'self'", "data:"]),
    "font-src": new Set(["'none'", "'self'", "data:"]),
    "media-src": new Set(["'none'", "'self'", "data:"]),
    "connect-src": new Set(["'none'"]),
    "worker-src": new Set(["'none'"]),
    "child-src": new Set(["'none'"]),
    "manifest-src": new Set(["'none'"]),
    "prefetch-src": new Set(["'none'"]),
  };
  for (const [directive, allowed] of Object.entries(fetchAllowedSources)) {
    const sources = directives.get(directive);
    if (sources === undefined) continue;
    if (sources.length === 0) {
      violations.push({
        ruleId: "CNV-004",
        description: `CSP ${directive} must declare explicit sources.`,
        target: `meta:CSP:${directive}`,
      });
      continue;
    }
    for (const source of sources) {
      const lower = source.toLowerCase();
      const styleNonce =
        (directive === "style-src" || directive === "style-src-elem") && CSP_NONCE_OR_HASH_RE.test(source);
      if (allowed.has(lower) || styleNonce) continue;
      violations.push({
        ruleId: "CNV-004",
        description: `CSP ${directive} source "${source}" can reopen external fetch or tracking; use only ${[...allowed].join(", ")}.`,
        target: `meta:CSP:${directive}`,
      });
    }
  }

  for (const directive of ["report-uri", "report-to"]) {
    if (directives.has(directive)) {
      violations.push({
        ruleId: "CNV-004",
        description: `CSP ${directive} can exfiltrate reports to an external endpoint; remove it from canvas policies.`,
        target: `meta:CSP:${directive}`,
      });
    }
  }

  return violations.length === before;
}

function isJavascriptUrl(value: string): boolean {
  let normalized = "";
  for (const char of value) {
    const code = char.codePointAt(0) ?? 0;
    if (code > 0x20 && code !== 0x7f) normalized += char;
  }
  return normalized
    .toLowerCase()
    .split(",")
    .some((part) => part.startsWith("javascript:"));
}

// =========================================================================
// CNV-001: Live Component Preview Pipe
// =========================================================================

export function generateComponentPreview(input: PreviewInput): PreviewBundle {
  const previewId = `PREV-${randomBytes(4).toString("hex").toUpperCase()}`;
  const viewport = input.viewport || "desktop";
  const theme = input.theme || "light";
  const includeTailwind = input.includeTailwind !== false;
  const componentCode = stripPreviewNavigationTags(input.componentCode);
  const utilityCss = includeTailwind ? compileLocalUtilityCss(componentCode) : "";
  const scriptNonce = randomBytes(16).toString("base64");

  const viewportWidths: Record<ViewportMode, number> = {
    mobile: 390,
    tablet: 1024,
    compact: 1280,
    desktop: 1440,
    large: 1920,
    ultrawide: 2560,
    uhd: 3840,
    "4k": 3840,
    "5k": 5120,
    fluid: 0,
  };

  const width = viewportWidths[viewport];
  const cspPolicy = `default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${scriptNonce}'; img-src 'self' data:; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none';`;

  const containerStyle =
    width > 0
      ? `inline-size: 100%; max-inline-size: ${width}px; margin-inline: auto; border: 1px solid color-mix(in oklch, currentColor 12%, transparent); border-radius: clamp(0.5rem, 0.35rem + 0.4dvw, 0.875rem); box-shadow: 0 0.5rem 1.5rem -0.25rem color-mix(in oklch, currentColor 8%, transparent); min-block-size: 100dvh;`
      : "inline-size: 100%; min-block-size: 100dvh;";

  const renderedHtml = `<!DOCTYPE html>
<html lang="en" class="${theme}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <meta http-equiv="Content-Security-Policy" content="${cspPolicy}">
  <title>Canvas Preview: ${previewId}</title>
  <style>
    :root {
      /* Fluid typography: clamp-scaled bounds across viewports; fixed px allowed for stable details */
      --font-fluid-base: clamp(1rem, 0.95rem + 0.25dvw, 1.125rem);
      --font-fluid-h1: clamp(2rem, 1.3rem + 3dvw, 3.25rem);
      --font-fluid-h2: clamp(1.5rem, 1.1rem + 1.8dvw, 2.25rem);
      --font-fluid-h3: clamp(1.25rem, 1rem + 1dvw, 1.75rem);
      --font-fluid-sm: clamp(0.75rem, 0.7rem + 0.2dvw, 0.875rem);
      --space-fluid-xs: clamp(0.25rem, 0.2rem + 0.2dvw, 0.5rem);
      --space-fluid-sm: clamp(0.5rem, 0.4rem + 0.4dvw, 0.875rem);
      --space-fluid-md: clamp(1rem, 0.8rem + 0.8dvw, 1.5rem);
      --space-fluid-lg: clamp(1.5rem, 1.2rem + 1.5dvw, 2.5rem);
      --space-fluid-xl: clamp(2rem, 1.5rem + 2.5dvw, 4rem);
      --radius-fluid: clamp(0.5rem, 0.35rem + 0.4dvw, 0.875rem);
    }

    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
    }

    body {
      margin: 0;
      padding-inline: clamp(0.75rem, 2dvw, 2rem);
      padding-block: clamp(1rem, 2dvh, 2rem);
      background-color: ${theme === "dark" ? "oklch(0.14 0.02 260)" : "oklch(0.98 0.005 260)"};
      color: ${theme === "dark" ? "oklch(0.96 0.01 260)" : "oklch(0.18 0.02 260)"};
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: var(--font-fluid-base);
      line-height: 1.5;
      min-block-size: 100dvh;
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .canvas-container {
      ${containerStyle}
      background-color: ${theme === "dark" ? "oklch(0.18 0.02 260)" : "oklch(1 0 0)"};
      container-type: inline-size;
      overflow: visible;
      overflow-wrap: anywhere;
      padding-inline: clamp(1rem, 2.5cqi, 2.5rem);
      padding-block: clamp(1rem, 2.5cqi, 2.5rem) env(safe-area-inset-bottom, 0px);
    }

    /* Modern fluid typography hierarchy */
    h1 { font-size: var(--font-fluid-h1); line-height: 1.15; margin-block-end: var(--space-fluid-md); }
    h2 { font-size: var(--font-fluid-h2); line-height: 1.2; margin-block-end: var(--space-fluid-sm); }
    h3 { font-size: var(--font-fluid-h3); line-height: 1.3; margin-block-end: var(--space-fluid-xs); }
    p { font-size: var(--font-fluid-base); margin-block-end: var(--space-fluid-md); }
    small { font-size: var(--font-fluid-sm); }
  </style>${
    utilityCss
      ? `
  <style data-canvas-utilities="local-tailwind-v4-subset">
${utilityCss}
  </style>`
      : ""
  }
</head>
<body>
  <div class="canvas-container">
    ${componentCode}
  </div>
  <script nonce="${scriptNonce}">
    function sanitizeCanvasHtml(html) {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      doc.querySelectorAll('script,iframe,object,embed,link,meta,base').forEach((node) => node.remove());
      doc.querySelectorAll('*').forEach((el) => {
        for (const attr of [...el.attributes]) {
          if (/^on/i.test(attr.name) || attr.name === 'srcdoc') el.removeAttribute(attr.name);
        }
      });
      return doc.body.innerHTML;
    }
    window.addEventListener('message', (event) => {
      if (event.source !== window.parent || event.origin !== window.location.origin) return;
      if (event.data && event.data.type === 'CANVAS_UPDATE') {
        const container = document.querySelector('.canvas-container');
        if (container && event.data.html) {
          container.innerHTML = sanitizeCanvasHtml(String(event.data.html));
        }
      }
    });
  </script>
</body>
</html>`;

  return {
    previewId,
    viewport,
    viewportWidthPx: width,
    renderedHtml,
    cspPolicy,
    isSandboxed: true,
    includeTailwind,
    utilityCss,
    createdAt: new Date().toISOString(),
  };
}

// =========================================================================
// CNV-002: Dynamic OKLCH Palette Visualizer
// =========================================================================

export function parseOklchLightness(oklch: string): number {
  const match = oklch.match(/oklch\(\s*([\d.]+%?)/i);
  if (!match) return 0.5;
  const raw = match[1];
  const val = Number.parseFloat(raw);
  if (Number.isNaN(val)) return 0.5;
  return raw.endsWith("%") || val > 1 ? val / 100 : val;
}

interface OklchColor {
  l: number;
  c: number;
  h: number;
}

function parseOklch(value: string): OklchColor | null {
  const match = value.trim().match(/^oklch\(\s*([\d.]+%?)\s+([\d.]+%?)\s+([\d.]+)(?:deg)?(?:\s*\/\s*[\d.]+%?)?\s*\)$/i);
  if (!match) return null;
  const parseL = (raw: string) => (raw.endsWith("%") ? Number.parseFloat(raw) / 100 : Number.parseFloat(raw));
  const parseC = (raw: string) => (raw.endsWith("%") ? (Number.parseFloat(raw) / 100) * 0.4 : Number.parseFloat(raw));
  const l = parseL(match[1]);
  const c = parseC(match[2]);
  const h = Number.parseFloat(match[3]);
  if ([l, c, h].some((n) => Number.isNaN(n))) return null;
  return { l, c, h };
}

function oklchToRelativeLuminance(color: OklchColor): number {
  const rad = (color.h * Math.PI) / 180;
  const a = color.c * Math.cos(rad);
  const b = color.c * Math.sin(rad);
  const l_ = color.l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = color.l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = color.l - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  // Clip to the sRGB gamut for a conservative, measurable approximation.
  const [r, g, bl] = linear.map((channel) => Math.min(1, Math.max(0, channel)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
}

function relativeLuminanceFromHex(value: string): number | null {
  const match = value.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!match) return null;
  let hex = match[1];
  if (hex.length === 3)
    hex = hex
      .split("")
      .map((ch) => ch + ch)
      .join("");
  const channels = [0, 2, 4].map((index) => {
    const c = Number.parseInt(hex.slice(index, index + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function colorLuminance(value: string): number | null {
  const oklch = parseOklch(value);
  if (oklch) return oklchToRelativeLuminance(oklch);
  const hex = relativeLuminanceFromHex(value);
  if (hex !== null) return hex;
  return null;
}

export function calculateContrastRatio(l1: number, l2: number): number {
  const high = Math.max(l1, l2);
  const low = Math.min(l1, l2);
  return Number(((high + 0.05) / (low + 0.05)).toFixed(2));
}

function resolvePaletteColor(value: string, tokenMap: Map<string, string>): string {
  const trimmed = value.trim();
  if (tokenMap.has(trimmed)) return tokenMap.get(trimmed) as string;
  if (/^(?:oklch\(|#)/i.test(trimmed)) return trimmed;
  return trimmed;
}

function requiredRatio(level: ContrastLevel): number {
  return level === "normal-text" ? 4.5 : 3;
}

export function visualizeOklchPalette(config: OklchPaletteConfig): OklchPaletteReport {
  const audits: ColorAuditResult[] = [];
  const cssLines: string[] = [":root {"];
  const tokenMap = new Map<string, string>();

  for (const token of config.tokens) {
    tokenMap.set(token.name, token.oklchValue);
    audits.push({ tokenName: token.name, oklchValue: token.oklchValue, role: token.role });
    cssLines.push(`  --color-${token.name}: ${token.oklchValue};`);
  }

  cssLines.push("}");

  const contrastPairs: ContrastAuditResult[] = (config.pairs ?? []).map((pair) => {
    const level = pair.level ?? "normal-text";
    const threshold = requiredRatio(level);
    const fgValue = resolvePaletteColor(pair.foreground, tokenMap);
    const bgValue = resolvePaletteColor(pair.background, tokenMap);
    const fgLum = colorLuminance(fgValue);
    const bgLum = colorLuminance(bgValue);
    const label = pair.label ?? `${pair.foreground} on ${pair.background}`;
    if (fgLum === null || bgLum === null) {
      return {
        foreground: pair.foreground,
        background: pair.background,
        label,
        theme: pair.theme,
        level,
        requiredRatio: threshold,
        ratio: null,
        status: "NOT RUN",
        note: "Unresolvable colour value; measure in a browser or provide an OKLCH/hex value.",
      };
    }
    const ratio = calculateContrastRatio(fgLum, bgLum);
    return {
      foreground: pair.foreground,
      background: pair.background,
      label,
      theme: pair.theme,
      level,
      requiredRatio: threshold,
      ratio,
      status: ratio >= threshold ? "PASS" : "FAIL",
    };
  });

  const allCompliant = contrastPairs.length > 0 && contrastPairs.every((pair) => pair.status === "PASS");
  const failing = contrastPairs.filter((pair) => pair.status === "FAIL").length;
  const notRun = contrastPairs.filter((pair) => pair.status === "NOT RUN").length;

  let summary: string;
  if (contrastPairs.length === 0) {
    summary = `No foreground/background pairs provided for '${config.paletteName}'; contrast NOT RUN.`;
  } else if (allCompliant) {
    summary = `All ${contrastPairs.length} measured contrast pair(s) in '${config.paletteName}' pass their required thresholds.`;
  } else {
    summary = `${failing} pair(s) fail and ${notRun} pair(s) are NOT RUN for '${config.paletteName}'.`;
  }

  return {
    paletteName: config.paletteName,
    totalTokens: audits.length,
    tokensAudit: audits,
    contrastPairs,
    allCompliant,
    cssCustomProperties: cssLines.join("\n"),
    summary,
  };
}

// =========================================================================
// CNV-003: Interactive Mermaid Graph Exporter
// =========================================================================

function escapeMermaidSource(source: string): string {
  return source.replace(/&(?!(?:[a-zA-Z]+|#\d+|#x[0-9a-fA-F]+);)/g, "&amp;").replace(/</g, "&lt;");
}

export const MERMAID_RUNTIME_MAX_BYTES = 5 * 1024 * 1024;

function resolveLocalMermaidRuntime(options: MermaidExportOptions): string | null {
  if (options.runtimePath) {
    if (!/\.(?:js|mjs)$/i.test(options.runtimePath)) {
      throw new Error(`Local Mermaid runtime must use a .js or .mjs extension: ${options.runtimePath}`);
    }
    if (!fs.existsSync(options.runtimePath)) {
      throw new Error(`Local Mermaid runtime not found: ${options.runtimePath}`);
    }
    const stat = fs.statSync(options.runtimePath);
    if (!stat.isFile()) {
      throw new Error(`Local Mermaid runtime is not a file: ${options.runtimePath}`);
    }
    if (stat.size > MERMAID_RUNTIME_MAX_BYTES) {
      throw new Error(
        `Local Mermaid runtime exceeds the ${MERMAID_RUNTIME_MAX_BYTES / (1024 * 1024)} MiB (${MERMAID_RUNTIME_MAX_BYTES} byte) cap: ${options.runtimePath}`,
      );
    }
    const runtime = fs.readFileSync(options.runtimePath, "utf8");
    if (Buffer.byteLength(runtime, "utf8") > MERMAID_RUNTIME_MAX_BYTES) {
      throw new Error(
        `Local Mermaid runtime exceeds the ${MERMAID_RUNTIME_MAX_BYTES / (1024 * 1024)} MiB (${MERMAID_RUNTIME_MAX_BYTES} byte) cap: ${options.runtimePath}`,
      );
    }
    if (!runtime.trim()) {
      throw new Error(`Local Mermaid runtime is empty: ${options.runtimePath}`);
    }
    return runtime;
  }
  if (typeof options.localRuntime === "string" && options.localRuntime.trim()) {
    return options.localRuntime;
  }
  return null;
}

export function validateAndExportMermaidGraph(
  mermaidSource: string,
  options: MermaidExportOptions = {},
): MermaidExportResult {
  const errors: string[] = [];
  const scriptNonce = randomBytes(16).toString("base64");
  const runtimeCode = resolveLocalMermaidRuntime(options);
  const renderMode: MermaidExportResult["renderMode"] = runtimeCode ? "local-runtime" : "source-only";
  const trimmed = mermaidSource.trim();

  // 1. Identify graph type
  const supportedTypes = [
    "flowchart",
    "graph",
    "sequenceDiagram",
    "stateDiagram",
    "stateDiagram-v2",
    "classDiagram",
    "erDiagram",
  ];

  let graphType = "unknown";
  for (const t of supportedTypes) {
    if (trimmed.startsWith(t)) {
      graphType = t;
      break;
    }
  }

  if (graphType === "unknown") {
    errors.push("Invalid Mermaid header: must declare supported type (flowchart, sequenceDiagram, etc.)");
  }

  // 2. Syntax hazard audits
  const lines = trimmed.split("\n");
  let nodeCount = 0;
  let edgeCount = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Check for unquoted parens inside node brackets: id[Label (Extra)]
    if (/\[[^"]*\(.*?\)[^"]*\]/.test(line)) {
      errors.push(
        `Line ${i + 1}: Unquoted parentheses inside node bracket. Use id["Label (Extra)"] to avoid syntax errors.`,
      );
    }
    // Check for illegal HTML tags inside labels
    if (/<[a-z]+[^>]*>/i.test(line) && !line.includes("&lt;")) {
      errors.push(`Line ${i + 1}: Raw HTML tags detected inside Mermaid label. Replace with text or entities.`);
    }

    if (line.includes("-->") || line.includes("->>") || line.includes("--|") || line.includes("---")) {
      edgeCount++;
    }
    if (line.includes("[") || line.includes("(") || line.includes("{")) {
      nodeCount++;
    }
  }

  const isValid = errors.length === 0;
  const cspPolicy = `default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${scriptNonce}'; img-src data:; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none';`;
  const escapedSource = escapeMermaidSource(mermaidSource);
  const runtimeMarkup = runtimeCode
    ? `
  <script nonce="${scriptNonce}">
${runtimeCode.replace(/<\/script/gi, "<\\/script")}
  </script>
  <script nonce="${scriptNonce}">
    if (typeof mermaid !== "undefined") {
      mermaid.initialize({ startOnLoad: false, theme: "neutral" });
      if (typeof mermaid.run === "function") {
        Promise.resolve(mermaid.run({ querySelector: ".mermaid" })).catch(function (error) {
          console.error("Mermaid render failed:", error);
        });
      } else if (typeof mermaid.init === "function") {
        mermaid.init(undefined, document.querySelectorAll(".mermaid"));
      }
    }
  </script>`
    : "";
  const renderNote =
    renderMode === "local-runtime"
      ? "Rendered with a caller-supplied local Mermaid runtime; no external scripts were loaded."
      : "Source-only export: no Mermaid runtime was supplied. Pass a local runtime via --mermaid-runtime (or localRuntime/runtimePath) to render; external scripts are never fetched.";

  const exportedHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <meta http-equiv="Content-Security-Policy" content="${cspPolicy}">
  <title>Mermaid Canvas Export</title>
  <style>
    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
    }
    body {
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: clamp(0.95rem, 0.9rem + 0.25dvw, 1.125rem);
      line-height: 1.5;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      gap: clamp(0.75rem, 2dvh, 1.5rem);
      min-block-size: 100dvh;
      margin: 0;
      padding-inline: clamp(1rem, 2.5dvw, 2.5rem);
      padding-block: clamp(1rem, 2.5dvh, 2.5rem);
      background: oklch(0.98 0.005 260);
      color: oklch(0.18 0.02 260);
    }
    .mermaid-box {
      padding-inline: clamp(1.25rem, 3cqi, 2.5rem);
      padding-block: clamp(1.25rem, 3cqi, 2.5rem);
      background: oklch(1 0 0);
      border-radius: clamp(0.5rem, 0.4rem + 0.4dvw, 0.875rem);
      border: 1px solid color-mix(in oklch, currentColor 10%, transparent);
      box-shadow: 0 0.5rem 1.5rem -0.25rem color-mix(in oklch, currentColor 8%, transparent);
      max-inline-size: min(94dvw, 90rem);
      inline-size: 100%;
      overflow: auto;
    }
    .render-mode {
      font-size: clamp(0.8rem, 0.75rem + 0.2dvw, 0.95rem);
      max-inline-size: min(94dvw, 90rem);
      text-align: center;
    }
  </style>
</head>
<body data-render-mode="${renderMode}">
  <p class="render-mode" role="status">${renderNote}</p>
  <div class="mermaid-box">
    <pre class="mermaid">
${escapedSource}
    </pre>
  </div>${runtimeMarkup}
</body>
</html>`;

  const summary = isValid
    ? `Mermaid graph valid: ${graphType} with ${nodeCount} node(s) and ${edgeCount} edge(s); export mode: ${renderMode}.`
    : `Mermaid graph syntax error: ${errors.length} defect(s) detected.`;

  return {
    graphType,
    isValid,
    errors,
    nodeCount,
    edgeCount,
    renderMode,
    exportedHtml,
    summary,
  };
}

// =========================================================================
// CNV-004: Token-Gated Visual Sandbox Isolation
// =========================================================================

export function auditSandboxSecurity(htmlContent: string): SandboxSecurityReport {
  const violations: SandboxViolation[] = [];
  const tokens = tokenizeCanvasHtml(htmlContent);
  const tags: CanvasHtmlTag[] = [];
  const activeCspMetas: CanvasHtmlTag[] = [];
  let hasAmbiguous = false;
  let headPhase: "before" | "in" | "after" = "before";
  const stack: string[] = [];
  let templateDepth = 0;
  let activeCspCount = 0;
  let cspPlacementValid = true;
  let invalidCspContext = false;
  let dangerousBeforeFirstCsp = false;

  for (const token of tokens) {
    if (token.kind === "ambiguous") {
      hasAmbiguous = true;
      violations.push({
        ruleId: "CNV-004",
        description: `Ambiguous HTML construct cannot be audited safely: ${token.reason}.`,
        target: "html:ambiguous",
      });
      continue;
    }
    if (token.kind === "comment" || token.kind === "doctype") continue;
    if (token.kind === "text") {
      if (headPhase === "in" && templateDepth === 0 && stack[stack.length - 1] === "head" && /\S/.test(token.text)) {
        if (activeCspCount === 0) dangerousBeforeFirstCsp = true;
        headPhase = "after";
        const headIdx = stack.lastIndexOf("head");
        if (headIdx !== -1) stack.length = headIdx;
      }
      continue;
    }
    if (token.kind === "endTag") {
      if (token.name === "template" && templateDepth > 0) {
        templateDepth -= 1;
        continue;
      }
      if (templateDepth > 0) continue;
      if (token.name === "head" && headPhase === "in") {
        headPhase = "after";
        const headIdx = stack.lastIndexOf("head");
        if (headIdx !== -1) stack.length = headIdx;
        continue;
      }
      if (headPhase === "in") {
        const matchIdx = stack.lastIndexOf(token.name);
        if (matchIdx !== -1) stack.length = matchIdx;
      }
      continue;
    }

    const tag = token.tag;
    tags.push(tag);
    const rawHttpEquiv = tag.attrs.get("http-equiv");
    const httpEquiv = rawHttpEquiv === undefined ? undefined : asciiLower(rawHttpEquiv);
    const trimmedHttpEquiv = rawHttpEquiv === undefined ? undefined : rawHttpEquiv.trim().toLowerCase();
    const isCspMeta = tag.name === "meta" && httpEquiv === "content-security-policy";
    const looksLikeRefresh = trimmedHttpEquiv === "refresh";
    if (
      tag.name === "meta" &&
      trimmedHttpEquiv === "content-security-policy" &&
      httpEquiv !== "content-security-policy"
    ) {
      violations.push({
        ruleId: "CNV-004",
        description:
          "Content-Security-Policy meta http-equiv must match exactly without surrounding whitespace or non-ASCII padding.",
        target: "meta:CSP:http-equiv",
      });
      invalidCspContext = true;
    }

    if (tag.name === "template") {
      templateDepth += 1;
      continue;
    }
    if (templateDepth > 0) {
      if (isCspMeta) {
        violations.push({
          ruleId: "CNV-004",
          description:
            "Content-Security-Policy meta header inside template content is inert and cannot enforce the sandbox.",
          target: "meta:CSP:context",
        });
        invalidCspContext = true;
      }
      continue;
    }

    if (tag.name === "head") {
      if (headPhase === "before") {
        headPhase = "in";
        stack.push("head");
      }
      continue;
    }
    if (tag.name === "html") continue;
    if (tag.name === "body") {
      if (headPhase !== "after") {
        headPhase = "after";
        const headIdx = stack.lastIndexOf("head");
        if (headIdx !== -1) stack.length = headIdx;
      }
      continue;
    }

    if (headPhase === "before") {
      if (HEAD_ALLOWED_ELEMENTS.has(tag.name)) {
        headPhase = "in";
        stack.push("head");
      } else {
        headPhase = "after";
      }
    } else if (headPhase === "in" && stack[stack.length - 1] === "head" && !HEAD_ALLOWED_ELEMENTS.has(tag.name)) {
      headPhase = "after";
      if (stack[stack.length - 1] === "head") stack.pop();
    }

    if (isCspMeta) {
      const inActiveHead = headPhase === "in" && stack[stack.length - 1] === "head";
      if (inActiveHead) {
        if (activeCspCount === 0 && dangerousBeforeFirstCsp) {
          violations.push({
            ruleId: "CNV-004",
            description:
              "Content-Security-Policy meta header must precede executable, style, form, or URL-bearing content.",
            target: "meta:CSP:order",
          });
          cspPlacementValid = false;
        }
        activeCspMetas.push(tag);
        activeCspCount += 1;
      } else {
        violations.push({
          ruleId: "CNV-004",
          description:
            "Content-Security-Policy meta header must be a direct child of <head> outside inert or rawtext containers.",
          target: "meta:CSP:context",
        });
        invalidCspContext = true;
      }
      continue;
    }

    if (activeCspCount === 0 && headPhase !== "after") {
      if (tag.name === "meta") {
        if (httpEquiv === "refresh" || looksLikeRefresh) dangerousBeforeFirstCsp = true;
      } else if (!BENIGN_BEFORE_CSP.has(tag.name)) {
        dangerousBeforeFirstCsp = true;
      }
    }

    if (!HTML_VOID_ELEMENTS.has(tag.name)) {
      stack.push(tag.name);
    }
  }

  if (activeCspMetas.length === 0) {
    violations.push({
      ruleId: "CNV-004",
      description: "Visual canvas preview missing Content-Security-Policy meta header.",
      target: "meta:CSP",
    });
  }
  let cspStrict = activeCspMetas.length > 0;
  for (const meta of activeCspMetas) {
    const content = meta.attrs.get("content");
    if (content === undefined) {
      violations.push({
        ruleId: "CNV-004",
        description: "Content-Security-Policy meta header is missing its content attribute.",
        target: "meta:CSP:content",
      });
      cspStrict = false;
      continue;
    }
    if (!auditStrictCsp(content, violations)) cspStrict = false;
  }

  for (const tag of tags) {
    const rawHttpEquiv = tag.attrs.get("http-equiv");
    const httpEquiv = rawHttpEquiv === undefined ? undefined : asciiLower(rawHttpEquiv);
    const trimmedHttpEquiv = rawHttpEquiv === undefined ? undefined : rawHttpEquiv.trim().toLowerCase();
    if (tag.name === "meta" && (httpEquiv === "refresh" || trimmedHttpEquiv === "refresh")) {
      violations.push({
        ruleId: "CNV-004",
        description: "Meta refresh navigation is not allowed inside a visual sandbox page.",
        target: "meta:refresh",
      });
    }
    if (tag.name === "base") {
      violations.push({
        ruleId: "CNV-004",
        description: "Base element is not allowed inside a visual sandbox page.",
        target: "element:base",
      });
    }
    if (tag.name === "script" && (tag.attrs.has("src") || tag.attrs.has("href") || tag.attrs.has("xlink:href"))) {
      violations.push({
        ruleId: "CNV-004",
        description: "External script source is not allowed; use only a nonce or hash-scoped inline script.",
        target: "script:external",
      });
    }
    for (const [attrName, attrValue] of tag.attrs) {
      if (attrName.startsWith("on") && attrName.length > 2) {
        violations.push({
          ruleId: "CNV-004",
          description: `Inline event handler "${attrName}" is not allowed.`,
          target: `element:${tag.name}:${attrName}`,
        });
      }
      if (JAVASCRIPT_URL_ATTRS.has(attrName) && isJavascriptUrl(attrValue)) {
        violations.push({
          ruleId: "CNV-004",
          description: "javascript: URL is not allowed in sandbox markup.",
          target: `element:${tag.name}:${attrName}`,
        });
      }
    }
  }

  // Existing script-eval and credential checks run after CSP and markup checks.
  if (/eval\s*\(/i.test(htmlContent) || /document\.cookie/i.test(htmlContent)) {
    violations.push({
      ruleId: "CNV-004",
      description: "Potentially malicious script execution detected (eval or document.cookie access).",
      target: "script:eval_cookie",
    });
  }

  const credPatterns = [/sk-[a-zA-Z0-9]{24,}/, /gh[pousr]-[a-zA-Z0-9]{36,}/, /-----BEGIN\s+PRIVATE\s+KEY-----/];
  let hasCredentialLeaks = false;
  for (const pat of credPatterns) {
    if (pat.test(htmlContent)) {
      hasCredentialLeaks = true;
      violations.push({
        ruleId: "CNV-004",
        description: "Hardcoded secret or credential token detected inside visual canvas markup.",
        target: "dom:secret_token",
      });
    }
  }

  const isSecure = violations.length === 0;
  const summary = isSecure
    ? "Visual canvas sandbox certified: strict CSP verified and zero credentials exposed."
    : `Visual sandbox security violation: ${violations.length} defect(s) flagged.`;

  return {
    isSecure,
    cspEnforced: activeCspMetas.length > 0 && cspStrict && cspPlacementValid && !invalidCspContext && !hasAmbiguous,
    hasCredentialLeaks,
    violations,
    summary,
  };
}

// =========================================================================
// Standalone CLI Runner
// =========================================================================

export async function main() {
  const { values } = parseArgs({
    args: Bun.argv.slice(2),
    options: {
      "preview-component": { type: "boolean" },
      "audit-palette": { type: "boolean" },
      "export-mermaid": { type: "boolean" },
      "audit-sandbox": { type: "boolean" },
      input: { type: "string" },
      output: { type: "string" },
      viewport: { type: "string" },
      "mermaid-runtime": { type: "string" },
      json: { type: "boolean" },
    },
    strict: false,
  });

  if (values["preview-component"]) {
    if (!values.input || !fs.existsSync(values.input)) {
      console.error("Error: --input <component.html> is required for --preview-component.");
      process.exit(1);
    }
    const componentCode = fs.readFileSync(values.input, "utf8");
    const bundle = generateComponentPreview({
      componentCode,
      viewport: (values.viewport as ViewportMode) || "desktop",
    });

    if (values.output) {
      fs.writeFileSync(values.output, bundle.renderedHtml, "utf8");
    }

    if (values.json) {
      console.log(JSON.stringify(bundle, null, 2));
    } else {
      console.log(
        `Canvas preview generated: [${bundle.previewId}] Viewport: ${bundle.viewport} (${bundle.viewportWidthPx}px)`,
      );
      if (values.output) console.log(`Written to ${values.output}`);
    }
    return;
  }

  if (values["audit-palette"]) {
    if (!values.input || !fs.existsSync(values.input)) {
      console.error("Error: --input <palette.json> is required for --audit-palette.");
      process.exit(1);
    }
    const config: OklchPaletteConfig = JSON.parse(fs.readFileSync(values.input, "utf8"));
    const report = visualizeOklchPalette(config);

    if (values.json) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(`OKLCH Palette Audit: ${report.paletteName} — ${report.summary}`);
    }
    return;
  }

  if (values["export-mermaid"]) {
    if (!values.input || !fs.existsSync(values.input)) {
      console.error("Error: --input <graph.mmd> is required for --export-mermaid.");
      process.exit(1);
    }
    const mmd = fs.readFileSync(values.input, "utf8");
    const result = validateAndExportMermaidGraph(mmd, {
      ...(values["mermaid-runtime"] ? { runtimePath: String(values["mermaid-runtime"]) } : {}),
    });

    if (values.output && result.isValid) {
      fs.writeFileSync(values.output, result.exportedHtml, "utf8");
    }

    if (values.json) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      console.log(result.summary);
      if (!result.isValid) {
        console.error(result.errors.join("\n"));
      }
    }
    return;
  }

  if (values["audit-sandbox"]) {
    if (!values.input || !fs.existsSync(values.input)) {
      console.error("Error: --input <page.html> is required for --audit-sandbox.");
      process.exit(1);
    }
    const html = fs.readFileSync(values.input, "utf8");
    const report = auditSandboxSecurity(html);

    if (values.json) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(report.summary);
      if (!report.isSecure) {
        for (const v of report.violations) {
          console.error(`- [${v.ruleId}] ${v.target}: ${v.description}`);
        }
      }
    }
    return;
  }

  console.log(
    "Usage: canvas-relay.ts [--preview-component|--audit-palette|--export-mermaid|--audit-sandbox] [--mermaid-runtime <local-runtime.js|.mjs>] [options]",
  );
}

if (import.meta.main) {
  main().catch((err) => {
    console.error("CanvasRelay Fatal:", err);
    process.exit(1);
  });
}
