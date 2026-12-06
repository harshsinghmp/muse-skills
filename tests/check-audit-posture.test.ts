import { describe, expect, test } from "bun:test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  auditApprovalGates,
  auditOperationalSafety,
  auditSecretOutput,
  auditTokenLiterals,
  formatReport,
  runAudit,
} from "../scripts/check-audit-posture";
import { withTempDir } from "./helpers";

// Construct credential-shaped fixtures at runtime: a literal in this file
// would itself be the thing the guardrail bans.
const githubToken = ["ghp", "A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7r8"].join("_");
const openAiKey = ["sk", "proj", `a1${"b".repeat(22)}`].join("-");
const privateKeyHeader = ["-----BEGIN", "PRIVATE KEY-----"].join(" ");

function fenced(body: string, info = "bash"): string {
  return [`\`\`\`${info}`, body, "```"].join("\n");
}

const SAFE_SKILL = [
  "# muse-git",
  "",
  "## Operational Safety",
  "",
  "Follow [secure operations](../../references/secure-operations.md).",
  "",
].join("\n");

describe("check-audit-posture: token literals", () => {
  test("flags realistic GitHub, OpenAI, and private-key literals", () => {
    expect(auditTokenLiterals("a.md", `token: ${githubToken}`)).toHaveLength(1);
    expect(auditTokenLiterals("a.md", `key: ${openAiKey}`)).toHaveLength(1);
    expect(auditTokenLiterals("a.md", privateKeyHeader)).toHaveLength(1);
  });

  test("allows redacted shapes and wildcard mentions", () => {
    expect(auditTokenLiterals("a.md", "token: ghp_<REDACTED>")).toEqual([]);
    expect(auditTokenLiterals("a.md", "tokens (`ghp_*`, `sk-*`) and `BEGIN PRIVATE KEY`")).toEqual([]);
  });
});

describe("check-audit-posture: secret output", () => {
  test("flags a raw secret in an output call", () => {
    expect(auditSecretOutput("scripts/x.ts", 'console.log("key", apiKey);')).toHaveLength(1);
    const tokenPrint = ["console.log(`token: ", "$", "{authToken}`);"].join("");
    expect(auditSecretOutput("scripts/x.ts", tokenPrint)).toHaveLength(1);
  });

  test("allows redacted output and non-secret identifiers", () => {
    expect(auditSecretOutput("scripts/x.ts", 'console.log("key", redactSecret(apiKey));')).toEqual([]);
    expect(auditSecretOutput("scripts/x.ts", 'console.log("matched", finding.redacted);')).toEqual([]);
    expect(auditSecretOutput("scripts/x.ts", 'console.log("SVID", identity.spiffeId);')).toEqual([]);
  });

  test("flags a partial prefix stored before [REDACTED]", () => {
    const line = ["evidence: `", "$", "{val.slice(0, 12)}...[REDACTED]", "`,"].join("");
    const findings = auditSecretOutput("scripts/x.ts", line);
    expect(findings).toHaveLength(1);
    expect(findings[0].rule).toBe("unredacted-secret-output");
  });
});

describe("check-audit-posture: approval gates", () => {
  test("flags a destructive command with no gate", () => {
    const findings = auditApprovalGates("skills/core-engine/muse-git/SKILL.md", fenced("git reset --hard dev"));
    expect(findings).toHaveLength(1);
    expect(findings[0].rule).toBe("missing-approval-gate");
  });

  test("accepts a nearby approval, snapshot, or rollback line", () => {
    const body = ["# Approval required", "# Snapshot: git branch backup/x", "git reset --hard dev"].join("\n");
    expect(auditApprovalGates("skills/core-engine/muse-git/SKILL.md", fenced(body))).toEqual([]);
  });

  test("accepts an explicitly inert defensive example", () => {
    const body = ["# INERT example - the runtime guard must block this; never run", "rm -rf /"].join("\n");
    expect(auditApprovalGates("skills/quality-review/muse-security/references/runtime.md", fenced(body))).toEqual([]);
  });

  test("accepts a dry run", () => {
    const body = "ansible-playbook --check --diff playbook.yml";
    expect(auditApprovalGates("skills/quality-review/muse-security/references/remediate.md", fenced(body))).toEqual([]);
  });
});

describe("check-audit-posture: operational safety section", () => {
  test("requires the heading and the shared-contract link", () => {
    expect(auditOperationalSafety("SKILL.md", SAFE_SKILL)).toEqual([]);
    const findings = auditOperationalSafety("SKILL.md", "# no safety section\n");
    expect(findings.map((finding) => finding.rule)).toEqual([
      "missing-operational-safety",
      "missing-operational-safety",
    ]);
  });
});

describe("check-audit-posture: repo walk", () => {
  test("fails a pilot skill that drops the contract, then passes after the fix", () => {
    withTempDir((root) => {
      const skillDir = join(root, "skills", "core-engine", "muse-git");
      mkdirSync(skillDir, { recursive: true });
      writeFileSync(join(skillDir, "SKILL.md"), SAFE_SKILL);

      expect(runAudit({ root }).clean).toBe(true);

      writeFileSync(join(skillDir, "SKILL.md"), "# broken\n");
      const report = runAudit({ root });
      expect(report.clean).toBe(false);
      expect(report.findings.map((finding) => finding.rule)).toContain("missing-operational-safety");
    }, "muse-audit-posture-");
  });

  test("the repository passes its own gate", () => {
    const report = runAudit({ root: join(import.meta.dir, "..") });
    expect(report.findings).toEqual([]);
    expect(formatReport(report)).toContain("clean");
  });
});
