import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { getSkills } from "../scripts/export-commands";

/**
 * Preservation tests for muse-qa-launch.
 *
 * These tests intentionally lock the skill's existing contracts — the ten-mode
 * routing table, frontmatter discovery surface, mode-reference structure and
 * invariants, script exports, and CLI help contracts — so later refactors or
 * feature additions cannot silently drop or rename shipped behavior.
 */

const REPO_ROOT = path.resolve(import.meta.dir, "..");
const QA_DIR = path.join(REPO_ROOT, "skills/agency-delivery/muse-qa-launch");
const SKILL_PATH = path.join(QA_DIR, "SKILL.md");
const README_PATH = path.join(QA_DIR, "README.md");
const SCRIPTS_DIR = path.join(QA_DIR, "scripts");
const REFERENCES_DIR = path.join(QA_DIR, "references");

const MODES = [
  "matrix",
  "functional",
  "performance",
  "gate",
  "regression",
  "e2e",
  "vitals",
  "evals",
  "chaos",
  "audit",
] as const;

const ALIASES = [
  "launch-qa",
  "pre-launch-qa",
  "release-qa",
  "qa-gate",
  "browser-matrix",
  "regression-check",
  "vitals-guard",
  "web-vitals",
  "agent-evals",
  "eval-runner",
  "qa-launch",
];

const SUGGESTED_SKILLS = ["muse-webdev", "muse-mobile", "refactor-ui", "muse-devops", "muse-code-review"];

const REFERENCE_CONTRACTS: Record<string, string[]> = {
  matrix: ["## Intake", "## Deliverable", "## Procedure", "## Quality gate", "## Routing", "## Sources"],
  functional: [
    "## Intake",
    "## Deliverable",
    "## Procedure",
    "## Playwright test-quality lens",
    "## Cypress enterprise testing discipline",
    "## Security verification boundary (black-box only",
    "## Quality gate",
    "## Static-API testability audit",
    "## Routing",
    "## Live-browser walk",
    "## Sources",
  ],
  performance: [
    "## Intake",
    "## Deliverable",
    "## Severity legend",
    "## Procedure",
    "## The checklist",
    "## Headline budgets",
    "## Tooling",
    "## Modern-framing notes",
    "## Quality gate",
    "## Routing",
    "## Sources",
  ],
  gate: [
    "## Intake",
    "## Deliverable",
    "## Procedure",
    "## Quality gate",
    "## Routing",
    "## Sources",
    "acceptance-bundle.md",
    "scripts/acceptance-bundle.ts check",
    "scroll checkpoints",
    "Ship or Block",
  ],
  regression: [
    "## Intake",
    "## Deliverable",
    "## Procedure",
    "## 📱 Multi-Viewport Visual Regression & Layout Overflow Protocol",
    "## Quality gate",
    "## Routing",
    "## Sources",
  ],
  e2e: [
    "# e2e — Synthetic User Journey & Headless Playwright Smoke Suite",
    "## The 4 Core Invariants (E2E-001 – E2E-004)",
    "E2E-001: Semantic & Accessible Locators First",
    "E2E-002: Critical Journey Smoke Matrix",
    "E2E-003: State Isolation & Ephemeral Seeding",
    "E2E-004: Visual & Network Artifacts",
    "page.getByRole(",
    "page.getByLabel(",
    "page.getByTestId(",
    "page.waitForTimeout()",
    "Guest-to-Auth Journey",
    "Shopping-to-Checkout Journey",
    "User Onboarding Funnel",
    "Self-Serve Password Reset & MFA",
    "Account Deletion & Data Privacy Compliance",
    "under 60 seconds",
    "trace: 'on-first-retry'",
    "screenshot: 'only-on-failure'",
    "## Playwright Smoke Scaffold Blueprint",
    "## Verification & Block-or-Ship Verdict",
  ],
  vitals: [
    "# vitals — Core Web Vitals Auditor & Performance Gate",
    "## The 4 Core Invariants (VIT-001 – VIT-004)",
    "VIT-001: Sub-200ms INP Gate & Long Task Elimination",
    "VIT-002: Zero-CLS Layout Shift & Aspect-Ratio Fences",
    "VIT-003: Sub-2.5s LCP Boundary & Critical Resource Prioritization",
    "VIT-004: Web Font FOUC/FOIT Elimination & Real User Monitoring (RUM) Budget",
    "200ms",
    "0.1",
    "2.5",
    "100KB",
    "## Scroll Checkpoints & Motion Stability",
    "## Vitals Threshold & Gate Verdict Matrix",
    "--audit-vitals",
    "--check-cls",
    "--check-inp",
    "--check-lcp",
    "--check-fonts",
  ],
  evals: [
    "# evals — AI Agent Evaluation Engine & Synthetic Edge Tester",
    "## The 4 Core Invariants (EVL-001 – EVL-004)",
    "EVL-001: Synthetic Edge Test Generator",
    "EVL-002: Dual-Model Blind Evaluator-Optimizer",
    "EVL-003: Minimal Failing Repro Pack",
    "EVL-004: Golden Regression Gate",
    "8.5",
    "1.5",
    "95%",
    "## 🛠️ CLI Usage & Practical Workflows",
    "## 🔌 Local Provider Adapters (Ollama & vLLM)",
    "## 📊 Quality Verification Checklist",
  ],
  chaos: [
    "# chaos — Synthetic Fault Injection & System Resilience Testing",
    "## The 4 Core Invariants (CHS-001 – CHS-004)",
    "CHS-001: Synthetic Latency Degradation",
    "CHS-002: Upstream 502/504 Drop Simulation",
    "CHS-003: Database Throttling & Connection Exhaustion",
    "CHS-004: Zero Data Loss Audit",
    "500ms and 3000ms",
    "502 Bad Gateway, 503 Service Unavailable, or 504 Gateway Timeout",
    "10 connections",
    "50% over a 10s sliding window",
    "100%",
    "## Execution Workflow",
  ],
  audit: ["## When to Use", "## Checklist", "## Severity & routing", "## Output", "## Sources"],
};

function readSkill(): string {
  return fs.readFileSync(SKILL_PATH, "utf8");
}

function frontmatterString(skill: string, key: string): string {
  const match = skill.match(new RegExp(`^${key}: "([^"]*)"$`, "m"));
  return match?.[1] ?? "";
}

function frontmatterJsonArray(skill: string, key: string): string[] {
  const match = skill.match(new RegExp(`^${key}: (\\[[^\\]]*\\])$`, "m"));
  return JSON.parse(match?.[1] ?? "[]") as string[];
}

describe("muse-qa-launch preservation — frontmatter discovery surface", () => {
  test("keeps name, aliases, version, license, platforms, and category", () => {
    const skill = readSkill();
    expect(skill).toContain("name: muse-qa-launch");
    expect(frontmatterJsonArray(skill, "aliases")).toEqual(ALIASES);
    expect(skill).toContain("license: Apache-2.0");
    expect(skill).toContain("platforms: [macos, linux, windows]");
    expect(skill).toContain("category: agency-delivery");
    expect(skill).toContain("user-invocable: true");
    expect(skill).toContain("priority: 35");
    expect(skill).toContain(`suggested_skills: ${JSON.stringify(SUGGESTED_SKILLS).replace(/,/g, ", ")}`);
    expect(skill).toMatch(/^version: \d+\.\d+\.\d+$/m);
  });

  test("keeps the ten-mode argument hint, trigger tags, and description boundaries", () => {
    const skill = readSkill();
    expect(skill).toContain(
      'argument-hint: "[matrix|functional|performance|gate|regression|e2e|vitals|evals|chaos|audit]"',
    );
    const description = frontmatterString(skill, "description");
    expect(description.length).toBeLessThanOrEqual(1024);
    expect(description).toStartWith("Pre-launch quality gate:");
    expect(description).toContain("routed through ten modes.");
    expect(description).toContain(
      "Not for fixing code (muse-webdev), auditing UI visuals (muse-design / muse-refactor), or deploying (muse-devops).",
    );
    for (const trigger of [
      '"qa"',
      '"launch-qa"',
      '"quality-gate"',
      '"cross-browser"',
      '"device-matrix"',
      '"functional-testing"',
      '"release-gate"',
      '"regression"',
      '"verification"',
      '"block-or-ship"',
      '"core-web-vitals"',
      '"inp"',
      '"cls"',
      '"lcp"',
      '"vitals-guard"',
      '"agent-evals"',
      '"eval-runner"',
    ]) {
      expect(skill).toContain(trigger);
    }
    for (const trigger of [
      "QA a site before launch",
      "verify a release candidate",
      "browser and device coverage",
      "release gate checklist",
      "Block-or-Ship verdict",
      "core web vitals",
      "inp audit",
      "cls layout shift",
      "vitals guard",
      "re-verify after fixes",
      "regression check",
      "pre-launch quality gate",
      "ai agent evals",
      "eval runner",
      "synthetic edge testing",
      "dual model consensus",
    ]) {
      expect(skill).toContain(trigger);
    }
  });
});

describe("muse-qa-launch preservation — ten-mode routing table", () => {
  test("keeps exactly ten routed modes with reference links in canonical order", () => {
    const skill = readSkill();
    const rows = skill.split("\n").filter((line) => /^\| \*\*`?[a-z0-9-]+`?\*\* \|/.test(line));
    expect(rows).toHaveLength(MODES.length);
    const rowModes = rows.map((row) => row.match(/^\| \*\*`?([a-z0-9-]+)`?\*\* \|/)?.[1]);
    expect(rowModes).toEqual([...MODES]);
    for (const [index, mode] of MODES.entries()) {
      expect(rows[index]).toContain(`[references/${mode}.md](references/${mode}.md)`);
      expect(fs.existsSync(path.join(REFERENCES_DIR, `${mode}.md`))).toBe(true);
    }
  });

  test("keeps the one-mode rule, routing ladder order, anti-triggers, and verification contract", () => {
    const skill = readSkill();
    expect(skill).toContain("Every invocation resolves to exactly **one** mode.");
    expect(skill).toContain("Order: matrix → functional → e2e → performance → gate → regression.");
    expect(skill).toContain("Fixing the defects found → `webdev` (code), `mobile` (apps).");
    expect(skill).toContain("Auditing UI visuals, spacing, or polish → `refactor-ui`.");
    expect(skill).toContain("Deploying or rolling back the release → `devops`.");
    expect(skill).toContain("Measuring launch results after ship → `analytics`.");
    expect(skill).toContain("The verdict is explicit: Ship or Block, with blocking issues listed.");
    expect(skill).toContain("Fixes are routed, never applied — this skill changes no product code.");
    expect(skill).toContain("- [ ] No product code changed — all fixes routed to the owning skill.");
    expect(skill).toContain("- [ ] Post-fix work closed with a regression pass, not a spot check.");
    expect(skill).toContain("### Suite contracts");
    expect(skill).toContain("skills/references/secure-operations.md");
  });

  test("keeps README mode table aligned with the ten skill modes", () => {
    const readme = fs.readFileSync(README_PATH, "utf8");
    expect(readme).toContain("one skill, ten modes");
    const rows = readme.split("\n").filter((line) => /^\| \*\*`?[a-z0-9-]+`?\*\* \|/.test(line));
    const readmeModes = rows.map((row) => row.match(/^\| \*\*`?([a-z0-9-]+)`?\*\* \|/)?.[1]);
    expect(readmeModes).toEqual([...MODES]);
    expect(readme).toContain("Finds defects; routes them — never fixes inline.");
  });
});

describe("muse-qa-launch preservation — mode reference contracts", () => {
  for (const mode of MODES) {
    test(`${mode} reference keeps its headings and invariant anchors`, () => {
      const ref = fs.readFileSync(path.join(REFERENCES_DIR, `${mode}.md`), "utf8");
      for (const anchor of REFERENCE_CONTRACTS[mode]) {
        expect(ref).toContain(anchor);
      }
      expect(ref.trim().length).toBeGreaterThan(200);
    });
  }

  test("performance reference keeps the six-category checklist and severity ordering", () => {
    const ref = fs.readFileSync(path.join(REFERENCES_DIR, "performance.md"), "utf8");
    for (const phrase of ["HTML", "CSS", "Fonts", "Images", "JavaScript", "Server", "[H]", "[M]", "[L]"]) {
      expect(ref).toContain(phrase);
    }
    expect(ref).toContain("## Headline budgets (block if breached on the extremes-first device)");
  });

  test("gate and audit references keep the Block-or-Ship verdict requirement", () => {
    const gate = fs.readFileSync(path.join(REFERENCES_DIR, "gate.md"), "utf8");
    const audit = fs.readFileSync(path.join(REFERENCES_DIR, "audit.md"), "utf8");
    expect(gate).toContain("**Ship** or **Block**");
    expect(gate).toContain("acceptance-bundle.ts check");
    expect(audit).toContain("block launch");
    expect(audit).toContain("Rollback plan documented and tested");
  });

  test("scripts referenced by mode refs all exist and are non-empty", () => {
    const refs = fs
      .readdirSync(REFERENCES_DIR)
      .filter((file) => file.endsWith(".md"))
      .map((file) => fs.readFileSync(path.join(REFERENCES_DIR, file), "utf8"))
      .join("\n");
    const referenced = new Set([...refs.matchAll(/scripts\/([a-z0-9-]+\.ts)/g)].map((match) => match[1]));
    expect(referenced.size).toBeGreaterThanOrEqual(4);
    for (const script of [
      "visual-audit.ts",
      "vitals-guard.ts",
      "e2e-runner.ts",
      "eval-runner.ts",
      "eval-provider.ts",
      "chaos-runner.ts",
      "acceptance-bundle.ts",
    ]) {
      const file = path.join(SCRIPTS_DIR, script);
      expect(fs.existsSync(file)).toBe(true);
      expect(fs.statSync(file).size).toBeGreaterThan(500);
    }
  });
});

describe("muse-qa-launch preservation — script export and CLI contracts", () => {
  test("chaos-runner keeps ChaosRunner methods and CHS default parameters", async () => {
    const { ChaosRunner } = await import("../skills/agency-delivery/muse-qa-launch/scripts/chaos-runner");
    const runner = new ChaosRunner();
    for (const method of [
      "simulateLatencyJitter",
      "simulateUpstreamBlackout",
      "simulateDbThrottling",
      "auditZeroDataLoss",
      "runChaosSuite",
    ] as const) {
      expect(typeof runner[method]).toBe("function");
    }
    const latency = await runner.simulateLatencyJitter("/api/checkout");
    expect(latency.minJitterMs).toBe(500);
    expect(latency.maxJitterMs).toBe(3000);
    expect(latency.totalRequests).toBe(5);
    expect(latency.passed).toBe(true);
    const blackout = runner.simulateUpstreamBlackout("/api/checkout");
    expect(blackout.rawErrorLeakedToClient).toBe(false);
  });

  test("e2e-runner keeps its five core journeys and selector/smoke/scaffold exports", async () => {
    const runner = await import("../skills/agency-delivery/muse-qa-launch/scripts/e2e-runner");
    expect(runner.CORE_JOURNEYS).toHaveLength(5);
    expect(runner.CORE_JOURNEYS.map((journey: { category: string }) => journey.category)).toEqual([
      "auth",
      "checkout",
      "onboarding",
      "recovery",
      "compliance",
    ]);
    expect(typeof runner.auditTestFile).toBe("function");
    expect(typeof runner.auditSelectors).toBe("function");
    expect(typeof runner.runSmokeCheck).toBe("function");
    expect(typeof runner.scaffoldJourney).toBe("function");
  });

  test("eval-runner keeps synthetic generation, dual-judge consensus, repro pack, and scorecard exports", async () => {
    const runner = await import("../skills/agency-delivery/muse-qa-launch/scripts/eval-runner");
    for (const name of [
      "generateSyntheticEdgeCases",
      "evaluateDualModelConsensus",
      "buildJudgeMessages",
      "parseJudgeScores",
      "evaluateDualModelWithProviders",
      "scaffoldReproPack",
      "calculateRegressionScorecard",
      "formatEvalReport",
      "main",
    ] as const) {
      expect(typeof runner[name]).toBe("function");
    }
    const suite = runner.generateSyntheticEdgeCases({
      taskName: "preservation-check",
      description: "Summarize an invoice without dropping totals",
      parameters: {
        amount: { type: "number", required: true },
        currency: { type: "string", required: true },
      },
    });
    const categories = new Set(suite.cases.map((item: { category: string }) => item.category));
    expect(categories.has("boundary")).toBe(true);
    expect(categories.has("unicode")).toBe(true);
    expect(categories.has("concurrency")).toBe(true);
    expect(categories.has("adversarial")).toBe(true);
  });

  test("eval-provider keeps Ollama, vLLM, and OpenAI-compatible provider support with telemetry", async () => {
    const provider = await import("../skills/agency-delivery/muse-qa-launch/scripts/eval-provider");
    expect(provider.isProviderKind("ollama")).toBe(true);
    expect(provider.isProviderKind("vllm")).toBe(true);
    expect(provider.isProviderKind("openai-compatible")).toBe(true);
    expect(provider.isProviderKind("cloud-only")).toBe(false);
    expect(typeof provider.resolveProviderConfig).toBe("function");
    expect(typeof provider.chatCompletion).toBe("function");
    expect(typeof provider.chatWithTelemetry).toBe("function");
    const telemetry = new provider.EvalTelemetry();
    telemetry.reset();
    expect(telemetry.snapshot().runs).toBe(0);
  });

  test("federation-eval, visual-audit, vitals-guard, and acceptance-bundle keep their exports", async () => {
    const federation = await import("../skills/agency-delivery/muse-qa-launch/scripts/federation-eval");
    expect(typeof federation.partitionSamples).toBe("function");
    expect(typeof federation.mergeFederation).toBe("function");
    const visual = await import("../skills/agency-delivery/muse-qa-launch/scripts/visual-audit");
    expect(typeof visual.auditMarkupForLayoutBugs).toBe("function");
    expect(typeof visual.scanMarkupTree).toBe("function");
    const vitals = await import("../skills/agency-delivery/muse-qa-launch/scripts/vitals-guard");
    expect(typeof vitals.checkClsDefects).toBe("function");
    expect(typeof vitals.checkInpDefects).toBe("function");
    expect(typeof vitals.checkLcpDefects).toBe("function");
    expect(typeof vitals.checkFontDefects).toBe("function");
    expect(typeof vitals.auditVitals).toBe("function");
    const bundle = await import("../skills/agency-delivery/muse-qa-launch/scripts/acceptance-bundle");
    expect(bundle.STATUSES).toEqual(["PASS", "FAIL", "NOT RUN", "N/A"]);
    expect(bundle.REQUIRED_VIEWS).toEqual(["1440", "390", "320", "768", "1280", "1920"]);
    expect(bundle.SCROLL_VIEWS).toEqual(["1440", "390", "320"]);
    expect(bundle.SCROLL_POSITIONS).toEqual(["top", "middle", "bottom"]);
    expect(bundle.SCROLL_CHECKS).toEqual([
      "keyboard-scroll",
      "scroll-restoration",
      "reduced-motion",
      "content-without-motion",
      "no-scroll-jacking",
    ]);
    expect(bundle.CWV_LIMITS).toEqual({ lcpMs: 2500, inpMs: 200, cls: 0.1 });
    expect(bundle.FINDING_SEVERITIES).toEqual(["HIGH", "MEDIUM", "LOW"]);
    expect(bundle.FINDING_STATUSES).toEqual(["open", "fixed", "verified", "waived"]);
    expect(typeof bundle.checkAcceptanceBundle).toBe("function");
  });

  test("vitals-guard and e2e-runner CLI help contracts stay stable", () => {
    const vitals = spawnSync("bun", [path.join(SCRIPTS_DIR, "vitals-guard.ts"), "--help"], {
      encoding: "utf8",
    });
    expect(vitals.status).toBe(0);
    for (const flag of ["--audit-vitals", "--check-cls", "--check-inp", "--check-lcp", "--check-fonts"]) {
      expect(vitals.stdout).toContain(flag);
    }
    const e2e = spawnSync("bun", [path.join(SCRIPTS_DIR, "e2e-runner.ts"), "--help"], {
      encoding: "utf8",
    });
    expect(e2e.status).toBe(0);
    expect(e2e.stdout).toContain("Playwright Synthetic Journey & Smoke Runner");
    expect(e2e.stdout).toContain("--audit-selectors");
    expect(e2e.stdout).toContain("--scaffold-journey");
    expect(e2e.stdout).toContain("--smoke-check");
  });
});

describe("muse-qa-launch preservation — registry and documentation surface", () => {
  test("registry keeps 46 skills and muse-qa-launch synchronized with SKILL.md frontmatter", () => {
    const skill = readSkill();
    const version = skill.match(/^version: (\d+\.\d+\.\d+)$/m)?.[1];
    expect(version).toBeDefined();
    const listed = getSkills();
    expect(listed).toHaveLength(46);
    const entry = listed.find((item) => item.name === "muse-qa-launch");
    expect(entry).toBeDefined();
    expect(entry?.description).toContain("routed through ten modes");
    expect(entry?.description).toContain("launch acceptance bundle with scroll checkpoints");
    const registry = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "skills.json"), "utf8")) as {
      skills: Array<{ name: string; version: string; description: string }>;
    };
    const registered = registry.skills.find((item) => item.name === "muse-qa-launch");
    expect(registered?.version).toBe(version);
    expect(registered?.description).toBe(frontmatterString(skill, "description"));
    expect(registered?.description.length).toBeLessThanOrEqual(1024);
  });

  test("llms.txt keeps muse-qa-launch discoverable as one skill with ten modes", () => {
    const llms = fs.readFileSync(path.join(REPO_ROOT, "llms.txt"), "utf8");
    expect(llms).toContain("[muse-qa-launch](skills/agency-delivery/muse-qa-launch/SKILL.md)");
    expect(llms).toContain("routed through ten modes");
    expect(llms).toContain("launch acceptance bundle with scroll checkpoints");
  });
});
