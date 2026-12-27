import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { getSkills } from "../scripts/export-commands";
import {
  type AcceptanceBundle,
  CWV_LIMITS,
  checkAcceptanceBundle,
  REQUIRED_VIEWS,
  renderAcceptanceMarkdown,
  SCROLL_CHECKS,
  SCROLL_POSITIONS,
  SCROLL_VIEWS,
} from "../skills/agency-delivery/muse-qa-launch/scripts/acceptance-bundle";

const REPO_ROOT = path.resolve(import.meta.dir, "..");
const QA_DIR = path.join(REPO_ROOT, "skills/agency-delivery/muse-qa-launch");
const SCRIPT_PATH = path.join(QA_DIR, "scripts/acceptance-bundle.ts");
const TEMPLATE_PATH = path.join(QA_DIR, "templates/acceptance-bundle.md");

function scrollCheckpoints() {
  return SCROLL_VIEWS.flatMap((view) =>
    SCROLL_POSITIONS.map((position) => ({
      view,
      position,
      receipt: `qa/pricing-${view}-${position}.png`,
      focusVisible: true,
      noShift: true,
      readable: true,
    })),
  );
}

function baseBundle(): AcceptanceBundle {
  return {
    title: "Pricing page launch acceptance",
    artifact: "Release candidate pricing page",
    candidate: "commit 9ec0bf5 / preview URL",
    owner: "Release owner",
    rollbackOwner: "Rollback owner",
    testDate: "2026-12-26",
    checks: {
      "design-audit": {
        status: "PASS",
        report: ".agents/audits/pricing-audit.md",
        evidence: "First-line Ship verdict; 0 blocking findings",
      },
      "contract-usage": {
        status: "PASS",
        receipt: "contract-usage.ts check: PASS (usage.json)",
      },
      "responsive-views": {
        status: "PASS",
        views: [...REQUIRED_VIEWS],
        evidence: ["qa/1440.png", "qa/390.png", "qa/320.png"],
      },
      "scroll-checkpoints": {
        status: "PASS",
        views: [...SCROLL_VIEWS],
        checkpoints: scrollCheckpoints(),
        checks: Object.fromEntries(SCROLL_CHECKS.map((key) => [key, "PASS"])),
      },
      "rendered-motion": {
        status: "PASS",
        receipt: "rendered-motion.ts check: PASS (8/8 motion entries)",
      },
      "tell-scan": {
        status: "PASS",
        receipt: "tell-scan: PASS (SLOP-05 cleared after human confirmation)",
      },
      cwv: {
        status: "PASS",
        lcpMs: 2100,
        inpMs: 140,
        cls: 0.04,
        receipt: "Field p75 mobile, 28 days, 18k sessions",
      },
    },
    findings: [
      {
        id: "A11Y-01",
        severity: "MEDIUM",
        status: "fixed",
        location: ".plan-card button",
        evidence: "Tap target measured 40x40",
        fix: "Raised to 44x44 with token size.target-preferred",
        retest: "regression visual audit PASS",
      },
    ],
  };
}

function findCheck(result: ReturnType<typeof checkAcceptanceBundle>, id: string) {
  return result.checks.find((check) => check.id === id);
}

function runCli(args: string[]) {
  return spawnSync("bun", [SCRIPT_PATH, ...args], { encoding: "utf8" });
}

function writeTempBundle(bundle: unknown): { dir: string; file: string } {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "acceptance-bundle-"));
  const file = path.join(dir, "bundle.json");
  fs.writeFileSync(file, typeof bundle === "string" ? bundle : JSON.stringify(bundle, null, 2), "utf8");
  return { dir, file };
}

describe("muse-qa-launch acceptance bundle — validator", () => {
  test("valid bundle yields Ship with tool boundary NOT RUN", () => {
    const result = checkAcceptanceBundle(baseBundle(), "bundle.json");
    expect(result.verdict).toBe("Ship");
    expect(result.unblockCondition).toContain("None");
    for (const id of [
      "metadata",
      "design-audit",
      "contract-usage",
      "responsive-views",
      "scroll-checkpoints",
      "rendered-motion",
      "tell-scan",
      "cwv",
      "findings",
    ]) {
      expect(findCheck(result, id)?.status).toBe("PASS");
    }
    const boundary = findCheck(result, "tool-boundary");
    expect(boundary?.status).toBe("NOT RUN");
    expect(boundary?.evidence).toContain("Validated the written acceptance bundle only");
    expect(boundary?.evidence).toContain("remain NOT RUN");
    expect(result.warnings).toEqual([]);
  });

  test("requires frozen candidate metadata, owners, and rollback owner", () => {
    const bundle = baseBundle();
    bundle.candidate = "";
    bundle.rollbackOwner = "";
    bundle.testDate = "";
    const result = checkAcceptanceBundle(bundle, "bundle.json");
    expect(result.verdict).toBe("Block");
    const meta = findCheck(result, "metadata");
    expect(meta?.status).toBe("FAIL");
    expect(meta?.evidence).toContain("candidate");
    expect(meta?.evidence).toContain("rollbackOwner");
    expect(meta?.evidence).toContain("testDate");
  });

  test("blocks on design-audit missing report/evidence or failed status", () => {
    const noReport = baseBundle();
    noReport.checks!["design-audit"] = { status: "PASS", evidence: "looks fine" };
    const noReportResult = checkAcceptanceBundle(noReport, "bundle.json");
    expect(noReportResult.verdict).toBe("Block");
    expect(findCheck(noReportResult, "design-audit")?.status).toBe("FAIL");
    expect(findCheck(noReportResult, "design-audit")?.evidence).toContain("report path");

    const failed = baseBundle();
    failed.checks!["design-audit"] = { status: "FAIL", evidence: "Audit verdict Block" };
    const failedResult = checkAcceptanceBundle(failed, "bundle.json");
    expect(failedResult.verdict).toBe("Block");
    expect(findCheck(failedResult, "design-audit")?.evidence).toContain("Audit verdict Block");

    const notRun = baseBundle();
    notRun.checks!["design-audit"] = { status: "NOT RUN", reason: "Audit not scheduled yet" };
    const notRunResult = checkAcceptanceBundle(notRun, "bundle.json");
    expect(notRunResult.verdict).toBe("Block");
    expect(findCheck(notRunResult, "design-audit")?.status).toBe("NOT RUN");
    expect(notRunResult.unblockCondition).toContain("design-audit (NOT RUN)");

    const missingReason = baseBundle();
    missingReason.checks!["design-audit"] = { status: "N/A" };
    expect(checkAcceptanceBundle(missingReason, "bundle.json").verdict).toBe("Block");
  });

  test("handles contract-usage and rendered-motion receipts and justified N/A/NOT RUN", () => {
    const noContractReceipt = baseBundle();
    noContractReceipt.checks!["contract-usage"] = { status: "PASS" };
    const noReceiptResult = checkAcceptanceBundle(noContractReceipt, "bundle.json");
    expect(noReceiptResult.verdict).toBe("Block");
    expect(findCheck(noReceiptResult, "contract-usage")?.status).toBe("FAIL");

    const na = baseBundle();
    na.checks!["contract-usage"] = { status: "N/A", reason: "Static page with no token layer" };
    na.checks!["rendered-motion"] = { status: "N/A", reason: "No motion on the page" };
    const naResult = checkAcceptanceBundle(na, "bundle.json");
    expect(naResult.verdict).toBe("Ship");
    expect(findCheck(naResult, "contract-usage")?.status).toBe("N/A");
    expect(findCheck(naResult, "rendered-motion")?.status).toBe("N/A");

    const notRun = baseBundle();
    notRun.checks!["rendered-motion"] = { status: "NOT RUN", reason: "Motion receipt pending" };
    const notRunResult = checkAcceptanceBundle(notRun, "bundle.json");
    expect(notRunResult.verdict).toBe("Block");
    expect(findCheck(notRunResult, "rendered-motion")?.status).toBe("NOT RUN");

    const noReason = baseBundle();
    noReason.checks!["rendered-motion"] = { status: "NOT RUN" };
    expect(checkAcceptanceBundle(noReason, "bundle.json").verdict).toBe("Block");
  });

  test("requires responsive evidence at all six views and accepts viewport labels", () => {
    const missing = baseBundle();
    missing.checks!["responsive-views"] = {
      status: "PASS",
      views: ["1440", "390", "320"],
      evidence: ["qa/1440.png"],
    };
    const failed = checkAcceptanceBundle(missing, "bundle.json");
    expect(failed.verdict).toBe("Block");
    expect(findCheck(failed, "responsive-views")?.status).toBe("FAIL");
    expect(findCheck(failed, "responsive-views")?.evidence).toContain("768");
    expect(findCheck(failed, "responsive-views")?.evidence).toContain("1920");

    const noEvidence = baseBundle();
    noEvidence.checks!["responsive-views"] = { status: "PASS", views: [...REQUIRED_VIEWS], evidence: [] };
    const noEvidenceResult = checkAcceptanceBundle(noEvidence, "bundle.json");
    expect(noEvidenceResult.verdict).toBe("Block");
    expect(findCheck(noEvidenceResult, "responsive-views")?.evidence).toContain("No view evidence".toLowerCase());

    const labeled = baseBundle();
    labeled.checks!["responsive-views"] = {
      status: "PASS",
      views: ["1440x900", "390x844", "320x568", "768x1024", "1280x800", "1920x1080"],
      evidence: ["qa/full.png"],
    };
    expect(checkAcceptanceBundle(labeled, "bundle.json").verdict).toBe("Ship");

    const prefixed = baseBundle();
    prefixed.checks!["responsive-views"] = {
      status: "PASS",
      views: [
        "Desktop 1440x900",
        "Mobile 390x844",
        "Mobile 320x568",
        "Tablet 768x1024",
        "Desktop 1280x800",
        "Desktop 1920x1080",
      ],
      evidence: ["qa/full.png"],
    };
    const prefixedResult = checkAcceptanceBundle(prefixed, "bundle.json");
    expect(prefixedResult.verdict).toBe("Ship");
    expect(findCheck(prefixedResult, "responsive-views")?.status).toBe("PASS");

    const prefixedScroll = baseBundle();
    const prefixedScrollViews = ["Desktop 1440x900", "Mobile 390x844", "Mobile 320x568"];
    prefixedScroll.checks!["scroll-checkpoints"] = {
      ...prefixedScroll.checks!["scroll-checkpoints"]!,
      views: prefixedScrollViews,
      checkpoints: prefixedScrollViews.flatMap((view) =>
        SCROLL_POSITIONS.map((position) => ({
          view,
          position,
          receipt: `qa/${view}-${position}.png`,
          focusVisible: true,
          noShift: true,
          readable: true,
        })),
      ),
    };
    const prefixedScrollResult = checkAcceptanceBundle(prefixedScroll, "bundle.json");
    expect(prefixedScrollResult.verdict).toBe("Ship");
    expect(findCheck(prefixedScrollResult, "scroll-checkpoints")?.status).toBe("PASS");

    const plain = baseBundle();
    plain.checks!["responsive-views"] = {
      status: "PASS",
      views: [...REQUIRED_VIEWS],
      evidence: ["qa/full.png"],
    };
    const plainResult = checkAcceptanceBundle(plain, "bundle.json");
    expect(plainResult.verdict).toBe("Ship");
    expect(findCheck(plainResult, "responsive-views")?.status).toBe("PASS");

    const na = baseBundle();
    na.checks!["responsive-views"] = { status: "N/A", reason: "API-only release, no UI surface" };
    const naResult = checkAcceptanceBundle(na, "bundle.json");
    expect(naResult.verdict).toBe("Ship");
    expect(findCheck(naResult, "responsive-views")?.status).toBe("N/A");
  });

  test("requires nine scroll checkpoints, receipts, true flags, and five scroll behavior checks", () => {
    expect(SCROLL_VIEWS).toEqual(["1440", "390", "320"]);
    expect(SCROLL_POSITIONS).toEqual(["top", "middle", "bottom"]);
    expect(SCROLL_CHECKS).toHaveLength(5);

    const missingCheckpoint = baseBundle();
    missingCheckpoint.checks!["scroll-checkpoints"] = {
      ...missingCheckpoint.checks!["scroll-checkpoints"]!,
      checkpoints: scrollCheckpoints().slice(0, 8),
    };
    const missingResult = checkAcceptanceBundle(missingCheckpoint, "bundle.json");
    expect(missingResult.verdict).toBe("Block");
    expect(findCheck(missingResult, "scroll-checkpoints")?.status).toBe("FAIL");
    expect(findCheck(missingResult, "scroll-checkpoints")?.evidence).toContain("320/bottom");

    const noReceipt = baseBundle();
    const points = scrollCheckpoints();
    points[0].receipt = "";
    (noReceipt.checks!["scroll-checkpoints"] as { checkpoints?: unknown }).checkpoints = points;
    const noReceiptResult = checkAcceptanceBundle(noReceipt, "bundle.json");
    expect(noReceiptResult.verdict).toBe("Block");
    expect(findCheck(noReceiptResult, "scroll-checkpoints")?.evidence).toContain("receipt missing");

    const hiddenFocus = baseBundle();
    const focusPoints = scrollCheckpoints();
    focusPoints[1].focusVisible = false;
    (hiddenFocus.checks!["scroll-checkpoints"] as { checkpoints?: unknown }).checkpoints = focusPoints;
    const focusResult = checkAcceptanceBundle(hiddenFocus, "bundle.json");
    expect(focusResult.verdict).toBe("Block");
    expect(findCheck(focusResult, "scroll-checkpoints")?.evidence).toContain("focusVisible is not true");

    const shifted = baseBundle();
    const shiftPoints = scrollCheckpoints();
    shiftPoints[2].noShift = false;
    (shifted.checks!["scroll-checkpoints"] as { checkpoints?: unknown }).checkpoints = shiftPoints;
    expect(findCheck(checkAcceptanceBundle(shifted, "bundle.json"), "scroll-checkpoints")?.evidence).toContain(
      "noShift is not true",
    );

    const behavior = baseBundle();
    (behavior.checks!["scroll-checkpoints"] as { checks?: Record<string, string> }).checks = {
      ...Object.fromEntries(SCROLL_CHECKS.map((key) => [key, "PASS"])),
      "no-scroll-jacking": "FAIL",
    };
    const behaviorResult = checkAcceptanceBundle(behavior, "bundle.json");
    expect(behaviorResult.verdict).toBe("Block");
    expect(findCheck(behaviorResult, "scroll-checkpoints")?.status).toBe("FAIL");
    expect(findCheck(behaviorResult, "scroll-checkpoints")?.evidence).toContain("no-scroll-jacking");

    const missingView = baseBundle();
    (missingView.checks!["scroll-checkpoints"] as { views?: string[] }).views = ["1440", "390"];
    const missingViewResult = checkAcceptanceBundle(missingView, "bundle.json");
    expect(findCheck(missingViewResult, "scroll-checkpoints")?.evidence).toContain("missing scroll views: 320");

    const notRun = baseBundle();
    notRun.checks!["scroll-checkpoints"] = { status: "NOT RUN", reason: "Checkpoint capture pending" };
    const notRunResult = checkAcceptanceBundle(notRun, "bundle.json");
    expect(notRunResult.verdict).toBe("Block");
    expect(findCheck(notRunResult, "scroll-checkpoints")?.status).toBe("NOT RUN");

    const naNoReason = baseBundle();
    naNoReason.checks!["scroll-checkpoints"] = { status: "N/A" };
    expect(checkAcceptanceBundle(naNoReason, "bundle.json").verdict).toBe("Block");
  });

  test("tell-scan REVIEW becomes NOT RUN, FAIL blocks, and PASS needs receipt", () => {
    const review = baseBundle();
    review.checks!["tell-scan"] = { status: "REVIEW", receipt: "Heuristic match needs human confirmation" };
    const reviewResult = checkAcceptanceBundle(review, "bundle.json");
    expect(reviewResult.verdict).toBe("Block");
    expect(findCheck(reviewResult, "tell-scan")?.status).toBe("NOT RUN");
    expect(findCheck(reviewResult, "tell-scan")?.evidence).toContain("Human confirmation required");

    const failed = baseBundle();
    failed.checks!["tell-scan"] = { status: "FAIL", receipt: "SLOP-02 placeholder copy remains" };
    const failedResult = checkAcceptanceBundle(failed, "bundle.json");
    expect(failedResult.verdict).toBe("Block");
    expect(findCheck(failedResult, "tell-scan")?.status).toBe("FAIL");

    const noReceipt = baseBundle();
    noReceipt.checks!["tell-scan"] = { status: "PASS" };
    const noReceiptResult = checkAcceptanceBundle(noReceipt, "bundle.json");
    expect(noReceiptResult.verdict).toBe("Block");
    expect(findCheck(noReceiptResult, "tell-scan")?.status).toBe("FAIL");

    const na = baseBundle();
    na.checks!["tell-scan"] = { status: "N/A", reason: "No prose copy on the release surface" };
    expect(checkAcceptanceBundle(na, "bundle.json").verdict).toBe("Ship");
  });

  test("enforces CWV p75 budgets and requires values and receipts", () => {
    expect(CWV_LIMITS).toEqual({ lcpMs: 2500, inpMs: 200, cls: 0.1 });

    const slowLcp = baseBundle();
    slowLcp.checks!.cwv = { status: "PASS", lcpMs: 2600, inpMs: 140, cls: 0.04, receipt: "field" };
    const slowLcpResult = checkAcceptanceBundle(slowLcp, "bundle.json");
    expect(slowLcpResult.verdict).toBe("Block");
    expect(findCheck(slowLcpResult, "cwv")?.status).toBe("FAIL");
    expect(findCheck(slowLcpResult, "cwv")?.evidence).toContain("LCP 2600 exceeds");

    const slowInp = baseBundle();
    slowInp.checks!.cwv = { status: "PASS", lcpMs: 2000, inpMs: 240, cls: 0.04, receipt: "field" };
    expect(findCheck(checkAcceptanceBundle(slowInp, "bundle.json"), "cwv")?.evidence).toContain("INP 240 exceeds");

    const shifted = baseBundle();
    shifted.checks!.cwv = { status: "PASS", lcpMs: 2000, inpMs: 140, cls: 0.15, receipt: "field" };
    expect(findCheck(checkAcceptanceBundle(shifted, "bundle.json"), "cwv")?.evidence).toContain("CLS 0.15 exceeds");

    const missingValue = baseBundle();
    missingValue.checks!.cwv = { status: "PASS", lcpMs: 2000, cls: 0.04, receipt: "field" };
    expect(findCheck(checkAcceptanceBundle(missingValue, "bundle.json"), "cwv")?.status).toBe("FAIL");

    const noReceipt = baseBundle();
    noReceipt.checks!.cwv = { status: "PASS", lcpMs: 2000, inpMs: 140, cls: 0.04 };
    expect(findCheck(checkAcceptanceBundle(noReceipt, "bundle.json"), "cwv")?.status).toBe("FAIL");

    const notRun = baseBundle();
    notRun.checks!.cwv = { status: "NOT RUN", reason: "Field data pending release" };
    const notRunResult = checkAcceptanceBundle(notRun, "bundle.json");
    expect(notRunResult.verdict).toBe("Block");
    expect(findCheck(notRunResult, "cwv")?.status).toBe("NOT RUN");

    const na = baseBundle();
    na.checks!.cwv = { status: "N/A", reason: "Static email artifact, no field vitals" };
    expect(checkAcceptanceBundle(na, "bundle.json").verdict).toBe("Ship");
  });

  test("validates six-field findings, open-HIGH block, MEDIUM owner+ticket, and waiver rules", () => {
    const missingFields = baseBundle();
    missingFields.findings = [{ id: "VIS-01", severity: "LOW", status: "open", location: ".card" }];
    const missingResult = checkAcceptanceBundle(missingFields, "bundle.json");
    expect(missingResult.verdict).toBe("Block");
    expect(findCheck(missingResult, "findings")?.status).toBe("FAIL");
    expect(findCheck(missingResult, "findings")?.evidence).toContain("missing evidence");
    expect(findCheck(missingResult, "findings")?.evidence).toContain("missing retest");

    const high = baseBundle();
    high.findings = [
      {
        id: "A11Y-02",
        severity: "HIGH",
        status: "open",
        location: ".plan-cta",
        evidence: "contrast 2.1:1",
        fix: "use color.on-primary",
        retest: "contrast check",
      },
    ];
    const highResult = checkAcceptanceBundle(high, "bundle.json");
    expect(highResult.verdict).toBe("Block");
    expect(findCheck(highResult, "findings")?.evidence).toContain("open HIGH finding blocks Ship");

    const mediumNoOwner = baseBundle();
    mediumNoOwner.findings = [
      {
        id: "VIS-02",
        severity: "MEDIUM",
        status: "open",
        location: ".plan-table",
        evidence: "cramped row",
        fix: "increase row padding",
        retest: "visual audit",
      },
    ];
    const mediumResult = checkAcceptanceBundle(mediumNoOwner, "bundle.json");
    expect(mediumResult.verdict).toBe("Block");
    expect(findCheck(mediumResult, "findings")?.evidence).toContain("owner and ticket");

    const mediumWithOwner = baseBundle();
    mediumWithOwner.findings = [
      {
        id: "VIS-02",
        severity: "MEDIUM",
        status: "open",
        location: ".plan-table",
        evidence: "cramped row",
        fix: "increase row padding",
        retest: "visual audit",
        owner: "Design owner",
        ticket: "DES-142",
      },
    ];
    const shipResult = checkAcceptanceBundle(mediumWithOwner, "bundle.json");
    expect(shipResult.verdict).toBe("Ship");
    expect(findCheck(shipResult, "findings")?.evidence).toContain("1 open MEDIUM with owner + ticket");

    const waivedNoName = baseBundle();
    waivedNoName.findings = [
      {
        id: "VIS-03",
        severity: "LOW",
        status: "waived",
        location: ".plan-note",
        evidence: "minor density",
        fix: "reduce note width",
        retest: "visual audit",
        reason: "Accepted for launch",
      },
    ];
    expect(checkAcceptanceBundle(waivedNoName, "bundle.json").verdict).toBe("Block");

    const waived = baseBundle();
    waived.findings = [
      {
        id: "VIS-03",
        severity: "LOW",
        status: "waived",
        location: ".plan-note",
        evidence: "minor density",
        fix: "reduce note width",
        retest: "visual audit",
        waivedBy: "Design owner",
        reason: "Accepted cosmetic density for launch",
      },
    ];
    expect(checkAcceptanceBundle(waived, "bundle.json").verdict).toBe("Ship");

    const badSeverity = baseBundle();
    badSeverity.findings = [
      {
        id: "VIS-04",
        severity: "URGENT",
        status: "open",
        location: ".x",
        evidence: "x",
        fix: "x",
        retest: "x",
      },
    ];
    expect(findCheck(checkAcceptanceBundle(badSeverity, "bundle.json"), "findings")?.status).toBe("FAIL");

    const empty = baseBundle();
    empty.findings = [];
    const emptyResult = checkAcceptanceBundle(empty, "bundle.json");
    expect(emptyResult.verdict).toBe("Ship");
    expect(findCheck(emptyResult, "findings")?.evidence).toContain("No findings recorded");
  });

  test("Block names the narrowest unblock condition combining FAIL and NOT RUN checks", () => {
    const bundle = baseBundle();
    bundle.checks!["design-audit"] = { status: "FAIL", evidence: "Audit verdict Block" };
    bundle.checks!["rendered-motion"] = { status: "NOT RUN", reason: "Pending" };
    const result = checkAcceptanceBundle(bundle, "bundle.json");
    expect(result.verdict).toBe("Block");
    expect(result.unblockCondition).toContain("design-audit (FAIL)");
    expect(result.unblockCondition).toContain("rendered-motion (NOT RUN)");
    expect(result.warnings.some((warning) => warning.includes("design-audit FAILED"))).toBe(true);
    expect(result.warnings.some((warning) => warning.includes("rendered-motion is NOT RUN"))).toBe(true);
  });

  test("renders markdown receipt with table, verdict, unblock condition, and tool boundary", () => {
    const result = checkAcceptanceBundle(baseBundle(), "bundle.json");
    const markdown = renderAcceptanceMarkdown(result);
    expect(markdown).toContain("# Launch acceptance check — Pricing page launch acceptance");
    expect(markdown).toContain("| Check | Status | Evidence |");
    expect(markdown).toContain("Verdict: Ship");
    expect(markdown).toContain("Unblock condition:");
    expect(markdown).toContain("**Tool boundary (NOT RUN):**");
    expect(markdown).toContain("NOT RUN");
  });

  test("uses only node built-ins and never launches a browser, reruns audits, or fixes code", () => {
    const source = fs.readFileSync(SCRIPT_PATH, "utf8");
    const imports = [...source.matchAll(/from\s+"([^"]+)"/g)].map((match) => match[1]);
    expect(imports.sort()).toEqual(["node:fs", "node:path", "node:util"]);
    expect(source).not.toMatch(/child_process|playwright|puppeteer|fetch\(/);
    expect(source).toContain('"tool-boundary",');
    expect(source).toContain('"NOT RUN",');
  });
});

describe("muse-qa-launch acceptance bundle — CLI", () => {
  test("prints help and fails on unknown or missing commands", () => {
    const help = runCli(["--help"]);
    expect(help.status).toBe(0);
    expect(help.stdout).toContain("acceptance-bundle.ts check <bundle.json>");
    expect(help.stdout).toContain("Ship or Block");

    const unknown = runCli(["nope"]);
    expect(unknown.status).toBe(1);
    expect(unknown.stderr).toContain("Unknown command");

    const missingArg = runCli(["check"]);
    expect(missingArg.status).toBe(1);
    expect(missingArg.stderr).toContain("Missing acceptance bundle JSON path");
  });

  test("Ship exits 0, --json parses, --strict exits 1 on NOT RUN, --out writes", () => {
    const { dir, file } = writeTempBundle(baseBundle());
    try {
      const plain = runCli(["check", file]);
      expect(plain.status).toBe(0);
      expect(plain.stdout).toContain("Verdict: Ship");

      const json = runCli(["check", file, "--json"]);
      expect(json.status).toBe(0);
      const parsed = JSON.parse(json.stdout);
      expect(parsed.verdict).toBe("Ship");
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
      expect(fs.readFileSync(out, "utf8")).toContain("# Launch acceptance check");
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  test("Block exits 1 and bad JSON or missing files exit 1", () => {
    const blocked = baseBundle();
    blocked.checks!.cwv = { status: "FAIL", reason: "LCP 3200ms" };
    const { dir, file } = writeTempBundle(blocked);
    const bad = writeTempBundle("{ not json");
    try {
      const failed = runCli(["check", file]);
      expect(failed.status).toBe(1);
      expect(failed.stdout).toContain("Verdict: Block");
      expect(failed.stdout).toContain("Unblock condition:");
      expect(failed.stdout).toContain("cwv (FAIL)");

      const invalidJson = runCli(["check", bad.file]);
      expect(invalidJson.status).toBe(1);
      expect(invalidJson.stderr).toContain("Invalid JSON");

      const missing = runCli(["check", path.join(dir, "missing.json")]);
      expect(missing.status).toBe(1);
      expect(missing.stderr).toContain("Cannot read acceptance bundle");

      const nonObject = writeTempBundle("[]");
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

describe("muse-qa-launch acceptance bundle — docs and wiring", () => {
  test("template has eight numbered sections and core guardrails", () => {
    const template = fs.readFileSync(TEMPLATE_PATH, "utf8");
    const headings = template.match(/^## \d+\. .+$/gm) ?? [];
    expect(headings).toHaveLength(8);
    for (const phrase of [
      "Launch acceptance bundle",
      ".agents/audits/<artifact>-audit.md",
      "`1440`, `390`, and `320`",
      "`PASS / FAIL / NOT RUN / N/A`",
      "`Verified / Not tested / Inferred / Blocked`",
      "| **top** |",
      "| **middle** |",
      "| **bottom** |",
      "keyboard-scroll",
      "scroll-restoration",
      "reduced-motion",
      "content-without-motion",
      "no-scroll-jacking",
      "six fields",
      "open `HIGH` finding blocks Ship",
      "narrowest unblock condition",
      "acceptance-bundle.ts check",
      "tool boundary `NOT RUN`",
      "`LCP <= 2500ms`, `INP <= 200ms`, `CLS <= 0.1`",
    ]) {
      expect(template).toContain(phrase);
    }
    expect(template).not.toMatch(/https?:\/\//);
  });

  test("SKILL, gate/vitals refs, README, and registry advertise the bundle at 2.1.0 without changing mode counts", () => {
    const skill = fs.readFileSync(path.join(QA_DIR, "SKILL.md"), "utf8");
    const gate = fs.readFileSync(path.join(QA_DIR, "references/gate.md"), "utf8");
    const vitals = fs.readFileSync(path.join(QA_DIR, "references/vitals.md"), "utf8");
    const readme = fs.readFileSync(path.join(QA_DIR, "README.md"), "utf8");
    const changelog = fs.readFileSync(path.join(REPO_ROOT, "CHANGELOG.md"), "utf8");

    const description = skill.match(/^description: "(.*)"$/m)?.[1] ?? "";
    expect(description.length).toBeLessThanOrEqual(1024);
    expect(description).toContain("launch acceptance bundle with scroll checkpoints");
    expect(skill).toContain("version: 2.1.0");
    expect(skill).toContain("Launch acceptance bundle & scroll checkpoints");
    expect(skill).toContain("templates/acceptance-bundle.md");
    expect(skill).toContain("scripts/acceptance-bundle.ts check <bundle.json>");
    expect(skill).toContain("acceptance-bundle");
    expect(skill).toContain("scroll-checkpoints");
    const modeRows = skill
      .split("\n")
      .filter((line) => /^\| \*\*`?[a-z0-9-]+`?\*\* \|/.test(line) && line.includes("references/"));
    expect(modeRows).toHaveLength(10);
    expect(gate).toContain("Acceptance bundle");
    expect(gate).toContain("Scroll checkpoints");
    expect(gate).toContain("scripts/acceptance-bundle.ts check");
    expect(vitals).toContain("Scroll Checkpoints & Motion Stability");
    expect(vitals).toContain("acceptance-bundle.ts check");
    expect(readme).toContain("## Launch Acceptance Bundle & Scroll Checkpoints");
    expect(readme).toContain("templates/acceptance-bundle.md");
    expect(changelog).toContain("Launch acceptance bundle and scroll checkpoints for `muse-qa-launch`");

    const registered = getSkills().find((entry) => entry.name === "muse-qa-launch");
    expect(registered?.description).toContain("launch acceptance bundle with scroll checkpoints");
    expect(getSkills()).toHaveLength(46);
  });
});
