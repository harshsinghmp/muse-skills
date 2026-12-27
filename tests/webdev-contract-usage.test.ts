import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { getSkills } from "../scripts/export-commands";
import {
  checkUsageReceipt,
  EXPORT_FORMATS,
  REQUIRED_VIEWS,
  renderUsageMarkdown,
  type UsageReceipt,
} from "../skills/agency-delivery/muse-webdev/scripts/contract-usage";

const REPO_ROOT = path.resolve(import.meta.dir, "..");
const WEBDEV_DIR = path.join(REPO_ROOT, "skills/agency-delivery/muse-webdev");
const SCRIPT_PATH = path.join(WEBDEV_DIR, "scripts/contract-usage.ts");
const TEMPLATE_PATH = path.join(WEBDEV_DIR, "templates/design-contract-usage.md");
const CONTRACT_TEMPLATE = path.join(REPO_ROOT, "skills/agency-delivery/muse-design/templates/design-contract.json");

function baseReceipt(contractPath = CONTRACT_TEMPLATE): UsageReceipt {
  return {
    title: "Pricing page build",
    artifact: "src/pages/pricing.astro",
    scope: "web-build",
    verifier: "Frontend engineer",
    testDate: "2026-12-26",
    contract: {
      path: contractPath,
      schema: "muse-design-contract/1",
      validation: "PASS",
      receipt: "design-contract.ts validate: PASS (0 errors, 0 warnings; 6/6 contrast pairs)",
      export: {
        format: "tailwind",
        status: "PASS",
        receipt: "design-contract.ts export --format tailwind -> src/styles/tokens.css",
      },
      diff: {
        status: "UNCHANGED",
        receipt: "design-contract.ts diff: contract files unchanged in this diff",
      },
      keep: [{ item: "Dense pricing comparison table", evidence: "component:PlanTable", preserved: true }],
    },
    bindings: [
      { selector: ".plan-card", property: "border-radius", token: "radius.md", value: "0.5rem" },
      { selector: ".plan-card", property: "padding-inline", token: "space.lg" },
      {
        selector: ".plan-ribbon",
        property: "background",
        escapeHatch: { role: "campaign-ribbon", reason: "Seasonal promo color approved in review" },
      },
    ],
    views: {
      recorded: [...REQUIRED_VIEWS],
      evidence: ["after/pricing-1440.png", "after/pricing-390.png", "after/pricing-320.png"],
    },
  };
}

function findCheck(result: ReturnType<typeof checkUsageReceipt>, id: string) {
  return result.checks.find((check) => check.id === id);
}

function runCli(args: string[]) {
  return spawnSync("bun", [SCRIPT_PATH, ...args], { encoding: "utf8" });
}

function writeTempReceipt(receipt: unknown): { dir: string; file: string } {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "contract-usage-"));
  const file = path.join(dir, "usage.json");
  fs.writeFileSync(file, typeof receipt === "string" ? receipt : JSON.stringify(receipt, null, 2), "utf8");
  return { dir, file };
}

describe("muse-webdev design-contract usage — validator", () => {
  test("valid receipt resolves tokens against a readable contract and reports the tool boundary as NOT RUN", () => {
    const result = checkUsageReceipt(baseReceipt(), "usage.json");
    expect(result.verdict).toBe("PASS");
    for (const id of [
      "metadata",
      "contract-validation",
      "contract-export",
      "contract-diff",
      "keep-protection",
      "token-bindings",
      "token-resolution",
      "views",
    ]) {
      expect(findCheck(result, id)?.status).toBe("PASS");
    }
    expect(findCheck(result, "token-resolution")?.evidence).toContain("2 token binding(s) resolved");
    const boundary = findCheck(result, "tool-boundary");
    expect(boundary?.status).toBe("NOT RUN");
    expect(boundary?.evidence).toContain("design-contract.ts validate/export/diff");
    expect(boundary?.evidence).toContain("remain NOT RUN");
  });

  test("marks token resolution NOT RUN when the contract file is unreadable, while strict mode exits 1", () => {
    const receipt = baseReceipt(".agents/brand/design-contract.json");
    const result = checkUsageReceipt(receipt, "/tmp/does-not-exist/usage.json");
    expect(findCheck(result, "token-resolution")?.status).toBe("NOT RUN");
    expect(findCheck(result, "token-resolution")?.evidence).toContain("Contract file not readable");
    expect(result.verdict).toBe("PASS");
    expect(result.warnings.some((warning) => warning.includes("NOT RUN"))).toBe(true);
  });

  test("fails on unknown tokens, mismatched values, raw literals, and malformed escape hatches", () => {
    const unknown = baseReceipt();
    unknown.bindings = [{ selector: ".card", property: "color", token: "color.missing" }];
    const unknownResult = checkUsageReceipt(unknown, "usage.json");
    expect(unknownResult.verdict).toBe("FAIL");
    expect(findCheck(unknownResult, "token-resolution")?.status).toBe("FAIL");
    expect(findCheck(unknownResult, "token-resolution")?.evidence).toContain("unknown token");

    const mismatch = baseReceipt();
    mismatch.bindings = [{ selector: ".card", property: "border-radius", token: "radius.md", value: "12px" }];
    const mismatchResult = checkUsageReceipt(mismatch, "usage.json");
    expect(mismatchResult.verdict).toBe("FAIL");
    expect(findCheck(mismatchResult, "token-resolution")?.status).toBe("FAIL");
    expect(findCheck(mismatchResult, "token-resolution")?.evidence).toContain("differs from contract");

    const raw = baseReceipt();
    raw.bindings = [{ selector: ".card", property: "padding" }];
    const rawResult = checkUsageReceipt(raw, "usage.json");
    expect(rawResult.verdict).toBe("FAIL");
    expect(findCheck(rawResult, "token-bindings")?.status).toBe("FAIL");
    expect(findCheck(rawResult, "token-bindings")?.evidence).toContain("raw literal");

    const badEscape = baseReceipt();
    badEscape.bindings = [{ selector: ".card", property: "color", escapeHatch: { role: "promo" } }];
    const badEscapeResult = checkUsageReceipt(badEscape, "usage.json");
    expect(badEscapeResult.verdict).toBe("FAIL");
    expect(findCheck(badEscapeResult, "token-bindings")?.evidence).toContain("role and reason");

    const both = baseReceipt();
    both.bindings = [
      {
        selector: ".card",
        property: "color",
        token: "color.primary",
        escapeHatch: { role: "promo", reason: "test" },
      },
    ];
    expect(checkUsageReceipt(both, "usage.json").verdict).toBe("FAIL");

    const malformed = baseReceipt();
    malformed.bindings = [{ selector: ".card", property: "color", token: "primary" }];
    const malformedResult = checkUsageReceipt(malformed, "usage.json");
    expect(malformedResult.verdict).toBe("FAIL");
    expect(findCheck(malformedResult, "token-bindings")?.evidence).toContain("dotted contract path");

    const empty = baseReceipt();
    empty.bindings = [];
    const emptyResult = checkUsageReceipt(empty, "usage.json");
    expect(emptyResult.verdict).toBe("FAIL");
    expect(findCheck(emptyResult, "token-bindings")?.evidence).toContain("No token bindings");
  });

  test("accepts escape-hatch-only receipts without needing the contract file", () => {
    const receipt = baseReceipt(".agents/brand/design-contract.json");
    receipt.bindings = [
      { selector: ".ribbon", property: "background", escapeHatch: { role: "promo", reason: "approved in review" } },
    ];
    const result = checkUsageReceipt(receipt, "/tmp/none/usage.json");
    expect(result.verdict).toBe("PASS");
    expect(findCheck(result, "token-resolution")?.status).toBe("PASS");
    expect(findCheck(result, "token-resolution")?.evidence).toContain("No token bindings to resolve");
  });

  test("requires web-build metadata and scope", () => {
    const receipt = baseReceipt();
    receipt.title = "";
    receipt.scope = "redesign";
    receipt.testDate = "";
    const result = checkUsageReceipt(receipt, "usage.json");
    expect(result.verdict).toBe("FAIL");
    const meta = findCheck(result, "metadata");
    expect(meta?.status).toBe("FAIL");
    expect(meta?.evidence).toContain("title");
    expect(meta?.evidence).toContain("web-build");
    expect(meta?.evidence).toContain("testDate");
  });

  test("blocks on missing or failed contract validation, accepts justified NOT RUN/N/A", () => {
    const failed = baseReceipt();
    failed.contract = { ...failed.contract!, validation: "FAIL" };
    expect(findCheck(checkUsageReceipt(failed, "usage.json"), "contract-validation")?.status).toBe("FAIL");

    const noReceipt = baseReceipt();
    noReceipt.contract = { ...noReceipt.contract!, receipt: "" };
    expect(findCheck(checkUsageReceipt(noReceipt, "usage.json"), "contract-validation")?.status).toBe("FAIL");

    const badSchema = baseReceipt();
    badSchema.contract = { ...badSchema.contract!, schema: "other/1" };
    const badSchemaResult = checkUsageReceipt(badSchema, "usage.json");
    expect(badSchemaResult.verdict).toBe("FAIL");
    expect(findCheck(badSchemaResult, "contract-validation")?.evidence).toContain("schema");

    const missingPath = baseReceipt();
    missingPath.contract = { ...missingPath.contract!, path: "" };
    expect(findCheck(checkUsageReceipt(missingPath, "usage.json"), "contract-validation")?.status).toBe("FAIL");

    const notRun = baseReceipt();
    notRun.contract = { ...notRun.contract!, validation: "NOT RUN", reason: "No contract snapshot provided" };
    const notRunResult = checkUsageReceipt(notRun, "usage.json");
    expect(findCheck(notRunResult, "contract-validation")?.status).toBe("NOT RUN");
    expect(notRunResult.verdict).toBe("PASS");

    const na = baseReceipt();
    na.contract = { ...na.contract!, validation: "N/A", reason: "Static document, no styling layer" };
    expect(findCheck(checkUsageReceipt(na, "usage.json"), "contract-validation")?.status).toBe("N/A");
  });

  test("requires token export receipts in tailwind or dtcg format with explicit reasons for NOT RUN/N/A", () => {
    expect([...EXPORT_FORMATS]).toEqual(["tailwind", "dtcg"]);

    const badFormat = baseReceipt();
    badFormat.contract = { ...badFormat.contract!, export: { format: "css", status: "PASS", receipt: "x" } };
    const badFormatResult = checkUsageReceipt(badFormat, "usage.json");
    expect(badFormatResult.verdict).toBe("FAIL");
    expect(findCheck(badFormatResult, "contract-export")?.evidence).toContain("tailwind or dtcg");

    const noReceipt = baseReceipt();
    noReceipt.contract = { ...noReceipt.contract!, export: { format: "dtcg", status: "PASS" } };
    expect(findCheck(checkUsageReceipt(noReceipt, "usage.json"), "contract-export")?.status).toBe("FAIL");

    const failed = baseReceipt();
    failed.contract = { ...failed.contract!, export: { format: "tailwind", status: "FAIL", receipt: "x" } };
    expect(checkUsageReceipt(failed, "usage.json").verdict).toBe("FAIL");

    const notRun = baseReceipt();
    notRun.contract = {
      ...notRun.contract!,
      export: { format: "tailwind", status: "NOT RUN", reason: "Project uses runtime CSS variables" },
    };
    const notRunResult = checkUsageReceipt(notRun, "usage.json");
    expect(findCheck(notRunResult, "contract-export")?.status).toBe("NOT RUN");
    expect(notRunResult.verdict).toBe("PASS");

    const na = baseReceipt();
    na.contract = {
      ...na.contract!,
      export: { format: "dtcg", status: "N/A", reason: "Tokens already imported from package" },
    };
    expect(findCheck(checkUsageReceipt(na, "usage.json"), "contract-export")?.status).toBe("N/A");
  });

  test("blocks contract diff failures and requires explicit diff receipts", () => {
    const pass = baseReceipt();
    pass.contract = { ...pass.contract!, diff: { status: "PASS", receipt: "diff: no regressions" } };
    expect(findCheck(checkUsageReceipt(pass, "usage.json"), "contract-diff")?.status).toBe("PASS");

    const failed = baseReceipt();
    failed.contract = { ...failed.contract!, diff: { status: "FAIL", receipt: "contrast drop on body text" } };
    const failedResult = checkUsageReceipt(failed, "usage.json");
    expect(failedResult.verdict).toBe("FAIL");
    expect(findCheck(failedResult, "contract-diff")?.evidence).toContain("contrast drop");

    const noReceipt = baseReceipt();
    noReceipt.contract = { ...noReceipt.contract!, diff: { status: "UNCHANGED" } };
    expect(findCheck(checkUsageReceipt(noReceipt, "usage.json"), "contract-diff")?.status).toBe("FAIL");

    const notRun = baseReceipt();
    notRun.contract = { ...notRun.contract!, diff: { status: "NOT RUN", reason: "Contract file unchanged" } };
    const notRunResult = checkUsageReceipt(notRun, "usage.json");
    expect(findCheck(notRunResult, "contract-diff")?.status).toBe("NOT RUN");
    expect(notRunResult.verdict).toBe("PASS");
  });

  test("protects Keep items with evidence or an explicit N/A reason", () => {
    const bad = baseReceipt();
    bad.contract = { ...bad.contract!, keep: [{ item: "Plan table", evidence: "x", preserved: false }] };
    const badResult = checkUsageReceipt(bad, "usage.json");
    expect(badResult.verdict).toBe("FAIL");
    expect(findCheck(badResult, "keep-protection")?.status).toBe("FAIL");

    const noEvidence = baseReceipt();
    noEvidence.contract = { ...noEvidence.contract!, keep: [{ item: "Plan table", preserved: true }] };
    expect(checkUsageReceipt(noEvidence, "usage.json").verdict).toBe("FAIL");

    const empty = baseReceipt();
    empty.contract = { ...empty.contract!, keep: [] };
    const emptyResult = checkUsageReceipt(empty, "usage.json");
    expect(emptyResult.verdict).toBe("FAIL");
    expect(findCheck(emptyResult, "keep-protection")?.status).toBe("FAIL");

    const na = baseReceipt();
    na.contract = { ...na.contract!, keep: [] };
    na.naReasons = { "keep-protection": "No Keep controls declared" };
    const naResult = checkUsageReceipt(na, "usage.json");
    expect(findCheck(naResult, "keep-protection")?.status).toBe("N/A");
    expect(naResult.verdict).toBe("PASS");
  });

  test("requires evidence at 1440, 390, and 320 and accepts viewport labels like 390x844", () => {
    const missing = baseReceipt();
    missing.views = { recorded: ["1440", "390"], evidence: ["after/pricing-1440.png"] };
    const failed = checkUsageReceipt(missing, "usage.json");
    expect(failed.verdict).toBe("FAIL");
    expect(findCheck(failed, "views")?.status).toBe("FAIL");
    expect(findCheck(failed, "views")?.evidence).toContain("320");

    const noEvidence = baseReceipt();
    noEvidence.views = { recorded: [...REQUIRED_VIEWS], evidence: [] };
    const noEvidenceResult = checkUsageReceipt(noEvidence, "usage.json");
    expect(noEvidenceResult.verdict).toBe("FAIL");
    expect(findCheck(noEvidenceResult, "views")?.evidence).toContain("No view evidence");

    const labeled = baseReceipt();
    labeled.views = {
      recorded: ["1440x900", "390x844", "320x568"],
      evidence: ["after/pricing.png"],
    };
    expect(findCheck(checkUsageReceipt(labeled, "usage.json"), "views")?.status).toBe("PASS");

    const prefixed = baseReceipt();
    prefixed.views = {
      recorded: [
        "Desktop 1440x900",
        "Mobile 390x844",
        "Mobile 320x568",
        "Tablet 768x1024",
        "Desktop 1280x800",
        "Desktop 1920x1080",
      ],
      evidence: ["after/pricing.png"],
    };
    const prefixedResult = checkUsageReceipt(prefixed, "usage.json");
    expect(prefixedResult.verdict).toBe("PASS");
    expect(findCheck(prefixedResult, "views")?.status).toBe("PASS");

    const plain = baseReceipt();
    plain.views = { recorded: [...REQUIRED_VIEWS], evidence: ["after/pricing.png"] };
    expect(findCheck(checkUsageReceipt(plain, "usage.json"), "views")?.status).toBe("PASS");
  });

  test("rejects NOT RUN/N/A reported checks without reasons and accepts explicit ones", () => {
    const bad = baseReceipt();
    bad.checks = { accessibility: "NOT RUN" };
    const badResult = checkUsageReceipt(bad, "usage.json");
    expect(badResult.verdict).toBe("FAIL");
    expect(findCheck(badResult, "reported:accessibility")?.status).toBe("FAIL");

    const good = baseReceipt();
    good.checks = { accessibility: "N/A", cwv: "NOT RUN" };
    good.naReasons = { accessibility: "No interactive controls in this build" };
    good.notRunReasons = { cwv: "Field data pending release" };
    const goodResult = checkUsageReceipt(good, "usage.json");
    expect(goodResult.verdict).toBe("PASS");
    expect(findCheck(goodResult, "reported:accessibility")?.status).toBe("N/A");
    expect(findCheck(goodResult, "reported:cwv")?.status).toBe("NOT RUN");

    const unrelatedNaReason = baseReceipt();
    unrelatedNaReason.checks = { accessibility: "N/A" };
    unrelatedNaReason.naReasons = { cwv: "No Core Web Vitals target in this static document" };
    const unrelatedNaResult = checkUsageReceipt(unrelatedNaReason, "usage.json");
    expect(findCheck(unrelatedNaResult, "reported:accessibility")?.status).toBe("FAIL");
    expect(findCheck(unrelatedNaResult, "reported:accessibility")?.evidence).toContain("N/A requires a reason");
    expect(unrelatedNaResult.verdict).toBe("FAIL");

    const unrelatedNotRunReason = baseReceipt();
    unrelatedNotRunReason.checks = { cwv: "NOT RUN" };
    unrelatedNotRunReason.notRunReasons = { accessibility: "Assistive technology audit pending" };
    const unrelatedNotRunResult = checkUsageReceipt(unrelatedNotRunReason, "usage.json");
    expect(findCheck(unrelatedNotRunResult, "reported:cwv")?.status).toBe("FAIL");
    expect(findCheck(unrelatedNotRunResult, "reported:cwv")?.evidence).toContain("NOT RUN requires a reason");
    expect(unrelatedNotRunResult.verdict).toBe("FAIL");

    const failedCheck = baseReceipt();
    failedCheck.checks = { tests: "FAIL" };
    const failedResult = checkUsageReceipt(failedCheck, "usage.json");
    expect(failedResult.verdict).toBe("FAIL");
    expect(failedResult.warnings.some((warning) => warning.includes("tests FAILED"))).toBe(true);

    const invalid = baseReceipt();
    invalid.checks = { weird: "MAYBE" as never };
    expect(checkUsageReceipt(invalid, "usage.json").verdict).toBe("FAIL");
  });

  test("renders markdown receipt with table, warnings, and tool boundary", () => {
    const result = checkUsageReceipt(baseReceipt(), "usage.json");
    const markdown = renderUsageMarkdown(result);
    expect(markdown).toContain("# Contract usage check — Pricing page build");
    expect(markdown).toContain("| Check | Status | Evidence |");
    expect(markdown).toContain("| Token bindings exist in the contract");
    expect(markdown).toContain("**Tool boundary (NOT RUN):**");
    expect(markdown).toContain("Verdict: PASS");
    expect(markdown).toContain("NOT RUN");
  });

  test("uses only node built-ins and never runs design-contract.ts, a build, or a browser", () => {
    const source = fs.readFileSync(SCRIPT_PATH, "utf8");
    const imports = [...source.matchAll(/from\s+"([^"]+)"/g)].map((match) => match[1]);
    expect(imports.sort()).toEqual(["node:fs", "node:path", "node:util"]);
    expect(source).not.toMatch(/child_process|playwright|puppeteer|fetch\(/);
    expect(source).toContain('"tool-boundary",');
    expect(source).toContain('"NOT RUN",');
  });
});

describe("muse-webdev design-contract usage — CLI", () => {
  test("prints help and fails on unknown or missing commands", () => {
    const help = runCli(["--help"]);
    expect(help.status).toBe(0);
    expect(help.stdout).toContain("contract-usage.ts check <usage.json>");
    expect(help.stdout).toContain("NOT RUN");

    const unknown = runCli(["nope"]);
    expect(unknown.status).toBe(1);
    expect(unknown.stderr).toContain("Unknown command");

    const missingArg = runCli(["check"]);
    expect(missingArg.status).toBe(1);
    expect(missingArg.stderr).toContain("Missing contract usage receipt JSON path");
  });

  test("resolves a sibling contract file, supports --json/--strict/--out", () => {
    const { dir, file } = writeTempReceipt(baseReceipt("design-contract.json"));
    fs.copyFileSync(CONTRACT_TEMPLATE, path.join(dir, "design-contract.json"));
    try {
      const plain = runCli(["check", file]);
      expect(plain.status).toBe(0);
      expect(plain.stdout).toContain("Verdict: PASS");
      expect(plain.stdout).toContain("2 token binding(s) resolved");

      const json = runCli(["check", file, "--json"]);
      expect(json.status).toBe(0);
      const parsed = JSON.parse(json.stdout);
      expect(parsed.verdict).toBe("PASS");
      expect(
        parsed.checks.some(
          (check: { id: string; status: string }) => check.id === "token-resolution" && check.status === "PASS",
        ),
      ).toBe(true);

      const strict = runCli(["check", file, "--strict"]);
      expect(strict.status).toBe(1);

      const out = path.join(dir, "nested", "receipt.md");
      const written = runCli(["check", file, "--out", out]);
      expect(written.status).toBe(0);
      expect(written.stdout).toBe("");
      expect(fs.readFileSync(out, "utf8")).toContain("# Contract usage check");
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  test("failing receipt exits 1 and bad JSON or missing files exit 1", () => {
    const invalid = baseReceipt();
    invalid.bindings = [];
    const { dir, file } = writeTempReceipt(invalid);
    const bad = writeTempReceipt("{ not json");
    try {
      const failed = runCli(["check", file]);
      expect(failed.status).toBe(1);
      expect(failed.stdout).toContain("Verdict: FAIL");

      const invalidJson = runCli(["check", bad.file]);
      expect(invalidJson.status).toBe(1);
      expect(invalidJson.stderr).toContain("Invalid JSON");

      const missing = runCli(["check", path.join(dir, "missing.json")]);
      expect(missing.status).toBe(1);
      expect(missing.stderr).toContain("Cannot read contract usage receipt");

      const nonObject = writeTempReceipt("[]");
      try {
        const arrayResult = runCli(["check", nonObject.file]);
        expect(arrayResult.status).toBe(1);
        expect(arrayResult.stderr).toContain("must be a JSON object");
      } finally {
        fs.rmSync(nonObject.dir, { recursive: true, force: true });
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
      fs.rmSync(bad.dir, { recursive: true, force: true });
    }
  });
});

describe("muse-webdev design-contract usage — docs and wiring", () => {
  test("template has eight numbered sections and core guardrails", () => {
    const template = fs.readFileSync(TEMPLATE_PATH, "utf8");
    const headings = template.match(/^## \d+\. .+$/gm) ?? [];
    expect(headings).toHaveLength(8);
    for (const phrase of [
      "Design contract usage workbook",
      ".agents/brand/design-contract.json",
      ".agents/audits/<artifact>-audit.md",
      "design-contract.ts validate",
      "design-contract.ts export",
      "design-contract.ts diff",
      "escapeHatch",
      "`Keep` items",
      "`PASS / FAIL / NOT RUN / N/A`",
      "contract-usage.ts check",
      "tool boundary `NOT RUN`",
      "Never add a dependency",
      "1440, 390, and 320",
    ]) {
      expect(template).toContain(phrase);
    }
    expect(template).not.toMatch(/https?:\/\//);
  });

  test("SKILL, refs, README, and registry advertise design-contract usage at 2.1.0 without changing mode counts", () => {
    const skill = fs.readFileSync(path.join(WEBDEV_DIR, "SKILL.md"), "utf8");
    const frontend = fs.readFileSync(path.join(WEBDEV_DIR, "references/frontend.md"), "utf8");
    const implement = fs.readFileSync(path.join(WEBDEV_DIR, "references/implement.md"), "utf8");
    const readme = fs.readFileSync(path.join(WEBDEV_DIR, "README.md"), "utf8");
    const changelog = fs.readFileSync(path.join(REPO_ROOT, "CHANGELOG.md"), "utf8");

    const description = skill.match(/^description: "(.*)"$/m)?.[1] ?? "";
    expect(description.length).toBeLessThanOrEqual(1024);
    expect(description).toContain("design-contract usage");
    expect(skill).toContain("version: 2.1.0");
    expect(skill).toContain("Design Contract Usage");
    expect(skill).toContain("templates/design-contract-usage.md");
    expect(skill).toContain("scripts/contract-usage.ts check <usage.json>");
    expect(skill).toContain("design-contract");
    expect(skill).toContain("contract-usage");
    expect(skill).toContain("build from the design contract");
    const modeRows = skill
      .split("\n")
      .filter((line) => /^\| \*\*`?[a-z0-9-]+`?\*\* \|/.test(line) && line.includes("references/"));
    expect(modeRows).toHaveLength(23);
    expect(frontend).toContain(".agents/brand/design-contract.json");
    expect(frontend).toContain("design-contract.ts export");
    expect(frontend).toContain("contract-usage.ts check");
    expect(implement).toContain("templates/design-contract-usage.md");
    expect(implement).toContain("scripts/contract-usage.ts check");
    expect(readme).toContain("## Design Contract Usage");
    expect(readme).toContain("contract-usage.ts check");
    expect(changelog).toContain("Design-contract usage workflow for `muse-webdev`");

    const registered = getSkills().find((entry) => entry.name === "muse-webdev");
    expect(registered?.description).toContain("design-contract usage");
    expect(getSkills()).toHaveLength(46);
  });
});
