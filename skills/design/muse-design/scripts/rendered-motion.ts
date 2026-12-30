#!/usr/bin/env bun

/**
 * rendered-motion.ts — offline validator for rendered scroll/motion QA reports.
 *
 * Usage:
 *   bun rendered-motion.ts check <report.json> [--json] [--strict] [--out <file>]
 *
 * Validates written motion entries, measured metrics, reported check statuses,
 * receipts, and N/A / NOT RUN reasons. It never launches a browser, captures
 * frames, emulates reduced motion, or tests a device; those remain NOT RUN
 * until a named human records them.
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { parseArgs } from "node:util";

export const MOTION_STATUSES = ["PASS", "FAIL", "NOT RUN", "N/A"] as const;
export type MotionStatus = (typeof MOTION_STATUSES)[number];

export const MOTION_KINDS = [
  "scroll-reveal",
  "scroll-driven",
  "parallax",
  "sticky-pin",
  "scroll-snap",
  "carousel",
  "page-transition",
  "micro-interaction",
  "press-feedback",
  "loading-feedback",
  "ambient-loop",
] as const;
export type MotionKind = (typeof MOTION_KINDS)[number];

export const RENDERED_MOTION_CHECK_KEYS = [
  "content-without-motion",
  "keyboard-scroll",
  "scroll-restoration",
  "reduced-motion",
  "flashing",
  "pause-stop",
  "duration-budget",
  "layout-stability",
  "sticky-bounds",
  "scroll-snap-controls",
  "hover-focus-content",
  "responsive-scroll",
] as const;
export type RenderedMotionCheckKey = (typeof RENDERED_MOTION_CHECK_KEYS)[number];

export const GATE_CHECKS: RenderedMotionCheckKey[] = [
  "content-without-motion",
  "keyboard-scroll",
  "reduced-motion",
  "flashing",
];

export const LAYOUT_PROPERTIES = [
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  "margin",
  "padding",
  "font-size",
  "border-width",
];

export const MAX_MICRO_INTERACTION_MS = 200;
export const MAX_CONTENT_TRANSITION_MS = 500;
export const MAX_PRESS_FEEDBACK_MS = 160;
export const MAX_LOADING_DELAY_MS = 300;
export const AUTO_MOTION_LIMIT_MS = 5000;
export const MAX_FLASHES_PER_SECOND = 3;
export const MAX_CLS = 0.1;
export const MAX_INP_MS = 200;
export const REQUIRED_VIEWS = ["1440", "390", "320"] as const;

export interface MotionEntry {
  id?: string;
  kind?: string;
  trigger?: string;
  purpose?: string;
  durationMs?: number;
  properties?: string[];
  reducedMotionFallback?: string;
  contentVisibleWithoutMotion?: boolean;
  autoPlays?: boolean;
  loops?: boolean;
  pauseControl?: boolean;
  feedbackMs?: number;
  appearsAfterMs?: number;
  layoutExceptionReason?: string;
  durationExceptionReason?: string;
}

export interface MotionMetrics {
  cls?: number;
  inpMs?: number;
  droppedFrames?: number;
  flashingPerSecond?: number;
  scrollHijack?: boolean;
  horizontalOverflow?: boolean;
}

export interface RenderedMotionReport {
  title?: string;
  artifact?: string;
  viewports?: string[];
  browser?: string;
  device?: string;
  testDate?: string;
  verifier?: string;
  motions?: MotionEntry[];
  metrics?: MotionMetrics;
  checks?: Partial<Record<RenderedMotionCheckKey, MotionStatus>>;
  receipts?: Partial<Record<RenderedMotionCheckKey, string>>;
  naReasons?: Partial<Record<RenderedMotionCheckKey, string>>;
  notRunReasons?: Partial<Record<RenderedMotionCheckKey, string>>;
}

export interface RenderedMotionResult {
  file: string;
  title: string;
  artifact: string;
  verdict: "PASS" | "FAIL";
  checks: Array<{ id: string; label: string; status: MotionStatus; evidence: string }>;
  warnings: string[];
  toolBoundary: string;
}

const TOOL_BOUNDARY =
  "Validated the written rendered-motion report only. No browser was launched, no frames were captured, no scroll or reduced-motion emulation was executed, and no device scrolling was tested; browser, frame, reduced-motion, and device results remain NOT RUN until a named human records them.";

const REQUIRED_META = ["title", "artifact", "browser", "device", "testDate", "verifier"] as const;

function hasText(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isStatus(value: unknown): value is MotionStatus {
  return typeof value === "string" && (MOTION_STATUSES as readonly string[]).includes(value);
}

function normalizeViewportLabel(value: string): string {
  const match = value.trim().match(/\d{3,4}/);
  return match ? match[0] : value.trim().toLowerCase();
}

function pass(id: string, label: string, evidence: string) {
  return { id, label, status: "PASS" as MotionStatus, evidence };
}

function fail(id: string, label: string, evidence: string) {
  return { id, label, status: "FAIL" as MotionStatus, evidence };
}

function validateMotionEntry(entry: MotionEntry, index: number): string[] {
  const issues: string[] = [];
  const label = `motion ${index + 1}`;
  if (!hasText(entry.id)) issues.push(`${label} missing id`);
  if (!hasText(entry.kind)) {
    issues.push(`${label} missing kind`);
  } else if (!(MOTION_KINDS as readonly string[]).includes(entry.kind)) {
    issues.push(`${label} has unknown kind "${entry.kind}"`);
  }
  for (const field of ["trigger", "purpose", "reducedMotionFallback"] as const) {
    if (!hasText(entry[field])) issues.push(`${label} missing ${field}`);
  }
  if (entry.contentVisibleWithoutMotion !== true) {
    issues.push(`${label} must keep contentVisibleWithoutMotion true; motion may not gate content`);
  }
  if (!isFiniteNumber(entry.durationMs) || entry.durationMs < 0) {
    issues.push(`${label} missing or invalid durationMs`);
  } else if (entry.kind === "micro-interaction" && entry.durationMs > MAX_MICRO_INTERACTION_MS) {
    issues.push(`${label} duration ${entry.durationMs}ms exceeds ${MAX_MICRO_INTERACTION_MS}ms budget`);
  } else if (
    (entry.kind === "page-transition" || entry.kind === "scroll-reveal") &&
    entry.durationMs > MAX_CONTENT_TRANSITION_MS &&
    !hasText(entry.durationExceptionReason)
  ) {
    issues.push(
      `${label} duration ${entry.durationMs}ms exceeds ${MAX_CONTENT_TRANSITION_MS}ms budget without durationExceptionReason`,
    );
  }
  if (!Array.isArray(entry.properties) || entry.properties.length === 0) {
    issues.push(`${label} missing properties list`);
  } else {
    const layoutProps = entry.properties.filter((property) => LAYOUT_PROPERTIES.includes(property));
    if (layoutProps.length > 0 && !hasText(entry.layoutExceptionReason)) {
      issues.push(`${label} animates layout properties (${layoutProps.join(", ")}) without layoutExceptionReason`);
    }
  }
  if (entry.kind === "press-feedback") {
    if (!isFiniteNumber(entry.feedbackMs) || entry.feedbackMs < 0 || entry.feedbackMs > MAX_PRESS_FEEDBACK_MS) {
      issues.push(`${label} press-feedback requires feedbackMs <= ${MAX_PRESS_FEEDBACK_MS}`);
    }
  }
  if (entry.kind === "loading-feedback") {
    if (
      !isFiniteNumber(entry.appearsAfterMs) ||
      entry.appearsAfterMs < 0 ||
      entry.appearsAfterMs > MAX_LOADING_DELAY_MS
    ) {
      issues.push(`${label} loading-feedback requires appearsAfterMs between 0 and ${MAX_LOADING_DELAY_MS}`);
    }
  }
  const needsPause =
    entry.autoPlays === true &&
    entry.kind !== "loading-feedback" &&
    (entry.loops === true || (isFiniteNumber(entry.durationMs) && entry.durationMs > AUTO_MOTION_LIMIT_MS));
  if (needsPause && entry.pauseControl !== true) {
    issues.push(`${label} auto-plays past ${AUTO_MOTION_LIMIT_MS}ms or loops without pauseControl: true`);
  }
  return issues;
}

export function checkRenderedMotion(report: RenderedMotionReport, file = "report.json"): RenderedMotionResult {
  const checks: RenderedMotionResult["checks"] = [];
  const warnings: string[] = [];

  const missingMeta = REQUIRED_META.filter((field) => !hasText(report[field]));
  const metaIssues = [...missingMeta];
  if (hasText(report.testDate) && Number.isNaN(Date.parse(report.testDate))) {
    metaIssues.push("testDate is not parseable");
  }
  if (!Array.isArray(report.viewports) || report.viewports.length === 0) {
    metaIssues.push("viewports");
  } else if (report.viewports.some((viewport) => !hasText(viewport))) {
    metaIssues.push("viewports contains an empty entry");
  } else {
    const present = new Set(report.viewports.map((viewport) => normalizeViewportLabel(viewport)));
    const missingViews = REQUIRED_VIEWS.filter((viewport) => !present.has(viewport));
    if (missingViews.length > 0) {
      metaIssues.push(`missing required viewports (${missingViews.join(", ")})`);
    }
  }
  checks.push(
    metaIssues.length === 0
      ? pass(
          "meta",
          "Report names artifact, required views, browser, device, date, and verifier",
          `${report.artifact} at ${(report.viewports ?? []).join("/")} in ${report.browser} on ${report.device}; verified by ${report.verifier} on ${report.testDate}.`,
        )
      : fail(
          "meta",
          "Report names artifact, required views, browser, device, date, and verifier",
          `Missing or invalid: ${metaIssues.join(", ")}.`,
        ),
  );

  const motions = Array.isArray(report.motions) ? report.motions : [];
  const seenIds = new Set<string>();
  let motionFailures = 0;
  motions.forEach((entry, index) => {
    const id = hasText(entry.id) ? entry.id.trim() : `motion-${index + 1}`;
    if (hasText(entry.id) && seenIds.has(id)) {
      motionFailures += 1;
      checks.push(
        fail(
          `motion-duplicate:${id}`,
          `Duplicate motion id: ${id}`,
          `duplicate motion id "${id}" on entry ${index + 1}`,
        ),
      );
      return;
    }
    if (hasText(entry.id)) seenIds.add(id);
    const issues = validateMotionEntry(entry, index);
    if (issues.length > 0) {
      motionFailures += 1;
      checks.push(fail(`motion:${id}`, `Motion entry: ${id}`, issues.join("; ")));
    } else {
      checks.push(
        pass(
          `motion:${id}`,
          `Motion entry: ${id}`,
          `${entry.kind}, ${entry.durationMs}ms, properties ${(entry.properties ?? []).join("/")}; fallback "${entry.reducedMotionFallback}".`,
        ),
      );
    }
  });

  const metrics = report.metrics ?? {};
  const metricIssues: string[] = [];
  if (!isFiniteNumber(metrics.cls) || metrics.cls < 0) metricIssues.push("cls");
  else if (metrics.cls > MAX_CLS) metricIssues.push(`cls ${metrics.cls} exceeds ${MAX_CLS}`);
  if (!isFiniteNumber(metrics.inpMs) || metrics.inpMs < 0) metricIssues.push("inpMs");
  else if (metrics.inpMs > MAX_INP_MS) metricIssues.push(`inpMs ${metrics.inpMs} exceeds ${MAX_INP_MS}`);
  if (!isFiniteNumber(metrics.droppedFrames) || metrics.droppedFrames < 0) metricIssues.push("droppedFrames");
  if (!isFiniteNumber(metrics.flashingPerSecond) || metrics.flashingPerSecond < 0)
    metricIssues.push("flashingPerSecond");
  else if (metrics.flashingPerSecond > MAX_FLASHES_PER_SECOND) {
    metricIssues.push(`flashingPerSecond ${metrics.flashingPerSecond} exceeds ${MAX_FLASHES_PER_SECOND}`);
  }
  if (typeof metrics.scrollHijack !== "boolean") metricIssues.push("scrollHijack");
  else if (metrics.scrollHijack) metricIssues.push("scrollHijack is true");
  if (typeof metrics.horizontalOverflow !== "boolean") metricIssues.push("horizontalOverflow");
  else if (metrics.horizontalOverflow) metricIssues.push("horizontalOverflow is true");
  if (isFiniteNumber(metrics.droppedFrames) && metrics.droppedFrames > 0) {
    warnings.push(
      `${metrics.droppedFrames} dropped frame(s) recorded; review scroll jank on the slowest required view.`,
    );
  }
  checks.push(
    metricIssues.length === 0
      ? pass(
          "metrics",
          "Measured motion metrics within budgets",
          `CLS ${metrics.cls} ≤ ${MAX_CLS}; INP ${metrics.inpMs}ms ≤ ${MAX_INP_MS}ms; flashes/s ${metrics.flashingPerSecond} ≤ ${MAX_FLASHES_PER_SECOND}; droppedFrames ${metrics.droppedFrames}; no scroll hijack or horizontal overflow.`,
        )
      : fail("metrics", "Measured motion metrics within budgets", `Missing or invalid: ${metricIssues.join("; ")}.`),
  );

  const provided = report.checks ?? {};
  const receipts = report.receipts ?? {};
  const naReasons = report.naReasons ?? {};
  const notRunReasons = report.notRunReasons ?? {};
  const hasMotion = motions.length > 0;
  const autoMotionNeedsPause = motions.some(
    (entry) =>
      entry.autoPlays === true &&
      entry.kind !== "loading-feedback" &&
      (entry.loops === true || (isFiniteNumber(entry.durationMs) && entry.durationMs > AUTO_MOTION_LIMIT_MS)),
  );
  let failedReported = 0;
  let notRunReported = 0;

  for (const key of RENDERED_MOTION_CHECK_KEYS) {
    const status = provided[key];
    const label = `Rendered check: ${key}`;
    if (!isStatus(status)) {
      checks.push(fail(`check:${key}`, label, "Missing or invalid status; record PASS / FAIL / NOT RUN / N/A."));
      failedReported += 1;
      continue;
    }
    const receipt = receipts[key];
    const naReason = naReasons[key];
    const notRunReason = notRunReasons[key];
    let finalStatus: MotionStatus = status;
    let evidence = `Recorded status ${status}.`;

    if (status === "PASS" || status === "FAIL") {
      if (!hasText(receipt)) {
        finalStatus = "FAIL";
        evidence = `${status} requires a non-empty receipt showing the rendered evidence.`;
      } else {
        evidence = `${status} — receipt: ${receipt.trim()}.`;
      }
    } else if (status === "N/A") {
      if (!hasText(naReason)) {
        finalStatus = "FAIL";
        evidence = "N/A requires a non-empty naReasons entry explaining why the check does not apply.";
      } else {
        evidence = `N/A — ${naReason.trim()}.`;
      }
    } else if (status === "NOT RUN") {
      if (!hasText(notRunReason)) {
        finalStatus = "FAIL";
        evidence = "NOT RUN requires a non-empty notRunReasons entry.";
      } else {
        evidence = `NOT RUN — ${notRunReason.trim()}.`;
      }
    }

    if (GATE_CHECKS.includes(key)) {
      if (finalStatus !== "PASS") {
        if (key === "reduced-motion" && !hasMotion && finalStatus === "N/A" && hasText(naReason)) {
          // A static artifact with no motion may mark reduced-motion N/A with a reason.
        } else if (key === "keyboard-scroll" && finalStatus === "N/A" && hasText(naReason)) {
          // Single-screen artifact without scroll may mark keyboard-scroll N/A with a reason.
        } else {
          finalStatus = "FAIL";
          evidence = `Gate check must be PASS with a receipt; recorded ${status}. ${evidence}`;
        }
      }
    }
    if (key === "pause-stop" && autoMotionNeedsPause && finalStatus !== "PASS") {
      finalStatus = "FAIL";
      evidence = "Auto-playing looping or >5s motion requires a PASS pause-stop receipt.";
    }
    if (finalStatus === "FAIL") failedReported += 1;
    if (finalStatus === "NOT RUN") notRunReported += 1;
    checks.push({ id: `check:${key}`, label, status: finalStatus, evidence });
  }

  if (motionFailures > 0)
    warnings.push(`${motionFailures} motion entr${motionFailures === 1 ? "y" : "ies"} failed validation.`);
  if (failedReported > 0) warnings.push(`${failedReported} rendered check(s) FAILED; fix and re-review before ship.`);
  if (notRunReported > 0)
    warnings.push(`${notRunReported} rendered check(s) are NOT RUN; complete them or state them in delivery.`);

  checks.push({
    id: "tool-boundary",
    label: "Browser rendering, frame capture, reduced-motion emulation, and device scrolling by tool",
    status: "NOT RUN",
    evidence: TOOL_BOUNDARY,
  });

  const failed = checks.filter((check) => check.status === "FAIL");
  return {
    file,
    title: hasText(report.title) ? report.title.trim() : "Untitled motion report",
    artifact: hasText(report.artifact) ? report.artifact.trim() : "unspecified artifact",
    verdict: failed.length === 0 ? "PASS" : "FAIL",
    checks,
    warnings,
    toolBoundary: TOOL_BOUNDARY,
  };
}

export function renderRenderedMotionMarkdown(result: RenderedMotionResult): string {
  const lines = [
    `# Rendered motion check — ${result.title}`,
    "",
    `- File: ${result.file}`,
    `- Artifact: ${result.artifact}`,
    `- Verdict: ${result.verdict}`,
    "",
    "| Check | Status | Evidence |",
    "|:---|:---|:---|",
    ...result.checks.map((check) => `| ${check.label} | ${check.status} | ${check.evidence} |`),
  ];
  if (result.warnings.length > 0) {
    lines.push("", "## Warnings", "", ...result.warnings.map((warning) => `- ${warning}`));
  }
  lines.push("", `**Tool boundary (NOT RUN):** ${result.toolBoundary}`);
  return `${lines.join("\n")}\n`;
}

function readReport(file: string): RenderedMotionReport {
  let raw: string;
  try {
    raw = readFileSync(resolve(file), "utf8");
  } catch {
    throw new Error(`Cannot read rendered-motion report: ${file}`);
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    throw new Error(
      `Invalid JSON in rendered-motion report ${file}: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(`Rendered-motion report must be a JSON object: ${file}`);
  }
  return parsed as RenderedMotionReport;
}

function writeOutput(out: string, content: string): void {
  const target = resolve(out);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content, "utf8");
}

function main(argv: string[]): number {
  const { positionals, values } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      json: { type: "boolean", default: false },
      strict: { type: "boolean", default: false },
      out: { type: "string" },
      help: { type: "boolean", short: "h", default: false },
    },
  });
  const command = positionals[0];
  if (values.help || !command || command === "help") {
    console.log(
      [
        "Usage:",
        "  bun rendered-motion.ts check <report.json> [--json] [--strict] [--out <file>]",
        "",
        "Validates a rendered scroll/motion report, motion entries, metrics, check statuses, receipts, and reasons.",
        "Never launches a browser, captures frames, emulates reduced motion, or tests a device; those remain NOT RUN.",
      ].join("\n"),
    );
    return 0;
  }
  if (command !== "check") {
    console.error(`Unknown command: ${command}`);
    return 1;
  }
  const file = positionals[1];
  if (!file) {
    console.error("Missing rendered-motion report JSON path.");
    return 1;
  }
  try {
    const result = checkRenderedMotion(readReport(file), file);
    const output = values.json ? JSON.stringify(result, null, 2) : renderRenderedMotionMarkdown(result);
    if (values.out) writeOutput(values.out, output);
    else process.stdout.write(output);
    if (result.verdict === "FAIL") return 1;
    if (values.strict && result.checks.some((check) => check.status === "NOT RUN")) return 1;
    return 0;
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    return 1;
  }
}

if (import.meta.main) {
  process.exit(main(process.argv.slice(2)));
}
