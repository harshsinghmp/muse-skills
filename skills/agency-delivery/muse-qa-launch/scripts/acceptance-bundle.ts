#!/usr/bin/env bun

/**
 * acceptance-bundle.ts — offline validator for muse-qa-launch acceptance bundles.
 *
 * Usage:
 *   bun acceptance-bundle.ts check <bundle.json> [--json] [--strict] [--out <file>]
 *
 * Validates the written launch acceptance bundle: frozen candidate metadata,
 * rollback owner, design-audit/contract-usage/responsive-view receipts, scroll
 * checkpoints (top/middle/bottom at 1440/390/320 plus behavior checks),
 * rendered-motion and tell-scan receipts, Core Web Vitals p75 thresholds,
 * six-field findings, and the Ship/Block verdict. It never launches a browser,
 * captures frames, reruns audits, or fixes code; those remain NOT RUN until a
 * named human records receipts.
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { parseArgs } from "node:util";

export const STATUSES = ["PASS", "FAIL", "NOT RUN", "N/A"] as const;
export type CheckStatus = (typeof STATUSES)[number];

export const REQUIRED_VIEWS = ["1440", "390", "320", "768", "1280", "1920"] as const;
export const SCROLL_VIEWS = ["1440", "390", "320"] as const;
export const SCROLL_POSITIONS = ["top", "middle", "bottom"] as const;
export const SCROLL_CHECKS = [
  "keyboard-scroll",
  "scroll-restoration",
  "reduced-motion",
  "content-without-motion",
  "no-scroll-jacking",
] as const;
export const CWV_LIMITS = { lcpMs: 2500, inpMs: 200, cls: 0.1 } as const;
export const FINDING_SEVERITIES = ["HIGH", "MEDIUM", "LOW"] as const;
export const FINDING_STATUSES = ["open", "fixed", "verified", "waived"] as const;

export interface BundleCheck {
  status?: string;
  reason?: string;
  receipt?: string;
  evidence?: string | string[];
  report?: string;
}

export interface ResponsiveCheck extends BundleCheck {
  views?: string[];
  evidence?: string[];
}

export interface ScrollCheckpoint {
  view?: string;
  position?: string;
  receipt?: string;
  focusVisible?: boolean;
  noShift?: boolean;
  readable?: boolean;
}

export interface ScrollCheck extends BundleCheck {
  views?: string[];
  checkpoints?: ScrollCheckpoint[];
  checks?: Partial<Record<string, string>>;
}

export interface CwvCheck extends BundleCheck {
  lcpMs?: number;
  inpMs?: number;
  cls?: number;
}

export interface BundleFinding {
  id?: string;
  severity?: string;
  status?: string;
  location?: string;
  evidence?: string;
  fix?: string;
  retest?: string;
  owner?: string;
  ticket?: string;
  waivedBy?: string;
  reason?: string;
}

export interface AcceptanceBundle {
  title?: string;
  artifact?: string;
  candidate?: string;
  owner?: string;
  rollbackOwner?: string;
  testDate?: string;
  checks?: {
    "design-audit"?: BundleCheck;
    "contract-usage"?: BundleCheck;
    "responsive-views"?: ResponsiveCheck;
    "scroll-checkpoints"?: ScrollCheck;
    "rendered-motion"?: BundleCheck;
    "tell-scan"?: BundleCheck;
    cwv?: CwvCheck;
    [key: string]: unknown;
  };
  findings?: BundleFinding[];
}

export interface AcceptanceResult {
  file: string;
  title: string;
  artifact: string;
  verdict: "Ship" | "Block";
  unblockCondition: string;
  checks: Array<{ id: string; label: string; status: CheckStatus; evidence: string }>;
  warnings: string[];
  toolBoundary: string;
}

const TOOL_BOUNDARY =
  "Validated the written acceptance bundle only. No browser was launched, no screenshots or scroll frames were captured, no design audit, contract-usage check, tell-scan, rendered-motion check, accessibility scan, or Core Web Vitals measurement was run, and no code was fixed; rendered, assistive-technology, contrast, motion, and field-performance results remain NOT RUN until a named human records receipts.";

function hasText(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function textList(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter(hasText);
  return hasText(value) ? [value] : [];
}

function normView(value: string): string {
  const match = value.trim().match(/\d{3,4}/);
  return match ? match[0] : value.trim().toLowerCase();
}

function missingViews(views: readonly string[], required: readonly string[]): string[] {
  const present = new Set(views.filter(hasText).map(normView));
  return required.filter((view) => !present.has(view));
}

function simpleCheck(
  check: BundleCheck | undefined,
  options: { require: "receipt" | "report"; passLabel: string },
): { status: CheckStatus; evidence: string } {
  if (!check || !hasText(check.status)) {
    return { status: "FAIL", evidence: `${options.passLabel} status missing` };
  }
  const status = check.status;
  if (status === "FAIL") {
    return {
      status: "FAIL",
      evidence: hasText(check.evidence) ? check.evidence : hasText(check.reason) ? check.reason : "Recorded FAIL",
    };
  }
  if (status === "NOT RUN" || status === "N/A") {
    return hasText(check.reason)
      ? { status, evidence: check.reason }
      : { status: "FAIL", evidence: `${status} requires a reason` };
  }
  if (status !== "PASS") {
    return { status: "FAIL", evidence: `Invalid status: ${String(status)}` };
  }
  if (options.require === "report") {
    if (!hasText(check.report) || textList(check.evidence).length === 0) {
      return { status: "FAIL", evidence: "PASS requires a design-audit report path and evidence" };
    }
    return { status: "PASS", evidence: `${check.report} — ${textList(check.evidence).join("; ")}` };
  }
  if (!hasText(check.receipt)) {
    return { status: "FAIL", evidence: "PASS requires a receipt" };
  }
  return { status: "PASS", evidence: check.receipt };
}

function validateScrollCheck(check: ScrollCheck | undefined): { status: CheckStatus; evidence: string } {
  if (!check || !hasText(check.status)) return { status: "FAIL", evidence: "scroll-checkpoints status missing" };
  if (check.status === "FAIL") {
    return { status: "FAIL", evidence: hasText(check.reason) ? check.reason : "Recorded FAIL" };
  }
  if (check.status === "NOT RUN" || check.status === "N/A") {
    return hasText(check.reason)
      ? { status: check.status, evidence: check.reason }
      : { status: "FAIL", evidence: `${check.status} requires a reason` };
  }
  if (check.status !== "PASS") return { status: "FAIL", evidence: `Invalid status: ${String(check.status)}` };

  const problems: string[] = [];
  const views = textList(check.views);
  const missingScrollViews = missingViews(views, SCROLL_VIEWS);
  if (missingScrollViews.length > 0) problems.push(`missing scroll views: ${missingScrollViews.join(", ")}`);

  const checkpoints = Array.isArray(check.checkpoints) ? check.checkpoints : [];
  for (const view of SCROLL_VIEWS) {
    for (const position of SCROLL_POSITIONS) {
      const matches = checkpoints.filter(
        (point) => hasText(point.view) && normView(point.view) === view && point.position === position,
      );
      if (matches.length === 0) {
        problems.push(`missing checkpoint ${view}/${position}`);
        continue;
      }
      const point = matches[0];
      if (!hasText(point.receipt)) problems.push(`checkpoint ${view}/${position}: receipt missing`);
      if (point.focusVisible !== true) problems.push(`checkpoint ${view}/${position}: focusVisible is not true`);
      if (point.noShift !== true) problems.push(`checkpoint ${view}/${position}: noShift is not true`);
      if (point.readable !== true) problems.push(`checkpoint ${view}/${position}: readable is not true`);
    }
  }

  const behavior = check.checks ?? {};
  for (const key of SCROLL_CHECKS) {
    const value = behavior[key];
    if (value !== "PASS") {
      problems.push(`scroll check ${key}: ${hasText(value) ? value : "missing"} (PASS required)`);
    }
  }

  if (problems.length > 0) return { status: "FAIL", evidence: problems.join("; ") };
  return {
    status: "PASS",
    evidence: `9 checkpoints (top/middle/bottom at 1440/390/320) with receipts; 5 scroll behavior checks PASS`,
  };
}

function validateResponsive(check: ResponsiveCheck | undefined): { status: CheckStatus; evidence: string } {
  if (!check || !hasText(check.status)) return { status: "FAIL", evidence: "responsive-views status missing" };
  if (check.status === "FAIL") {
    return { status: "FAIL", evidence: hasText(check.reason) ? check.reason : "Recorded FAIL" };
  }
  if (check.status === "NOT RUN" || check.status === "N/A") {
    return hasText(check.reason)
      ? { status: check.status, evidence: check.reason }
      : { status: "FAIL", evidence: `${check.status} requires a reason` };
  }
  if (check.status !== "PASS") return { status: "FAIL", evidence: `Invalid status: ${String(check.status)}` };

  const views = textList(check.views);
  const evidence = textList(check.evidence);
  const missing = missingViews(views, REQUIRED_VIEWS);
  const problems: string[] = [];
  if (missing.length > 0) problems.push(`missing required views: ${missing.join(", ")}`);
  if (evidence.length === 0) problems.push("no view evidence paths recorded");
  if (problems.length > 0) return { status: "FAIL", evidence: problems.join("; ") };
  return { status: "PASS", evidence: `views ${REQUIRED_VIEWS.join("/")} — ${evidence.join(", ")}` };
}

function validateCwv(check: CwvCheck | undefined): { status: CheckStatus; evidence: string } {
  if (!check || !hasText(check.status)) return { status: "FAIL", evidence: "cwv status missing" };
  if (check.status === "FAIL") {
    return { status: "FAIL", evidence: hasText(check.reason) ? check.reason : "Recorded FAIL" };
  }
  if (check.status === "NOT RUN" || check.status === "N/A") {
    return hasText(check.reason)
      ? { status: check.status, evidence: check.reason }
      : { status: "FAIL", evidence: `${check.status} requires a reason` };
  }
  if (check.status !== "PASS") return { status: "FAIL", evidence: `Invalid status: ${String(check.status)}` };

  const problems: string[] = [];
  const metrics: Array<{ key: "lcpMs" | "inpMs" | "cls"; value: unknown; limit: number; label: string }> = [
    { key: "lcpMs", value: check.lcpMs, limit: CWV_LIMITS.lcpMs, label: "LCP" },
    { key: "inpMs", value: check.inpMs, limit: CWV_LIMITS.inpMs, label: "INP" },
    { key: "cls", value: check.cls, limit: CWV_LIMITS.cls, label: "CLS" },
  ];
  for (const metric of metrics) {
    if (typeof metric.value !== "number" || !Number.isFinite(metric.value) || metric.value < 0) {
      problems.push(`${metric.label} value missing or invalid`);
    } else if (metric.value > metric.limit) {
      problems.push(`${metric.label} ${metric.value} exceeds p75 limit ${metric.limit}`);
    }
  }
  if (!hasText(check.receipt)) problems.push("CWV receipt missing");
  if (problems.length > 0) return { status: "FAIL", evidence: problems.join("; ") };
  return {
    status: "PASS",
    evidence: `LCP ${check.lcpMs}ms / INP ${check.inpMs}ms / CLS ${check.cls} — ${check.receipt}`,
  };
}

function validateTellScan(check: BundleCheck | undefined): { status: CheckStatus; evidence: string } {
  if (!check || !hasText(check.status)) return { status: "FAIL", evidence: "tell-scan status missing" };
  if (check.status === "FAIL") {
    return { status: "FAIL", evidence: hasText(check.receipt) ? check.receipt : "Tell-scan FAIL" };
  }
  if (check.status === "REVIEW") {
    return {
      status: "NOT RUN",
      evidence: hasText(check.receipt)
        ? `Human confirmation required — ${check.receipt}`
        : "Human confirmation required after heuristic tell-scan match",
    };
  }
  if (check.status === "NOT RUN" || check.status === "N/A") {
    return hasText(check.reason)
      ? { status: check.status, evidence: check.reason }
      : { status: "FAIL", evidence: `${check.status} requires a reason` };
  }
  if (check.status !== "PASS") return { status: "FAIL", evidence: `Invalid status: ${String(check.status)}` };
  if (!hasText(check.receipt)) return { status: "FAIL", evidence: "Tell-scan PASS requires a receipt" };
  return { status: "PASS", evidence: check.receipt };
}

function validateFindings(findings: BundleFinding[] | undefined): { status: CheckStatus; evidence: string } {
  const list = Array.isArray(findings) ? findings : [];
  if (list.length === 0) return { status: "PASS", evidence: "No findings recorded" };
  const problems: string[] = [];
  let highOpen = 0;
  let mediumOpen = 0;
  let fixedOrVerified = 0;
  for (const [index, finding] of list.entries()) {
    const label = hasText(finding.id) ? finding.id.trim() : `finding#${index + 1}`;
    for (const field of ["id", "location", "evidence", "fix", "retest"] as const) {
      if (!hasText(finding[field])) problems.push(`${label}: missing ${field}`);
    }
    if (!hasText(finding.severity) || !(FINDING_SEVERITIES as readonly string[]).includes(finding.severity)) {
      problems.push(`${label}: invalid severity ${String(finding.severity ?? "missing")}`);
    }
    if (!hasText(finding.status) || !(FINDING_STATUSES as readonly string[]).includes(finding.status)) {
      problems.push(`${label}: invalid status ${String(finding.status ?? "missing")}`);
      continue;
    }
    if (finding.status === "open") {
      if (finding.severity === "HIGH") {
        highOpen += 1;
        problems.push(`${label}: open HIGH finding blocks Ship`);
      } else if (finding.severity === "MEDIUM") {
        mediumOpen += 1;
        if (!hasText(finding.owner) || !hasText(finding.ticket)) {
          problems.push(`${label}: open MEDIUM finding requires owner and ticket`);
        }
      }
    } else if (finding.status === "waived") {
      if (!hasText(finding.waivedBy) || !hasText(finding.reason)) {
        problems.push(`${label}: waived finding requires waivedBy and reason`);
      }
    } else {
      fixedOrVerified += 1;
    }
  }
  if (problems.length > 0) return { status: "FAIL", evidence: problems.join("; ") };
  const parts = [`${fixedOrVerified} fixed/verified`, `${highOpen} open HIGH`];
  if (mediumOpen > 0) parts.push(`${mediumOpen} open MEDIUM with owner + ticket`);
  return { status: "PASS", evidence: `${list.length} finding(s): ${parts.join(", ")}` };
}

export function checkAcceptanceBundle(bundle: AcceptanceBundle, file: string): AcceptanceResult {
  const checks: AcceptanceResult["checks"] = [];
  const warnings: string[] = [];
  const add = (id: string, label: string, status: CheckStatus, evidence: string) => {
    checks.push({ id, label, status, evidence });
  };

  const metaMissing: string[] = [];
  for (const field of ["title", "artifact", "candidate", "owner", "rollbackOwner", "testDate"] as const) {
    if (!hasText(bundle[field])) metaMissing.push(field);
  }
  add(
    "metadata",
    "Frozen candidate, owners, artifact, and test date",
    metaMissing.length === 0 ? "PASS" : "FAIL",
    metaMissing.length === 0
      ? `${bundle.title} — ${bundle.artifact} (${bundle.candidate}); owner ${bundle.owner}; rollback ${bundle.rollbackOwner}; ${bundle.testDate}`
      : `Missing: ${metaMissing.join(", ")}`,
  );

  const designAudit = simpleCheck(bundle.checks?.["design-audit"], {
    require: "report",
    passLabel: "design-audit",
  });
  add("design-audit", "Kept design audit report and evidence", designAudit.status, designAudit.evidence);

  const contractUsage = simpleCheck(bundle.checks?.["contract-usage"], {
    require: "receipt",
    passLabel: "contract-usage",
  });
  add("contract-usage", "Design contract usage receipt", contractUsage.status, contractUsage.evidence);

  const responsive = validateResponsive(bundle.checks?.["responsive-views"]);
  add(
    "responsive-views",
    "Responsive evidence at 1440/390/320 plus 768/1280/1920",
    responsive.status,
    responsive.evidence,
  );

  const scroll = validateScrollCheck(bundle.checks?.["scroll-checkpoints"]);
  add(
    "scroll-checkpoints",
    "Scroll checkpoints (top/middle/bottom × 1440/390/320) and scroll behavior checks",
    scroll.status,
    scroll.evidence,
  );

  const renderedMotion = simpleCheck(bundle.checks?.["rendered-motion"], {
    require: "receipt",
    passLabel: "rendered-motion",
  });
  add("rendered-motion", "Rendered-motion check receipt", renderedMotion.status, renderedMotion.evidence);

  const tellScan = validateTellScan(bundle.checks?.["tell-scan"]);
  add("tell-scan", "Tell-scan receipt (heuristic matches human-confirmed)", tellScan.status, tellScan.evidence);

  const cwv = validateCwv(bundle.checks?.cwv);
  add("cwv", "Core Web Vitals p75 budgets (LCP <= 2500ms, INP <= 200ms, CLS <= 0.1)", cwv.status, cwv.evidence);

  const findings = validateFindings(bundle.findings);
  add(
    "findings",
    "Six-field findings with open-HIGH block, MEDIUM owner + ticket, and waiver rules",
    findings.status,
    findings.evidence,
  );

  add(
    "tool-boundary",
    "Browser, frame capture, audit reruns, accessibility, motion, and CWV measurement by tool",
    "NOT RUN",
    TOOL_BOUNDARY,
  );

  for (const check of checks) {
    if (check.id === "tool-boundary") continue;
    if (check.status === "FAIL") warnings.push(`Acceptance check ${check.id} FAILED.`);
    if (check.status === "NOT RUN") warnings.push(`Acceptance check ${check.id} is NOT RUN; evidence is missing.`);
  }

  const blocking = checks.filter((check) => check.id !== "tool-boundary" && check.status === "FAIL");
  const unverified = checks.filter((check) => check.id !== "tool-boundary" && check.status === "NOT RUN");
  const ship = blocking.length === 0 && unverified.length === 0;
  const blockers = [
    ...blocking.map((check) => `${check.id} (FAIL)`),
    ...unverified.map((check) => `${check.id} (NOT RUN)`),
  ];
  const unblockCondition = ship
    ? "None — every acceptance check is PASS or justified N/A with a confirmed rollback owner."
    : `Resolve ${blockers.join(", ")} with recorded receipts, then re-run acceptance-bundle.ts check.`;

  return {
    file,
    title: hasText(bundle.title) ? bundle.title.trim() : "Untitled acceptance bundle",
    artifact: hasText(bundle.artifact) ? bundle.artifact.trim() : "unspecified artifact",
    verdict: ship ? "Ship" : "Block",
    unblockCondition,
    checks,
    warnings,
    toolBoundary: TOOL_BOUNDARY,
  };
}

export function renderAcceptanceMarkdown(result: AcceptanceResult): string {
  const lines = [
    `# Launch acceptance check — ${result.title}`,
    "",
    `- File: ${result.file}`,
    `- Artifact: ${result.artifact}`,
    `- Verdict: ${result.verdict}`,
    `- Unblock condition: ${result.unblockCondition}`,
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

function readBundle(file: string): AcceptanceBundle {
  let raw: string;
  try {
    raw = readFileSync(resolve(file), "utf8");
  } catch {
    throw new Error(`Cannot read acceptance bundle: ${file}`);
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    throw new Error(
      `Invalid JSON in acceptance bundle ${file}: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(`Acceptance bundle must be a JSON object: ${file}`);
  }
  return parsed as AcceptanceBundle;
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
        "  bun acceptance-bundle.ts check <bundle.json> [--json] [--strict] [--out <file>]",
        "",
        "Validates a launch acceptance bundle (design audit, contract usage, responsive views, scroll checkpoints, rendered motion, tell-scan, CWV, findings) and emits Ship or Block.",
        "Never launches a browser, reruns audits, or fixes code; rendered, assistive, motion, and CWV checks remain NOT RUN.",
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
    console.error("Missing acceptance bundle JSON path.");
    return 1;
  }
  try {
    const result = checkAcceptanceBundle(readBundle(file), resolve(file));
    const output = values.json ? JSON.stringify(result, null, 2) : renderAcceptanceMarkdown(result);
    if (values.out) writeOutput(values.out, output);
    else process.stdout.write(output);
    if (result.verdict === "Block") return 1;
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
