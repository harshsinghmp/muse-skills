import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { getSkills } from "../scripts/export-commands";
import {
  type CleanupPlan,
  checkCleanupPlan,
  REQUIRED_VIEWS,
  renderCleanupMarkdown,
} from "../skills/design-interface/muse-refactor/scripts/cleanup-plan";

const REPO_ROOT = path.resolve(import.meta.dir, "..");
const REFACTOR_DIR = path.join(REPO_ROOT, "skills/design-interface/muse-refactor");
const SCRIPT_PATH = path.join(REFACTOR_DIR, "scripts/cleanup-plan.ts");
const TEMPLATE_PATH = path.join(REFACTOR_DIR, "templates/ui-cleanup.md");

function basePlan(): CleanupPlan {
  return {
    title: "Account settings cleanup",
    artifact: "src/pages/account.astro",
    scope: "visual-cleanup",
    verifier: "Design reviewer",
    baseline: {
      views: [...REQUIRED_VIEWS],
      evidence: ["before/account-1440.png", "before/account-390.png", "before/account-320.png"],
      testDate: "2026-12-26",
    },
    after: {
      views: [...REQUIRED_VIEWS],
      evidence: ["after/account-1440.png", "after/account-390.png", "after/account-320.png"],
      testDate: "2026-12-26",
    },
    contract: {
      path: ".agents/brand/design-contract.json",
      validation: "PASS",
      receipt: "design-contract.ts validate: PASS (6/6 contrast pairs)",
    },
    audit: {
      report: ".agents/audits/account-settings-audit.md",
      findingIds: ["VIS-02", "A11Y-01"],
    },
    keep: [{ item: "Dense data table", evidence: "component:AccountTable", preserved: true }],
    steps: [
      {
        id: "S1",
        finding: "VIS-02",
        change: "Replace ad-hoc card radii with token radius",
        behaviorChange: false,
        contractDiff: "PASS",
        evidence: "after/account-1440.png",
      },
      {
        id: "S2",
        finding: "A11Y-01",
        change: "Raise muted label contrast to contract pair",
        behaviorChange: false,
        contractDiff: "PASS",
        evidence: "after/account-390.png",
      },
    ],
    tellScan: { before: "REVIEW", after: "PASS", receipt: "tell-scan: SLOP-05 cleared" },
  };
}

function findCheck(result: ReturnType<typeof checkCleanupPlan>, id: string) {
  return result.checks.find((check) => check.id === id);
}

function runCli(args: string[]) {
  return spawnSync("bun", [SCRIPT_PATH, ...args], { encoding: "utf8" });
}

function writeTempPlan(plan: unknown): { dir: string; file: string } {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cleanup-plan-"));
  const file = path.join(dir, "plan.json");
  fs.writeFileSync(file, typeof plan === "string" ? plan : JSON.stringify(plan, null, 2), "utf8");
  return { dir, file };
}

describe("muse-refactor UI cleanup workflow — validator", () => {
  test("valid plan passes and reports the tool boundary as NOT RUN", () => {
    const result = checkCleanupPlan(basePlan(), "plan.json");
    expect(result.verdict).toBe("PASS");
    expect(findCheck(result, "metadata")?.status).toBe("PASS");
    expect(findCheck(result, "baseline-evidence")?.status).toBe("PASS");
    expect(findCheck(result, "required-views")?.status).toBe("PASS");
    expect(findCheck(result, "contract-validation")?.status).toBe("PASS");
    expect(findCheck(result, "audit-findings")?.status).toBe("PASS");
    expect(findCheck(result, "keep-protection")?.status).toBe("PASS");
    expect(findCheck(result, "visual-only-scope")?.status).toBe("PASS");
    expect(findCheck(result, "contract-diff")?.status).toBe("PASS");
    expect(findCheck(result, "tell-scan")?.status).toBe("PASS");
    expect(findCheck(result, "after-evidence")?.status).toBe("PASS");
    const boundary = findCheck(result, "tool-boundary");
    expect(boundary?.status).toBe("NOT RUN");
    expect(boundary?.evidence).toContain("No browser was launched");
    expect(boundary?.evidence).toContain("remain NOT RUN");
    expect(result.toolBoundary).toContain("Validated the written cleanup plan only");
  });

  test("requires metadata and baseline evidence at 1440, 390, and 320", () => {
    const plan = basePlan();
    plan.verifier = "";
    plan.baseline = { views: ["1440", "390"], evidence: [], testDate: "" };
    const result = checkCleanupPlan(plan, "plan.json");
    expect(result.verdict).toBe("FAIL");
    expect(findCheck(result, "metadata")?.status).toBe("FAIL");
    expect(findCheck(result, "metadata")?.evidence).toContain("verifier");
    expect(findCheck(result, "baseline-evidence")?.status).toBe("FAIL");
    expect(findCheck(result, "baseline-evidence")?.evidence).toContain("320");

    const noEvidence = basePlan();
    noEvidence.baseline = { ...noEvidence.baseline!, evidence: [] };
    const noEvidenceResult = checkCleanupPlan(noEvidence, "plan.json");
    expect(findCheck(noEvidenceResult, "baseline-evidence")?.status).toBe("FAIL");
    expect(findCheck(noEvidenceResult, "baseline-evidence")?.evidence).toContain("No baseline evidence");
  });

  test("requires all six views before and after and accepts plain, suffixed, and prefixed viewport labels", () => {
    const missing = basePlan();
    missing.after = { ...missing.after!, views: ["1440", "390", "320"] };
    const failed = checkCleanupPlan(missing, "plan.json");
    expect(failed.verdict).toBe("FAIL");
    expect(findCheck(failed, "required-views")?.status).toBe("FAIL");
    expect(findCheck(failed, "required-views")?.evidence).toContain("768");
    expect(findCheck(failed, "required-views")?.evidence).toContain("1920");

    const labeled = basePlan();
    labeled.baseline = {
      ...labeled.baseline!,
      views: ["1440x900", "390x844", "320x568", "768x1024", "1280x800", "1920x1080"],
    };
    expect(findCheck(checkCleanupPlan(labeled, "plan.json"), "required-views")?.status).toBe("PASS");

    const prefixed = basePlan();
    const prefixedViews = [
      "Desktop 1440x900",
      "Mobile 390x844",
      "Mobile 320x568",
      "Tablet 768x1024",
      "Desktop 1280x800",
      "Desktop 1920x1080",
    ];
    prefixed.baseline = { ...prefixed.baseline!, views: prefixedViews };
    prefixed.after = { ...prefixed.after!, views: [...prefixedViews] };
    const prefixedResult = checkCleanupPlan(prefixed, "plan.json");
    expect(prefixedResult.verdict).toBe("PASS");
    expect(findCheck(prefixedResult, "required-views")?.status).toBe("PASS");
    expect(findCheck(prefixedResult, "baseline-evidence")?.status).toBe("PASS");

    const plain = basePlan();
    const plainViews = ["1440", "390", "320", "768", "1280", "1920"];
    plain.baseline = { ...plain.baseline!, views: plainViews };
    plain.after = { ...plain.after!, views: [...plainViews] };
    const plainResult = checkCleanupPlan(plain, "plan.json");
    expect(plainResult.verdict).toBe("PASS");
    expect(findCheck(plainResult, "required-views")?.status).toBe("PASS");
  });

  test("blocks on missing, failed, or unrun design contract validation without a reason", () => {
    const failed = basePlan();
    failed.contract = { path: ".agents/brand/design-contract.json", validation: "FAIL", receipt: "contrast" };
    const failResult = checkCleanupPlan(failed, "plan.json");
    expect(failResult.verdict).toBe("FAIL");
    expect(findCheck(failResult, "contract-validation")?.status).toBe("FAIL");

    const noReceipt = basePlan();
    noReceipt.contract = { path: ".agents/brand/design-contract.json", validation: "PASS" };
    expect(findCheck(checkCleanupPlan(noReceipt, "plan.json"), "contract-validation")?.status).toBe("FAIL");

    const notRun = basePlan();
    notRun.contract = {
      path: ".agents/brand/design-contract.json",
      validation: "NOT RUN",
      reason: "Contract file not present in snapshot",
    };
    const notRunResult = checkCleanupPlan(notRun, "plan.json");
    expect(findCheck(notRunResult, "contract-validation")?.status).toBe("NOT RUN");
    expect(notRunResult.verdict).toBe("PASS");

    const missing = basePlan();
    missing.contract = undefined;
    expect(findCheck(checkCleanupPlan(missing, "plan.json"), "contract-validation")?.status).toBe("FAIL");
  });

  test("requires a contract path before contract validation can pass", () => {
    const missingPath = basePlan();
    missingPath.contract = { validation: "PASS", receipt: "validate: PASS" };
    const missingResult = checkCleanupPlan(missingPath, "plan.json");
    expect(missingResult.verdict).toBe("FAIL");
    expect(findCheck(missingResult, "contract-validation")?.status).toBe("FAIL");
    expect(findCheck(missingResult, "contract-validation")?.evidence).toContain("No design contract path recorded");

    const blankPath = basePlan();
    blankPath.contract = { path: "   ", validation: "PASS", receipt: "validate: PASS" };
    expect(findCheck(checkCleanupPlan(blankPath, "plan.json"), "contract-validation")?.status).toBe("FAIL");

    const present = basePlan();
    const presentResult = checkCleanupPlan(present, "plan.json");
    expect(presentResult.verdict).toBe("PASS");
    expect(findCheck(presentResult, "contract-validation")?.status).toBe("PASS");
    expect(findCheck(presentResult, "contract-validation")?.evidence).toContain(".agents/brand/design-contract.json");
  });

  test("requires audit findings mapped to steps or justified manual steps", () => {
    const unmapped = basePlan();
    unmapped.steps![0].finding = "OTHER-01";
    const result = checkCleanupPlan(unmapped, "plan.json");
    expect(result.verdict).toBe("FAIL");
    expect(findCheck(result, "audit-findings")?.status).toBe("FAIL");
    expect(findCheck(result, "audit-findings")?.evidence).toContain("OTHER-01");

    const manual = basePlan();
    manual.audit = { reason: "No prior audit report; visual cleanup requested directly" };
    manual.steps = [
      {
        id: "S1",
        finding: "manual",
        change: "Normalize card padding to token scale",
        behaviorChange: false,
        contractDiff: "PASS",
        evidence: "after/account-1440.png",
      },
    ];
    const manualResult = checkCleanupPlan(manual, "plan.json");
    expect(findCheck(manualResult, "audit-findings")?.status).toBe("N/A");
    expect(manualResult.verdict).toBe("PASS");

    const noSteps = basePlan();
    noSteps.steps = [];
    expect(findCheck(checkCleanupPlan(noSteps, "plan.json"), "audit-findings")?.status).toBe("FAIL");
  });

  test("protects Keep items and requires evidence or an explicit N/A reason", () => {
    const badKeep = basePlan();
    badKeep.keep = [{ item: "Dense data table", evidence: "component:AccountTable", preserved: false }];
    const failed = checkCleanupPlan(badKeep, "plan.json");
    expect(failed.verdict).toBe("FAIL");
    expect(findCheck(failed, "keep-protection")?.status).toBe("FAIL");

    const emptyKeep = basePlan();
    emptyKeep.keep = [];
    expect(findCheck(checkCleanupPlan(emptyKeep, "plan.json"), "keep-protection")?.status).toBe("FAIL");

    const justified = basePlan();
    justified.keep = [];
    justified.naReasons = { "keep-protection": "No project taste controls or Keep items declared" };
    expect(findCheck(checkCleanupPlan(justified, "plan.json"), "keep-protection")?.status).toBe("N/A");
  });

  test("rejects behavior changes and non-cleanup scope", () => {
    const behavior = basePlan();
    behavior.steps![0].behaviorChange = true;
    const behaviorResult = checkCleanupPlan(behavior, "plan.json");
    expect(behaviorResult.verdict).toBe("FAIL");
    expect(findCheck(behaviorResult, "visual-only-scope")?.status).toBe("FAIL");
    expect(findCheck(behaviorResult, "visual-only-scope")?.evidence).toContain("S1");

    const wrongScope = basePlan();
    wrongScope.scope = "redesign";
    expect(findCheck(checkCleanupPlan(wrongScope, "plan.json"), "visual-only-scope")?.status).toBe("FAIL");

    const emptyChange = basePlan();
    emptyChange.steps![0].change = "";
    expect(findCheck(checkCleanupPlan(emptyChange, "plan.json"), "visual-only-scope")?.status).toBe("FAIL");
  });

  test("blocks contract diff regressions and honors NOT RUN reasons", () => {
    const regression = basePlan();
    regression.steps![1].contractDiff = "FAIL";
    const failed = checkCleanupPlan(regression, "plan.json");
    expect(failed.verdict).toBe("FAIL");
    expect(findCheck(failed, "contract-diff")?.status).toBe("FAIL");
    expect(findCheck(failed, "contract-diff")?.evidence).toContain("S2");

    const notRun = basePlan();
    notRun.steps![0].contractDiff = "NOT RUN";
    notRun.steps![0].diffReason = "Token file unchanged; no contract diff generated";
    const notRunResult = checkCleanupPlan(notRun, "plan.json");
    expect(notRunResult.verdict).toBe("PASS");
    expect(findCheck(notRunResult, "contract-diff")?.status).toBe("NOT RUN");
    expect(findCheck(notRunResult, "contract-diff")?.evidence).toContain("Token file unchanged");

    const missing = basePlan();
    delete missing.steps![0].contractDiff;
    expect(findCheck(checkCleanupPlan(missing, "plan.json"), "contract-diff")?.status).toBe("FAIL");
  });

  test("requires a tell-scan receipt and fails when the scan still fails", () => {
    const failing = basePlan();
    failing.tellScan = { before: "FAIL", after: "FAIL", receipt: "SLOP-02 placeholder copy remains" };
    const failed = checkCleanupPlan(failing, "plan.json");
    expect(failed.verdict).toBe("FAIL");
    expect(findCheck(failed, "tell-scan")?.status).toBe("FAIL");

    const review = basePlan();
    review.tellScan = { before: "REVIEW", after: "REVIEW", receipt: "Heuristic match needs human confirmation" };
    const reviewResult = checkCleanupPlan(review, "plan.json");
    expect(findCheck(reviewResult, "tell-scan")?.status).toBe("NOT RUN");
    expect(reviewResult.verdict).toBe("PASS");

    const noReceipt = basePlan();
    noReceipt.tellScan = { before: "REVIEW", after: "PASS" };
    expect(findCheck(checkCleanupPlan(noReceipt, "plan.json"), "tell-scan")?.status).toBe("FAIL");

    const notRun = basePlan();
    notRun.tellScan = undefined;
    notRun.notRunReasons = { "tell-scan": "Static scan unavailable on this generated page" };
    const notRunResult = checkCleanupPlan(notRun, "plan.json");
    expect(findCheck(notRunResult, "tell-scan")?.status).toBe("NOT RUN");
    expect(notRunResult.verdict).toBe("PASS");
  });

  test("rejects NOT RUN/N/A reported checks without reasons and accepts explicit ones", () => {
    const noReason = basePlan();
    noReason.checks = { "assistive-tech": "NOT RUN" };
    const failed = checkCleanupPlan(noReason, "plan.json");
    expect(failed.verdict).toBe("FAIL");
    expect(findCheck(failed, "reported:assistive-tech")?.status).toBe("FAIL");

    const withReason = basePlan();
    withReason.checks = { "assistive-tech": "N/A" };
    withReason.naReasons = { "assistive-tech": "Non-interactive static illustration page" };
    const passed = checkCleanupPlan(withReason, "plan.json");
    expect(findCheck(passed, "reported:assistive-tech")?.status).toBe("N/A");
    expect(passed.verdict).toBe("PASS");

    const unrelatedNaReason = basePlan();
    unrelatedNaReason.checks = { "assistive-tech": "N/A" };
    unrelatedNaReason.naReasons = { "keep-protection": "No project taste controls or Keep items declared" };
    const unrelatedNaResult = checkCleanupPlan(unrelatedNaReason, "plan.json");
    expect(findCheck(unrelatedNaResult, "reported:assistive-tech")?.status).toBe("FAIL");
    expect(findCheck(unrelatedNaResult, "reported:assistive-tech")?.evidence).toContain("N/A requires a reason");
    expect(unrelatedNaResult.verdict).toBe("FAIL");

    const unrelatedNotRunReason = basePlan();
    unrelatedNotRunReason.checks = { "assistive-tech": "NOT RUN" };
    unrelatedNotRunReason.notRunReasons = { "tell-scan": "Static scan unavailable on this generated page" };
    const unrelatedNotRunResult = checkCleanupPlan(unrelatedNotRunReason, "plan.json");
    expect(findCheck(unrelatedNotRunResult, "reported:assistive-tech")?.status).toBe("FAIL");
    expect(findCheck(unrelatedNotRunResult, "reported:assistive-tech")?.evidence).toContain(
      "NOT RUN requires a reason",
    );
    expect(unrelatedNotRunResult.verdict).toBe("FAIL");

    const invalid = basePlan();
    invalid.checks = { weird: "MAYBE" as never };
    expect(checkCleanupPlan(invalid, "plan.json").verdict).toBe("FAIL");
  });

  test("renders markdown receipt with table, warnings, and tool boundary", () => {
    const result = checkCleanupPlan(basePlan(), "plan.json");
    const markdown = renderCleanupMarkdown(result);
    expect(markdown).toContain("# UI cleanup plan check — Account settings cleanup");
    expect(markdown).toContain("| Check | Status | Evidence |");
    expect(markdown).toContain("| Browser capture");
    expect(markdown).toContain("**Tool boundary (NOT RUN):**");
    expect(markdown).toContain("Verdict: PASS");
    expect(markdown).toContain("NOT RUN");
  });

  test("uses only node built-ins and never invokes a browser or external binary", () => {
    const source = fs.readFileSync(SCRIPT_PATH, "utf8");
    const imports = [...source.matchAll(/from\s+"([^"]+)"/g)].map((match) => match[1]);
    expect(imports.sort()).toEqual(["node:fs", "node:path", "node:util"]);
    expect(source).not.toMatch(/child_process|playwright|puppeteer|fetch\(/);
    expect(source).toContain('"tool-boundary",');
    expect(source).toContain('"NOT RUN",');
  });
});

describe("muse-refactor UI cleanup workflow — CLI", () => {
  test("prints help and fails on unknown or missing commands", () => {
    const help = runCli(["--help"]);
    expect(help.status).toBe(0);
    expect(help.stdout).toContain("cleanup-plan.ts check <plan.json>");
    expect(help.stdout).toContain("NOT RUN");

    const unknown = runCli(["nope"]);
    expect(unknown.status).toBe(1);
    expect(unknown.stderr).toContain("Unknown command");

    const missingArg = runCli(["check"]);
    expect(missingArg.status).toBe(1);
    expect(missingArg.stderr).toContain("Missing cleanup plan JSON path");
  });

  test("valid plan exits 0, --json parses, --strict exits 1 on NOT RUN, --out writes", () => {
    const { dir, file } = writeTempPlan(basePlan());
    try {
      const plain = runCli(["check", file]);
      expect(plain.status).toBe(0);
      expect(plain.stdout).toContain("Verdict: PASS");

      const json = runCli(["check", file, "--json"]);
      expect(json.status).toBe(0);
      const parsed = JSON.parse(json.stdout);
      expect(parsed.verdict).toBe("PASS");
      expect(
        parsed.checks.some(
          (check: { id: string; status: string }) => check.id === "tool-boundary" && check.status === "NOT RUN",
        ),
      ).toBe(true);

      const strict = runCli(["check", file, "--strict"]);
      expect(strict.status).toBe(1);

      const out = path.join(dir, "nested", "receipt.md");
      const written = runCli(["check", file, "--out", out]);
      expect(written.status).toBe(0);
      expect(written.stdout).toBe("");
      expect(fs.readFileSync(out, "utf8")).toContain("# UI cleanup plan check");
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  test("failing plan exits 1 and bad JSON or missing files exit 1", () => {
    const invalid = basePlan();
    invalid.steps = [];
    const { dir, file } = writeTempPlan(invalid);
    const bad = writeTempPlan("{ not json");
    try {
      const failed = runCli(["check", file]);
      expect(failed.status).toBe(1);
      expect(failed.stdout).toContain("Verdict: FAIL");

      const invalidJson = runCli(["check", bad.file]);
      expect(invalidJson.status).toBe(1);
      expect(invalidJson.stderr).toContain("Invalid JSON");

      const missing = runCli(["check", path.join(dir, "missing.json")]);
      expect(missing.status).toBe(1);
      expect(missing.stderr).toContain("Cannot read cleanup plan");

      const nonObject = writeTempPlan("[]");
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

describe("muse-refactor UI cleanup workflow — docs and wiring", () => {
  test("template has eight numbered sections and core guardrails", () => {
    const template = fs.readFileSync(TEMPLATE_PATH, "utf8");
    const headings = template.match(/^## \d+\. .+$/gm) ?? [];
    expect(headings).toHaveLength(8);
    for (const phrase of [
      "visual-only refactor",
      ".agents/brand/design-contract.json",
      ".agents/audits/<artifact>-audit.md",
      "Every `Keep` item is protected",
      "1440`, `390`, and `320`",
      "768`, `1280`, and `1920`",
      "tell-scan.ts check",
      "check-contrast.ts",
      "rendered-motion.ts check",
      "design-contract.ts diff",
      "cleanup-plan.ts check",
      "PASS / FAIL / NOT RUN / N/A",
      "Verified / Not tested / Inferred / Blocked",
      "six fields",
      "tool boundary `NOT RUN`",
      "never adds features",
    ]) {
      expect(template).toContain(phrase);
    }
    expect(template).not.toMatch(/https?:\/\//);
  });

  test("SKILL, reference, README, and registry advertise the cleanup workflow at 2.1.0 without changing surface counts", () => {
    const skill = fs.readFileSync(path.join(REFACTOR_DIR, "SKILL.md"), "utf8");
    const uiRef = fs.readFileSync(path.join(REFACTOR_DIR, "references/ui.md"), "utf8");
    const readme = fs.readFileSync(path.join(REFACTOR_DIR, "README.md"), "utf8");
    const changelog = fs.readFileSync(path.join(REPO_ROOT, "CHANGELOG.md"), "utf8");

    expect(skill).toContain("version: 2.1.0");
    expect(skill).toContain("UI cleanup workflow");
    expect(skill).toContain("templates/ui-cleanup.md");
    expect(skill).toContain("scripts/cleanup-plan.ts check <plan.json>");
    expect(skill).toContain('"clean up this UI"');
    expect(skill).toContain("ui-cleanup");
    expect(skill).toContain("cleanup-plan");
    expect(skill).toContain("keep-protection");
    // Existing modes and ui heuristics remain intact.
    const modeRows = skill
      .split("\n")
      .filter((line) => /^\| \*\*`?[a-z0-9-]+`?\*\* \|/.test(line) && line.includes("references/"));
    expect(modeRows).toHaveLength(21);
    expect(skill).toContain("| **ui** |");
    expect(uiRef).toContain("## 1. The 10 Atomic UI Heuristics");
    expect(uiRef).toContain("## 2. 5-Step UI Refactor Protocol");
    expect(uiRef).toContain("## 4. UI Cleanup Workflow");
    expect(uiRef).toContain("templates/ui-cleanup.md");
    expect(uiRef).toContain("cleanup-plan.ts check");
    expect(readme).toContain("UI Cleanup Workflow");
    expect(readme).toContain("scripts/cleanup-plan.ts");
    expect(changelog).toContain("Audit-backed UI cleanup workflow for `muse-refactor`");

    const registered = getSkills().find((entry) => entry.name === "muse-refactor");
    expect(registered?.description).toContain("UI cleanup workflow");
    expect(getSkills()).toHaveLength(46);
  });
});
