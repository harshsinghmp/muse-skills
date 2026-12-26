import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { getSkills } from "../scripts/export-commands";

const REPO_ROOT = path.resolve(import.meta.dir, "..");
const NEW_PROJECT = path.join(REPO_ROOT, "skills/core-engine/muse-new-project/scripts/new-project.ts");
const CONTRACT_VALIDATOR = path.join(REPO_ROOT, "skills/agency-delivery/muse-design/scripts/design-contract.ts");
const STARTER_CONTRACT = path.join(REPO_ROOT, "skills/agency-delivery/muse-design/templates/design-contract.json");
const NEW_PROJECT_DIR = path.join(REPO_ROOT, "skills/core-engine/muse-new-project");
const UPSTREAM_BRAND_DIR = path.join(REPO_ROOT, "skills/core-engine/muse-updateagents/templates/.agents/brand");

function baseArgs(target: string, extra: string[] = []): string[] {
  return [
    NEW_PROJECT,
    target,
    "--agent-name",
    "Test Agent",
    "--non-interactive",
    "--name=Seed Demo",
    "--intent=app",
    "--type=none",
    "--palette=emerald",
    ...extra,
  ];
}

function scaffold(extra: string[] = [], target?: string) {
  const dir = target ?? fs.mkdtempSync(path.join(os.tmpdir(), "new-project-design-contract-"));
  const res = spawnSync("bun", baseArgs(dir, extra), { encoding: "utf8", cwd: REPO_ROOT });
  return { dir, res, contractPath: path.join(dir, ".agents/brand/design-contract.json") };
}

function cleanup(dir: string) {
  fs.rmSync(dir, { recursive: true, force: true });
}

describe("muse-new-project design-contract seed", () => {
  test("creates .agents/brand/design-contract.json from the muse-design starter and passes validation", () => {
    const { dir, res, contractPath } = scaffold();
    try {
      expect(res.status, res.stderr).toBe(0);
      expect(res.stdout).toContain("Provisioned: `./.agents/brand/design-contract.json` starter contract");
      expect(fs.existsSync(contractPath)).toBe(true);

      const template = JSON.parse(fs.readFileSync(STARTER_CONTRACT, "utf8"));
      const seeded = JSON.parse(fs.readFileSync(contractPath, "utf8"));

      expect(seeded.schema).toBe("muse-design-contract/1");
      expect(seeded.name).toBe("Seed Demo Design Contract");
      expect(seeded.updated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(seeded.version).toBe(template.version);
      expect(seeded.rationale).toBe(template.rationale);
      expect(seeded.sections).toEqual(template.sections);
      expect(seeded.tokens).toEqual(template.tokens);
      expect(seeded.contrastPairs).toEqual(template.contrastPairs);
      expect(seeded.components).toEqual(template.components);
      expect(seeded.tokens.color.primary.$value).toBe("#1D4ED8");

      const validate = spawnSync("bun", [CONTRACT_VALIDATOR, "validate", contractPath], {
        encoding: "utf8",
        cwd: REPO_ROOT,
      });
      expect(validate.status, validate.stderr).toBe(0);
      expect(validate.stdout).toContain("Design contract: PASS");
      expect(validate.stdout).toContain("[PASS] button text on primary");

      const diff = spawnSync("bun", [CONTRACT_VALIDATOR, "diff", STARTER_CONTRACT, contractPath], {
        encoding: "utf8",
        cwd: REPO_ROOT,
      });
      expect(diff.status, diff.stderr).toBe(0);
      expect(diff.stdout).toContain("Design contract diff: PASS (no regressions)");

      const current = fs.readFileSync(path.join(dir, ".agents/context/current.md"), "utf8");
      expect(current).toContain("Starter design contract provisioned at `./.agents/brand/design-contract.json`");
      expect(current).toContain("validate before styling");
    } finally {
      cleanup(dir);
    }
  });

  test("writes nothing under --dry-run", () => {
    const dir = path.join(os.tmpdir(), `new-project-design-contract-dry-${Date.now()}`);
    const { res, contractPath } = scaffold(["--dry-run"], dir);
    try {
      expect(res.status, res.stderr).toBe(0);
      expect(fs.existsSync(dir)).toBe(false);
      expect(fs.existsSync(contractPath)).toBe(false);
    } finally {
      cleanup(dir);
    }
  });

  test("preserves local contract edits on re-run and resets only with --force", () => {
    const { dir, res, contractPath } = scaffold();
    try {
      expect(res.status, res.stderr).toBe(0);
      const edited = JSON.parse(fs.readFileSync(contractPath, "utf8"));
      edited.name = "Client Edited Contract";
      edited.version = "2.0.0";
      fs.writeFileSync(contractPath, `${JSON.stringify(edited, null, 2)}\n`, "utf8");

      const rerun = scaffold([], dir);
      expect(rerun.res.status, rerun.res.stderr).toBe(0);
      const afterRerun = JSON.parse(fs.readFileSync(contractPath, "utf8"));
      expect(afterRerun.name).toBe("Client Edited Contract");
      expect(afterRerun.version).toBe("2.0.0");
      expect(rerun.res.stdout).not.toContain("design-contract.json` starter contract");

      const forced = scaffold(["--force"], dir);
      expect(forced.res.status, forced.res.stderr).toBe(0);
      const afterForce = JSON.parse(fs.readFileSync(contractPath, "utf8"));
      expect(afterForce.name).toBe("Seed Demo Design Contract");
      expect(afterForce.version).toBe("1.0.0");
      expect(forced.res.stdout).toContain("design-contract.json` starter contract");
    } finally {
      cleanup(dir);
    }
  });

  test("keeps upstream brand templates untouched — seeding lives in the project engine only", () => {
    expect(fs.existsSync(path.join(UPSTREAM_BRAND_DIR, "design-contract.json"))).toBe(false);
    const files = fs.readdirSync(UPSTREAM_BRAND_DIR);
    expect(files).not.toContain("design-contract.json");
    expect(files).toContain("CONTENT_MAP.md");
    expect(files).toContain("tokens");

    const source = fs.readFileSync(NEW_PROJECT, "utf8");
    expect(source).toContain("Seed Design Contract from muse-design starter");
    expect(source).toContain("skills/agency-delivery/muse-design/templates/design-contract.json");
    expect(source).toContain('designContractDest = join(brandDest, "design-contract.json")');
    expect(source).toContain("starter.name = `${projectName} Design Contract`");
    expect(source).toContain("!existsSync(designContractDest) || isForce");
    expect(source).toContain("if (!isDryRun)");
  });
});

describe("muse-new-project design-contract seed — docs and wiring", () => {
  test("SKILL, README, CHANGELOG, and llms.txt advertise the seed at 3.1.0", () => {
    const skill = fs.readFileSync(path.join(NEW_PROJECT_DIR, "SKILL.md"), "utf8");
    const readme = fs.readFileSync(path.join(NEW_PROJECT_DIR, "README.md"), "utf8");
    const changelog = fs.readFileSync(path.join(REPO_ROOT, "CHANGELOG.md"), "utf8");
    const llms = fs.readFileSync(path.join(REPO_ROOT, "llms.txt"), "utf8");

    expect(skill).toContain("version: 3.1.0");
    expect(skill).toContain("design-contract]");
    expect(skill).toContain('"seed design contract"');
    expect(skill).toContain(".agents/brand/design-contract.json");
    expect(skill).toContain("muse-design/templates/design-contract.json");
    expect(skill).toContain("upstream brand templates stay untouched");
    expect(skill).toContain("`--force`");

    expect(readme).toContain("## 🎨 Seeded Design Contract");
    expect(readme).toContain("design-contract.json");
    expect(readme).toContain("design-contract.ts validate");
    expect(readme).toContain("Upstream `muse-updateagents/templates/.agents/brand/` stays untouched");

    expect(changelog).toContain("Design-contract seed for new projects");
    expect(changelog).toContain("bumped `muse-new-project` to 3.1.0");
    expect(llms).toContain("Design-contract seed for `muse-new-project`");
    expect(llms).toContain("upstream templates untouched");

    const description = skill.match(/^description: "(.*)"$/m)?.[1] ?? "";
    const registered = getSkills().find((entry) => entry.name === "muse-new-project");
    expect(registered).toBeDefined();
    expect(registered?.description).toBe(description);
    expect(description.length).toBeLessThanOrEqual(1024);
    expect(getSkills()).toHaveLength(46);
  });
});
