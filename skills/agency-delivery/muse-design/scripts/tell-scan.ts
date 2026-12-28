#!/usr/bin/env bun

/**
 * tell-scan.ts — offline heuristic scan for observable design/copy "tells".
 *
 * Usage:
 *   bun tell-scan.ts check <file-or-dir> [--json] [--strict] [--out <file>]
 *
 * Flags observable tells in text sources (gradient-clipped
 * headline text, placeholder copy, filler vocabulary, generic glass/mesh blur,
 * blanket transitions, 100vh viewport locks, repeated pill radii). It never
 * renders a page, measures contrast, inspects a screenshot, or replaces the
 * human design critique/audit; those checks remain NOT RUN.
 */

import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, relative, resolve } from "node:path";
import { parseArgs } from "node:util";

export const TELL_STATUSES = ["PASS", "FAIL", "NOT RUN", "N/A"] as const;
export type TellStatus = (typeof TELL_STATUSES)[number];

export const TELL_SEVERITIES = ["High", "Medium", "Low"] as const;
export type TellSeverity = (typeof TELL_SEVERITIES)[number];

export const TELL_RULE_IDS = ["SLOP-01", "SLOP-02", "SLOP-03", "SLOP-04", "SLOP-05", "SLOP-06", "SLOP-07"] as const;
export type TellRuleId = (typeof TELL_RULE_IDS)[number];

export interface TellRule {
  id: TellRuleId;
  label: string;
  severity: TellSeverity;
  pattern: RegExp;
  description: string;
  userImpact: string;
  correction: string;
  verification: string;
}

export const TELL_RULES: TellRule[] = [
  {
    id: "SLOP-01",
    label: "Gradient-clipped display text",
    severity: "Medium",
    pattern: /(?:-webkit-)?background-clip\s*:\s*text|\bbg-clip-text\b/i,
    description: "Text is clipped to a gradient or image background, a common generic AI-hero tell.",
    userImpact: "Loss of a deliberate typographic decision; contrast can fail while the page still looks decorative.",
    correction:
      "Use a solid semantic text token; keep a background-clipped effect only with a validated thesis, approval sentence, and measured contrast receipts.",
    verification:
      "Re-scan and inspect the heading at 1440/390/320 with measured contrast and 200% zoom; record PASS/FAIL.",
  },
  {
    id: "SLOP-02",
    label: "Placeholder or draft copy",
    severity: "High",
    pattern:
      /\b(?:lorem ipsum|dolor sit amet|todo|tbd)\b|\[(?:insert|tbd|todo|placeholder|add)[^\]]*\]|\b(?:insert here|add copy here|your (?:headline|title|copy|text) here|placeholder (?:text|copy))\b/i,
    description: "Placeholder, draft, or lorem text appears in the artifact.",
    userImpact:
      "Visitors see unfinished or meaningless copy; layout and trust claims are untested against real content.",
    correction:
      "Replace with real copy from the brief or remove the element; track open copy separately with an owner.",
    verification: "Re-scan and confirm the rule is PASS; read the affected view with real copy at 1440/390/320.",
  },
  {
    id: "SLOP-03",
    label: "Filler or hype vocabulary",
    severity: "Medium",
    pattern:
      /\b(?:seamless(?:ly)?|empower(?:s|ed|ing)?|unlock(?:s|ed|ing)?|leverage(?:s|d|ing)?|elevate(?:s|d|ing)?|streamline(?:s|d|ing)?|cutting-edge|game-changer|transformative|harness(?:es|ed|ing)?|unleash(?:es|ed|ing)?)\b/i,
    description: "Generic filler or hype vocabulary appears where specific audience language is expected.",
    userImpact:
      "The message reads as generic marketing slop and fails to explain the concrete mechanism or next action.",
    correction: "Replace with specific audience language, a concrete mechanism, proof, and a plain next action.",
    verification: "Re-scan and confirm the rule is PASS; review rewritten copy with a human editor.",
  },
  {
    id: "SLOP-04",
    label: "Generic glass or mesh decoration",
    severity: "Low",
    pattern:
      /backdrop-filter\s*:\s*blur(?:\([^)]*\))?|\bbackdrop-blur(?:-[\w-]+)?\b|\b(?:lava-lamp|mesh-gradient|aurora-blob)\b/i,
    description: "Default glass blur, mesh-gradient, or aurora-blob decoration appears in the artifact.",
    userImpact: "Decoration competes with hierarchy and can reduce text contrast; the surface risks looking templated.",
    correction:
      "Remove decoration that does not clarify hierarchy or meaning; keep one intentional effect only with a validated thesis and preserved contrast.",
    verification:
      "Re-scan and re-check hierarchy, contrast, and reduced-transparency behaviour in the browser; record receipts.",
  },
  {
    id: "SLOP-05",
    label: "Blanket transition on all properties",
    severity: "Low",
    pattern: /\btransition\s*:\s*all\b|\btransition-all\b/i,
    description: "A blanket transition animates all properties instead of explicit compositor-safe ones.",
    userImpact:
      "Unintended layout/paint animation causes jank and makes motion budgets and reduced-motion fallbacks harder to verify.",
    correction:
      "Transition only explicit transform/opacity (or safe colour) properties within the motion budget; add reduced-motion fallback per templates/scroll-motion.md.",
    verification: "Re-scan and validate the rendered-motion report with scripts/rendered-motion.ts.",
  },
  {
    id: "SLOP-06",
    label: "100vh viewport-height lock",
    severity: "Medium",
    pattern: /\b(?:100vh|h-screen|min-h-screen)\b/i,
    description: "A viewport-height lock uses 100vh-style units without a dynamic viewport fallback.",
    userImpact: "Mobile browser chrome clips content or creates unstable viewport height on real devices.",
    correction: "Use dvh/svh/lvh with a progressive fallback and content-driven sizing per web-standards-2027.md §5.",
    verification:
      "Re-scan and verify no clipping/overflow at 390/320 mobile in a real browser, including browser chrome state.",
  },
  {
    id: "SLOP-07",
    label: "Repeated pill-radius usage",
    severity: "Low",
    pattern: /border-radius\s*:\s*(?:999|9999)px|\brounded-full\b|\bborder-radius\s*:\s*50%/i,
    description: "Pill/full rounding repeats across the file (5+ occurrences), a common uniform-slop tell.",
    userImpact: "Buttons, chips, avatars, and cards collapse into one pill shape and lose role hierarchy.",
    correction:
      "Keep the radius scale small and role-based; reserve pill radii for deliberate pills/chips and record the reason.",
    verification: "Re-scan and inspect components at 1440/390; confirm radii are consistent by role.",
  },
];

export interface TellFinding {
  code: TellRuleId;
  rule: string;
  severity: TellSeverity;
  status: "FAIL";
  evidenceLabel: "Inferred";
  file: string;
  line: number;
  location: string;
  observedIssue: string;
  evidence: string;
  userImpact: string;
  recommendedCorrection: string;
  verificationMethod: string;
}

export interface TellScanCheck {
  id: string;
  label: string;
  status: TellStatus;
  evidence: string;
}

export interface TellScanResult {
  input: string;
  filesScanned: string[];
  rulesChecked: number;
  verdict: "PASS" | "REVIEW" | "FAIL";
  checks: TellScanCheck[];
  findings: TellFinding[];
  warnings: string[];
  toolBoundary: string;
}

const TOOL_BOUNDARY =
  "Validated text patterns in the scanned source files only. No browser was opened, no screenshot or rendered frame was inspected, no contrast or accessibility measurement was run, and no design, truth, or ownership claim was verified; rendered and human-review checks remain NOT RUN until recorded in the audit report.";

const HUMAN_REVIEW_NOTE =
  "Tell findings are heuristic text matches (evidence label: Inferred). A named human curator/reviewer must confirm or waive deliberate patterns with the quoted approval sentence and complete the design critique/audit report; self-approval is not verification.";

const RENDERED_NOTE =
  "No browser/device rendering, screenshot inspection, contrast measurement, keyboard/zoom/reflow check, or Core Web Vitals measurement was run; those checks remain NOT RUN.";

export const SCAN_EXTENSIONS = [
  ".html",
  ".htm",
  ".css",
  ".scss",
  ".js",
  ".mjs",
  ".cjs",
  ".jsx",
  ".ts",
  ".tsx",
  ".vue",
  ".svelte",
  ".md",
  ".txt",
] as const;
export const SKIP_DIRECTORIES = [
  "node_modules",
  ".git",
  "dist",
  "build",
  ".next",
  "coverage",
  ".turbo",
  "__pycache__",
  ".agents",
  ".memory",
] as const;
const PILL_THRESHOLD = 5;
const SNIPPET_LIMIT = 160;

function normalizePath(value: string): string {
  return value.replaceAll("\\", "/");
}

function snippet(line: string): string {
  const trimmed = line.trim().replace(/\s+/g, " ");
  return trimmed.length > SNIPPET_LIMIT ? `${trimmed.slice(0, SNIPPET_LIMIT - 1)}…` : trimmed;
}

function lineMatches(line: string, rule: TellRule): boolean {
  if (rule.id === "SLOP-06" && /(?:dvh|svh|lvh|dvw)/i.test(line)) return false;
  return rule.pattern.test(line);
}

export function scanTellText(file: string, content: string): TellFinding[] {
  const findings: TellFinding[] = [];
  const lines = content.split(/\r?\n/);
  for (const rule of TELL_RULES) {
    if (rule.id === "SLOP-07") {
      const matches = [...content.matchAll(new RegExp(rule.pattern.source, "gi"))];
      if (matches.length >= PILL_THRESHOLD) {
        let lineNumber = 1;
        let seen = 0;
        for (let index = 0; index < lines.length; index += 1) {
          const line = lines[index] ?? "";
          seen += [...line.matchAll(new RegExp(rule.pattern.source, "gi"))].length;
          if (seen >= PILL_THRESHOLD) {
            lineNumber = index + 1;
            break;
          }
        }
        const location = `${file}:${lineNumber}`;
        findings.push({
          code: rule.id,
          rule: rule.label,
          severity: rule.severity,
          status: "FAIL",
          evidenceLabel: "Inferred",
          file,
          line: lineNumber,
          location,
          observedIssue: rule.description,
          evidence: `${location} — ${matches.length} pill-radius match(es), threshold ${PILL_THRESHOLD}.`,
          userImpact: rule.userImpact,
          recommendedCorrection: rule.correction,
          verificationMethod: rule.verification,
        });
      }
      continue;
    }
    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index] ?? "";
      if (!lineMatches(line, rule)) continue;
      const location = `${file}:${index + 1}`;
      findings.push({
        code: rule.id,
        rule: rule.label,
        severity: rule.severity,
        status: "FAIL",
        evidenceLabel: "Inferred",
        file,
        line: index + 1,
        location,
        observedIssue: rule.description,
        evidence: `${location} — "${snippet(line)}" (matched ${rule.id}).`,
        userImpact: rule.userImpact,
        recommendedCorrection: rule.correction,
        verificationMethod: rule.verification,
      });
    }
  }
  return findings;
}

function isSupportedFile(file: string): boolean {
  const extension = extname(file).toLowerCase();
  return SCAN_EXTENSIONS.includes(extension as (typeof SCAN_EXTENSIONS)[number]);
}

function collectFileEntries(input: string): Array<{ absolute: string; display: string }> {
  const absoluteInput = resolve(input);
  if (!existsSync(absoluteInput)) {
    throw new Error(`Cannot read tell-scan input: ${input}`);
  }
  const stats = statSync(absoluteInput);
  if (stats.isFile()) {
    if (!isSupportedFile(absoluteInput)) {
      throw new Error(`Unsupported file extension for tell-scan: ${input} (allowed: ${SCAN_EXTENSIONS.join(", ")})`);
    }
    return [{ absolute: absoluteInput, display: normalizePath(input) }];
  }
  if (!stats.isDirectory()) {
    throw new Error(`Tell-scan input must be a file or directory: ${input}`);
  }
  const entries: Array<{ absolute: string; display: string }> = [];
  const walk = (directory: string): void => {
    const children = readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const child of children) {
      const childPath = resolve(directory, child.name);
      if (child.isDirectory()) {
        if ((SKIP_DIRECTORIES as readonly string[]).includes(child.name)) continue;
        walk(childPath);
      } else if (child.isFile() && isSupportedFile(childPath)) {
        entries.push({ absolute: childPath, display: normalizePath(relative(absoluteInput, childPath)) });
      }
    }
  };
  walk(absoluteInput);
  if (entries.length === 0) {
    throw new Error(`No supported files found in tell-scan directory: ${input}`);
  }
  return entries;
}

export function checkTellScan(input: string): TellScanResult {
  const entries = collectFileEntries(input);
  const findings: TellFinding[] = [];
  const filesScanned: string[] = [];
  for (const entry of entries) {
    let content: string;
    try {
      content = readFileSync(entry.absolute, "utf8");
    } catch {
      throw new Error(`Cannot read tell-scan file: ${entry.display}`);
    }
    filesScanned.push(entry.display);
    findings.push(...scanTellText(entry.display, content));
  }

  const checks: TellScanCheck[] = [];
  const fileCount = filesScanned.length;
  checks.push({
    id: "scope",
    label: "Scanned source files",
    status: "PASS",
    evidence: `${fileCount} file(s) scanned: ${filesScanned.join(", ")}.`,
  });

  for (const rule of TELL_RULES) {
    const matches = findings.filter((finding) => finding.code === rule.id);
    if (matches.length === 0) {
      checks.push({
        id: `rule:${rule.id}`,
        label: `${rule.id} ${rule.label} (${rule.severity})`,
        status: "PASS",
        evidence: "No matching tell in the scanned files.",
      });
    } else {
      const first = matches[0];
      const suffix = matches.length > 1 ? ` (+${matches.length - 1} more)` : "";
      checks.push({
        id: `rule:${rule.id}`,
        label: `${rule.id} ${rule.label} (${rule.severity})`,
        status: "FAIL",
        evidence: `${matches.length} match(es); first at ${first?.location ?? "unknown"}${suffix}.`,
      });
    }
  }

  checks.push({
    id: "rendered-evidence",
    label: "Rendered visual, contrast, accessibility, and performance evidence",
    status: "NOT RUN",
    evidence: RENDERED_NOTE,
  });
  checks.push({
    id: "human-review",
    label: "Human confirmation/waiver and independent design critique",
    status: "NOT RUN",
    evidence: HUMAN_REVIEW_NOTE,
  });
  checks.push({
    id: "tool-boundary",
    label: "Browser rendering, screenshot inspection, and human design judgment by tool",
    status: "NOT RUN",
    evidence: TOOL_BOUNDARY,
  });

  const warnings: string[] = [];
  const high = findings.filter((finding) => finding.severity === "High");
  const medium = findings.filter((finding) => finding.severity === "Medium");
  const low = findings.filter((finding) => finding.severity === "Low");
  if (high.length > 0) warnings.push(`${high.length} High tell finding(s) require remediation before delivery.`);
  if (medium.length > 0)
    warnings.push(`${medium.length} Medium tell finding(s) need confirmation or a documented waiver.`);
  if (low.length > 0) warnings.push(`${low.length} Low tell finding(s) need confirmation or a documented waiver.`);
  if (findings.length === 0)
    warnings.push("No text tells matched; this does not prove visual quality, accessibility, or truth.");

  const verdict: TellScanResult["verdict"] = high.length > 0 ? "FAIL" : findings.length > 0 ? "REVIEW" : "PASS";
  return {
    input,
    filesScanned,
    rulesChecked: TELL_RULES.length,
    verdict,
    checks,
    findings,
    warnings,
    toolBoundary: TOOL_BOUNDARY,
  };
}

export function renderTellScanMarkdown(result: TellScanResult): string {
  const lines = [
    `# Tell scan — ${result.input}`,
    "",
    `- Files scanned: ${result.filesScanned.length}`,
    `- Rules checked: ${result.rulesChecked}`,
    `- Verdict: ${result.verdict}`,
    "",
    "| Check | Status | Evidence |",
    "|:---|:---|:---|",
    ...result.checks.map((check) => `| ${check.label} | ${check.status} | ${check.evidence} |`),
  ];
  if (result.findings.length > 0) {
    lines.push(
      "",
      "## Findings (six fields; evidence label: Inferred)",
      "",
      "| Code | Severity | Location | Observed issue | Evidence | User impact | Recommended correction | Verification method |",
      "|:---|:---|:---|:---|:---|:---|:---|:---|",
      ...result.findings.map(
        (finding) =>
          `| ${finding.code} | ${finding.severity} | ${finding.location} | ${finding.observedIssue} | ${finding.evidence} | ${finding.userImpact} | ${finding.recommendedCorrection} | ${finding.verificationMethod} |`,
      ),
    );
  }
  if (result.warnings.length > 0) {
    lines.push("", "## Warnings", "", ...result.warnings.map((warning) => `- ${warning}`));
  }
  lines.push("", `**Tool boundary (NOT RUN):** ${result.toolBoundary}`);
  return `${lines.join("\n")}\n`;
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
        "  bun tell-scan.ts check <file-or-dir> [--json] [--strict] [--out <file>]",
        "",
        "Offline heuristic scan for design/copy tells (gradient text, placeholder copy, filler words,",
        "glass/mesh blur, blanket transitions, 100vh locks, repeated pill radii).",
        "Never renders a page, measures contrast, inspects screenshots, or replaces human review.",
      ].join("\n"),
    );
    return 0;
  }
  if (command !== "check") {
    console.error(`Unknown command: ${command}`);
    return 1;
  }
  const input = positionals[1];
  if (!input) {
    console.error("Missing tell-scan input path.");
    return 1;
  }
  try {
    const result = checkTellScan(input);
    const output = values.json ? JSON.stringify(result, null, 2) : renderTellScanMarkdown(result);
    if (values.out) writeOutput(values.out, output);
    else process.stdout.write(output);
    if (result.verdict === "FAIL") return 1;
    if (values.strict && (result.verdict !== "PASS" || result.checks.some((check) => check.status === "NOT RUN")))
      return 1;
    return 0;
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    return 1;
  }
}

if (import.meta.main) {
  process.exit(main(process.argv.slice(2)));
}
