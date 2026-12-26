#!/usr/bin/env bun

/**
 * contract-usage.ts — offline validator for muse-webdev design-contract usage receipts.
 *
 * Usage:
 *   bun contract-usage.ts check <usage.json> [--json] [--strict] [--out <file>]
 *
 * Validates the written build receipt: contract validation/export/diff receipts,
 * Keep protection, token-only bindings (with escape hatches), token resolution
 * against a readable contract file, required view evidence, and reported check
 * statuses. It never runs design-contract.ts, a browser, contrast checks, or a
 * build; those remain NOT RUN unless a named human records receipts.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { parseArgs } from "node:util";

export const STATUSES = ["PASS", "FAIL", "NOT RUN", "N/A"] as const;
export type CheckStatus = (typeof STATUSES)[number];

export const REQUIRED_VIEWS = ["1440", "390", "320"] as const;
export const EXPORT_FORMATS = ["tailwind", "dtcg"] as const;

export interface UsageExport {
  format?: string;
  status?: string;
  receipt?: string;
  reason?: string;
}

export interface UsageDiff {
  status?: string;
  receipt?: string;
  reason?: string;
}

export interface UsageKeep {
  item?: string;
  evidence?: string;
  preserved?: boolean;
}

export interface UsageContract {
  path?: string;
  schema?: string;
  validation?: string;
  receipt?: string;
  reason?: string;
  export?: UsageExport;
  diff?: UsageDiff;
  keep?: UsageKeep[];
}

export interface UsageEscapeHatch {
  role?: string;
  reason?: string;
}

export interface UsageBinding {
  selector?: string;
  property?: string;
  token?: string;
  value?: unknown;
  escapeHatch?: UsageEscapeHatch;
}

export interface UsageViews {
  recorded?: string[];
  evidence?: string[];
}

export interface UsageReceipt {
  title?: string;
  artifact?: string;
  scope?: string;
  verifier?: string;
  testDate?: string;
  contract?: UsageContract;
  bindings?: UsageBinding[];
  views?: UsageViews;
  checks?: Partial<Record<string, CheckStatus>>;
  naReasons?: Partial<Record<string, string>>;
  notRunReasons?: Partial<Record<string, string>>;
}

export interface UsageResult {
  file: string;
  title: string;
  artifact: string;
  verdict: "PASS" | "FAIL";
  checks: Array<{ id: string; label: string; status: CheckStatus; evidence: string }>;
  warnings: string[];
  toolBoundary: string;
}

const TOOL_BOUNDARY =
  "Validated the written contract-usage receipt only. design-contract.ts validate/export/diff, the project build and tests, a browser, contrast, tell-scan, accessibility, and Core Web Vitals checks were not run; rendered, assistive-technology, contrast, and field-performance results remain NOT RUN until a named human records receipts.";

function hasText(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function normView(value: string): string {
  const match = value.trim().match(/^(\d+)/);
  return match ? match[1] : value.trim().toLowerCase();
}

function missingViews(views: readonly string[], required: readonly string[]): string[] {
  const present = new Set(views.filter(hasText).map(normView));
  return required.filter((view) => !present.has(view));
}

function statusReason(receipt: UsageReceipt, status: CheckStatus): string | undefined {
  if (status === "N/A" || status === "NOT RUN") {
    const bucket = status === "N/A" ? receipt.naReasons : receipt.notRunReasons;
    const reasons = Object.values(bucket ?? {}).filter(hasText);
    return reasons.length > 0 ? reasons.join("; ") : undefined;
  }
  return undefined;
}

type TokenLeaf = { value: unknown };

function collectTokenLeaves(tokens: unknown): Map<string, TokenLeaf> {
  const leaves = new Map<string, TokenLeaf>();
  const walk = (node: unknown, prefix: string) => {
    if (!node || typeof node !== "object" || Array.isArray(node)) return;
    const record = node as Record<string, unknown>;
    if (Object.hasOwn(record, "$value")) {
      if (prefix) leaves.set(prefix, { value: record.$value });
      return;
    }
    for (const [key, child] of Object.entries(record)) {
      if (key.startsWith("$")) continue;
      walk(child, prefix ? `${prefix}.${key}` : key);
    }
  };
  walk(tokens, "");
  return leaves;
}

type ContractRead = { status: "loaded"; leaves: Map<string, TokenLeaf> } | { status: "unreadable"; reason: string };

function readContract(file: string, contractPath: string | undefined): ContractRead {
  if (!hasText(contractPath)) return { status: "unreadable", reason: "No contract path recorded" };
  const candidates = [resolve(dirname(file), contractPath), resolve(contractPath)];
  const found = candidates.find((candidate) => existsSync(candidate));
  if (!found) {
    return {
      status: "unreadable",
      reason: `Contract file not readable at ${contractPath}; token existence and value equality remain NOT RUN`,
    };
  }
  try {
    const parsed = JSON.parse(readFileSync(found, "utf8")) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { status: "unreadable", reason: `Contract file is not a JSON object: ${contractPath}` };
    }
    const leaves = collectTokenLeaves((parsed as Record<string, unknown>).tokens);
    if (leaves.size === 0) {
      return { status: "unreadable", reason: `Contract file has no token leaves: ${contractPath}` };
    }
    return { status: "loaded", leaves };
  } catch (error) {
    return {
      status: "unreadable",
      reason: `Contract file could not be parsed at ${contractPath}: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}

function bindingLabel(binding: UsageBinding, index: number): string {
  const selector = hasText(binding.selector) ? binding.selector.trim() : `binding#${index + 1}`;
  const property = hasText(binding.property) ? binding.property.trim() : "property?";
  return `${selector} ${property}`;
}

export function checkUsageReceipt(receipt: UsageReceipt, file: string): UsageResult {
  const checks: UsageResult["checks"] = [];
  const warnings: string[] = [];
  const add = (id: string, label: string, status: CheckStatus, evidence: string) => {
    checks.push({ id, label, status, evidence });
  };

  const metaMissing: string[] = [];
  if (!hasText(receipt.title)) metaMissing.push("title");
  if (!hasText(receipt.artifact)) metaMissing.push("artifact");
  if (!hasText(receipt.verifier)) metaMissing.push("verifier");
  if (!hasText(receipt.testDate)) metaMissing.push("testDate");
  if (receipt.scope !== "web-build")
    metaMissing.push(`scope (expected "web-build", got ${String(receipt.scope ?? "missing")})`);
  add(
    "metadata",
    "Title, artifact, verifier, test date, and web-build scope",
    metaMissing.length === 0 ? "PASS" : "FAIL",
    metaMissing.length === 0
      ? `${receipt.title} — ${receipt.artifact} (${receipt.verifier}, ${receipt.testDate})`
      : `Missing: ${metaMissing.join(", ")}`,
  );

  const contract = receipt.contract;
  const schemaOk = hasText(contract?.schema) && /^muse-design-contract\/\d+$/.test(contract.schema);
  let validationStatus: CheckStatus;
  let validationEvidence: string;
  if (!hasText(contract?.path)) {
    validationStatus = "FAIL";
    validationEvidence = "No design contract path recorded";
  } else if (contract?.validation === "PASS" && hasText(contract.receipt)) {
    validationStatus = schemaOk ? "PASS" : "FAIL";
    validationEvidence = schemaOk
      ? `${contract.path} (${contract.schema}) — ${contract.receipt}`
      : `Invalid or missing contract schema: ${String(contract?.schema ?? "missing")}`;
  } else if ((contract?.validation === "NOT RUN" || contract?.validation === "N/A") && hasText(contract?.reason)) {
    validationStatus = contract.validation;
    validationEvidence = contract.reason;
  } else {
    validationStatus = "FAIL";
    validationEvidence = `Contract validation is ${String(contract?.validation ?? "missing")}; PASS with a receipt (or NOT RUN/N/A with a reason) is required`;
  }
  add(
    "contract-validation",
    "Design contract validated (schema, tokens, contrast pairs)",
    validationStatus,
    validationEvidence,
  );

  let exportStatus: CheckStatus;
  let exportEvidence: string;
  const exportInfo = contract?.export;
  const formatOk = hasText(exportInfo?.format) && (EXPORT_FORMATS as readonly string[]).includes(exportInfo.format);
  if (exportInfo?.status === "PASS" && formatOk && hasText(exportInfo.receipt)) {
    exportStatus = "PASS";
    exportEvidence = `format=${exportInfo.format} — ${exportInfo.receipt}`;
  } else if ((exportInfo?.status === "NOT RUN" || exportInfo?.status === "N/A") && hasText(exportInfo?.reason)) {
    exportStatus = exportInfo.status;
    exportEvidence = exportInfo.reason;
  } else if (exportInfo?.status === "PASS" && !formatOk) {
    exportStatus = "FAIL";
    exportEvidence = `Export format must be tailwind or dtcg (got ${String(exportInfo.format ?? "missing")})`;
  } else {
    exportStatus = "FAIL";
    exportEvidence = hasText(exportInfo?.format)
      ? `Export is ${String(exportInfo.status ?? "missing")}; PASS with a receipt (or NOT RUN/N/A with a reason) is required`
      : "Token export receipt missing (format tailwind|dtcg with PASS receipt, or NOT RUN/N/A with reason)";
  }
  add("contract-export", "Contract tokens exported to the project's styling layer", exportStatus, exportEvidence);

  let diffStatus: CheckStatus;
  let diffEvidence: string;
  const diffInfo = contract?.diff;
  if ((diffInfo?.status === "PASS" || diffInfo?.status === "UNCHANGED") && hasText(diffInfo.receipt)) {
    diffStatus = "PASS";
    diffEvidence = `${diffInfo.status} — ${diffInfo.receipt}`;
  } else if (diffInfo?.status === "NOT RUN" && hasText(diffInfo.reason)) {
    diffStatus = "NOT RUN";
    diffEvidence = diffInfo.reason;
  } else if (diffInfo?.status === "FAIL") {
    diffStatus = "FAIL";
    diffEvidence = `Contract diff FAILED — ${diffInfo.receipt ?? diffInfo.reason ?? "no receipt"}`;
  } else {
    diffStatus = "FAIL";
    diffEvidence = "Contract diff status/receipt missing (PASS or UNCHANGED with receipt)";
  }
  add("contract-diff", "Contract diff shows no regression before shipping", diffStatus, diffEvidence);

  let keepStatus: CheckStatus;
  let keepEvidence: string;
  const keep = Array.isArray(contract?.keep) ? contract.keep : [];
  const keepReason = hasText(receipt.naReasons?.["keep-protection"])
    ? receipt.naReasons?.["keep-protection"]
    : undefined;
  if (keep.length === 0) {
    if (keepReason) {
      keepStatus = "N/A";
      keepEvidence = keepReason;
    } else {
      keepStatus = "FAIL";
      keepEvidence = "No Keep items recorded and no N/A reason provided";
    }
  } else {
    const bad = keep.filter((item) => !hasText(item.item) || !hasText(item.evidence) || item.preserved !== true);
    if (bad.length > 0) {
      keepStatus = "FAIL";
      keepEvidence = `${bad.length} Keep item(s) missing evidence or marked unpreserved`;
    } else {
      keepStatus = "PASS";
      keepEvidence = keep.map((item) => `${item.item} (${item.evidence})`).join("; ");
    }
  }
  add("keep-protection", "Protected Keep items preserved with evidence", keepStatus, keepEvidence);

  const bindings = Array.isArray(receipt.bindings) ? receipt.bindings : [];
  const bindingProblems: string[] = [];
  for (const [index, binding] of bindings.entries()) {
    const label = bindingLabel(binding, index);
    if (!hasText(binding.selector) || !hasText(binding.property)) {
      bindingProblems.push(`${label}: selector and property are required`);
      continue;
    }
    const hasToken = hasText(binding.token);
    const hasEscape = binding.escapeHatch !== undefined;
    if (hasEscape) {
      if (hasToken) bindingProblems.push(`${label}: use either a token or an escapeHatch, not both`);
      else if (!hasText(binding.escapeHatch?.role) || !hasText(binding.escapeHatch?.reason)) {
        bindingProblems.push(`${label}: escapeHatch requires role and reason`);
      }
    } else if (!hasToken) {
      bindingProblems.push(`${label}: raw literal without a named token or escapeHatch`);
    } else if (hasText(binding.token) && !/^[a-zA-Z0-9$_-]+(\.[a-zA-Z0-9$_-]+)+$/.test(binding.token.trim())) {
      bindingProblems.push(`${label}: token "${binding.token}" is not a dotted contract path`);
    }
  }
  let bindingsStatus: CheckStatus;
  let bindingsEvidence: string;
  if (bindings.length === 0) {
    bindingsStatus = "FAIL";
    bindingsEvidence = "No token bindings recorded";
  } else if (bindingProblems.length > 0) {
    bindingsStatus = "FAIL";
    bindingsEvidence = bindingProblems.join("; ");
  } else {
    bindingsStatus = "PASS";
    bindingsEvidence = `${bindings.length} binding(s): ${bindings
      .map((binding, index) => {
        const label = bindingLabel(binding, index);
        return hasText(binding.token)
          ? `${label} -> ${binding.token}`
          : `${label} -> escapeHatch(${binding.escapeHatch?.role})`;
      })
      .join("; ")}`;
  }
  add(
    "token-bindings",
    "Component values bind to named contract tokens or approved escape hatches",
    bindingsStatus,
    bindingsEvidence,
  );

  const tokenBindings = bindings.filter((binding) => hasText(binding.token) && binding.escapeHatch === undefined);
  const contractRead = readContract(file, contract?.path);
  let resolutionStatus: CheckStatus;
  let resolutionEvidence: string;
  if (tokenBindings.length === 0) {
    resolutionStatus = "PASS";
    resolutionEvidence = "No token bindings to resolve (all bindings use escape hatches)";
  } else if (contractRead.status === "unreadable") {
    resolutionStatus = "NOT RUN";
    resolutionEvidence = contractRead.reason;
    warnings.push(contractRead.reason);
  } else {
    const resolutionProblems: string[] = [];
    for (const [index, binding] of bindings.entries()) {
      if (!hasText(binding.token) || binding.escapeHatch !== undefined) continue;
      const label = bindingLabel(binding, index);
      const leaf = contractRead.leaves.get(binding.token.trim());
      if (!leaf) {
        resolutionProblems.push(`${label}: unknown token "${binding.token}" (not present in contract)`);
        continue;
      }
      if (binding.value !== undefined && JSON.stringify(binding.value) !== JSON.stringify(leaf.value)) {
        resolutionProblems.push(
          `${label}: bound value ${JSON.stringify(binding.value)} differs from contract ${binding.token}=${JSON.stringify(leaf.value)}`,
        );
      }
    }
    if (resolutionProblems.length > 0) {
      resolutionStatus = "FAIL";
      resolutionEvidence = resolutionProblems.join("; ");
    } else {
      resolutionStatus = "PASS";
      resolutionEvidence = `${tokenBindings.length} token binding(s) resolved against ${contract?.path} with matching values`;
    }
  }
  add(
    "token-resolution",
    "Token bindings exist in the contract and match token values",
    resolutionStatus,
    resolutionEvidence,
  );

  const views = receipt.views;
  const recorded = (views?.recorded ?? []).filter(hasText);
  const viewEvidence = (views?.evidence ?? []).filter(hasText);
  const viewsMissing = missingViews(recorded, REQUIRED_VIEWS);
  add(
    "views",
    "Evidence recorded at 1440, 390, and 320",
    viewsMissing.length === 0 && viewEvidence.length > 0 ? "PASS" : "FAIL",
    viewsMissing.length > 0
      ? `Missing required views: ${viewsMissing.join(", ")}`
      : viewEvidence.length > 0
        ? viewEvidence.join(", ")
        : "No view evidence paths recorded",
  );

  for (const [key, status] of Object.entries(receipt.checks ?? {})) {
    if (!STATUSES.includes(status as CheckStatus)) {
      add(`reported:${key}`, `Reported check: ${key}`, "FAIL", `Invalid status: ${String(status)}`);
      continue;
    }
    const effective = status as CheckStatus;
    const reason = statusReason(receipt, effective);
    if ((effective === "NOT RUN" || effective === "N/A") && !reason) {
      add(`reported:${key}`, `Reported check: ${key}`, "FAIL", `${effective} requires a reason`);
      continue;
    }
    if (effective === "FAIL") warnings.push(`Reported check ${key} FAILED.`);
    add(`reported:${key}`, `Reported check: ${key}`, effective, reason ?? "Recorded in receipt");
  }

  add(
    "tool-boundary",
    "design-contract.ts execution, build, browser, contrast, tell-scan, accessibility, and CWV verification by tool",
    "NOT RUN",
    TOOL_BOUNDARY,
  );

  const failed = checks.filter((check) => check.status === "FAIL");
  if (failed.length > 0) warnings.push(`${failed.length} contract-usage check(s) FAILED.`);
  const notRun = checks.filter((check) => check.status === "NOT RUN");
  if (notRun.length > 0)
    warnings.push(`${notRun.length} check(s) are NOT RUN; complete them or state them in delivery.`);

  return {
    file,
    title: hasText(receipt.title) ? receipt.title.trim() : "Untitled contract usage receipt",
    artifact: hasText(receipt.artifact) ? receipt.artifact.trim() : "unspecified artifact",
    verdict: failed.length === 0 ? "PASS" : "FAIL",
    checks,
    warnings,
    toolBoundary: TOOL_BOUNDARY,
  };
}

export function renderUsageMarkdown(result: UsageResult): string {
  const lines = [
    `# Contract usage check — ${result.title}`,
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

function readReceipt(file: string): UsageReceipt {
  let raw: string;
  try {
    raw = readFileSync(resolve(file), "utf8");
  } catch {
    throw new Error(`Cannot read contract usage receipt: ${file}`);
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    throw new Error(
      `Invalid JSON in contract usage receipt ${file}: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(`Contract usage receipt must be a JSON object: ${file}`);
  }
  return parsed as UsageReceipt;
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
        "  bun contract-usage.ts check <usage.json> [--json] [--strict] [--out <file>]",
        "",
        "Validates a design-contract usage receipt (validation/export/diff receipts, Keep items, token bindings, token resolution, view evidence).",
        "Never runs design-contract.ts, a build, or a browser; rendered, contrast, accessibility, and CWV checks remain NOT RUN.",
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
    console.error("Missing contract usage receipt JSON path.");
    return 1;
  }
  try {
    const result = checkUsageReceipt(readReceipt(file), resolve(file));
    const output = values.json ? JSON.stringify(result, null, 2) : renderUsageMarkdown(result);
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
