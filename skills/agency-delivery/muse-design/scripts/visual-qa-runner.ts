#!/usr/bin/env bun
/**
 * visual-qa-runner.ts — emulated multi-viewport visual QA runner.
 *
 * Captures screenshots and checks horizontal overflow at mobile, desktop,
 * ultrawide, 4K, and 5K CSS viewports using the project's Playwright install.
 * It is read-only against the target and writes only to the requested output
 * directory. When Playwright is unavailable, it reports NOT RUN with a reason.
 *
 * Usage:
 *   bun visual-qa-runner.ts --url "$APP_URL" --out .agents/artifacts/visual-qa/run1
 *   bun visual-qa-runner.ts --file ./dist/index.html --profiles 390,1280,4k,5k --out /tmp/qa
 *   bun visual-qa-runner.ts --plan-only --profiles 4k,5k --json
 *
 * Browser resolution order (unless --channel/--executable-path is explicit):
 * system Chrome/Chromium/Edge scan -> existing Playwright managed browser ->
 * download Playwright Chromium (`bun x playwright install chromium`). Use
 * --no-install-browser or VISUAL_QA_NO_INSTALL=1 to forbid downloads.
 */

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { deflateSync, inflateSync } from "node:zlib";

export interface ViewportProfile {
  id: string;
  label: string;
  width: number;
  height: number;
  deviceScaleFactor: number;
  evidence: "emulated-layout";
  aliases: string[];
}

export const VIEWPORT_PROFILES: ViewportProfile[] = [
  {
    id: "mobile-sm",
    label: "Small mobile",
    width: 320,
    height: 568,
    deviceScaleFactor: 1,
    evidence: "emulated-layout",
    aliases: ["320", "small-mobile"],
  },
  {
    id: "mobile",
    label: "Standard mobile",
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    evidence: "emulated-layout",
    aliases: ["390", "phone"],
  },
  {
    id: "tablet",
    label: "Tablet",
    width: 768,
    height: 1024,
    deviceScaleFactor: 1,
    evidence: "emulated-layout",
    aliases: ["768", "ipad"],
  },
  {
    id: "desktop",
    label: "Compact desktop",
    width: 1280,
    height: 800,
    deviceScaleFactor: 1,
    evidence: "emulated-layout",
    aliases: ["1280", "laptop"],
  },
  {
    id: "desktop-ref",
    label: "Reference desktop",
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    evidence: "emulated-layout",
    aliases: ["1440", "reference"],
  },
  {
    id: "large",
    label: "Large desktop",
    width: 1920,
    height: 1080,
    deviceScaleFactor: 1,
    evidence: "emulated-layout",
    aliases: ["1920", "fhd"],
  },
  {
    id: "large-2560",
    label: "2560 display",
    width: 2560,
    height: 1440,
    deviceScaleFactor: 1,
    evidence: "emulated-layout",
    aliases: ["2560", "qhd"],
  },
  {
    id: "ultrawide",
    label: "Ultrawide",
    width: 3440,
    height: 1440,
    deviceScaleFactor: 1,
    evidence: "emulated-layout",
    aliases: ["3440", "uw"],
  },
  {
    id: "4k",
    label: "4K UHD",
    width: 3840,
    height: 2160,
    deviceScaleFactor: 1,
    evidence: "emulated-layout",
    aliases: ["3840", "4k", "uhd"],
  },
  {
    id: "5k",
    label: "5K",
    width: 5120,
    height: 2880,
    deviceScaleFactor: 1,
    evidence: "emulated-layout",
    aliases: ["5120", "5k"],
  },
];

export const DEFAULT_PROFILE_IDS = ["390", "768", "1280", "1440", "2560", "4k", "5k"];

export function selectProfiles(selectors: string[] = DEFAULT_PROFILE_IDS): ViewportProfile[] {
  const selected: ViewportProfile[] = [];
  for (const raw of selectors) {
    const token = raw.trim().toLowerCase();
    if (!token) continue;
    if (token === "all" || token === "*") return [...VIEWPORT_PROFILES];
    const profile = VIEWPORT_PROFILES.find(
      (candidate) =>
        candidate.id === token ||
        String(candidate.width) === token ||
        candidate.aliases.includes(token) ||
        candidate.label.toLowerCase() === token,
    );
    if (!profile) {
      throw new Error(
        `Unknown viewport profile '${raw}'. Use ids/widths: ${VIEWPORT_PROFILES.map((p) => p.id).join(", ")}, or 'all'.`,
      );
    }
    if (!selected.some((item) => item.id === profile.id)) selected.push(profile);
  }
  if (selected.length === 0) throw new Error("No viewport profiles selected.");
  return selected;
}

export interface EmulationPlan {
  target: string;
  evidence: "emulated-layout";
  physicalDisplay: "NOT RUN";
  profiles: Array<{
    id: string;
    label: string;
    viewport: { width: number; height: number };
    deviceScaleFactor: number;
    evidence: "emulated-layout";
    screenshot: string;
  }>;
  note: string;
}

export function buildEmulationPlan(target: string, profiles: ViewportProfile[]): EmulationPlan {
  return {
    target,
    evidence: "emulated-layout",
    physicalDisplay: "NOT RUN",
    profiles: profiles.map((profile) => ({
      id: profile.id,
      label: profile.label,
      viewport: { width: profile.width, height: profile.height },
      deviceScaleFactor: profile.deviceScaleFactor,
      evidence: profile.evidence,
      screenshot: `${profile.id}-${profile.width}x${profile.height}.png`,
    })),
    note: "Emulated CSS viewport layout only. Physical 4K/5K sharpness, HDR, wide-gamut, and device performance are NOT RUN unless separately tested.",
  };
}

interface BrowserContextLike {
  newPage(): Promise<PageLike>;
  close(): Promise<void>;
}

interface PageLike {
  goto(
    url: string,
    options?: { waitUntil?: "load" | "domcontentloaded" | "networkidle"; timeout?: number },
  ): Promise<unknown>;
  evaluate<T>(fn: () => T): Promise<T>;
  evaluate<T, A>(fn: (arg: A) => T | Promise<T>, arg: A): Promise<T>;
  screenshot(options: { path: string; fullPage?: boolean; type?: "png" }): Promise<Buffer | Uint8Array>;
  close(): Promise<void>;
}

interface BrowserLike {
  newContext(options: {
    viewport: { width: number; height: number };
    deviceScaleFactor: number;
    colorScheme?: "light" | "dark";
  }): Promise<BrowserContextLike>;
  close(): Promise<void>;
}

interface LaunchOptions {
  headless?: boolean;
  channel?: string;
  executablePath?: string;
}

interface PlaywrightLike {
  chromium: { launch(options?: LaunchOptions): Promise<BrowserLike> };
}

type BrowserPackage = "playwright" | "playwright-core";

async function loadPlaywright(): Promise<{ module: PlaywrightLike; packageName: BrowserPackage } | null> {
  for (const moduleName of ["playwright", "playwright-core"] as BrowserPackage[]) {
    try {
      const mod = (await import(moduleName)) as Partial<PlaywrightLike>;
      if (mod.chromium) return { module: mod as PlaywrightLike, packageName: moduleName };
    } catch {
      // Optional dependency; try the next available package.
    }
  }
  return null;
}

export function systemBrowserCandidates(
  platform: NodeJS.Platform = process.platform,
  env: NodeJS.ProcessEnv = process.env,
): string[] {
  const names =
    platform === "win32"
      ? ["chrome.exe", "msedge.exe"]
      : [
          "google-chrome",
          "google-chrome-stable",
          "chromium",
          "chromium-browser",
          "microsoft-edge",
          "microsoft-edge-stable",
          "chrome",
        ];
  const pathDirs = (env.PATH ?? "").split(path.delimiter).filter(Boolean);
  const fromPath = pathDirs.flatMap((dir) => names.map((name) => path.join(dir, name)));
  const known =
    platform === "darwin"
      ? [
          ["/Applications/Google Chrome", ".app", "/Contents/MacOS/Google Chrome"].join(""),
          ["/Applications/Chromium", ".app", "/Contents/MacOS/Chromium"].join(""),
          ["/Applications/Microsoft Edge", ".app", "/Contents/MacOS/Microsoft Edge"].join(""),
        ]
      : platform === "win32"
        ? [
            "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
            "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
            "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
            "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
          ]
        : [
            "/usr/bin/google-chrome",
            "/usr/bin/google-chrome-stable",
            "/usr/bin/chromium",
            "/usr/bin/chromium-browser",
            "/usr/bin/microsoft-edge",
            "/usr/bin/microsoft-edge-stable",
            "/snap/bin/chromium",
            "/opt/google/chrome/chrome",
          ];
  const envPath = env.VISUAL_QA_BROWSER_PATH ? [env.VISUAL_QA_BROWSER_PATH] : [];
  return [...envPath, ...known, ...fromPath];
}

export function findSystemBrowser(candidates: string[] = systemBrowserCandidates()): string | null {
  for (const candidate of candidates) {
    try {
      if (candidate && fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
    } catch {
      // Ignore unreadable/inaccessible candidate paths.
    }
  }
  return null;
}

export function installPlaywrightChromium(): { ok: boolean; detail: string } {
  const command = process.versions.bun ? process.execPath : "bunx";
  const args = process.versions.bun
    ? ["x", "playwright", "install", "chromium"]
    : ["playwright", "install", "chromium"];
  const result = spawnSync(command, args, {
    cwd: process.cwd(),
    encoding: "utf8",
    timeout: 300_000,
    env: process.env,
  });
  const output = `${result.stdout ?? ""}\n${result.stderr ?? ""}`
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  if (result.status === 0) {
    return { ok: true, detail: "Playwright Chromium installed via full browser download." };
  }
  const err = result.error ? result.error.message : output.slice(-3).join(" | ");
  return {
    ok: false,
    detail: `Could not install Playwright Chromium (exit ${result.status ?? "unknown"}): ${err || "unknown error"}`,
  };
}

export interface RasterImage {
  width: number;
  height: number;
  /** RGBA, 8-bit per channel. */
  data: Uint8Array;
}

export interface PixelDiffResult {
  changed: boolean;
  diffPixels: number;
  totalPixels: number;
  diffPercent: number;
  thresholdPercent: number;
  tolerance: number;
  diffImage: RasterImage | null;
  dimensionMismatch: boolean;
  dimensions: {
    current: { width: number; height: number };
    baseline: { width: number; height: number };
  };
}

function paeth(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  const crcInput = out.subarray(4, 8 + data.length);
  view.setUint32(8 + data.length, crc32(crcInput));
  return out;
}

export function encodePng(image: RasterImage): Uint8Array {
  const { width, height, data } = image;
  const raw = new Uint8Array(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    const rowStart = y * (1 + width * 4);
    raw[rowStart] = 0; // filter: None
    raw.set(data.subarray(y * width * 4, (y + 1) * width * 4), rowStart + 1);
  }
  const ihdr = new Uint8Array(13);
  const ihdrView = new DataView(ihdr.buffer);
  ihdrView.setUint32(0, width);
  ihdrView.setUint32(4, height);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const signature = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const chunks = [pngChunk("IHDR", ihdr), pngChunk("IDAT", deflateSync(raw)), pngChunk("IEND", new Uint8Array())];
  const total = signature.length + chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const out = new Uint8Array(total);
  out.set(signature, 0);
  let offset = signature.length;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

export function decodePng(bytes: Uint8Array): RasterImage | null {
  const signature = [137, 80, 78, 71, 13, 10, 26, 10];
  if (bytes.length < 33 || !signature.every((value, index) => bytes[index] === value)) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let interlace = 0;
  const idat: Uint8Array[] = [];
  while (offset + 12 <= bytes.length) {
    const length = view.getUint32(offset);
    const type = String.fromCharCode(bytes[offset + 4], bytes[offset + 5], bytes[offset + 6], bytes[offset + 7]);
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    if (dataEnd + 4 > bytes.length) return null;
    if (type === "IHDR") {
      if (length < 13) return null;
      width = view.getUint32(dataStart);
      height = view.getUint32(dataStart + 4);
      bitDepth = bytes[dataStart + 8];
      colorType = bytes[dataStart + 9];
      interlace = bytes[dataStart + 12];
    } else if (type === "IDAT") {
      idat.push(bytes.subarray(dataStart, dataEnd));
    } else if (type === "IEND") {
      break;
    }
    offset = dataEnd + 4;
  }
  if (!width || !height || bitDepth !== 8 || interlace !== 0 || idat.length === 0) return null;
  const channels = colorType === 6 ? 4 : colorType === 2 ? 3 : colorType === 4 ? 2 : colorType === 0 ? 1 : 0;
  if (channels === 0) return null;
  const totalIdat = idat.reduce((sum, part) => sum + part.length, 0);
  const compressed = new Uint8Array(totalIdat);
  let idatOffset = 0;
  for (const part of idat) {
    compressed.set(part, idatOffset);
    idatOffset += part.length;
  }
  let inflated: Uint8Array;
  try {
    inflated = new Uint8Array(inflateSync(compressed));
  } catch {
    return null;
  }
  const rowBytes = width * channels;
  if (inflated.length < height * (rowBytes + 1)) return null;
  const raw = new Uint8Array(height * rowBytes);
  for (let y = 0; y < height; y++) {
    const sourceStart = y * (rowBytes + 1);
    const filter = inflated[sourceStart];
    const targetStart = y * rowBytes;
    const previousStart = (y - 1) * rowBytes;
    for (let x = 0; x < rowBytes; x++) {
      const value = inflated[sourceStart + 1 + x];
      const left = x >= channels ? raw[targetStart + x - channels] : 0;
      const up = y > 0 ? raw[previousStart + x] : 0;
      const upLeft = y > 0 && x >= channels ? raw[previousStart + x - channels] : 0;
      let reconstructed = value;
      if (filter === 1) reconstructed = value + left;
      else if (filter === 2) reconstructed = value + up;
      else if (filter === 3) reconstructed = value + Math.floor((left + up) / 2);
      else if (filter === 4) reconstructed = value + paeth(left, up, upLeft);
      raw[targetStart + x] = reconstructed & 0xff;
    }
  }
  const rgba = new Uint8Array(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const source = i * channels;
    const target = i * 4;
    if (channels === 4) {
      rgba.set(raw.subarray(source, source + 4), target);
    } else if (channels === 3) {
      rgba[target] = raw[source];
      rgba[target + 1] = raw[source + 1];
      rgba[target + 2] = raw[source + 2];
      rgba[target + 3] = 255;
    } else if (channels === 2) {
      rgba[target] = raw[source];
      rgba[target + 1] = raw[source];
      rgba[target + 2] = raw[source];
      rgba[target + 3] = raw[source + 1];
    } else {
      rgba[target] = raw[source];
      rgba[target + 1] = raw[source];
      rgba[target + 2] = raw[source];
      rgba[target + 3] = 255;
    }
  }
  return { width, height, data: rgba };
}

export function diffRasterImages(
  current: RasterImage,
  baseline: RasterImage,
  tolerance = 16,
  thresholdPercent = 0.1,
): PixelDiffResult {
  const dimensionMismatch = current.width !== baseline.width || current.height !== baseline.height;
  const dimensions = {
    current: { width: current.width, height: current.height },
    baseline: { width: baseline.width, height: baseline.height },
  };
  const totalPixels = Math.max(current.width * current.height, baseline.width * baseline.height);
  const diffData = new Uint8Array(current.width * current.height * 4);
  let changedPixels = 0;

  // Missing baseline pixels (when current is smaller) count as changed so the
  // percentage reflects the full geometry mismatch, not only overlap.
  const overlapWidth = Math.min(current.width, baseline.width);
  const overlapHeight = Math.min(current.height, baseline.height);
  const overlapPixels = overlapWidth * overlapHeight;
  const extraCurrentPixels = current.width * current.height - overlapPixels;
  const missingBaselinePixels = baseline.width * baseline.height - overlapPixels;
  changedPixels += extraCurrentPixels + missingBaselinePixels;

  for (let y = 0; y < current.height; y++) {
    for (let x = 0; x < current.width; x++) {
      const offset = (y * current.width + x) * 4;
      const inBaseline = x < baseline.width && y < baseline.height;
      let differs = !inBaseline;
      if (inBaseline) {
        const baselineOffset = (y * baseline.width + x) * 4;
        for (let channel = 0; channel < 4; channel++) {
          if (Math.abs(current.data[offset + channel] - baseline.data[baselineOffset + channel]) > tolerance) {
            differs = true;
            break;
          }
        }
      }
      if (differs) {
        if (inBaseline) changedPixels++;
        diffData[offset] = 255;
        diffData[offset + 1] = 0;
        diffData[offset + 2] = 0;
        diffData[offset + 3] = 255;
      } else {
        const gray = 238;
        diffData[offset] = gray;
        diffData[offset + 1] = gray;
        diffData[offset + 2] = gray;
        diffData[offset + 3] = 255;
      }
    }
  }

  const diffPercent = (changedPixels / Math.max(1, totalPixels)) * 100;
  const changed = dimensionMismatch || diffPercent > thresholdPercent;
  return {
    changed,
    diffPixels: changedPixels,
    totalPixels,
    diffPercent: Number(diffPercent.toFixed(4)),
    thresholdPercent,
    tolerance,
    diffImage: changed ? { width: current.width, height: current.height, data: diffData } : null,
    dimensionMismatch,
    dimensions,
  };
}

export interface ViewportResult {
  id: string;
  label: string;
  viewport: { width: number; height: number };
  deviceScaleFactor: number;
  evidence: "emulated-layout";
  status: "PASS" | "FAIL" | "NOT RUN";
  screenshot: string | null;
  overflowX: boolean | null;
  documentWidth: number | null;
  innerWidth: number | null;
  baseline: {
    status: "PASS" | "FAIL" | "N/A" | "NOT RUN";
    changed: boolean | null;
    method: "pixel-diff" | "hash-fallback" | "none";
    diffPixels: number | null;
    diffPercent: number | null;
    diffPath: string | null;
    updated: boolean;
    note: string;
  };
  error?: string;
}

export type BrowserSource = "explicit" | "system-scan" | "playwright-default" | "auto-installed" | "none";

export interface VisualQaReport {
  target: string;
  generatedAt: string;
  browser: "playwright" | "playwright-core" | "none";
  browserSource: BrowserSource;
  installAttempted: boolean;
  installSucceeded: boolean | null;
  status: "PASS" | "FAIL" | "NOT RUN";
  evidence: "emulated-layout";
  physicalDisplay: "NOT RUN";
  outDir: string | null;
  profiles: ViewportResult[];
  notRun: Array<{ check: string; reason: string }>;
  summary: string;
}

function sanitizeTarget(target: string): string {
  if (target.startsWith("file://")) return target;
  try {
    const url = new URL(target);
    url.username = "";
    url.password = "";
    return url.toString();
  } catch {
    return target.replace(/\/\/[^/@]+@/, "//");
  }
}

function hashBuffer(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

interface BaselineOptions {
  baselineDir: string | null;
  filename: string;
  currentBytes: Uint8Array;
  outDir: string | null;
  tolerance: number;
  thresholdPercent: number;
  updateBaseline: boolean;
}

export function writeBaselineFile(baselineDir: string, filename: string, bytes: Uint8Array): string {
  fs.mkdirSync(baselineDir, { recursive: true });
  const baselinePath = path.join(baselineDir, filename);
  fs.writeFileSync(baselinePath, bytes);
  return baselinePath;
}

function compareBaseline(options: BaselineOptions): ViewportResult["baseline"] {
  const empty = {
    status: "N/A" as const,
    changed: null,
    method: "none" as const,
    diffPixels: null,
    diffPercent: null,
    diffPath: null,
    updated: false,
  };
  if (!options.baselineDir) return { ...empty, note: "No baseline directory supplied." };
  const baselinePath = path.join(options.baselineDir, options.filename);
  const baselineExists = fs.existsSync(baselinePath);
  if (!baselineExists && !options.updateBaseline) {
    return { ...empty, status: "NOT RUN", note: "No matching baseline screenshot found." };
  }

  let previousChanged: boolean | null = null;
  let method: "pixel-diff" | "hash-fallback" | "none" = "none";
  let diffPixels: number | null = null;
  let diffPercent: number | null = null;
  let diffPath: string | null = null;
  let changedNote = "Baseline created from current capture (approved via --update-baseline).";

  if (baselineExists) {
    const previousBytes = new Uint8Array(fs.readFileSync(baselinePath));
    const currentImage = decodePng(options.currentBytes);
    const baselineImage = decodePng(previousBytes);
    if (currentImage && baselineImage) {
      const diff = diffRasterImages(currentImage, baselineImage, options.tolerance, options.thresholdPercent);
      method = "pixel-diff";
      previousChanged = diff.changed;
      diffPixels = diff.diffPixels;
      diffPercent = diff.diffPercent;
      if (diff.changed && diff.diffImage && options.outDir) {
        diffPath = path.join(options.outDir, options.filename.replace(/\.png$/i, ".diff.png"));
        fs.writeFileSync(diffPath, encodePng(diff.diffImage));
      }
      const dimensionNote = diff.dimensionMismatch
        ? `Dimensions differ (current ${diff.dimensions.current.width}×${diff.dimensions.current.height} vs baseline ${diff.dimensions.baseline.width}×${diff.dimensions.baseline.height}). `
        : "";
      changedNote = diff.changed
        ? `${dimensionNote}${diff.diffPercent}% pixels differ (${diff.diffPixels}/${diff.totalPixels}, tolerance ${diff.tolerance}/255, threshold ${diff.thresholdPercent}%).`
        : `Pixel diff within threshold (${diff.diffPercent}% pixels differ).`;
    } else {
      method = "hash-fallback";
      previousChanged = hashBuffer(previousBytes) !== hashBuffer(options.currentBytes);
      changedNote = previousChanged
        ? "PNG decode unavailable; screenshot bytes differ from baseline."
        : "PNG decode unavailable; screenshot bytes match baseline.";
    }
  }

  if (options.updateBaseline) {
    writeBaselineFile(options.baselineDir, options.filename, options.currentBytes);
    return {
      status: "PASS",
      changed: previousChanged,
      method,
      diffPixels,
      diffPercent,
      diffPath,
      updated: true,
      note: baselineExists
        ? `Baseline refreshed from current capture (approved via --update-baseline). Previous comparison: ${changedNote}`
        : changedNote,
    };
  }

  if (method === "pixel-diff") {
    return {
      status: previousChanged ? "FAIL" : "PASS",
      changed: previousChanged,
      method,
      diffPixels,
      diffPercent,
      diffPath,
      updated: false,
      note: previousChanged
        ? `${changedNote} Review the diff image, then use --update-baseline only after approval.`
        : changedNote,
    };
  }
  return {
    status: previousChanged ? "FAIL" : "PASS",
    changed: previousChanged,
    method: "hash-fallback",
    diffPixels: null,
    diffPercent: null,
    diffPath: null,
    updated: false,
    note: previousChanged
      ? `${changedNote} Review the rendered diff, then use --update-baseline only after approval.`
      : changedNote,
  };
}

function renderMarkdown(report: VisualQaReport): string {
  const lines = [
    "# Visual QA emulation report",
    "",
    `- Generated: ${report.generatedAt}`,
    `- Target: ${sanitizeTarget(report.target)}`,
    `- Browser: ${report.browser}; source: ${report.browserSource}${report.installAttempted ? `; chromium install: ${report.installSucceeded ? "completed" : "failed"}` : ""}`,
    `- Status: **${report.status}**`,
    `- Evidence: ${report.evidence}; physical 4K/5K/HDR: ${report.physicalDisplay}`,
    "",
    report.summary,
    "",
    "| Profile | CSS viewport | DSF | Status | Overflow X | Screenshot | Baseline |",
    "|---|---|---|---|---|---|---|",
  ];
  for (const result of report.profiles) {
    const baseline =
      (result.baseline.diffPercent === null
        ? result.baseline.status
        : `${result.baseline.status} (${result.baseline.diffPercent}% diff)`) +
      (result.baseline.updated ? " updated" : "");
    lines.push(
      `| ${result.label} | ${result.viewport.width}×${result.viewport.height} | ${result.deviceScaleFactor} | ${result.status} | ${
        result.overflowX === null ? "—" : result.overflowX ? "FAIL" : "PASS"
      } | ${result.screenshot ? `\`${result.screenshot}\`` : "—"} | ${baseline} |`,
    );
  }
  if (report.notRun.length > 0) {
    lines.push("", "## NOT RUN", "");
    for (const item of report.notRun) lines.push(`- **${item.check}**: ${item.reason}`);
  }
  lines.push(
    "",
    "Physical display sharpness, HDR, wide-gamut appearance, and device performance are not verified by CSS viewport emulation.",
    "",
  );
  return lines.join("\n");
}

export interface RunOptions {
  url: string;
  outDir: string | null;
  profiles: ViewportProfile[];
  baselineDir?: string | null;
  fullPage?: boolean;
  waitMs?: number;
  colorScheme?: "light" | "dark";
  timeoutMs?: number;
  channel?: string | null;
  executablePath?: string | null;
  pixelTolerance?: number;
  diffThresholdPercent?: number;
  autoInstallBrowser?: boolean;
  updateBaseline?: boolean;
}

export async function runVisualQa(options: RunOptions): Promise<VisualQaReport> {
  const target = sanitizeTarget(options.url);
  const baseReport: VisualQaReport = {
    target,
    generatedAt: new Date().toISOString(),
    browser: "none",
    browserSource: "none",
    installAttempted: false,
    installSucceeded: null,
    status: "NOT RUN",
    evidence: "emulated-layout",
    physicalDisplay: "NOT RUN",
    outDir: options.outDir,
    profiles: [],
    notRun: [],
    summary: "No browser run executed.",
  };

  if (options.outDir) fs.mkdirSync(options.outDir, { recursive: true });

  const playwright = await loadPlaywright();
  const unavailableBaseline = (status: "N/A" | "NOT RUN", note: string): ViewportResult["baseline"] => ({
    status,
    changed: null,
    method: "none",
    diffPixels: null,
    diffPercent: null,
    diffPath: null,
    updated: false,
    note,
  });
  if (!playwright) {
    baseReport.profiles = options.profiles.map((profile) => ({
      id: profile.id,
      label: profile.label,
      viewport: { width: profile.width, height: profile.height },
      deviceScaleFactor: profile.deviceScaleFactor,
      evidence: "emulated-layout",
      status: "NOT RUN",
      screenshot: null,
      overflowX: null,
      documentWidth: null,
      innerWidth: null,
      baseline: unavailableBaseline("NOT RUN", "Browser unavailable."),
    }));
    baseReport.notRun.push({
      check: "emulated viewport captures",
      reason:
        "Playwright/playwright-core is not installed. Use the project's existing browser via `--channel chrome` with playwright-core, install Playwright, or use the host browser tool; no check is claimed as passed.",
    });
    baseReport.summary = `0/${options.profiles.length} profiles captured; NOT RUN (Playwright unavailable).`;
    return baseReport;
  }

  baseReport.browser = playwright.packageName;
  let browser: BrowserLike | null = null;
  const launchOptions: LaunchOptions = { headless: true };
  const launchErrors: string[] = [];
  const tryLaunch = async (candidate: LaunchOptions): Promise<BrowserLike | null> => {
    try {
      return await playwright.module.chromium.launch(candidate);
    } catch (error) {
      launchErrors.push(error instanceof Error ? error.message.split("\n")[0] : String(error));
      return null;
    }
  };

  if (options.executablePath || options.channel) {
    browser = await tryLaunch({
      ...launchOptions,
      ...(options.channel ? { channel: options.channel } : {}),
      ...(options.executablePath ? { executablePath: options.executablePath } : {}),
    });
    if (browser) baseReport.browserSource = "explicit";
  } else {
    // 1. Prefer a browser already installed on the machine (no large download).
    const systemBrowser = findSystemBrowser();
    if (systemBrowser) {
      browser = await tryLaunch({ ...launchOptions, executablePath: systemBrowser });
      if (browser) baseReport.browserSource = "system-scan";
    }
    // 2. Try Playwright's default managed browser if one is already installed.
    if (!browser) {
      browser = await tryLaunch(launchOptions);
      if (browser) baseReport.browserSource = "playwright-default";
    }
    // 3. No local Chromium found? Download the full Playwright Chromium setup.
    if (!browser && options.autoInstallBrowser !== false) {
      baseReport.installAttempted = true;
      const install = installPlaywrightChromium();
      baseReport.installSucceeded = install.ok;
      if (install.ok) {
        browser = await tryLaunch(launchOptions);
        if (browser) baseReport.browserSource = "auto-installed";
      } else {
        baseReport.notRun.push({ check: "playwright chromium install", reason: install.detail });
      }
    }
  }

  if (!browser) {
    baseReport.notRun.push({
      check: "browser launch",
      reason: `No usable Chromium browser was found or installed: ${launchErrors.filter(Boolean).slice(-2).join(" | ") || "browser unavailable"}`,
    });
    baseReport.profiles = options.profiles.map((profile) => ({
      id: profile.id,
      label: profile.label,
      viewport: { width: profile.width, height: profile.height },
      deviceScaleFactor: profile.deviceScaleFactor,
      evidence: "emulated-layout",
      status: "NOT RUN",
      screenshot: null,
      overflowX: null,
      documentWidth: null,
      innerWidth: null,
      baseline: unavailableBaseline("NOT RUN", "Browser launch failed."),
    }));
    baseReport.summary = `0/${options.profiles.length} profiles captured; NOT RUN (browser unavailable).`;
    return baseReport;
  }

  try {
    for (const profile of options.profiles) {
      const context = await browser.newContext({
        viewport: { width: profile.width, height: profile.height },
        deviceScaleFactor: profile.deviceScaleFactor,
        colorScheme: options.colorScheme ?? "light",
      });
      const page = await context.newPage();
      const filename = `${profile.id}-${profile.width}x${profile.height}.png`;
      const result: ViewportResult = {
        id: profile.id,
        label: profile.label,
        viewport: { width: profile.width, height: profile.height },
        deviceScaleFactor: profile.deviceScaleFactor,
        evidence: "emulated-layout",
        status: "NOT RUN",
        screenshot: null,
        overflowX: null,
        documentWidth: null,
        innerWidth: null,
        baseline: unavailableBaseline("N/A", "Not captured."),
      };
      try {
        await page.goto(options.url, {
          waitUntil: "load",
          timeout: options.timeoutMs ?? 30_000,
        });
        if (options.waitMs && options.waitMs > 0) {
          await page.evaluate(
            (ms) =>
              new Promise<void>((resolve) => {
                setTimeout(resolve, ms);
              }),
            options.waitMs,
          );
        }
        const metrics = await page.evaluate(() => ({
          documentWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
        }));
        const screenshotPath = options.outDir ? path.join(options.outDir, filename) : null;
        if (screenshotPath) {
          const bytes = await page.screenshot({
            path: screenshotPath,
            fullPage: options.fullPage ?? true,
            type: "png",
          });
          result.screenshot = screenshotPath;
          result.baseline = compareBaseline({
            baselineDir: options.baselineDir ?? null,
            filename,
            currentBytes: bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes),
            outDir: options.outDir,
            tolerance: options.pixelTolerance ?? 16,
            thresholdPercent: options.diffThresholdPercent ?? 0.1,
            updateBaseline: options.updateBaseline === true,
          });
        } else {
          result.screenshot = null;
          result.baseline = unavailableBaseline("N/A", "No --out directory supplied.");
        }
        result.overflowX = metrics.overflowX;
        result.documentWidth = metrics.documentWidth;
        result.innerWidth = metrics.innerWidth;
        result.status = metrics.overflowX ? "FAIL" : "PASS";
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        result.status = "FAIL";
        result.error = message.split("\n")[0];
      } finally {
        await context.close();
      }
      baseReport.profiles.push(result);
    }
  } finally {
    await browser.close();
  }

  const failed = baseReport.profiles.filter((item) => item.status === "FAIL");
  const passed = baseReport.profiles.filter((item) => item.status === "PASS");
  const notRun = baseReport.profiles.filter((item) => item.status === "NOT RUN");
  const regressions = baseReport.profiles.filter((item) => item.baseline.status === "FAIL");
  const updatedBaselines = baseReport.profiles.filter((item) => item.baseline.updated);
  baseReport.status = failed.length > 0 || regressions.length > 0 ? "FAIL" : notRun.length > 0 ? "NOT RUN" : "PASS";
  if (failed.length > 0 || notRun.length > 0 || regressions.length > 0) {
    baseReport.notRun.push(
      ...failed.map((item) => ({
        check: `${item.id} capture`,
        reason: item.error ?? "Horizontal overflow or capture failure.",
      })),
      ...regressions.map((item) => ({
        check: `${item.id} visual baseline`,
        reason: item.baseline.note,
      })),
      ...notRun.map((item) => ({ check: `${item.id} capture`, reason: "Profile was not captured." })),
    );
  }
  baseReport.summary = `${passed.length}/${options.profiles.length} profiles captured; ${failed.length} failed; ${regressions.length} baseline regression(s); ${updatedBaselines.length} baseline(s) updated; ${notRun.length} NOT RUN. Emulated CSS viewports only — physical 4K/5K/HDR remain NOT RUN unless separately tested.`;
  return baseReport;
}

function resolveTarget(values: { url?: string; file?: string }): string {
  if (values.url && values.file) throw new Error("Use either --url or --file, not both.");
  if (values.file) {
    const absolute = path.resolve(values.file);
    if (!fs.existsSync(absolute)) throw new Error(`File not found: ${absolute}`);
    return pathToFileURL(absolute).href;
  }
  if (!values.url) throw new Error("Provide --url <http(s)://...> or --file <path>.");
  const parsed = new URL(values.url);
  if (!["http:", "https:", "file:"].includes(parsed.protocol)) {
    throw new Error("Only http, https, or file targets are supported.");
  }
  return parsed.toString();
}

async function main() {
  const { values } = parseArgs({
    args: Bun.argv.slice(2),
    options: {
      url: { type: "string" },
      file: { type: "string" },
      out: { type: "string" },
      profiles: { type: "string", default: DEFAULT_PROFILE_IDS.join(",") },
      "baseline-dir": { type: "string" },
      channel: { type: "string" },
      "executable-path": { type: "string" },
      "pixel-tolerance": { type: "string", default: "16" },
      "diff-threshold": { type: "string", default: "0.1" },
      "full-page": { type: "boolean", default: true },
      "wait-ms": { type: "string", default: "0" },
      "color-scheme": { type: "string", default: "light" },
      "plan-only": { type: "boolean", default: false },
      "update-baseline": { type: "boolean", default: false },
      "require-browser": { type: "boolean", default: false },
      "no-install-browser": { type: "boolean", default: false },
      strict: { type: "boolean", default: false },
      json: { type: "boolean", default: false },
    },
    strict: false,
  });

  const selectors = String(values.profiles ?? DEFAULT_PROFILE_IDS.join(","))
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  let profiles: ViewportProfile[];
  let target: string;
  try {
    profiles = selectProfiles(selectors);
    const hasTarget = Boolean(values.url || values.file);
    target =
      values["plan-only"] && !hasTarget
        ? "(target not specified)"
        : resolveTarget({ url: values.url as string | undefined, file: values.file as string | undefined });
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(2);
  }

  const plan = buildEmulationPlan(sanitizeTarget(target), profiles);
  if (values["plan-only"]) {
    if (values.json) console.log(JSON.stringify(plan, null, 2));
    else {
      console.log(`Visual QA emulation plan for ${plan.target}`);
      for (const profile of plan.profiles) {
        console.log(
          `- ${profile.label}: ${profile.viewport.width}×${profile.viewport.height} (DSF ${profile.deviceScaleFactor}) -> ${profile.screenshot}`,
        );
      }
      console.log(`Physical 4K/5K/HDR: ${plan.physicalDisplay}`);
    }
    return;
  }

  const outDir = values.out ? path.resolve(String(values.out)) : null;
  const baselineDir = values["baseline-dir"] ? path.resolve(String(values["baseline-dir"])) : null;
  const updateBaseline = values["update-baseline"] === true;
  if (updateBaseline && (!baselineDir || !outDir)) {
    console.error(
      "--update-baseline requires both --baseline-dir and --out (captures must be written before approval).",
    );
    process.exit(2);
  }
  const report = await runVisualQa({
    url: target,
    outDir,
    profiles,
    baselineDir,
    fullPage: values["full-page"] !== false,
    waitMs: Number(values["wait-ms"] ?? 0) || 0,
    colorScheme: values["color-scheme"] === "dark" ? "dark" : "light",
    channel: values.channel ? String(values.channel) : process.env.VISUAL_QA_BROWSER_CHANNEL || null,
    executablePath: values["executable-path"]
      ? String(values["executable-path"])
      : process.env.VISUAL_QA_BROWSER_PATH || null,
    pixelTolerance: Math.max(0, Math.min(255, Number(values["pixel-tolerance"] ?? 16) || 16)),
    diffThresholdPercent: Math.max(0, Number(values["diff-threshold"] ?? 0.1) || 0),
    autoInstallBrowser: values["no-install-browser"] !== true && process.env.VISUAL_QA_NO_INSTALL !== "1",
    updateBaseline,
  });

  if (outDir) {
    fs.writeFileSync(path.join(outDir, "report.json"), JSON.stringify(report, null, 2), "utf8");
    fs.writeFileSync(path.join(outDir, "summary.md"), renderMarkdown(report), "utf8");
  }
  if (values.json) console.log(JSON.stringify(report, null, 2));
  else {
    console.log(report.summary);
    if (outDir) console.log(`Report written to ${path.join(outDir, "report.json")} and summary.md`);
    for (const item of report.notRun) console.log(`- NOT RUN ${item.check}: ${item.reason}`);
  }

  const failed = report.status === "FAIL";
  const browserMissing = report.status === "NOT RUN";
  if ((failed && values.strict) || (browserMissing && values["require-browser"])) process.exit(1);
}

if (import.meta.main) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  });
}
