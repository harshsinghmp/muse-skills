import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  checkGeneralizationGate,
  checkRecurrenceGate,
  checkTddEngineeringGate,
  checkVerificationGate,
  extractSkill,
  validateSkillName,
} from "../scripts/extract-skill";

describe("Skill Extraction Helper (extract-skill)", () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "muse-skill-extract-test-"));
  });

  afterEach(() => {
    if (fs.existsSync(tmpDir)) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  test("validates skill name format strictly as kebab-case", () => {
    expect(validateSkillName("valid-skill-name")).toBe(true);
    expect(validateSkillName("skill123")).toBe(true);
    expect(validateSkillName("multi-part-skill-name")).toBe(true);

    expect(validateSkillName("InvalidName")).toBe(false);
    expect(validateSkillName("snake_case_skill")).toBe(false);
    expect(validateSkillName("-starting-dash")).toBe(false);
    expect(validateSkillName("ending-dash-")).toBe(false);
    expect(validateSkillName("double--dash")).toBe(false);
  });

  test("Gate 1: Recurrence Gate enforces >= 4 occurrences", () => {
    // Under threshold
    const failRes = checkRecurrenceGate(undefined, 3, false);
    expect(failRes.ok).toBe(false);
    expect(failRes.message).toContain("Pattern recurrence count (3) < 4");

    // Meets threshold
    const passRes = checkRecurrenceGate(undefined, 4, false);
    expect(passRes.ok).toBe(true);

    // Bypasses with force
    const forceRes = checkRecurrenceGate(undefined, 1, true);
    expect(forceRes.ok).toBe(true);

    // Parses from evidence file
    const evidenceFile = path.join(tmpDir, "LEARNINGS.md");
    fs.writeFileSync(
      evidenceFile,
      "- [x] Occurrence 1: Observed in API auth\n- [x] Occurrence 2: Observed in worker\n- [x] Occurrence 3: Observed in cron\n",
    );
    const fileRes = checkRecurrenceGate(evidenceFile, undefined, false);
    expect(fileRes.ok).toBe(true);
  });

  test("Gate 2: Verification Gate enforces tested solutions", () => {
    // Unverified fails
    const failRes = checkVerificationGate(undefined, false, false);
    expect(failRes.ok).toBe(false);
    expect(failRes.message).toContain("Solution is not verified");

    // Explicitly verified succeeds
    const passRes = checkVerificationGate(undefined, true, false);
    expect(passRes.ok).toBe(true);

    // Passing command succeeds (create a passing fixture test)
    const passFixture = path.join(tmpDir, "fixtures", "pass.test.ts");
    fs.mkdirSync(path.join(tmpDir, "fixtures"), { recursive: true });
    fs.writeFileSync(passFixture, "test('ok', () => { expect(true).toBe(true); });\n");
    const cmdPass = checkVerificationGate("bun test", false, false, tmpDir);
    expect(cmdPass.ok).toBe(true);

    // Failing command fails (replace fixture with a failing test)
    fs.writeFileSync(passFixture, "test('fails', () => { expect(true).toBe(false); });\n");
    const cmdFail = checkVerificationGate("bun test", false, false, tmpDir);
    expect(cmdFail.ok).toBe(false);
    expect(cmdFail.message).toContain("Verification command failed");

    // Command injection attempt blocked
    const injectRes = checkVerificationGate("bun test; rm -rf /", false, false, tmpDir);
    expect(injectRes.ok).toBe(false);
    expect(injectRes.message).toContain("matches no allowed test runner");

    // Unknown command blocked
    const unknownRes = checkVerificationGate("evil-cmd --flag", false, false, tmpDir);
    expect(unknownRes.ok).toBe(false);
    expect(unknownRes.message).toContain("matches no allowed test runner");

    // Force bypass
    const forceRes = checkVerificationGate(undefined, false, true);
    expect(forceRes.ok).toBe(true);
  });

  test("Gate 3: Generalization Gate rejects hardcoded user paths and secrets", () => {
    // Hardcoded home path
    const pathFail = checkGeneralizationGate(["Audit user /home/alice/project for leaks"]);
    expect(pathFail.ok).toBe(false);
    expect(pathFail.message).toContain("Hardcoded Linux home directory detected");

    // Hardcoded secret
    const secretFail = checkGeneralizationGate([
      `Connect using key ${["sk", "ant", "api03", "EXAMPLE", "abcdef1234567890"].join("-")}`,
    ]);
    expect(secretFail.ok).toBe(false);
    expect(secretFail.message).toContain("Potential credential/secret detected");

    // Clean inputs pass
    const cleanPass = checkGeneralizationGate(["extract-skill", "Universal pattern extractor for automated workflows"]);
    expect(cleanPass.ok).toBe(true);

    // Force bypass
    const forcePass = checkGeneralizationGate(["/home/user/path"], true);
    expect(forcePass.ok).toBe(true);
  });

  test("Gate 4: TDD Engineering Gate enforces pressure testing and Red-Green-Refactor protocol", () => {
    // Neither scenario nor tdd flag fails
    const failRes = checkTddEngineeringGate(undefined, false, false);
    expect(failRes.ok).toBe(false);
    expect(failRes.message).toContain("TDD skill engineering gate not satisfied");

    // Short scenario fails (< 10 chars)
    const shortRes = checkTddEngineeringGate("too short", false, false);
    expect(shortRes.ok).toBe(false);

    // Valid scenario passes
    const passScenario = checkTddEngineeringGate(
      "Agent bypasses verification when instructed to do a quick fix; test confirms agent halts without test suite",
      false,
      false,
    );
    expect(passScenario.ok).toBe(true);
    expect(passScenario.message).toContain("TDD skill engineering verified with baseline pressure scenario");

    // Explicit tdd flag passes
    const passFlag = checkTddEngineeringGate(undefined, true, false);
    expect(passFlag.ok).toBe(true);

    // Force bypass
    const forcePass = checkTddEngineeringGate(undefined, false, true);
    expect(forcePass.ok).toBe(true);
  });

  test("scaffolds a fully RFC-compliant skill directory structure", () => {
    const destDir = path.join(tmpDir, "auto-test-skill");

    const result = extractSkill({
      name: "auto-test-skill",
      desc: "Deterministic test skill generated by automated extraction helper.",
      occurrences: 4,
      verified: true,
      dest: destDir,
      tags: ["testing", "automation"],
      tools: ["bash", "view_file"],
      cwd: tmpDir,
    });

    expect(result.success).toBe(true);
    expect(fs.existsSync(path.join(destDir, "SKILL.md"))).toBe(true);
    expect(fs.existsSync(path.join(destDir, "README.md"))).toBe(true);
    expect(fs.existsSync(path.join(destDir, "agents", "openai.yaml"))).toBe(true);

    const skillContent = fs.readFileSync(path.join(destDir, "SKILL.md"), "utf8");

    // Check RFC sections
    expect(skillContent).toContain("## When to Use");
    expect(skillContent).toContain("## Quick Reference");
    expect(skillContent).toContain("## Procedure");
    expect(skillContent).toContain("## Pitfalls");
    expect(skillContent).toContain("## Verification");

    // Check frontmatter
    expect(skillContent).toContain("name: auto-test-skill");
    expect(skillContent).toContain("version: 1.0.0");
    expect(skillContent).toContain("license: MIT");
    expect(skillContent).toContain("platforms: [macos, linux, windows]");
    expect(skillContent).toContain("category: core-engine");
    expect(skillContent).toContain("metadata:");
    expect(skillContent).toContain("priority: 20");
    expect(skillContent).toContain("hermes:");
    expect(skillContent).toContain("openclaw:");
    expect(skillContent).toContain("suggested_skills:");
    expect(skillContent).toContain("requires_tools: [bash, view_file]");

    // Check companion yaml
    const yamlContent = fs.readFileSync(path.join(destDir, "agents", "openai.yaml"), "utf8");
    expect(yamlContent).toContain("name: auto-test-skill");
    expect(yamlContent).toContain("tools:");
    expect(yamlContent).toContain("instructions:");
  });

  test("dry-run does not write files to disk", () => {
    const destDir = path.join(tmpDir, "dry-run-skill");

    const result = extractSkill({
      name: "dry-run-skill",
      desc: "Simulated skill extraction.",
      occurrences: 4,
      verified: true,
      dest: destDir,
      dryRun: true,
      cwd: tmpDir,
    });

    expect(result.success).toBe(true);
    expect(fs.existsSync(destDir)).toBe(false);
  });

  test("registers new skill into skills.json, llms.txt, and README.md", () => {
    // Initialize mock registry files
    const skillsJsonPath = path.join(tmpDir, "skills.json");
    const llmsTxtPath = path.join(tmpDir, "llms.txt");
    const readmePath = path.join(tmpDir, "README.md");

    fs.writeFileSync(skillsJsonPath, JSON.stringify({ skills: [] }, null, 2));
    fs.writeFileSync(llmsTxtPath, "# LLMS\n\n## Skills\n");
    fs.writeFileSync(readmePath, "# Catalog\n\n| Skill | Description |\n|:---|:---|\n");

    const result = extractSkill({
      name: "registered-pattern",
      desc: "Skill that gets registered automatically in catalogs.",
      occurrences: 4,
      verified: true,
      dest: path.join(tmpDir, "registered-pattern"),
      register: true,
      cwd: tmpDir,
    });

    expect(result.success).toBe(true);
    expect(result.registered.skillsJson).toBe(true);
    expect(result.registered.llmsTxt).toBe(true);
    expect(result.registered.readme).toBe(true);

    const updatedJson = JSON.parse(fs.readFileSync(skillsJsonPath, "utf8"));
    expect(updatedJson.skills.length).toBe(1);
    expect(updatedJson.skills[0].name).toBe("registered-pattern");

    const updatedLlms = fs.readFileSync(llmsTxtPath, "utf8");
    expect(updatedLlms).toContain("- [registered-pattern]");

    const updatedReadme = fs.readFileSync(readmePath, "utf8");
    expect(updatedReadme).toContain("registered-pattern");
  });
});
