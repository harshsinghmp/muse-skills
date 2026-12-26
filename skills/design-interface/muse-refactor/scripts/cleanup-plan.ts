#!/usr/bin/env bun

/**
 * cleanup-plan.ts — offline validator for muse-refactor UI cleanup plans.
 *
 * Usage:
 *   bun cleanup-plan.ts check <plan.json> [--json] [--strict] [--out <file>]
 *
 * Validates the written cleanup workflow plan: baseline/after evidence, required
 * views, design-contract validation/diff receipts, audit finding mapping, Keep
 * protection, visual-only scope, tell-scan receipt, and check statuses. It never
 * launches a browser, captures screenshots, runs contrast or motion checks, or
 * edits UI; those remain NOT RUN until a named human records receipts.
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { parseArgs } from "node:util";

export const STATUSES = ["PASS", "FAIL", "NOT RUN", "N/A"] as const;
export type CheckStatus = (typeof STATUSES)[number];

export const REQUIRED_VIEWS = ["1440", "390", "320", "768", "1280", "1920"] as const;
export const MINIMUM_VIEWS = ["1440", "390", "320"] as const;

export interface CleanupEvidence {
  views?: string[];
  evidence?: string[];
  testDate?: string;
}

export interface CleanupContract {
  path?: string;
  validation?: string;
  receipt?: string;
  reason?: string;
}

export interface CleanupAudit {
  report?: string;
  findingIds?: string[];
  reason?: string;
}

export interface KeepItem {
  item?: string;
  evidence?: string;
  preserved?: boolean;
}

export interface CleanupStep {
  id?: string;
  finding?: string;
  change?: string;
  behaviorChange?: boolean;
  contractDiff?: string;
  diffReason?: string;
  evidence?: string;
}

export interface TellScanReceipt {
  before?: string;
  after?: string;
  receipt?: string;
}

export interface CleanupPlan {
  title?: string;
  artifact?: string;
  scope?: string;
  verifier?: string;
  baseline?: CleanupEvidence;
  after?: CleanupEvidence;
  contract?: CleanupContract;
  audit?: CleanupAudit;
  keep?: KeepItem[];
  steps?: CleanupStep[];
  tellScan?: TellScanReceipt;
  checks?: Partial<Record<string, CheckStatus>>;
  naReasons?: Partial<Record<string, string>>;
  notRunReasons?: Partial<Record<string, string>>;
}

export interface CleanupResult {
  file: string;
  title: string;
  artifact: string;
  verdict: "PASS" | "FAIL";
  checks: Array<{ id: string; label: string; status: CheckStatus; evidence: string }>;
  warnings: string[];
  toolBoundary: string;
}

const TOOL_BOUNDARY =
  "Validated the written cleanup plan only. No browser was launched, no screenshots were captured, no contrast, tell-scan, contract-diff, scroll-motion, or accessibility checks were run, and no visual judgment was made; rendered, assistive-technology, contrast, and field-performance results remain NOT RUN until a named human records receipts.";

function hasText(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function normView(value: string): string {
  const match = value.trim().match(/^(\d+)/);
  return match ? match[1] : value.trim().toLowerCase();
}

function viewSet(evidence?: CleanupEvidence): Set<string> {
  return new Set((evidence?.views ?? []).filter(hasText).map(normView));
}

function missingViews(evidence: CleanupEvidence | undefined, views: readonly string[]): string[] {
  const present = viewSet(evidence);
  return views.filter((view) => !present.has(view));
}

function statusReason(plan: CleanupPlan, status: CheckStatus): string | undefined {
  if (status === "N/A") {
    const reasons = Object.values(plan.naReasons ?? {}).filter(hasText);
    return reasons.length > 0 ? reasons.join("; ") : undefined;
  }
  if (status === "NOT RUN") {
    const reasons = Object.values(plan.notRunReasons ?? {}).filter(hasText);
    return reasons.length > 0 ? reasons.join("; ") : undefined;
  }
  return undefined;
}

export function checkCleanupPlan(plan: CleanupPlan, file: string): CleanupResult {
  const checks: CleanupResult["checks"] = [];
  const warnings: string[] = [];
  const add = (id: string, label: string, status: CheckStatus, evidence: string) => {
    checks.push({ id, label, status, evidence });
  };

  const baseline = plan.baseline;
  const after = plan.after;
  const baselineMissing = missingViews(baseline, MINIMUM_VIEWS);
  const afterMissing = missingViews(after, MINIMUM_VIEWS);
  const baselineEvidence = (baseline?.evidence ?? []).filter(hasText);
  const afterEvidence = (after?.evidence ?? []).filter(hasText);

  const metaMissing: string[] = [];
  if (!hasText(plan.title)) metaMissing.push("title");
  if (!hasText(plan.artifact)) metaMissing.push("artifact");
  if (!hasText(plan.verifier)) metaMissing.push("verifier");
  if (!hasText(baseline?.testDate)) metaMissing.push("baseline.testDate");
  if (!hasText(after?.testDate)) metaMissing.push("after.testDate");
  add(
    "metadata",
    "Title, artifact, verifier, and before/after test dates",
    metaMissing.length === 0 ? "PASS" : "FAIL",
    metaMissing.length === 0
      ? `${plan.title} — ${plan.artifact} (${plan.verifier})`
      : `Missing: ${metaMissing.join(", ")}`,
  );

  add(
    "baseline-evidence",
    "Baseline evidence at 1440, 390, and 320",
    baselineMissing.length === 0 && baselineEvidence.length > 0 ? "PASS" : "FAIL",
    baselineMissing.length > 0
      ? `Missing baseline views: ${baselineMissing.join(", ")}`
      : baselineEvidence.length > 0
        ? baselineEvidence.join(", ")
        : "No baseline evidence paths recorded",
  );

  add(
    "required-views",
    "Required QA views: 1440, 390, 320, 768, 1280, 1920",
    missingViews(baseline, REQUIRED_VIEWS).length === 0 && missingViews(after, REQUIRED_VIEWS).length === 0
      ? "PASS"
      : "FAIL",
    missingViews(baseline, REQUIRED_VIEWS).length === 0 && missingViews(after, REQUIRED_VIEWS).length === 0
      ? "All six required views recorded before and after"
      : `Unrecorded views: ${[...new Set([...missingViews(baseline, REQUIRED_VIEWS), ...missingViews(after, REQUIRED_VIEWS)])].join(", ")}`,
  );

  const contractValidation = plan.contract?.validation;
  let contractStatus: CheckStatus;
  let contractEvidence: string;
  if (contractValidation === "PASS" && hasText(plan.contract?.receipt)) {
    contractStatus = "PASS";
    contractEvidence = `${plan.contract?.path ?? "design contract"} — ${plan.contract?.receipt}`;
  } else if (contractValidation === "NOT RUN" && hasText(plan.contract?.reason)) {
    contractStatus = "NOT RUN";
    contractEvidence = plan.contract?.reason ?? "";
  } else if (contractValidation === "N/A" && hasText(plan.contract?.reason)) {
    contractStatus = "N/A";
    contractEvidence = plan.contract?.reason ?? "";
  } else {
    contractStatus = "FAIL";
    contractEvidence = hasText(plan.contract?.path)
      ? `Contract validation is ${String(contractValidation ?? "missing")}; a PASS verdict with receipt is required`
      : "No design contract path recorded";
  }
  add("contract-validation", "Design contract validated before cleanup", contractStatus, contractEvidence);

  const findingIds = (plan.audit?.findingIds ?? []).filter(hasText);
  const steps = Array.isArray(plan.steps) ? plan.steps : [];
  const auditReason = plan.audit?.reason;
  let auditStatus: CheckStatus;
  let auditEvidence: string;
  if (hasText(plan.audit?.report) && findingIds.length > 0) {
    const allowed = new Set([...findingIds, "manual"]);
    const unmapped: string[] = [];
    const missingSteps = steps.filter((step) => {
      const finding = hasText(step.finding) ? step.finding.trim() : "";
      if (!finding || !allowed.has(finding)) unmapped.push(`step ${step.id ?? "?"}: ${finding || "missing finding"}`);
      return !finding;
    });
    if (steps.length === 0) {
      auditStatus = "FAIL";
      auditEvidence = "No cleanup steps recorded";
    } else if (unmapped.length > 0 || missingSteps.length > 0) {
      auditStatus = "FAIL";
      auditEvidence = `Unmapped steps: ${[...new Set(unmapped)].join("; ")}`;
    } else {
      auditStatus = "PASS";
      auditEvidence = `${plan.audit?.report} — findings ${findingIds.join(", ")} mapped to ${steps.length} step(s)`;
    }
  } else if (hasText(auditReason) && steps.every((step) => step.finding === "manual")) {
    auditStatus = steps.length > 0 ? "N/A" : "FAIL";
    auditEvidence = hasText(auditReason) ? auditReason : "No audit report and no steps";
  } else {
    auditStatus = "FAIL";
    auditEvidence = hasText(plan.audit?.report)
      ? "Audit report recorded without finding IDs"
      : "Audit report/finding IDs missing (record an N/A reason plus manual steps when no audit exists)";
  }
  add("audit-findings", "Audit findings or manual steps mapped", auditStatus, auditEvidence);

  const keep = Array.isArray(plan.keep) ? plan.keep : [];
  const keepInvalid = keep.filter((item) => !hasText(item.item) || !hasText(item.evidence) || item.preserved !== true);
  const keepReason = hasText(plan.naReasons?.["keep-protection"]) ? plan.naReasons?.["keep-protection"] : undefined;
  let keepStatus: CheckStatus;
  let keepEvidence: string;
  if (keep.length === 0) {
    keepStatus = keepReason ? "N/A" : "FAIL";
    keepEvidence = keepReason ?? "No Keep items recorded and no N/A reason provided";
  } else if (keepInvalid.length > 0) {
    keepStatus = "FAIL";
    keepEvidence = `${keepInvalid.length} Keep item(s) missing evidence or marked unpreserved`;
  } else {
    keepStatus = "PASS";
    keepEvidence = keep.map((item) => `${item.item} (${item.evidence})`).join("; ");
  }
  add("keep-protection", "Protected Keep items preserved with evidence", keepStatus, keepEvidence);

  const scopeInvalid = plan.scope !== "visual-cleanup";
  const behaviorSteps = steps.filter((step) => step.behaviorChange === true);
  const emptySteps = steps.filter((step) => !hasText(step.change) || !hasText(step.evidence));
  let scopeStatus: CheckStatus;
  let scopeEvidence: string;
  if (scopeInvalid) {
    scopeStatus = "FAIL";
    scopeEvidence = `scope must be "visual-cleanup" (received ${String(plan.scope ?? "missing")})`;
  } else if (behaviorSteps.length > 0) {
    scopeStatus = "FAIL";
    scopeEvidence = `Behavior changes are out of scope: ${behaviorSteps.map((step) => step.id ?? "?").join(", ")}`;
  } else if (emptySteps.length > 0) {
    scopeStatus = "FAIL";
    scopeEvidence = `Steps missing change description or evidence: ${emptySteps.map((step) => step.id ?? "?").join(", ")}`;
  } else {
    scopeStatus = steps.length > 0 ? "PASS" : "FAIL";
    scopeEvidence =
      steps.length > 0 ? `Visual-only cleanup across ${steps.length} step(s)` : "No cleanup steps recorded";
  }
  add("visual-only-scope", "Visual-only scope with no behavior changes", scopeStatus, scopeEvidence);

  let diffStatus: CheckStatus;
  let diffEvidence: string;
  if (steps.length === 0) {
    diffStatus = "FAIL";
    diffEvidence = "No cleanup steps recorded";
  } else if (steps.some((step) => step.contractDiff === "FAIL")) {
    diffStatus = "FAIL";
    diffEvidence = `Contract diff FAILED on step(s): ${steps
      .filter((step) => step.contractDiff === "FAIL")
      .map((step) => step.id ?? "?")
      .join(", ")}`;
  } else if (steps.some((step) => step.contractDiff === "NOT RUN")) {
    const reasons = steps
      .filter((step) => step.contractDiff === "NOT RUN")
      .map((step) => `${step.id ?? "?"}: ${step.diffReason ?? "no reason"}`);
    diffStatus = "NOT RUN";
    diffEvidence = reasons.join("; ");
  } else if (steps.some((step) => step.contractDiff !== "PASS")) {
    diffStatus = "FAIL";
    diffEvidence = `Every step needs a PASS contract-diff receipt (got ${steps
      .map((step) => `${step.id ?? "?"}=${String(step.contractDiff ?? "missing")}`)
      .join(", ")})`;
  } else {
    diffStatus = "PASS";
    diffEvidence = `No regressions across ${steps.length} step(s)`;
  }
  add("contract-diff", "Design contract diff shows no regressions", diffStatus, diffEvidence);

  const tell = plan.tellScan;
  let tellStatus: CheckStatus;
  let tellEvidence: string;
  if (
    tell &&
    ["PASS", "REVIEW", "FAIL"].includes(String(tell.before)) &&
    ["PASS", "REVIEW", "FAIL"].includes(String(tell.after))
  ) {
    if (tell.after === "FAIL") {
      tellStatus = "FAIL";
      tellEvidence = `Tell-scan still FAIL after cleanup (${tell.receipt ?? "no receipt"})`;
    } else if (!hasText(tell.receipt)) {
      tellStatus = "FAIL";
      tellEvidence = "Tell-scan receipt missing";
    } else if (tell.after === "REVIEW") {
      tellStatus = "NOT RUN";
      tellEvidence = `Human confirmation still required after cleanup — ${tell.receipt}`;
    } else {
      tellStatus = "PASS";
      tellEvidence = `before=${tell.before}, after=${tell.after} — ${tell.receipt}`;
    }
  } else {
    tellStatus = hasText(plan.notRunReasons?.["tell-scan"]) ? "NOT RUN" : "FAIL";
    tellEvidence = hasText(plan.notRunReasons?.["tell-scan"])
      ? (plan.notRunReasons?.["tell-scan"] as string)
      : "Tell-scan before/after status or receipt missing";
  }
  add("tell-scan", "Tell-scan rerun with before/after receipt", tellStatus, tellEvidence);

  const afterMissingMsg = afterMissing.length > 0 ? `Missing after views: ${afterMissing.join(", ")}` : "";
  add(
    "after-evidence",
    "After evidence at 1440, 390, and 320",
    afterMissing.length === 0 && afterEvidence.length > 0 ? "PASS" : "FAIL",
    afterMissingMsg || (afterEvidence.length > 0 ? afterEvidence.join(", ") : "No after evidence paths recorded"),
  );

  for (const [key, status] of Object.entries(plan.checks ?? {})) {
    if (!STATUSES.includes(status as CheckStatus)) {
      add(`reported:${key}`, `Reported check: ${key}`, "FAIL", `Invalid status: ${String(status)}`);
      continue;
    }
    const effective = status as CheckStatus;
    const reason = statusReason(plan, effective);
    if ((effective === "NOT RUN" || effective === "N/A") && !reason) {
      add(`reported:${key}`, `Reported check: ${key}`, "FAIL", `${effective} requires a reason`);
      continue;
    }
    if (effective === "FAIL") warnings.push(`Reported check ${key} FAILED.`);
    add(`reported:${key}`, `Reported check: ${key}`, effective, reason ?? "Recorded in plan");
  }

  add(
    "tool-boundary",
    "Browser capture, visual judgment, contrast, motion, and assistive-technology verification by tool",
    "NOT RUN",
    TOOL_BOUNDARY,
  );

  const failed = checks.filter((check) => check.status === "FAIL");
  if (failed.length > 0) warnings.push(`${failed.length} cleanup check(s) FAILED.`);
  const notRun = checks.filter((check) => check.status === "NOT RUN");
  if (notRun.length > 0)
    warnings.push(`${notRun.length} check(s) are NOT RUN; complete them or state them in delivery.`);

  return {
    file,
    title: hasText(plan.title) ? plan.title.trim() : "Untitled cleanup plan",
    artifact: hasText(plan.artifact) ? plan.artifact.trim() : "unspecified artifact",
    verdict: failed.length === 0 ? "PASS" : "FAIL",
    checks,
    warnings,
    toolBoundary: TOOL_BOUNDARY,
  };
}

export function renderCleanupMarkdown(result: CleanupResult): string {
  const lines = [
    `# UI cleanup plan check — ${result.title}`,
    "",
    `- File: ${result.file}`,
    `- Artifact: ${result.artifact}`,
    `- Verdict: ${result.verdict}`,
    "",
    "| Check | Status | Evidence |",
    "|:---|:---|:---|",
    ...result.checks.map((check) => `| ${check.label} | ${check.status} | ${check.evidence} |`),
  ];
  if (result.warnings.length > 0)
    lines.push("", "## Warnings", "", ...result.warnings.map((warning) => `- ${warning}`));
  lines.push("", `**Tool boundary (NOT RUN):** ${result.toolBoundary}`);
  return `${lines.join("\n")}\n`;
}

function readPlan(file: string): CleanupPlan {
  let raw: string;
  try {
    raw = readFileSync(resolve(file), "utf8");
  } catch {
    throw new Error(`Cannot read cleanup plan: ${file}`);
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    throw new Error(`Invalid JSON in cleanup plan ${file}: ${error instanceof Error ? error.message : String(error)}`);
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(`Cleanup plan must be a JSON object: ${file}`);
  }
  return parsed as CleanupPlan;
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
        "  bun cleanup-plan.ts check <plan.json> [--json] [--strict] [--out <file>]",
        "",
        "Validates a UI cleanup plan (baseline/after evidence, contract, audit mapping, Keep items, visual-only scope, tell-scan).",
        "Never launches a browser, captures screenshots, or edits UI; rendered and assistive checks remain NOT RUN.",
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
    console.error("Missing cleanup plan JSON path.");
    return 1;
  }
  try {
    const result = checkCleanupPlan(readPlan(file), file);
    const output = values.json ? JSON.stringify(result, null, 2) : renderCleanupMarkdown(result);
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
