#!/usr/bin/env bun

/**
 * logo-geometry.ts — offline SVG logo geometry checks, reference-distance
 * comparison, and static preview sheets.
 *
 * Commands:
 *   bun logo-geometry.ts measure <logo.svg> [--json] [--out <file>]
 *   bun logo-geometry.ts compare <candidate.svg> --references <a.svg,b.svg> [--json] [--out <file>]
 *   bun logo-geometry.ts sheet <logo.svg> --out <preview.html> [--name <label>] [--references <a.svg>]
 *
 * Uses only local Node/Bun APIs. No network requests and no external binaries.
 * Geometry is a deterministic approximation from flattened vector paths and a
 * fixed sampling grid. It is not a legal clearance check, not a renderer, and
 * not proof of optical legibility; those remain human and rendered checks.
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { parseArgs } from "node:util";

export const LOGO_GRID = 96;
const COMPARE_GRID = 48;
const DEFAULT_LIGHT_BG = "#ffffff";
const DEFAULT_DARK_BG = "#111111";
const SMALL_STROKE_MIN_PX = 0.75;
const SMALL_SPAN_MIN_PX = 8;
const MIN_CONTRAST = 3;

export type LogoStatus = "PASS" | "FAIL" | "NOT RUN" | "N/A";

export interface Point {
  x: number;
  y: number;
}

interface Subpath {
  points: Point[];
  closed: boolean;
}

interface ParsedElement {
  tag: string;
  subpaths: Subpath[];
  fill: string;
  stroke: string;
  strokeWidth: number;
  fillRule: "nonzero" | "evenodd";
  curved: number;
  linear: number;
}

interface ViewBox {
  minX: number;
  minY: number;
  width: number;
  height: number;
}

export interface LogoCheck {
  id: string;
  label: string;
  status: LogoStatus;
  evidence?: string;
  reason?: string;
}

export interface ContrastReading {
  paint: string;
  lightRatio: number;
  darkRatio: number;
  lightPass: boolean;
  darkPass: boolean;
}

export interface LogoMetrics {
  file: string;
  viewBox: ViewBox;
  aspectRatio: number;
  shapeCount: number;
  subpathCount: number;
  counterCount: number;
  paintCount: number;
  fills: string[];
  strokes: string[];
  strokeWidths: number[];
  density: number;
  balance: { x: number; y: number; score: number; centroid: Point };
  symmetry: { horizontal: number; vertical: number };
  margins: { left: number; right: number; top: number; bottom: number; min: number };
  corners: { curvedRatio: number; sharpTurns: number };
  smallSize: { strokePxAt16: number; minSpanPxAt16: number };
  contrast: ContrastReading[];
  checks: LogoCheck[];
  warnings: string[];
  notRun: string[];
}

export interface ReferenceComparison {
  file: string;
  distance: number;
  similarity: number;
  aspectDelta: number;
  densityDelta: number;
  verdict: "DISTINCT" | "REVIEW" | "TOO_CLOSE";
}

export interface LogoComparison {
  candidate: string;
  references: ReferenceComparison[];
  nearest: ReferenceComparison | null;
  verdict: "DISTINCT" | "REVIEW" | "TOO_CLOSE" | "NO_REFERENCES";
  thresholds: { reviewAt: number; tooCloseAt: number };
  legalClearance: false;
  disclaimer: string;
}

const COMPARE_DISCLAIMER =
  "Geometric similarity only, against the supplied references. It does not search trademarks or grant legal clearance; a DISTINCT verdict only means the measured shapes are not near copies of those references.";

function parseAttributes(source: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const re = /([a-zA-Z_:][\w:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  for (const match of source.matchAll(re)) {
    attrs[match[1].toLowerCase()] = (match[2] ?? match[3] ?? "").trim();
  }
  return attrs;
}

function parseNumber(value: string | undefined): number | null {
  if (!value) return null;
  const cleaned = value.trim().replace(/px$/i, "");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

function parseOpacity(attrs: Record<string, string>): number {
  const raw = attrs["fill-opacity"] ?? attrs.opacity;
  const n = parseNumber(raw);
  return n === null ? 1 : n;
}

function parseViewBox(source: string): ViewBox {
  const rootMatch = source.match(/<svg\b([^>]*)>/i);
  const attrs = parseAttributes(rootMatch?.[1] ?? source.slice(0, 400));
  const rawBox = attrs.viewbox;
  if (rawBox) {
    const parts = rawBox
      .split(/[\s,]+/)
      .map((part) => Number(part))
      .filter((n) => Number.isFinite(n));
    if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
      return { minX: parts[0], minY: parts[1], width: parts[2], height: parts[3] };
    }
  }
  const width = parseNumber(attrs.width) ?? 100;
  const height = parseNumber(attrs.height) ?? 100;
  return { minX: 0, minY: 0, width: width > 0 ? width : 100, height: height > 0 ? height : 100 };
}

type Matrix = [number, number, number, number, number, number];
const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0];

function multiplyMatrix(a: Matrix, b: Matrix): Matrix {
  return [
    a[0] * b[0] + a[2] * b[1],
    a[1] * b[0] + a[3] * b[1],
    a[0] * b[2] + a[2] * b[3],
    a[1] * b[2] + a[3] * b[3],
    a[0] * b[4] + a[2] * b[5] + a[4],
    a[1] * b[4] + a[3] * b[5] + a[5],
  ];
}

function parseTransform(raw: string | undefined): Matrix {
  if (!raw) return IDENTITY;
  let result: Matrix = IDENTITY;
  const re = /(translate|scale|rotate|matrix|skewX|skewY)\s*\(([^)]*)\)/gi;
  for (const match of raw.matchAll(re)) {
    const name = match[1].toLowerCase();
    const args = match[2]
      .split(/[\s,]+/)
      .map((part) => Number(part))
      .filter((n) => Number.isFinite(n));
    let step: Matrix = IDENTITY;
    if (name === "translate") {
      step = [1, 0, 0, 1, args[0] ?? 0, args[1] ?? 0];
    } else if (name === "scale") {
      step = [args[0] ?? 1, 0, 0, args[1] ?? args[0] ?? 1, 0, 0];
    } else if (name === "rotate") {
      const angle = ((args[0] ?? 0) * Math.PI) / 180;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const cx = args[1] ?? 0;
      const cy = args[2] ?? 0;
      const rotation: Matrix = [cos, sin, -sin, cos, 0, 0];
      const toOrigin: Matrix = [1, 0, 0, 1, -cx, -cy];
      const back: Matrix = [1, 0, 0, 1, cx, cy];
      step = multiplyMatrix(back, multiplyMatrix(rotation, toOrigin));
    } else if (name === "matrix" && args.length >= 6) {
      step = [args[0], args[1], args[2], args[3], args[4], args[5]];
    } else if (name === "skewx") {
      step = [1, 0, Math.tan(((args[0] ?? 0) * Math.PI) / 180), 1, 0, 0];
    } else if (name === "skewy") {
      step = [1, Math.tan(((args[0] ?? 0) * Math.PI) / 180), 0, 1, 0, 0];
    }
    result = multiplyMatrix(result, step);
  }
  return result;
}

function applyMatrix(point: Point, matrix: Matrix): Point {
  return {
    x: matrix[0] * point.x + matrix[2] * point.y + matrix[4],
    y: matrix[1] * point.x + matrix[3] * point.y + matrix[5],
  };
}

function sampleCubic(p0: Point, c1: Point, c2: Point, p1: Point, steps = 12): Point[] {
  const out: Point[] = [];
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    const a = mt * mt * mt;
    const b = 3 * mt * mt * t;
    const c = 3 * mt * t * t;
    const d = t * t * t;
    out.push({
      x: a * p0.x + b * c1.x + c * c2.x + d * p1.x,
      y: a * p0.y + b * c1.y + c * c2.y + d * p1.y,
    });
  }
  return out;
}

function sampleQuad(p0: Point, c1: Point, p1: Point, steps = 10): Point[] {
  const out: Point[] = [];
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    out.push({
      x: mt * mt * p0.x + 2 * mt * t * c1.x + t * t * p1.x,
      y: mt * mt * p0.y + 2 * mt * t * c1.y + t * t * p1.y,
    });
  }
  return out;
}

function vectorAngle(ux: number, uy: number, vx: number, vy: number): number {
  const dot = ux * vx + uy * vy;
  const len = Math.hypot(ux, uy) * Math.hypot(vx, vy);
  if (len === 0) return 0;
  return Math.acos(Math.max(-1, Math.min(1, dot / len)));
}

function flattenArc(
  p0: Point,
  rxIn: number,
  ryIn: number,
  rotationDeg: number,
  largeArc: number,
  sweep: number,
  p1: Point,
  steps = 14,
): Point[] {
  let rx = Math.abs(rxIn);
  let ry = Math.abs(ryIn);
  if (rx === 0 || ry === 0 || (p0.x === p1.x && p0.y === p1.y)) return [p1];
  const phi = (rotationDeg * Math.PI) / 180;
  const cosPhi = Math.cos(phi);
  const sinPhi = Math.sin(phi);
  const dx = (p0.x - p1.x) / 2;
  const dy = (p0.y - p1.y) / 2;
  const x1p = cosPhi * dx + sinPhi * dy;
  const y1p = -sinPhi * dx + cosPhi * dy;
  const lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
  if (lambda > 1) {
    const scale = Math.sqrt(lambda);
    rx *= scale;
    ry *= scale;
  }
  const numerator = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p;
  const denominator = rx * rx * y1p * y1p + ry * ry * x1p * x1p;
  const coef = (largeArc === sweep ? -1 : 1) * Math.sqrt(Math.max(0, numerator / denominator));
  const cxp = (coef * (rx * y1p)) / ry;
  const cyp = (coef * (-ry * x1p)) / rx;
  const cx = cosPhi * cxp - sinPhi * cyp + (p0.x + p1.x) / 2;
  const cy = sinPhi * cxp + cosPhi * cyp + (p0.y + p1.y) / 2;
  const startAngle = Math.atan2((y1p - cyp) / ry, (x1p - cxp) / rx);
  const endAngle = Math.atan2((-y1p - cyp) / ry, (-x1p - cxp) / rx);
  let delta = endAngle - startAngle;
  if (sweep && delta < 0) delta += Math.PI * 2;
  if (!sweep && delta > 0) delta -= Math.PI * 2;
  const out: Point[] = [];
  for (let i = 1; i <= steps; i++) {
    const angle = startAngle + (delta * i) / steps;
    const x = cx + rx * Math.cos(angle) * cosPhi - ry * Math.sin(angle) * sinPhi;
    const y = cy + rx * Math.cos(angle) * sinPhi + ry * Math.sin(angle) * cosPhi;
    out.push({ x, y });
  }
  return out;
}

const PATH_TOKEN_RE = /[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g;

function parsePathData(d: string): { subpaths: Subpath[]; curved: number; linear: number } {
  const tokens = d.match(PATH_TOKEN_RE) ?? [];
  const subpaths: Subpath[] = [];
  let current: Subpath | null = null;
  let i = 0;
  let cmd = "";
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  let prevCubic: Point | null = null;
  let prevQuad: Point | null = null;
  let curved = 0;
  let linear = 0;

  const startSubpath = (x: number, y: number, move: boolean) => {
    if (move || !current) {
      current = { points: [{ x, y }], closed: false };
      subpaths.push(current);
    }
  };
  const nextNumber = (): number => {
    const raw = tokens[i++];
    const n = Number(raw);
    return Number.isFinite(n) ? n : 0;
  };

  while (i < tokens.length) {
    const token = tokens[i];
    if (/^[a-zA-Z]$/.test(token)) {
      cmd = token;
      i++;
    } else if (!cmd) {
      break;
    }
    if (cmd === "Z" || cmd === "z") {
      if (current) current.closed = true;
      cx = sx;
      cy = sy;
      prevCubic = null;
      prevQuad = null;
      continue;
    }
    const relative = cmd === cmd.toLowerCase();
    const upper = cmd.toUpperCase();
    if (upper === "M") {
      const x = nextNumber() + (relative ? cx : 0);
      const y = nextNumber() + (relative ? cy : 0);
      startSubpath(x, y, true);
      cx = x;
      cy = y;
      sx = x;
      sy = y;
      prevCubic = null;
      prevQuad = null;
      cmd = relative ? "l" : "L";
      continue;
    }
    if (!current) startSubpath(cx, cy, true);
    const active = current as Subpath;
    if (upper === "L") {
      const x = nextNumber() + (relative ? cx : 0);
      const y = nextNumber() + (relative ? cy : 0);
      active.points.push({ x, y });
      cx = x;
      cy = y;
      linear++;
      prevCubic = null;
      prevQuad = null;
    } else if (upper === "H") {
      const x = nextNumber() + (relative ? cx : 0);
      active.points.push({ x, y: cy });
      cx = x;
      linear++;
      prevCubic = null;
      prevQuad = null;
    } else if (upper === "V") {
      const y = nextNumber() + (relative ? cy : 0);
      active.points.push({ x: cx, y });
      cy = y;
      linear++;
      prevCubic = null;
      prevQuad = null;
    } else if (upper === "C") {
      const x1 = nextNumber() + (relative ? cx : 0);
      const y1 = nextNumber() + (relative ? cy : 0);
      const x2 = nextNumber() + (relative ? cx : 0);
      const y2 = nextNumber() + (relative ? cy : 0);
      const x = nextNumber() + (relative ? cx : 0);
      const y = nextNumber() + (relative ? cy : 0);
      active.points.push(...sampleCubic({ x: cx, y: cy }, { x: x1, y: y1 }, { x: x2, y: y2 }, { x, y }));
      prevCubic = { x: x2, y: y2 };
      prevQuad = null;
      cx = x;
      cy = y;
      curved++;
    } else if (upper === "S") {
      const x2 = nextNumber() + (relative ? cx : 0);
      const y2 = nextNumber() + (relative ? cy : 0);
      const x = nextNumber() + (relative ? cx : 0);
      const y = nextNumber() + (relative ? cy : 0);
      const c1 = prevCubic ? { x: 2 * cx - prevCubic.x, y: 2 * cy - prevCubic.y } : { x: cx, y: cy };
      active.points.push(...sampleCubic({ x: cx, y: cy }, c1, { x: x2, y: y2 }, { x, y }));
      prevCubic = { x: x2, y: y2 };
      prevQuad = null;
      cx = x;
      cy = y;
      curved++;
    } else if (upper === "Q") {
      const x1 = nextNumber() + (relative ? cx : 0);
      const y1 = nextNumber() + (relative ? cy : 0);
      const x = nextNumber() + (relative ? cx : 0);
      const y = nextNumber() + (relative ? cy : 0);
      active.points.push(...sampleQuad({ x: cx, y: cy }, { x: x1, y: y1 }, { x, y }));
      prevQuad = { x: x1, y: y1 };
      prevCubic = null;
      cx = x;
      cy = y;
      curved++;
    } else if (upper === "T") {
      const x = nextNumber() + (relative ? cx : 0);
      const y = nextNumber() + (relative ? cy : 0);
      const c1 = prevQuad ? { x: 2 * cx - prevQuad.x, y: 2 * cy - prevQuad.y } : { x: cx, y: cy };
      active.points.push(...sampleQuad({ x: cx, y: cy }, c1, { x, y }));
      prevQuad = c1;
      prevCubic = null;
      cx = x;
      cy = y;
      curved++;
    } else if (upper === "A") {
      const rx = nextNumber();
      const ry = nextNumber();
      const rotation = nextNumber();
      const largeArc = nextNumber() ? 1 : 0;
      const sweep = nextNumber() ? 1 : 0;
      const x = nextNumber() + (relative ? cx : 0);
      const y = nextNumber() + (relative ? cy : 0);
      active.points.push(...flattenArc({ x: cx, y: cy }, rx, ry, rotation, largeArc, sweep, { x, y }));
      prevCubic = null;
      prevQuad = null;
      cx = x;
      cy = y;
      curved++;
    } else {
      i++;
    }
  }
  return { subpaths, curved, linear };
}

function parsePointsList(raw: string | undefined): Point[] {
  if (!raw) return [];
  const nums = (raw.match(/[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g) ?? []).map(Number);
  const out: Point[] = [];
  for (let i = 0; i + 1 < nums.length; i += 2) out.push({ x: nums[i], y: nums[i + 1] });
  return out;
}

function roundedRectPoints(x: number, y: number, w: number, h: number, rx: number, ry: number): Point[] {
  const rX = Math.min(Math.max(0, rx), w / 2);
  const rY = Math.min(Math.max(0, ry), h / 2);
  if (rX === 0 || rY === 0) {
    return [
      { x, y },
      { x: x + w, y },
      { x: x + w, y: y + h },
      { x, y: y + h },
    ];
  }
  const points: Point[] = [];
  const corners = [
    { cx: x + w - rX, cy: y + rY, start: -Math.PI / 2 },
    { cx: x + w - rX, cy: y + h - rY, start: 0 },
    { cx: x + rX, cy: y + h - rY, start: Math.PI / 2 },
    { cx: x + rX, cy: y + rY, start: Math.PI },
  ];
  for (const corner of corners) {
    for (let i = 0; i <= 6; i++) {
      const angle = corner.start + (Math.PI / 2) * (i / 6);
      points.push({ x: corner.cx + Math.cos(angle) * rX, y: corner.cy + Math.sin(angle) * rY });
    }
  }
  return points;
}

function elementSubpaths(tag: string, attrs: Record<string, string>): Subpath[] {
  if (tag === "path") {
    return parsePathData(attrs.d ?? "").subpaths;
  }
  if (tag === "rect") {
    const x = parseNumber(attrs.x) ?? 0;
    const y = parseNumber(attrs.y) ?? 0;
    const w = parseNumber(attrs.width) ?? 0;
    const h = parseNumber(attrs.height) ?? 0;
    if (w <= 0 || h <= 0) return [];
    const rx = parseNumber(attrs.rx) ?? 0;
    const ry = parseNumber(attrs.ry) ?? rx;
    return [{ points: roundedRectPoints(x, y, w, h, rx, ry), closed: true }];
  }
  if (tag === "circle" || tag === "ellipse") {
    const cx = parseNumber(attrs.cx) ?? 0;
    const cy = parseNumber(attrs.cy) ?? 0;
    const rx = tag === "circle" ? (parseNumber(attrs.r) ?? 0) : (parseNumber(attrs.rx) ?? 0);
    const ry = tag === "circle" ? (parseNumber(attrs.r) ?? 0) : (parseNumber(attrs.ry) ?? 0);
    if (rx <= 0 || ry <= 0) return [];
    const points: Point[] = [];
    for (let i = 0; i < 32; i++) {
      const angle = (Math.PI * 2 * i) / 32;
      points.push({ x: cx + Math.cos(angle) * rx, y: cy + Math.sin(angle) * ry });
    }
    return [{ points, closed: true }];
  }
  if (tag === "polygon" || tag === "polyline") {
    const points = parsePointsList(attrs.points);
    return points.length >= 2 ? [{ points, closed: tag === "polygon" }] : [];
  }
  if (tag === "line") {
    return [
      {
        points: [
          { x: parseNumber(attrs.x1) ?? 0, y: parseNumber(attrs.y1) ?? 0 },
          { x: parseNumber(attrs.x2) ?? 0, y: parseNumber(attrs.y2) ?? 0 },
        ],
        closed: false,
      },
    ];
  }
  return [];
}

interface SvgContext {
  matrix: Matrix;
  fill: string;
  stroke: string;
  strokeWidth: number;
}

function parseSvg(source: string): {
  viewBox: ViewBox;
  elements: ParsedElement[];
  warnings: string[];
} {
  const warnings: string[] = [];
  if (/<script\b/i.test(source)) warnings.push("Script element present and ignored.");
  if (/<style\b/i.test(source)) {
    warnings.push("Style block present; only presentation attributes and inherited group attributes are measured.");
  }
  if (/<text\b/i.test(source)) {
    warnings.push(
      "Text elements are not measured; convert wordmarks to outlined paths or measure the mark separately.",
    );
  }
  if (/<image\b/i.test(source)) {
    warnings.push("Embedded raster image elements are not measured.");
  }
  const stripped = source
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[\s\S]*?<\/style>/gi, "")
    .replace(/<defs\b[\s\S]*?<\/defs>/gi, "")
    .replace(/<clipPath\b[\s\S]*?<\/clipPath>/gi, "")
    .replace(/<mask\b[\s\S]*?<\/mask>/gi, "")
    .replace(/<symbol\b[\s\S]*?<\/symbol>/gi, "")
    .replace(/<pattern\b[\s\S]*?<\/pattern>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");
  const rootMatch = stripped.match(/<svg\b([^>]*)>/i);
  const rootAttrs = parseAttributes(rootMatch?.[1] ?? "");
  const rootContext: SvgContext = {
    matrix: parseTransform(rootAttrs.transform),
    fill: rootAttrs.fill ?? "#000000",
    stroke: rootAttrs.stroke ?? "none",
    strokeWidth: parseNumber(rootAttrs["stroke-width"]) ?? 1,
  };
  const stack: SvgContext[] = [rootContext];
  const elements: ParsedElement[] = [];
  const tokenRe = /<(\/?)([a-zA-Z][\w:-]*)\b([^>]*?)(\/?)>/g;
  for (const match of stripped.matchAll(tokenRe)) {
    const closing = match[1] === "/";
    const tag = match[2].toLowerCase();
    const rawAttrs = match[3] ?? "";
    const selfClosing = match[4] === "/";
    if (tag === "g" || tag === "a" || tag === "svg") {
      if (closing) {
        if (stack.length > 1) stack.pop();
        continue;
      }
      if (tag === "svg" && stack.length === 1) continue;
      if (selfClosing) continue;
      const attrs = parseAttributes(rawAttrs);
      const parent = stack[stack.length - 1];
      stack.push({
        matrix: multiplyMatrix(parent.matrix, parseTransform(attrs.transform)),
        fill: attrs.fill ?? parent.fill,
        stroke: attrs.stroke ?? parent.stroke,
        strokeWidth: parseNumber(attrs["stroke-width"]) ?? parent.strokeWidth,
      });
      continue;
    }
    if (closing || tag === "svg") continue;
    if (!["path", "rect", "circle", "ellipse", "polygon", "polyline", "line"].includes(tag)) continue;
    const attrs = parseAttributes(rawAttrs);
    const parent = stack[stack.length - 1];
    const fill = attrs.fill ?? parent.fill;
    const stroke = attrs.stroke ?? parent.stroke;
    const strokeWidthRaw = parseNumber(attrs["stroke-width"]) ?? parent.strokeWidth;
    const matrix = multiplyMatrix(parent.matrix, parseTransform(attrs.transform));
    const determinant = matrix[0] * matrix[3] - matrix[1] * matrix[2];
    const scale = Number.isFinite(determinant) && determinant !== 0 ? Math.sqrt(Math.abs(determinant)) : 1;
    const opacity = parseOpacity(attrs);
    const effectiveFill = opacity === 0 ? "none" : fill;
    const effectiveStroke = opacity === 0 ? "none" : stroke;
    const localPath = tag === "path" ? parsePathData(attrs.d ?? "") : null;
    const rawSubpaths = elementSubpaths(tag, attrs);
    if (rawSubpaths.length === 0) continue;
    const subpaths = rawSubpaths.map((subpath) => ({
      points: subpath.points.map((point) => applyMatrix(point, matrix)),
      closed: subpath.closed,
    }));
    const curved = localPath?.curved ?? (tag === "circle" || tag === "ellipse" ? 1 : 0);
    const linear = localPath?.linear ?? 1;
    elements.push({
      tag,
      subpaths,
      fill: effectiveFill,
      stroke: effectiveStroke,
      strokeWidth: strokeWidthRaw * scale,
      fillRule: (attrs["fill-rule"] ?? "").toLowerCase() === "evenodd" ? "evenodd" : "nonzero",
      curved,
      linear,
    });
  }
  return { viewBox: parseViewBox(source), elements, warnings };
}

function paintColor(paint: string): string | null {
  const value = paint.trim().toLowerCase();
  if (!value || value === "none" || value === "transparent" || value.startsWith("url(")) return null;
  if (value === "currentcolor") return null;
  if (/^#[0-9a-f]{3}$/.test(value)) {
    return `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`;
  }
  if (/^#[0-9a-f]{6}$/.test(value)) return value;
  if (/^#[0-9a-f]{8}$/.test(value)) return value.slice(0, 7);
  const rgb = value.match(/^rgba?\(([^)]+)\)$/);
  if (rgb) {
    const parts = rgb[1].split(/[\s,/]+/).filter(Boolean);
    if (parts.length >= 3) {
      const channels = parts.slice(0, 3).map((part) => {
        const n = part.endsWith("%") ? (Number(part.slice(0, -1)) / 100) * 255 : Number(part);
        if (!Number.isFinite(n)) return null;
        return Math.max(0, Math.min(255, Math.round(n)));
      });
      if (channels.every((n): n is number => n !== null)) {
        return `#${channels.map((n) => n.toString(16).padStart(2, "0")).join("")}`;
      }
    }
  }
  const named: Record<string, string> = {
    black: "#000000",
    white: "#ffffff",
    red: "#ff0000",
    green: "#008000",
    blue: "#0000ff",
    gray: "#808080",
    grey: "#808080",
    silver: "#c0c0c0",
    navy: "#000080",
    teal: "#008080",
    orange: "#ffa500",
    yellow: "#ffff00",
    purple: "#800080",
    maroon: "#800000",
    olive: "#808000",
    lime: "#00ff00",
    aqua: "#00ffff",
    fuchsia: "#ff00ff",
  };
  return named[value] ?? null;
}

function channelLuminance(hex: string): number {
  const value = hex.replace("#", "");
  const channels = [0, 2, 4].map((index) => parseInt(value.slice(index, index + 2), 16) / 255);
  const linear = channels.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

export function contrastBetween(foreground: string, background: string): number {
  const a = channelLuminance(foreground);
  const b = channelLuminance(background);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

function toGridPoint(point: Point, viewBox: ViewBox, grid: number): Point {
  return {
    x: ((point.x - viewBox.minX) / viewBox.width) * grid,
    y: ((point.y - viewBox.minY) / viewBox.height) * grid,
  };
}

function rasterize(
  elements: ParsedElement[],
  viewBox: ViewBox,
  grid: number,
): { mask: Uint8Array; filled: number; stroked: number } {
  const mask = new Uint8Array(grid * grid);
  let filled = 0;
  let stroked = 0;
  for (const element of elements) {
    const subpaths = element.subpaths.map((subpath) => ({
      points: subpath.points.map((point) => toGridPoint(point, viewBox, grid)),
      closed: subpath.closed,
    }));
    if (element.fill !== "none" && paintColor(element.fill) !== null) {
      filled++;
      const edges: Array<{ p1: Point; p2: Point; direction: number }> = [];
      for (const subpath of subpaths) {
        for (let i = 0; i + 1 < subpath.points.length; i++) {
          const p1 = subpath.points[i];
          const p2 = subpath.points[i + 1];
          edges.push({ p1, p2, direction: p2.y > p1.y ? 1 : -1 });
        }
        if (subpath.points.length > 2) {
          const p1 = subpath.points[subpath.points.length - 1];
          const p2 = subpath.points[0];
          edges.push({ p1, p2, direction: p2.y > p1.y ? 1 : -1 });
        }
      }
      for (let row = 0; row < grid; row++) {
        const y = row + 0.5;
        const crossings: Array<{ x: number; direction: number }> = [];
        for (const edge of edges) {
          const { p1, p2 } = edge;
          if ((p1.y <= y && p2.y > y) || (p2.y <= y && p1.y > y)) {
            crossings.push({
              x: p1.x + ((y - p1.y) * (p2.x - p1.x)) / (p2.y - p1.y),
              direction: edge.direction,
            });
          }
        }
        for (let col = 0; col < grid; col++) {
          const cx = col + 0.5;
          let winding = 0;
          let count = 0;
          for (const crossing of crossings) {
            if (crossing.x > cx) {
              winding += crossing.direction;
              count++;
            }
          }
          const inside = element.fillRule === "evenodd" ? count % 2 === 1 : winding !== 0;
          if (inside) mask[row * grid + col] = 1;
        }
      }
    }
    if (element.stroke !== "none" && paintColor(element.stroke) !== null && element.strokeWidth > 0) {
      stroked++;
      const radius = Math.max(0.35, (element.strokeWidth / Math.min(viewBox.width, viewBox.height)) * grid * 0.5);
      for (const subpath of subpaths) {
        const segments: Array<[Point, Point]> = [];
        for (let i = 0; i + 1 < subpath.points.length; i++) segments.push([subpath.points[i], subpath.points[i + 1]]);
        if (subpath.closed && subpath.points.length > 2) {
          segments.push([subpath.points[subpath.points.length - 1], subpath.points[0]]);
        }
        for (const [p1, p2] of segments) {
          const length = Math.hypot(p2.x - p1.x, p2.y - p1.y);
          const steps = Math.max(1, Math.ceil(length / Math.max(0.5, radius * 0.4)));
          for (let step = 0; step <= steps; step++) {
            const t = step / steps;
            const cx = p1.x + (p2.x - p1.x) * t;
            const cy = p1.y + (p2.y - p1.y) * t;
            const minX = Math.max(0, Math.floor(cx - radius));
            const maxX = Math.min(grid - 1, Math.ceil(cx + radius));
            const minY = Math.max(0, Math.floor(cy - radius));
            const maxY = Math.min(grid - 1, Math.ceil(cy + radius));
            for (let row = minY; row <= maxY; row++) {
              for (let col = minX; col <= maxX; col++) {
                const dx = col + 0.5 - cx;
                const dy = row + 0.5 - cy;
                if (dx * dx + dy * dy <= radius * radius) mask[row * grid + col] = 1;
              }
            }
          }
        }
      }
    }
  }
  return { mask, filled, stroked };
}

function countCounters(mask: Uint8Array, grid: number): number {
  const visited = new Uint8Array(grid * grid);
  const queue: number[] = [];
  for (let row = 0; row < grid; row++) {
    for (let col = 0; col < grid; col++) {
      if (row !== 0 && col !== 0 && row !== grid - 1 && col !== grid - 1) continue;
      const index = row * grid + col;
      if (mask[index] === 0 && visited[index] === 0) {
        visited[index] = 1;
        queue.push(index);
      }
    }
  }
  while (queue.length > 0) {
    const index = queue.pop() as number;
    const row = Math.floor(index / grid);
    const col = index % grid;
    const neighbors = [
      [row - 1, col],
      [row + 1, col],
      [row, col - 1],
      [row, col + 1],
    ];
    for (const [nr, nc] of neighbors) {
      if (nr < 0 || nc < 0 || nr >= grid || nc >= grid) continue;
      const next = nr * grid + nc;
      if (mask[next] === 0 && visited[next] === 0) {
        visited[next] = 1;
        queue.push(next);
      }
    }
  }
  const seen = new Uint8Array(grid * grid);
  let counters = 0;
  for (let start = 0; start < grid * grid; start++) {
    if (mask[start] === 1 || visited[start] === 1 || seen[start] === 1) continue;
    let area = 0;
    const inner: number[] = [start];
    seen[start] = 1;
    while (inner.length > 0) {
      const index = inner.pop() as number;
      area++;
      const row = Math.floor(index / grid);
      const col = index % grid;
      const neighbors = [
        [row - 1, col],
        [row + 1, col],
        [row, col - 1],
        [row, col + 1],
      ];
      for (const [nr, nc] of neighbors) {
        if (nr < 0 || nc < 0 || nr >= grid || nc >= grid) continue;
        const next = nr * grid + nc;
        if (mask[next] === 0 && visited[next] === 0 && seen[next] === 0) {
          seen[next] = 1;
          inner.push(next);
        }
      }
    }
    if (area >= 2) counters++;
  }
  return counters;
}

function maskSymmetry(mask: Uint8Array, grid: number, axis: "horizontal" | "vertical"): number {
  let intersection = 0;
  let union = 0;
  for (let row = 0; row < grid; row++) {
    for (let col = 0; col < grid; col++) {
      const a = mask[row * grid + col] === 1;
      const mirroredCol = axis === "horizontal" ? grid - 1 - col : col;
      const mirroredRow = axis === "vertical" ? grid - 1 - row : row;
      const b = mask[mirroredRow * grid + mirroredCol] === 1;
      if (a && b) intersection++;
      if (a || b) union++;
    }
  }
  return union === 0 ? 0 : Number((intersection / union).toFixed(3));
}

interface CroppedMask {
  mask: Uint8Array;
  aspect: number;
  density: number;
  empty: boolean;
}

function cropNormalized(mask: Uint8Array, grid: number, target: number): CroppedMask {
  let minRow = grid;
  let maxRow = -1;
  let minCol = grid;
  let maxCol = -1;
  let ink = 0;
  for (let row = 0; row < grid; row++) {
    for (let col = 0; col < grid; col++) {
      if (mask[row * grid + col] === 1) {
        ink++;
        if (row < minRow) minRow = row;
        if (row > maxRow) maxRow = row;
        if (col < minCol) minCol = col;
        if (col > maxCol) maxCol = col;
      }
    }
  }
  const out = new Uint8Array(target * target);
  if (ink === 0 || maxRow < minRow || maxCol < minCol) {
    return { mask: out, aspect: 1, density: 0, empty: true };
  }
  const boxW = maxCol - minCol + 1;
  const boxH = maxRow - minRow + 1;
  // Fit the cropped mark into the square comparison grid without stretching,
  // so aspect-ratio changes reduce similarity instead of being normalised away.
  const scale = target / Math.max(boxW, boxH);
  const scaledW = boxW * scale;
  const scaledH = boxH * scale;
  const offsetX = (target - scaledW) / 2;
  const offsetY = (target - scaledH) / 2;
  for (let row = 0; row < target; row++) {
    for (let col = 0; col < target; col++) {
      const localX = (col + 0.5 - offsetX) / scale;
      const localY = (row + 0.5 - offsetY) / scale;
      if (localX < 0 || localY < 0 || localX >= boxW || localY >= boxH) continue;
      const srcCol = Math.min(maxCol, minCol + Math.floor(localX));
      const srcRow = Math.min(maxRow, minRow + Math.floor(localY));
      out[row * target + col] = mask[srcRow * grid + srcCol];
    }
  }
  return {
    mask: out,
    aspect: Number((boxW / boxH).toFixed(3)),
    density: Number((ink / (grid * grid)).toFixed(4)),
    empty: false,
  };
}

function computeSharpTurns(elements: ParsedElement[]): number {
  let turns = 0;
  for (const element of elements) {
    for (const subpath of element.subpaths) {
      const pts = subpath.points;
      if (pts.length < 3) continue;
      const limit = subpath.closed ? pts.length : pts.length - 2;
      for (let i = 0; i < limit; i++) {
        const prev = pts[(i - 1 + pts.length) % pts.length];
        const cur = pts[i];
        const next = pts[(i + 1) % pts.length];
        const ux = cur.x - prev.x;
        const uy = cur.y - prev.y;
        const vx = next.x - cur.x;
        const vy = next.y - cur.y;
        if (Math.hypot(ux, uy) < 1e-6 || Math.hypot(vx, vy) < 1e-6) continue;
        const angle = vectorAngle(ux, uy, vx, vy);
        if (angle > (50 * Math.PI) / 180) turns++;
      }
    }
  }
  return turns;
}

export interface MeasureOptions {
  lightBg?: string;
  darkBg?: string;
}

function normalizeHex(value: string | undefined, fallback: string): string {
  if (!value) return fallback;
  const color = paintColor(value);
  return color ?? fallback;
}

export function measureLogo(source: string, file = "logo.svg", options: MeasureOptions = {}): LogoMetrics {
  if (!/<svg\b/i.test(source)) throw new Error(`Input is not an SVG document: ${file}`);
  const { viewBox, elements, warnings } = parseSvg(source);
  if (elements.length === 0) warnings.push("No supported vector shapes were found.");
  const { mask } = rasterize(elements, viewBox, LOGO_GRID);
  let ink = 0;
  let sumX = 0;
  let sumY = 0;
  let minCol = LOGO_GRID;
  let maxCol = -1;
  let minRow = LOGO_GRID;
  let maxRow = -1;
  for (let row = 0; row < LOGO_GRID; row++) {
    for (let col = 0; col < LOGO_GRID; col++) {
      if (mask[row * LOGO_GRID + col] === 1) {
        ink++;
        sumX += col + 0.5;
        sumY += row + 0.5;
        if (col < minCol) minCol = col;
        if (col > maxCol) maxCol = col;
        if (row < minRow) minRow = row;
        if (row > maxRow) maxRow = row;
      }
    }
  }
  const density = Number((ink / (LOGO_GRID * LOGO_GRID)).toFixed(4));
  const hasInk = ink > 0;
  const bbox = hasInk
    ? {
        left: minCol / LOGO_GRID,
        right: (maxCol + 1) / LOGO_GRID,
        top: minRow / LOGO_GRID,
        bottom: (maxRow + 1) / LOGO_GRID,
      }
    : { left: 0, right: 0, top: 0, bottom: 0 };
  const bboxW = Math.max(1e-6, bbox.right - bbox.left);
  const bboxH = Math.max(1e-6, bbox.bottom - bbox.top);
  const centroidNorm = hasInk ? { x: sumX / ink / LOGO_GRID, y: sumY / ink / LOGO_GRID } : { x: 0, y: 0 };
  const centerX = (bbox.left + bbox.right) / 2;
  const centerY = (bbox.top + bbox.bottom) / 2;
  const balanceX = hasInk ? Number(((centroidNorm.x - centerX) / bboxW).toFixed(3)) : 0;
  const balanceY = hasInk ? Number(((centroidNorm.y - centerY) / bboxH).toFixed(3)) : 0;
  const balanceScore = Number(Math.max(0, 1 - Math.min(1, Math.hypot(balanceX, balanceY))).toFixed(3));
  const margins = {
    left: Number(bbox.left.toFixed(3)),
    right: Number((1 - bbox.right).toFixed(3)),
    top: Number(bbox.top.toFixed(3)),
    bottom: Number((1 - bbox.bottom).toFixed(3)),
    min: Number(Math.min(bbox.left, 1 - bbox.right, bbox.top, 1 - bbox.bottom).toFixed(3)),
  };

  const fills = new Set<string>();
  const strokes = new Set<string>();
  const strokeWidths: number[] = [];
  const rawPaints = new Set<string>();
  let curved = 0;
  let linear = 0;
  for (const element of elements) {
    curved += element.curved;
    linear += element.linear;
    if (element.fill !== "none") {
      const color = paintColor(element.fill);
      if (color) {
        fills.add(color);
        rawPaints.add(color);
      } else if (element.fill && element.fill !== "none" && !element.fill.startsWith("url(")) {
        warnings.push(`Unresolved fill paint: ${element.fill}`);
      }
    }
    if (element.stroke !== "none") {
      const color = paintColor(element.stroke);
      if (color) {
        strokes.add(color);
        rawPaints.add(color);
      } else if (element.stroke && element.stroke !== "none" && !element.stroke.startsWith("url(")) {
        warnings.push(`Unresolved stroke paint: ${element.stroke}`);
      }
    }
    if (element.stroke !== "none" && element.strokeWidth > 0) {
      const width = Number(((element.strokeWidth / Math.min(viewBox.width, viewBox.height)) * 16).toFixed(3));
      strokeWidths.push(width);
    }
  }
  const minStrokeAt16 = strokeWidths.length > 0 ? Math.min(...strokeWidths) : 0;
  const minSpanAt16 = hasInk
    ? Number(
        (
          (Math.min(bboxW * viewBox.width, bboxH * viewBox.height) / Math.max(viewBox.width, viewBox.height)) *
          16
        ).toFixed(2),
      )
    : 0;

  const lightBg = normalizeHex(options.lightBg, DEFAULT_LIGHT_BG);
  const darkBg = normalizeHex(options.darkBg, DEFAULT_DARK_BG);
  const contrast: ContrastReading[] = [...rawPaints].sort().map((paint) => {
    const lightRatio = contrastBetween(paint, lightBg);
    const darkRatio = contrastBetween(paint, darkBg);
    return {
      paint,
      lightRatio,
      darkRatio,
      lightPass: lightRatio >= MIN_CONTRAST,
      darkPass: darkRatio >= MIN_CONTRAST,
    };
  });

  const checks: LogoCheck[] = [
    {
      id: "ink",
      label: "Vector ink present",
      status: hasInk ? "PASS" : "FAIL",
      evidence: `${ink} sampled cells across ${LOGO_GRID}x${LOGO_GRID} grid; density ${density}.`,
    },
    {
      id: "stroke-width-at-16px",
      label: "Minimum stroke width at 16px (geometry proxy)",
      status: strokeWidths.length === 0 ? "N/A" : minStrokeAt16 >= SMALL_STROKE_MIN_PX ? "PASS" : "FAIL",
      evidence:
        strokeWidths.length === 0
          ? "No stroke paint declared."
          : `Minimum normalized stroke is ${minStrokeAt16}px at 16px (threshold ${SMALL_STROKE_MIN_PX}px).`,
      reason: strokeWidths.length === 0 ? "No stroke paint to measure." : undefined,
    },
    {
      id: "ink-span-at-16px",
      label: "Minimum ink span at 16px (geometry proxy)",
      status: !hasInk ? "FAIL" : minSpanAt16 >= SMALL_SPAN_MIN_PX ? "PASS" : "FAIL",
      evidence: `Shortest ink dimension projects to ${minSpanAt16}px at 16px (threshold ${SMALL_SPAN_MIN_PX}px).`,
    },
    {
      id: "contrast-proxy",
      label: "Paint contrast against light and dark backgrounds",
      status:
        contrast.length === 0
          ? "NOT RUN"
          : contrast.every((reading) => reading.lightPass || reading.darkPass)
            ? "PASS"
            : "FAIL",
      evidence:
        contrast.length === 0
          ? "No parseable fill or stroke paint."
          : contrast
              .map(
                (reading) =>
                  `${reading.paint}: light ${reading.lightRatio}:1 / dark ${reading.darkRatio}:1 (target ${MIN_CONTRAST}:1 on at least one)`,
              )
              .join("; "),
      reason: contrast.length === 0 ? "Paint values were unresolved." : undefined,
    },
    {
      id: "reference-distance",
      label: "Nearest-reference distance",
      status: "NOT RUN",
      reason: "Run the compare command with the supplied references; distance never proves legal clearance.",
    },
    {
      id: "rendered-16px-legibility",
      label: "Rendered 16px optical legibility and mono check",
      status: "NOT RUN",
      reason: "Requires an actual rendered preview at 16px and human optical review; geometry alone cannot certify it.",
    },
    {
      id: "trademark-clearance",
      label: "Trademark search and legal clearance",
      status: "NOT RUN",
      reason:
        "Trademark clearance needs a separate search by the owner or legal professional; geometry is not legal advice.",
    },
  ];

  const notRun = checks
    .filter((check) => check.status === "NOT RUN")
    .map((check) => `${check.label}: ${check.reason ?? "Not run."}`);

  return {
    file,
    viewBox,
    aspectRatio: Number((viewBox.width / viewBox.height).toFixed(3)),
    shapeCount: elements.length,
    subpathCount: elements.reduce((sum, element) => sum + element.subpaths.length, 0),
    counterCount: countCounters(mask, LOGO_GRID),
    paintCount: rawPaints.size,
    fills: [...fills].sort(),
    strokes: [...strokes].sort(),
    strokeWidths,
    density,
    balance: { x: balanceX, y: balanceY, score: balanceScore, centroid: centroidNorm },
    symmetry: {
      horizontal: maskSymmetry(mask, LOGO_GRID, "horizontal"),
      vertical: maskSymmetry(mask, LOGO_GRID, "vertical"),
    },
    margins,
    corners: {
      curvedRatio: curved + linear === 0 ? 0 : Number((curved / (curved + linear)).toFixed(3)),
      sharpTurns: computeSharpTurns(elements),
    },
    smallSize: { strokePxAt16: minStrokeAt16, minSpanPxAt16: minSpanAt16 },
    contrast,
    checks,
    warnings: [...new Set(warnings)],
    notRun,
  };
}

function cropMaskFromSource(source: string): { cropped: CroppedMask; metrics: LogoMetrics } {
  const { viewBox, elements } = parseSvg(source);
  const { mask } = rasterize(elements, viewBox, LOGO_GRID);
  return {
    cropped: cropNormalized(mask, LOGO_GRID, COMPARE_GRID),
    metrics: measureLogo(source),
  };
}

export interface CompareOptions {
  reviewAt?: number;
  tooCloseAt?: number;
}

export function compareLogos(
  candidateSource: string,
  references: Array<{ file: string; source: string }>,
  candidateFile = "candidate.svg",
  options: CompareOptions = {},
): LogoComparison {
  const reviewAt = options.reviewAt ?? 0.7;
  const tooCloseAt = options.tooCloseAt ?? 0.85;
  if (!(reviewAt > 0 && reviewAt < 1) || !(tooCloseAt > 0 && tooCloseAt <= 1) || tooCloseAt < reviewAt) {
    throw new Error("Invalid thresholds: require 0 < reviewAt < 1 and reviewAt <= tooCloseAt <= 1.");
  }
  const candidate = cropMaskFromSource(candidateSource);
  const comparisons: ReferenceComparison[] = references.map((reference) => {
    const ref = cropMaskFromSource(reference.source);
    let intersection = 0;
    let union = 0;
    for (let i = 0; i < candidate.cropped.mask.length; i++) {
      const a = candidate.cropped.mask[i] === 1;
      const b = ref.cropped.mask[i] === 1;
      if (a && b) intersection++;
      if (a || b) union++;
    }
    const similarity = union === 0 ? 0 : Number((intersection / union).toFixed(3));
    const distance = Number((1 - similarity).toFixed(3));
    const verdict: ReferenceComparison["verdict"] =
      similarity >= tooCloseAt ? "TOO_CLOSE" : similarity >= reviewAt ? "REVIEW" : "DISTINCT";
    return {
      file: reference.file,
      distance,
      similarity,
      aspectDelta: Number(Math.abs(candidate.cropped.aspect - ref.cropped.aspect).toFixed(3)),
      densityDelta: Number(Math.abs(candidate.metrics.density - ref.metrics.density).toFixed(3)),
      verdict,
    };
  });
  const nearest = comparisons.length
    ? comparisons.reduce((best, current) => (current.distance < best.distance ? current : best))
    : null;
  return {
    candidate: candidateFile,
    references: comparisons,
    nearest,
    verdict: nearest ? nearest.verdict : "NO_REFERENCES",
    thresholds: { reviewAt, tooCloseAt },
    legalClearance: false,
    disclaimer: COMPARE_DISCLAIMER,
  };
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const PREVIEW_CSP = "default-src 'none'; style-src 'unsafe-inline'; img-src data:";

function sanitizeSvg(source: string): string {
  let safe = source;
  for (const tag of ["script", "style", "foreignObject"]) {
    safe = safe
      .replace(new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}\\s*>`, "gi"), "")
      .replace(new RegExp(`<${tag}\\b[^>]*/>`, "gi"), "")
      .replace(new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*$`, "gi"), "");
  }
  return safe
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/\s(?:xlink:)?href\s*=\s*(?:"(?!#)[^"]*"|'(?!#)[^']*'|[^\s>]+)/gi, "");
}

function ensureSvgNamespace(source: string): string {
  const root = source.match(/<svg\b([^>]*)>/i);
  if (!root) return source;
  if (/\sxmlns\s*=\s*(?:"[^"]*"|'[^']*')/i.test(root[1] ?? "")) return source;
  return source.replace(
    /<svg\b([^>]*)>/i,
    (_match, attrs: string) => `<svg xmlns="http://www.w3.org/2000/svg"${attrs}>`,
  );
}

export function renderPreviewSheet(
  name: string,
  source: string,
  metrics: LogoMetrics,
  comparison?: LogoComparison,
): string {
  const safeSvg = ensureSvgNamespace(sanitizeSvg(source));
  const previewSrc = `data:image/svg+xml;base64,${Buffer.from(safeSvg, "utf8").toString("base64")}`;
  const previewImage = (alt: string) => `<img src="${previewSrc}" alt="${escapeHtml(alt)}">`;
  const sizes = [16, 32, 64, 128, 256];
  const sizeCells = sizes
    .map(
      (size) =>
        `<figure class="preview"><div class="stage" style="min-height:${Math.max(size, 32)}px"><div class="mark" style="width:${size}px;height:${size}px">${previewImage(`${name} logo preview at ${size}px`)}</div></div><figcaption>${size}px</figcaption></figure>`,
    )
    .join("\n");
  const contexts = (["light", "dark"] as const)
    .map(
      (theme) =>
        `<section class="context ${theme}"><h3>${theme === "light" ? "Light background" : "Dark background"}</h3><div class="context-row"><div class="mark preview-128">${previewImage(`${name} logo on ${theme} background`)}</div><div class="mark preview-128 mono">${previewImage(`${name} logo on ${theme} background, monochrome preview`)}</div></div><p class="caption">Colour and monochrome proxy; rendered legibility remains NOT RUN until reviewed at 16px.</p></section>`,
    )
    .join("\n");
  const contrastRows = metrics.contrast.length
    ? metrics.contrast
        .map(
          (reading) =>
            `<tr><td><code>${escapeHtml(reading.paint)}</code></td><td>${reading.lightRatio}:1</td><td>${reading.darkRatio}:1</td><td>${reading.lightPass ? "PASS" : "FAIL"} / ${reading.darkPass ? "PASS" : "FAIL"}</td></tr>`,
        )
        .join("\n")
    : `<tr><td colspan="4">No parseable paint; contrast NOT RUN.</td></tr>`;
  const checkRows = metrics.checks
    .map(
      (check) =>
        `<tr><td>${escapeHtml(check.label)}</td><td><strong>${check.status}</strong></td><td>${escapeHtml(checkText(check))}</td></tr>`,
    )
    .join("\n");
  const comparisonBlock = comparison
    ? `<h2>Reference distance</h2>
<p class="disclaimer">${escapeHtml(comparison.disclaimer)}</p>
<table><thead><tr><th>Reference</th><th>Distance</th><th>Similarity</th><th>Aspect delta</th><th>Density delta</th><th>Verdict</th></tr></thead><tbody>
${comparison.references
  .map(
    (reference) =>
      `<tr><td>${escapeHtml(reference.file)}</td><td>${reference.distance}</td><td>${reference.similarity}</td><td>${reference.aspectDelta}</td><td>${reference.densityDelta}</td><td><strong>${reference.verdict}</strong></td></tr>`,
  )
  .join("\n")}
</tbody></table>
<p><strong>Nearest verdict:</strong> ${comparison.verdict} (review at similarity ≥ ${comparison.thresholds.reviewAt}, too close at ≥ ${comparison.thresholds.tooCloseAt}). <strong>Legal clearance:</strong> not checked; this is not a trademark clearance statement.</p>`
    : `<h2>Reference distance</h2>
<p class="disclaimer">NOT RUN: pass one or more references to the compare command. Distance only measures geometric similarity to those references and never grants legal clearance.</p>`;
  const warnings = metrics.warnings.length
    ? `<h2>Parser warnings</h2><ul>${metrics.warnings.map((warning) => `<li>${escapeHtml(warning)}</li>`).join("")}</ul>`
    : "";
  const notRun = metrics.notRun.length
    ? `<h2>Not run</h2><ul>${metrics.notRun.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`
    : "";

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${PREVIEW_CSP}">
<title>Logo preview sheet — ${escapeHtml(name)}</title>
<style>
  :root { color-scheme: light; --ink: #141414; --muted: #4a4a4a; --line: #d6d6d6; --paper: #f6f5f2; --card: #ffffff; --accent: #1b4d3e; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 32px; font: 15px/1.5 system-ui, sans-serif; color: var(--ink); background: var(--paper); }
  main { max-width: 1080px; margin: 0 auto; }
  h1 { margin: 0 0 6px; font-size: 30px; line-height: 1.15; }
  h2 { margin: 34px 0 10px; font-size: 20px; }
  h3 { margin: 0 0 12px; font-size: 15px; }
  .meta { color: var(--muted); margin: 0 0 22px; }
  .disclaimer { padding: 12px 14px; border-left: 4px solid var(--accent); background: #eef4f1; }
  .previews { display: flex; flex-wrap: wrap; gap: 14px; align-items: end; }
  .preview { margin: 0; padding: 12px; background: var(--card); border: 1px solid var(--line); border-radius: 8px; }
  .stage { display: grid; place-items: center; }
  .mark { display: grid; place-items: center; overflow: hidden; }
  .mark img { width: 100%; height: 100%; display: block; object-fit: contain; }
  figcaption { margin-top: 8px; text-align: center; font-size: 12px; color: var(--muted); }
  .contexts { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; }
  .context { padding: 18px; border-radius: 10px; border: 1px solid var(--line); }
  .context.light { background: #ffffff; }
  .context.dark { background: #111111; color: #f2f2f2; }
  .context-row { display: flex; gap: 18px; align-items: center; }
  .preview-128 { width: 128px; height: 128px; }
  .context.dark .preview-128 { background: #111111; }
  .context.light .preview-128 { background: #ffffff; }
  .mono img { filter: grayscale(1); }
  .caption { font-size: 12px; color: inherit; opacity: 0.8; margin: 12px 0 0; }
  table { width: 100%; border-collapse: collapse; background: var(--card); }
  th, td { text-align: left; vertical-align: top; padding: 8px 10px; border: 1px solid var(--line); font-size: 13px; }
  th { background: #ecebe7; }
  code { font-size: 12px; }
  @media (max-width: 520px) { body { padding: 18px; } .mark { max-width: 100%; } }
</style>
</head>
<body>
<main>
<h1>Logo preview sheet — ${escapeHtml(name)}</h1>
<p class="meta">Offline static sheet · aspect ${metrics.aspectRatio} · ${metrics.shapeCount} shape(s) · ${metrics.subpathCount} subpath(s) · ${metrics.counterCount} counter(s) · density ${metrics.density}</p>
<p class="disclaimer">This sheet is a geometry and preview aid, not legal clearance and not proof of optical legibility. Actual 16px legibility, mono legibility, and trademark clearance are NOT RUN until a person reviews them.</p>
<h2>Size previews</h2>
<div class="previews">${sizeCells}</div>
<h2>Context previews</h2>
<div class="contexts">${contexts}</div>
<h2>Geometry metrics</h2>
<table><tbody>
<tr><th>ViewBox</th><td>${metrics.viewBox.width} × ${metrics.viewBox.height} (origin ${metrics.viewBox.minX}, ${metrics.viewBox.minY})</td></tr>
<tr><th>Balance (centroid offset)</th><td>x ${metrics.balance.x}, y ${metrics.balance.y} (score ${metrics.balance.score})</td></tr>
<tr><th>Symmetry</th><td>horizontal ${metrics.symmetry.horizontal}, vertical ${metrics.symmetry.vertical}</td></tr>
<tr><th>Margins (normalized)</th><td>min ${metrics.margins.min} (L ${metrics.margins.left}, R ${metrics.margins.right}, T ${metrics.margins.top}, B ${metrics.margins.bottom})</td></tr>
<tr><th>Corner profile</th><td>curved ratio ${metrics.corners.curvedRatio}, sharp-turn estimate ${metrics.corners.sharpTurns}</td></tr>
<tr><th>Small-size proxy</th><td>min stroke ${metrics.smallSize.strokePxAt16}px at 16px, shortest ink span ${metrics.smallSize.minSpanPxAt16}px at 16px</td></tr>
<tr><th>Paints</th><td>${metrics.paintCount} (fills: ${escapeHtml(metrics.fills.join(", ") || "none")}; strokes: ${escapeHtml(metrics.strokes.join(", ") || "none")})</td></tr>
</tbody></table>
<h2>Contrast proxy</h2>
<table><thead><tr><th>Paint</th><th>On light</th><th>On dark</th><th>Pass at least one</th></tr></thead><tbody>
${contrastRows}
</tbody></table>
<h2>Checks</h2>
<table><thead><tr><th>Check</th><th>Status</th><th>Evidence / reason</th></tr></thead><tbody>
${checkRows}
</tbody></table>
${comparisonBlock}
${warnings}
${notRun}
</main>
</body>
</html>
`;
}

function checkText(check: LogoCheck): string {
  return [check.evidence, check.reason].filter((part): part is string => Boolean(part)).join(" ");
}

function renderMeasureMarkdown(metrics: LogoMetrics): string {
  const lines = [
    `# Logo geometry — ${metrics.file}`,
    "",
    `- ViewBox: ${metrics.viewBox.width}×${metrics.viewBox.height} (aspect ${metrics.aspectRatio})`,
    `- Shapes: ${metrics.shapeCount}; subpaths: ${metrics.subpathCount}; counters: ${metrics.counterCount}; paints: ${metrics.paintCount}`,
    `- Density: ${metrics.density}; balance score: ${metrics.balance.score} (x ${metrics.balance.x}, y ${metrics.balance.y})`,
    `- Symmetry: horizontal ${metrics.symmetry.horizontal}, vertical ${metrics.symmetry.vertical}`,
    `- Margins (normalized): min ${metrics.margins.min}`,
    `- Corners: curved ratio ${metrics.corners.curvedRatio}, sharp-turn estimate ${metrics.corners.sharpTurns}`,
    `- Small-size proxy: min stroke ${metrics.smallSize.strokePxAt16}px at 16px, shortest ink span ${metrics.smallSize.minSpanPxAt16}px at 16px`,
    "",
    "## Checks",
    "",
    "| Check | Status | Evidence / reason |",
    "|:---|:---|:---|",
    ...metrics.checks.map((check) => `| ${check.label} | ${check.status} | ${checkText(check)} |`),
    "",
    "Not legal clearance and not proof of optical legibility; rendered 16px and trademark checks remain NOT RUN.",
  ];
  if (metrics.warnings.length) {
    lines.push("", "## Warnings", "", ...metrics.warnings.map((warning) => `- ${warning}`));
  }
  return `${lines.join("\n")}\n`;
}

function renderComparisonMarkdown(result: LogoComparison): string {
  const rows = result.references.length
    ? result.references
        .map(
          (reference) =>
            `| ${reference.file} | ${reference.distance} | ${reference.similarity} | ${reference.aspectDelta} | ${reference.densityDelta} | ${reference.verdict} |`,
        )
        .join("\n")
    : "| — | — | — | — | — | NO REFERENCES |";
  return `# Logo reference distance — ${result.candidate}

| Reference | Distance | Similarity | Aspect delta | Density delta | Verdict |
|:---|---:|---:|---:|---:|:---|
${rows}

**Nearest verdict:** ${result.verdict} (review at similarity ≥ ${result.thresholds.reviewAt}, too close at ≥ ${result.thresholds.tooCloseAt}). **Legal clearance:** not checked.
${result.disclaimer}
`;
}

function readSvgFile(file: string): string {
  try {
    return readFileSync(resolve(file), "utf8");
  } catch {
    throw new Error(`Cannot read logo SVG: ${file}`);
  }
}

function writeOutput(out: string, content: string): void {
  const target = resolve(out);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content, "utf8");
}

function parseThresholds(values: { "review-at"?: string; "too-close-at"?: string }): CompareOptions {
  const parseOptional = (raw: string | undefined, label: string): number | undefined => {
    if (raw === undefined) return undefined;
    const n = Number(raw);
    if (!Number.isFinite(n)) throw new Error(`${label} must be a number between 0 and 1.`);
    return n;
  };
  return {
    reviewAt: parseOptional(values["review-at"], "--review-at"),
    tooCloseAt: parseOptional(values["too-close-at"], "--too-close-at"),
  };
}

function main(argv: string[]): number {
  const { positionals, values } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      json: { type: "boolean", default: false },
      out: { type: "string" },
      references: { type: "string" },
      name: { type: "string" },
      "light-bg": { type: "string" },
      "dark-bg": { type: "string" },
      "review-at": { type: "string" },
      "too-close-at": { type: "string" },
      help: { type: "boolean", short: "h", default: false },
    },
  });
  const command = positionals[0];
  if (values.help || !command || command === "help") {
    console.log(
      [
        "Usage:",
        "  bun logo-geometry.ts measure <logo.svg> [--json] [--out <file>]",
        "  bun logo-geometry.ts compare <candidate.svg> --references <a.svg,b.svg> [--review-at 0.7] [--too-close-at 0.85] [--json] [--out <file>]",
        "  bun logo-geometry.ts sheet <logo.svg> --out <preview.html> [--name <label>] [--references <a.svg,b.svg>] [--review-at 0.7] [--too-close-at 0.85]",
        "",
        "Offline geometry checks and static preview sheets. Not legal clearance and not proof of optical legibility.",
      ].join("\n"),
    );
    return 0;
  }
  const file = positionals[1];
  if (!file) {
    console.error(`Missing input SVG for ${command}.`);
    return 1;
  }
  try {
    if (command === "measure") {
      const source = readSvgFile(file);
      const metrics = measureLogo(source, file, {
        lightBg: values["light-bg"],
        darkBg: values["dark-bg"],
      });
      const output = values.json ? JSON.stringify(metrics, null, 2) : renderMeasureMarkdown(metrics);
      if (values.out) writeOutput(values.out, output);
      else process.stdout.write(output);
      return metrics.checks.some((check) => check.status === "FAIL") ? 1 : 0;
    }
    if (command === "compare") {
      const candidateSource = readSvgFile(file);
      const refList = (values.references ?? "")
        .split(",")
        .map((entry) => entry.trim())
        .filter(Boolean);
      if (refList.length === 0) {
        console.error("compare requires --references <a.svg,b.svg>.");
        return 1;
      }
      const references = refList.map((refFile) => ({ file: refFile, source: readSvgFile(refFile) }));
      const result = compareLogos(candidateSource, references, file, parseThresholds(values));
      const output = values.json ? JSON.stringify(result, null, 2) : renderComparisonMarkdown(result);
      if (values.out) writeOutput(values.out, output);
      else process.stdout.write(output);
      return result.verdict === "TOO_CLOSE" ? 1 : 0;
    }
    if (command === "sheet") {
      const source = readSvgFile(file);
      const metrics = measureLogo(source, file, {
        lightBg: values["light-bg"],
        darkBg: values["dark-bg"],
      });
      let comparison: LogoComparison | undefined;
      const refList = (values.references ?? "")
        .split(",")
        .map((entry) => entry.trim())
        .filter(Boolean);
      if (refList.length > 0) {
        const references = refList.map((refFile) => ({ file: refFile, source: readSvgFile(refFile) }));
        comparison = compareLogos(source, references, file, parseThresholds(values));
      }
      const html = renderPreviewSheet(values.name ?? file, source, metrics, comparison);
      if (values.out) {
        writeOutput(values.out, html);
        console.log(`Wrote logo preview sheet: ${resolve(values.out)}`);
      } else {
        process.stdout.write(html);
      }
      return metrics.checks.some((check) => check.status === "FAIL") ? 1 : 0;
    }
    console.error(`Unknown command: ${command}`);
    return 1;
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    return 1;
  }
}

if (import.meta.main) {
  process.exit(main(process.argv.slice(2)));
}
