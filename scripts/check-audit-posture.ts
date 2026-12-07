#!/usr/bin/env bun
/**
 * check-audit-posture.ts - static guardrail for the audit-posture contract.
 *
 * Four rules:
 *   1. token-literal            - no realistic credential literal in shipped
 *                                 skills or scripts; use <REDACTED> or build it
 *                                 at runtime in tests.
 *   2. unredacted-secret-output - no output call prints a raw secret, or a
 *                                 partial prefix ending in [REDACTED].
 *   3. missing-approval-gate    - a destructive fenced command needs a nearby
 *                                 approval, blast-radius, snapshot, or rollback
 *                                 line (pilot skills by default).
 *   4. missing-operational-safety - every enforced SKILL.md carries the
 *                                 Operational Safety section and links the
 *                                 shared contract.
 *
 * Usage:
 *   bun scripts/check-audit-posture.ts [--strict] [--json] [root]
 *
 * --strict applies rules 3 and 4 to every skill instead of the pilot set.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { extname, join, relative, resolve } from "node:path";

export type AuditRule =
  | "token-literal"
  | "unredacted-secret-output"
  | "missing-approval-gate"
  | "missing-operational-safety";

export interface AuditFinding {
  rule: AuditRule;
  file: string;
  line: number;
  message: string;
  excerpt: string;
}

export interface AuditReport {
  root: string;
  strict: boolean;
  filesScanned: number;
  enforcedSkills: string[];
  findings: AuditFinding[];
  clean: boolean;
}

/** Pilot set for the audit-posture gate. W3 expands this after the pilot re-audit. */
export const PILOT_SKILLS: readonly string[] = ["muse-git", "muse-security"];

const SCAN_ROOTS = ["skills", "scripts"];
const SCANNED_EXTS = new Set([".md", ".ts", ".tsx", ".js", ".mjs", ".json"]);
const SKIP_DIRS = new Set([".git", ".worktrees", ".venv-report", "build", "coverage", "dist", "node_modules"]);

const TOKEN_PATTERNS: ReadonlyArray<{ name: string; regex: RegExp }> = [
  { name: "GitHub token", regex: /\bgh[pousr]_[A-Za-z0-9]{30,}\b/ },
  { name: "GitHub fine-grained token", regex: /\bgithub_pat_[A-Za-z0-9_]{40,}\b/ },
  { name: "OpenAI-style key", regex: /\bsk-(?:proj-|ant-|live_)?(?=[A-Za-z0-9_-]*\d)[A-Za-z0-9_-]{24,}\b/ },
  { name: "Stripe live key", regex: /\bsk_live_[A-Za-z0-9]{24,}\b/ },
  { name: "GitLab token", regex: /\bglpat-[A-Za-z0-9_-]{20,}\b/ },
  { name: "Slack token", regex: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/ },
  { name: "AWS access key id", regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: "private key block", regex: /-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY-----/ },
];

const OUTPUT_CALL = /\b(?:console\.(?:log|error|warn|info|debug)|process\.(?:stdout|stderr)\.write)\s*\(/;
const SENSITIVE_EXPR =
  /\b(?:rawMatch|rawSecret|rawValue|rawToken|secretValue|apiKey|api_key|accessToken|access_token|authToken|auth_token|bearerToken|password|privateKey|private_key|credential|credentials|secret)\b|\bmatch\[0\]\b|\.Raw\b/i;
const REDACTION = /\bredact(?:Secret|Value)?\s*\(|\[REDACTED\]|\.redacted\b/i;
const PARTIAL_REDACTION = /slice\(\s*0\s*,\s*\d+\s*\)[^,;)]*\.\.\.\s*\[REDACTED\]/;

const DESTRUCTIVE_PATTERNS: ReadonlyArray<{ name: string; regex: RegExp }> = [
  { name: "git reset --hard", regex: /\bgit\s+reset\s+--hard\b/ },
  { name: "git clean -f", regex: /\bgit\s+clean\s+-[a-zA-Z]*f/ },
  { name: "git branch -D", regex: /\bgit\s+branch\s+-D\b/ },
  { name: "git push --force", regex: /\bgit\s+push\b[^\n]*\s(?:--force(?:-with-lease)?|-f)\b/ },
  { name: "git push --delete", regex: /\bgit\s+push\b[^\n]*\s--delete\b/ },
  { name: "git push --mirror", regex: /\bgit\s+push\b[^\n]*\s--mirror\b/ },
  { name: "git filter-repo", regex: /\bgit\s+filter-repo\b/ },
  { name: "git worktree remove", regex: /\bgit\s+worktree\s+remove\b/ },
  { name: "git tag -d", regex: /\bgit\s+tag\s+-d\b/ },
  { name: "rm -rf", regex: /\brm\s+-[a-zA-Z]*(?:r[a-zA-Z]*f|f[a-zA-Z]*r)\b/ },
];
const APPROVAL = /\b(?:approv(?:e|al)|confirm(?:ation)?|authoriz(?:e|ation)|blast radius|snapshot|backup|rollback)\b/i;
const INERT = /\bINERT\b|\bnever run\b|\bdo not run\b|\bmust block\b|\bblocked by\b/i;
const DRY_RUN = /\s--(?:dry-run|check|diff|plan)\b/;

function excerpt(line: string): string {
  const trimmed = line.trim();
  return trimmed.length > 160 ? `${trimmed.slice(0, 157)}...` : trimmed;
}

function toPosix(path: string): string {
  return path.replaceAll("\\", "/");
}

function lineOf(content: string, index: number): number {
  return content.slice(0, index).split("\n").length;
}

export function auditTokenLiterals(file: string, content: string): AuditFinding[] {
  const findings: AuditFinding[] = [];
  const lines = content.split("\n");
  for (let i = 0; i < lines.length; i += 1) {
    for (const pattern of TOKEN_PATTERNS) {
      if (!pattern.regex.test(lines[i])) continue;
      findings.push({
        rule: "token-literal",
        file,
        line: i + 1,
        message: `realistic ${pattern.name} literal; use <REDACTED> or construct it at runtime`,
        excerpt: excerpt(lines[i]),
      });
      break;
    }
  }
  return findings;
}

function expressionOnly(line: string): string {
  const withoutTemplateText = line.replace(/`(?:\\.|[^`\\])*`/g, (literal) => {
    const expressions = [...literal.matchAll(/\$\{([^}]*)\}/g)].map((match) => match[1]);
    return expressions.join(" ");
  });
  return withoutTemplateText.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, "");
}

export function auditSecretOutput(file: string, content: string): AuditFinding[] {
  if (!/\.(?:ts|tsx|js|mjs)$/.test(file)) return [];
  const findings: AuditFinding[] = [];
  const lines = content.split("\n");
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    // A stored partial prefix leaks as soon as any report prints it, so this
    // rule applies to the assignment, not only to the output call.
    if (PARTIAL_REDACTION.test(line)) {
      findings.push({
        rule: "unredacted-secret-output",
        file,
        line: i + 1,
        message: "partial credential prefix before [REDACTED]; print only a digest",
        excerpt: excerpt(line),
      });
      continue;
    }
    if (!OUTPUT_CALL.test(line)) continue;
    if (SENSITIVE_EXPR.test(expressionOnly(line)) && !REDACTION.test(line)) {
      findings.push({
        rule: "unredacted-secret-output",
        file,
        line: i + 1,
        message: "sensitive value printed without redaction; use redactSecret()/[REDACTED]",
        excerpt: excerpt(line),
      });
    }
  }
  return findings;
}

interface FenceBlock {
  start: number;
  info: string;
  lines: string[];
}

export function auditApprovalGates(file: string, content: string): AuditFinding[] {
  const findings: AuditFinding[] = [];
  const lines = content.split("\n");
  const blocks: FenceBlock[] = [];
  let current: FenceBlock | null = null;
  let marker = "";

  for (let i = 0; i < lines.length; i += 1) {
    const fence = lines[i].match(/^\s*(`{3,}|~{3,})/);
    if (!current && fence) {
      marker = fence[1][0];
      current = { start: i, info: lines[i], lines: [] };
      continue;
    }
    if (current && fence && fence[1][0] === marker) {
      blocks.push(current);
      current = null;
      continue;
    }
    if (current) current.lines.push(lines[i]);
  }

  for (const block of blocks) {
    const blockText = block.lines.join("\n");
    const before = lines.slice(Math.max(0, block.start - 6), block.start).join("\n");
    const context = `${block.info}\n${before}\n${blockText}`;
    const inert = INERT.test(context);
    const approved = APPROVAL.test(context);

    for (let j = 0; j < block.lines.length; j += 1) {
      const line = block.lines[j].trim();
      if (!line || line.startsWith("#") || line.startsWith("//")) continue;
      for (const pattern of DESTRUCTIVE_PATTERNS) {
        if (!pattern.regex.test(line)) continue;
        if (DRY_RUN.test(line)) break;
        if (inert || approved) break;
        findings.push({
          rule: "missing-approval-gate",
          file,
          line: block.start + j + 2,
          message: `${pattern.name} needs a nearby approval, blast-radius, snapshot, or rollback line`,
          excerpt: excerpt(line),
        });
        break;
      }
    }
  }
  return findings;
}

export function auditOperationalSafety(file: string, content: string): AuditFinding[] {
  const findings: AuditFinding[] = [];
  const heading = /^## Operational Safety\s*$/m.exec(content);
  if (!heading) {
    findings.push({
      rule: "missing-operational-safety",
      file,
      line: 1,
      message: "missing '## Operational Safety' section",
      excerpt: "SKILL.md",
    });
  }
  const contract = /secure-operations\.md/.exec(content);
  if (!contract) {
    findings.push({
      rule: "missing-operational-safety",
      file,
      line: heading ? lineOf(content, heading.index) : 1,
      message: "Operational Safety must link skills/references/secure-operations.md",
      excerpt: "SKILL.md",
    });
  }
  return findings;
}

function collectFiles(dir: string, out: string[]): void {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) collectFiles(full, out);
    } else if (entry.isFile() && SCANNED_EXTS.has(extname(entry.name).toLowerCase())) {
      out.push(full);
    }
  }
}

function skillNameFor(root: string, file: string): string | null {
  const parts = toPosix(relative(root, file)).split("/");
  if (parts[0] !== "skills" || parts.length < 4) return null;
  return parts[2];
}

export interface AuditOptions {
  root: string;
  strict?: boolean;
}

export function runAudit(options: AuditOptions): AuditReport {
  const root = resolve(options.root);
  const strict = Boolean(options.strict);
  const files: string[] = [];
  for (const scanRoot of SCAN_ROOTS) collectFiles(join(root, scanRoot), files);

  const findings: AuditFinding[] = [];
  for (const absolute of files) {
    const file = toPosix(relative(root, absolute));
    const content = readFileSync(absolute, "utf8");
    findings.push(...auditTokenLiterals(file, content));
    if (/\.(?:ts|tsx|js|mjs)$/.test(file)) findings.push(...auditSecretOutput(file, content));
    if (file.endsWith(".md")) {
      const skill = skillNameFor(root, absolute);
      const enforced = strict || (skill !== null && PILOT_SKILLS.includes(skill));
      if (enforced) findings.push(...auditApprovalGates(file, content));
      if (enforced && file.endsWith("/SKILL.md")) findings.push(...auditOperationalSafety(file, content));
    }
  }

  return {
    root,
    strict,
    filesScanned: files.length,
    enforcedSkills: [...PILOT_SKILLS],
    findings,
    clean: findings.length === 0,
  };
}

export function formatReport(report: AuditReport): string {
  const lines = [
    "\n🛡️  Audit posture check",
    `   root:   ${report.root}`,
    `   mode:   ${report.strict ? "strict (all skills)" : `pilot (${report.enforcedSkills.join(", ")})`}`,
    `   files:  ${report.filesScanned} scanned`,
  ];
  if (report.clean) {
    lines.push("   result: ✅ clean");
    return lines.join("\n");
  }
  lines.push(`   result: ❌ ${report.findings.length} finding(s)`);
  for (const finding of report.findings) {
    lines.push(`   ${finding.file}:${finding.line} [${finding.rule}] ${finding.message}`);
    lines.push(`      > ${finding.excerpt}`);
  }
  return lines.join("\n");
}

interface CliOptions {
  root: string;
  strict: boolean;
  json: boolean;
}

function parseArgs(argv: string[]): CliOptions {
  let root = process.cwd();
  let strict = false;
  let json = false;
  for (const arg of argv) {
    if (arg === "--strict") strict = true;
    else if (arg === "--json") json = true;
    else if (arg === "--help" || arg === "-h") {
      console.log("Usage: bun scripts/check-audit-posture.ts [--strict] [--json] [root]");
      process.exit(0);
    } else if (arg.startsWith("-")) {
      console.error(`Unknown flag: ${arg}`);
      process.exit(2);
    } else {
      root = resolve(process.cwd(), arg);
    }
  }
  return { root, strict, json };
}

if (import.meta.main) {
  const options = parseArgs(process.argv.slice(2));
  const report = runAudit(options);
  console.log(options.json ? JSON.stringify(report, null, 2) : formatReport(report));
  process.exit(report.clean ? 0 : 1);
}
