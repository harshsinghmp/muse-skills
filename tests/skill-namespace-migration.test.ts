import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  applyMigration,
  loadManifest,
  type MigrationManifest,
  planMigration,
  type SkillsRegistry,
  transformOpenAiYaml,
  transformSkillMd,
  validateManifest,
} from "../scripts/migrate-skill-names.ts";
import { withTempDir } from "./helpers.ts";

const REPO_ROOT = resolve(__dirname, "..");
const CLI_PATH = join(REPO_ROOT, "scripts/migrate-skill-names.ts");

function readRealRegistry(): SkillsRegistry {
  return JSON.parse(readFileSync(join(REPO_ROOT, "skills.json"), "utf8")) as SkillsRegistry;
}

function restorePreMigrationSkillMd(content: string, oldName: string, newName: string): string {
  const realManifest = loadManifest(join(REPO_ROOT, "skills-migration.json"));
  const reverseEntries = Object.entries(realManifest.renames)
    .map(([oldN, newN]) => [newN, oldN] as const)
    .sort((a, b) => b[0].length - a[0].length);
  let out = content.replace(new RegExp(`^name: ${newName}$`, "m"), `name: ${oldName}`);
  // Remove the appended oldName alias in top-level and metadata aliases
  out = out.replace(new RegExp(`(aliases: \\[.*?),\\s*"${oldName}"\\]`, "g"), "$1]");
  out = out.replace(new RegExp(`^aliases: \\["${oldName}"\\]\\n`, "m"), "");
  out = out.replace(new RegExp(`^ {2}aliases: \\["${oldName}"\\]\\n`, "m"), "");
  for (const [newN, oldN] of reverseEntries) {
    out = out.replaceAll(`"${newN}"`, `"${oldN}"`).replaceAll(newN, oldN);
  }
  return out;
}

function restorePreMigrationOpenAiYaml(content: string, oldName: string, newName: string): string {
  const realManifest = loadManifest(join(REPO_ROOT, "skills-migration.json"));
  const reverseEntries = Object.entries(realManifest.renames)
    .map(([oldN, newN]) => [newN, oldN] as const)
    .sort((a, b) => b[0].length - a[0].length);
  let out = content
    .replace(new RegExp(`^name: ${newName}$`, "m"), `name: ${oldName}`)
    .replace(new RegExp(`^ {2}name: ${newName}$`, "m"), `  name: ${oldName}`)
    .replace(`  path: ${newName}/SKILL.md`, `  path: ${oldName}/SKILL.md`);
  for (const [newN, oldN] of reverseEntries) {
    out = out.replaceAll(newN, oldN);
  }
  return out;
}

function buildMinimalFixture(
  dir: string,
  options: { withGit?: boolean; customBody?: string } = {},
): {
  manifest: MigrationManifest;
} {
  const realRegistry = readRealRegistry();
  const gitSkill = realRegistry.skills.find((s) => s.name === "muse-git");
  const updatedocsSkill = realRegistry.skills.find((s) => s.name === "muse-updatedocs");
  if (!gitSkill || !updatedocsSkill) {
    throw new Error("Expected muse-git and muse-updatedocs in skills.json");
  }

  mkdirSync(join(dir, "skills/core-engine"), { recursive: true });
  cpSync(join(REPO_ROOT, "skills/core-engine/muse-git"), join(dir, "skills/core-engine/git"), { recursive: true });
  cpSync(join(REPO_ROOT, "skills/core-engine/muse-updatedocs"), join(dir, "skills/core-engine/updatedocs"), {
    recursive: true,
  });

  const gitMdPath = join(dir, "skills/core-engine/git/SKILL.md");
  writeFileSync(gitMdPath, restorePreMigrationSkillMd(readFileSync(gitMdPath, "utf8"), "git", "muse-git"), "utf8");
  const gitYamlPath = join(dir, "skills/core-engine/git/agents/openai.yaml");
  writeFileSync(
    gitYamlPath,
    restorePreMigrationOpenAiYaml(readFileSync(gitYamlPath, "utf8"), "git", "muse-git"),
    "utf8",
  );

  const updMdPath = join(dir, "skills/core-engine/updatedocs/SKILL.md");
  writeFileSync(
    updMdPath,
    restorePreMigrationSkillMd(readFileSync(updMdPath, "utf8"), "updatedocs", "muse-updatedocs"),
    "utf8",
  );
  const updYamlPath = join(dir, "skills/core-engine/updatedocs/agents/openai.yaml");
  writeFileSync(
    updYamlPath,
    restorePreMigrationOpenAiYaml(readFileSync(updYamlPath, "utf8"), "updatedocs", "muse-updatedocs"),
    "utf8",
  );

  if (options.customBody) {
    const original = readFileSync(gitMdPath, "utf8");
    const fmEnd = original.indexOf("\n---\n", 4);
    const frontmatter = original.slice(0, fmEnd + 5);
    writeFileSync(gitMdPath, `${frontmatter}${options.customBody}`, "utf8");
  }

  const fixtureRegistry: SkillsRegistry = {
    skills: [
      {
        ...structuredClone(updatedocsSkill),
        name: "updatedocs",
        path: "skills/core-engine/updatedocs/SKILL.md",
        aliases: (updatedocsSkill.aliases ?? []).filter((a) => a !== "updatedocs"),
        suggested_skills: ["git", "code-review"],
      },
      {
        ...structuredClone(gitSkill),
        name: "git",
        path: "skills/core-engine/git/SKILL.md",
        aliases: (gitSkill.aliases ?? []).filter((a) => a !== "git"),
        suggested_skills: ["updatedocs"],
      },
    ],
    selections: {
      minimal: {
        description: "Minimal fixture bundle",
        resolve: "names:updatedocs,git",
      },
    },
  };
  writeFileSync(join(dir, "skills.json"), `${JSON.stringify(fixtureRegistry, null, 2)}\n`, "utf8");

  const manifest: MigrationManifest = {
    version: 1,
    namespace: "muse-",
    unchanged: [],
    renames: {
      updatedocs: "muse-updatedocs",
      git: "muse-git",
    },
  };
  writeFileSync(join(dir, "skills-migration.json"), `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

  if (options.withGit) {
    spawnSync("git", ["init"], { cwd: dir, encoding: "utf8" });
    spawnSync("git", ["config", "user.email", "test@example.com"], { cwd: dir, encoding: "utf8" });
    spawnSync("git", ["config", "user.name", "Test User"], { cwd: dir, encoding: "utf8" });
    spawnSync("git", ["add", "."], { cwd: dir, encoding: "utf8" });
    spawnSync("git", ["commit", "-m", "init fixture"], { cwd: dir, encoding: "utf8" });
  }

  return { manifest };
}

describe("skill namespace migration manifest and tooling", () => {
  test("manifest completeness against skills.json (46 entries, 45 renames, muse-security unchanged)", () => {
    const manifest = loadManifest(join(REPO_ROOT, "skills-migration.json"));
    const registry = readRealRegistry();

    expect(manifest.version).toBe(1);
    expect(manifest.namespace).toBe("muse-");
    expect(manifest.unchanged).toEqual(["muse-security"]);
    expect(Object.keys(manifest.renames)).toHaveLength(45);
    expect(manifest.unchanged.length + Object.keys(manifest.renames).length).toBe(46);
    expect(registry.skills).toHaveLength(46);

    for (const [oldName, newName] of Object.entries(manifest.renames)) {
      expect(newName).toBe(`muse-${oldName}`);
    }

    const newToOld = new Map(Object.entries(manifest.renames).map(([oldN, newN]) => [newN, oldN]));
    const preMigrationRegistry: SkillsRegistry = {
      ...registry,
      skills: registry.skills.map((s) => {
        const oldN = newToOld.get(s.name);
        if (!oldN) return s;
        return {
          ...s,
          name: oldN,
          aliases: (s.aliases ?? []).filter((a) => a !== oldN),
        };
      }),
    };

    const result = validateManifest(manifest, preMigrationRegistry);
    expect(result).toEqual({ valid: true, errors: [] });

    const realPlan = planMigration(REPO_ROOT, manifest);
    expect(realPlan.hasDrift).toBe(false);
  });

  test("name validity, uniqueness, and collision checks", () => {
    const baseRegistry: SkillsRegistry = {
      skills: [
        { name: "git", path: "skills/core-engine/git/SKILL.md", aliases: ["git-flow"] },
        { name: "updatedocs", path: "skills/core-engine/updatedocs/SKILL.md", aliases: ["docs-sync"] },
        { name: "muse-security", path: "skills/quality-review/muse-security/SKILL.md", aliases: ["security"] },
      ],
    };

    const invalidCharManifest: MigrationManifest = {
      version: 1,
      namespace: "muse-",
      unchanged: ["muse-security"],
      renames: {
        git: "muse_git",
        updatedocs: "muse-updatedocs",
      },
    };
    const invalidCharResult = validateManifest(invalidCharManifest, baseRegistry);
    expect(invalidCharResult.valid).toBe(false);
    expect(invalidCharResult.errors.some((e) => e.includes("muse_git"))).toBe(true);

    const tooLongName = `muse-${"a".repeat(60)}`;
    const tooLongManifest: MigrationManifest = {
      version: 1,
      namespace: "muse-",
      unchanged: ["muse-security"],
      renames: {
        git: tooLongName,
        updatedocs: "muse-updatedocs",
      },
    };
    const tooLongResult = validateManifest(tooLongManifest, baseRegistry);
    expect(tooLongResult.valid).toBe(false);
    expect(tooLongResult.errors.some((e) => e.includes("exceeds 64"))).toBe(true);

    const duplicateTargetManifest: MigrationManifest = {
      version: 1,
      namespace: "muse-",
      unchanged: ["muse-security"],
      renames: {
        git: "muse-shared",
        updatedocs: "muse-shared",
      },
    };
    const dupResult = validateManifest(duplicateTargetManifest, baseRegistry);
    expect(dupResult.valid).toBe(false);
    expect(dupResult.errors.some((e) => e.includes("Duplicate target name"))).toBe(true);

    const unchangedCollisionManifest: MigrationManifest = {
      version: 1,
      namespace: "muse-",
      unchanged: ["muse-security"],
      renames: {
        git: "muse-security",
        updatedocs: "muse-updatedocs",
      },
    };
    const unchangedCollisionResult = validateManifest(unchangedCollisionManifest, baseRegistry);
    expect(unchangedCollisionResult.valid).toBe(false);
    expect(unchangedCollisionResult.errors.some((e) => e.includes("collides with unchanged skill"))).toBe(true);

    const aliasCollisionRegistry: SkillsRegistry = {
      skills: [
        { name: "git", path: "skills/core-engine/git/SKILL.md", aliases: ["git-flow"] },
        { name: "updatedocs", path: "skills/core-engine/updatedocs/SKILL.md", aliases: ["muse-git"] },
        { name: "muse-security", path: "skills/quality-review/muse-security/SKILL.md", aliases: ["security"] },
      ],
    };
    const validStyleManifest: MigrationManifest = {
      version: 1,
      namespace: "muse-",
      unchanged: ["muse-security"],
      renames: {
        git: "muse-git",
        updatedocs: "muse-updatedocs",
      },
    };
    const aliasCollisionResult = validateManifest(validStyleManifest, aliasCollisionRegistry);
    expect(aliasCollisionResult.valid).toBe(false);
    expect(aliasCollisionResult.errors.some((e) => e.includes("collides with existing skills.json alias"))).toBe(true);

    const missingSkillManifest: MigrationManifest = {
      version: 1,
      namespace: "muse-",
      unchanged: ["muse-security"],
      renames: {
        git: "muse-git",
      },
    };
    const missingResult = validateManifest(missingSkillManifest, baseRegistry);
    expect(missingResult.valid).toBe(false);
    expect(missingResult.errors.some((e) => e.includes('Skill "updatedocs"'))).toBe(true);
  });

  test("dry-run plan on a minimal temp fixture produces expected moves without mutating disk", () => {
    withTempDir((dir) => {
      const { manifest } = buildMinimalFixture(dir);

      const plan = planMigration(dir, manifest);
      expect(plan.hasDrift).toBe(true);
      expect(plan.moves).toEqual([
        {
          oldName: "git",
          newName: "muse-git",
          fromDir: "skills/core-engine/git",
          toDir: "skills/core-engine/muse-git",
        },
        {
          oldName: "updatedocs",
          newName: "muse-updatedocs",
          fromDir: "skills/core-engine/updatedocs",
          toDir: "skills/core-engine/muse-updatedocs",
        },
      ]);
      expect(plan.updates.map((u) => u.file)).toEqual([
        "skills.json",
        "skills/core-engine/muse-git/SKILL.md",
        "skills/core-engine/muse-git/agents/openai.yaml",
        "skills/core-engine/muse-updatedocs/SKILL.md",
        "skills/core-engine/muse-updatedocs/agents/openai.yaml",
      ]);

      const cliCheck = spawnSync("bun", [CLI_PATH, "--check", "--root", dir], { encoding: "utf8" });
      expect(cliCheck.status).toBe(1);
      expect(cliCheck.stdout).toContain("MOVE skills/core-engine/git -> skills/core-engine/muse-git");
      expect(cliCheck.stdout).toContain("MOVE skills/core-engine/updatedocs -> skills/core-engine/muse-updatedocs");
      expect(existsSync(join(dir, "skills/core-engine/git"))).toBe(true);
      expect(existsSync(join(dir, "skills/core-engine/muse-git"))).toBe(false);
    }, "muse-migration-dryrun-");
  });

  test("--write on a git-backed fixture applies identifier changes and subsequent --check exits 0 (idempotence)", () => {
    withTempDir((dir) => {
      buildMinimalFixture(dir, { withGit: true });

      const writeRes = spawnSync("bun", [CLI_PATH, "--write", "--root", dir], { encoding: "utf8" });
      expect(writeRes.status).toBe(0);
      expect(writeRes.stdout).toContain("APPLIED: 2 directory move(s), 5 file update(s)");

      expect(existsSync(join(dir, "skills/core-engine/git"))).toBe(false);
      expect(existsSync(join(dir, "skills/core-engine/muse-git"))).toBe(true);
      expect(existsSync(join(dir, "skills/core-engine/updatedocs"))).toBe(false);
      expect(existsSync(join(dir, "skills/core-engine/muse-updatedocs"))).toBe(true);

      const updatedGitMd = readFileSync(join(dir, "skills/core-engine/muse-git/SKILL.md"), "utf8");
      expect(updatedGitMd).toMatch(/^name: muse-git$/m);
      expect(updatedGitMd).toMatch(
        /^aliases: \["git-flow","git-lifecycle","github-workflow","git-workflow","github-release","git"\]$/m,
      );
      expect(updatedGitMd).toMatch(
        /^ {2}aliases: \["git-flow","git-lifecycle","github-workflow","git-workflow","github-release","git"\]$/m,
      );
      expect(updatedGitMd).toMatch(
        /^ {2}suggested_skills: \["code-review","muse-updatedocs","updateagents","gauntlet-loop"\]$/m,
      );

      const updatedGitYaml = readFileSync(join(dir, "skills/core-engine/muse-git/agents/openai.yaml"), "utf8");
      expect(updatedGitYaml).toMatch(/^name: muse-git$/m);
      expect(updatedGitYaml).toContain("name: bash");
      expect(updatedGitYaml).toContain(
        "Cooperate with suggested skills: code-review, muse-updatedocs, updateagents, gauntlet-loop.",
      );

      const updatedReg = JSON.parse(readFileSync(join(dir, "skills.json"), "utf8")) as SkillsRegistry;
      const movedUpdatedocs = updatedReg.skills.find((s) => s.name === "muse-updatedocs");
      const movedGit = updatedReg.skills.find((s) => s.name === "muse-git");
      expect(movedUpdatedocs?.path).toBe("skills/core-engine/muse-updatedocs/SKILL.md");
      expect(movedUpdatedocs?.aliases?.[0]).toBe("updatedocs");
      expect(movedUpdatedocs?.suggested_skills).toEqual(["muse-git", "code-review"]);
      expect(movedGit?.path).toBe("skills/core-engine/muse-git/SKILL.md");
      expect(movedGit?.aliases?.[0]).toBe("git");
      expect(movedGit?.suggested_skills).toEqual(["muse-updatedocs"]);
      expect(updatedReg.selections?.minimal?.resolve).toBe("names:muse-updatedocs,muse-git");

      const checkAfterRes = spawnSync("bun", [CLI_PATH, "--check", "--root", dir], { encoding: "utf8" });
      expect(checkAfterRes.status).toBe(0);
      expect(checkAfterRes.stdout).toContain("OK: 0 directory moves, 0 file updates");

      const secondWriteRes = applyMigration(dir);
      expect(secondWriteRes.applied).toBe(false);
      expect(secondWriteRes.movedDirs).toBe(0);
      expect(secondWriteRes.updatedFiles).toBe(0);
    }, "muse-migration-write-");
  });

  test("no prose is rewritten outside identifier contexts", () => {
    const bodyProse = [
      "",
      "# git — Autonomous Release Engine",
      "",
      "Run git status and git diff before invoking updatedocs on this repository.",
      "Do not rewrite `git` in prose sentences or code examples like `git checkout -b feat/x`.",
      "",
    ].join("\n");

    withTempDir((dir) => {
      buildMinimalFixture(dir, { customBody: bodyProse });

      const beforeYaml = readFileSync(join(dir, "skills/core-engine/git/agents/openai.yaml"), "utf8");
      const beforeDescription = readFileSync(join(dir, "skills/core-engine/git/SKILL.md"), "utf8").match(
        /^description: .*$/m,
      )?.[0];

      const result = applyMigration(dir);
      expect(result.applied).toBe(true);

      const afterMd = readFileSync(join(dir, "skills/core-engine/muse-git/SKILL.md"), "utf8");
      const fmEnd = afterMd.indexOf("\n---\n", 4);
      const afterBody = afterMd.slice(fmEnd + 5);
      const afterDescription = afterMd.match(/^description: .*$/m)?.[0];
      expect(afterBody).toBe(bodyProse);
      expect(afterDescription).toBe(beforeDescription);

      const afterYaml = readFileSync(join(dir, "skills/core-engine/muse-git/agents/openai.yaml"), "utf8");
      const normalizedYaml = afterYaml
        .replace(/^name: muse-git$/m, "name: git")
        .replace(
          "Cooperate with suggested skills: code-review, muse-updatedocs, updateagents, gauntlet-loop.",
          "Cooperate with suggested skills: code-review, updatedocs, updateagents, gauntlet-loop.",
        );
      expect(normalizedYaml).toBe(beforeYaml);
    }, "muse-migration-prose-");
  });

  test("transformOpenAiYaml updates nested skill.name and skill.path without touching agent.name or tool names", () => {
    const manifest: MigrationManifest = {
      version: 1,
      namespace: "muse-",
      unchanged: [],
      renames: {
        database: "muse-database",
      },
    };
    const databaseYaml = restorePreMigrationOpenAiYaml(
      readFileSync(join(REPO_ROOT, "skills/agency-delivery/muse-database/agents/openai.yaml"), "utf8"),
      "database",
      "muse-database",
    );
    const { nextContent, changes } = transformOpenAiYaml(databaseYaml, "database", "muse-database", manifest);
    expect(changes).toEqual([
      "openai.yaml skill.name: database -> muse-database",
      "openai.yaml skill.path: database/SKILL.md -> muse-database/SKILL.md",
    ]);
    expect(nextContent).toContain("skill:\n  name: muse-database\n");
    expect(nextContent).toContain("  agent:\n    name: database-agent\n");
    expect(nextContent).toContain("  path: muse-database/SKILL.md\n");
    expect(nextContent).toContain("      - bash\n");

    const idempotent = transformOpenAiYaml(nextContent, "database", "muse-database", manifest);
    expect(idempotent.changes).toEqual([]);
    expect(idempotent.nextContent).toBe(nextContent);
  });

  test("transformOpenAiYaml rewrites Cooperate with suggested skills across single and wrapped lines", () => {
    const manifest: MigrationManifest = {
      version: 1,
      namespace: "muse-",
      unchanged: [],
      renames: {
        audit: "muse-audit",
        updatedocs: "muse-updatedocs",
        updateagents: "muse-updateagents",
        "dead-letter": "muse-dead-letter",
        "periodic-retreat": "muse-periodic-retreat",
        design: "muse-design",
        "code-review": "muse-code-review",
      },
    };

    const auditYaml = restorePreMigrationOpenAiYaml(
      readFileSync(join(REPO_ROOT, "skills/quality-review/muse-audit/agents/openai.yaml"), "utf8"),
      "audit",
      "muse-audit",
    );
    const auditRes = transformOpenAiYaml(auditYaml, "audit", "muse-audit", manifest);
    expect(auditRes.nextContent).toMatch(/^name: muse-audit$/m);
    expect(auditRes.nextContent).toContain("      name: bash\n");
    expect(auditRes.nextContent).toContain("      name: view_file\n");
    expect(auditRes.nextContent).toContain(
      [
        "permission. Cooperate with",
        "  suggested skills: muse-updatedocs, muse-updateagents, evidence-ledger, muse-dead-letter, coach,",
        "  muse-periodic-retreat. Always enforce verification before completing any task.",
      ].join("\n"),
    );
    expect(transformOpenAiYaml(auditRes.nextContent, "audit", "muse-audit", manifest).changes).toEqual([]);

    const animateYaml = restorePreMigrationOpenAiYaml(
      readFileSync(join(REPO_ROOT, "skills/design-interface/muse-animate/agents/openai.yaml"), "utf8"),
      "animate",
      "muse-animate",
    );
    const animateRes = transformOpenAiYaml(animateYaml, "animate", "muse-animate", {
      ...manifest,
      renames: { ...manifest.renames, animate: "muse-animate" },
    });
    expect(animateRes.nextContent).toContain(
      "Three.js). Cooperate with\n  suggested skills: refactor-ui, muse-design, muse-code-review, gauntlet-loop. Always enforce",
    );

    const telegramYaml = restorePreMigrationOpenAiYaml(
      readFileSync(join(REPO_ROOT, "skills/agency-delivery/muse-telegram/agents/openai.yaml"), "utf8"),
      "telegram",
      "muse-telegram",
    );
    const telegramRes = transformOpenAiYaml(telegramYaml, "telegram", "muse-telegram", {
      version: 1,
      namespace: "muse-",
      unchanged: [],
      renames: {
        telegram: "muse-telegram",
        automation: "muse-automation",
        "coupling-router": "muse-coupling-router",
      },
    });
    expect(telegramRes.nextContent).toContain("skill:\n  name: muse-telegram\n");
    expect(telegramRes.nextContent).toContain("  path: muse-telegram/SKILL.md\n");
    expect(telegramRes.nextContent).toContain("    name: telegram-agent\n");
    expect(telegramRes.nextContent).toContain(
      '    suggested_skills: ["muse-automation", "muse-coupling-router", "sentry", "user-onboarding"]',
    );
  });

  test("transformSkillMd updates top-level and metadata aliases (inline and block) and nested suggested_skills/related_skills without touching other fields", () => {
    const manifest: MigrationManifest = {
      version: 1,
      namespace: "muse-",
      unchanged: ["muse-security"],
      renames: {
        demo: "muse-demo",
        git: "muse-git",
        webdev: "muse-webdev",
        automation: "muse-automation",
      },
    };

    const inlineSample = [
      "---",
      "name: demo",
      'aliases: ["d", "legacy-d"]',
      'description: "Use demo to run git and webdev workflows."',
      "tags: [demo, git, webdev]",
      "requires_tools: [bash, demo]",
      "primary_triggers: [demo, git]",
      "compatibility: [hermes, openclaw, demo]",
      "tools: [bash, git]",
      "metadata:",
      "  category: core-engine",
      '  aliases: ["d"]',
      '  suggested_skills: ["demo", "git", "external-skill"]',
      "  hermes:",
      "    tags: [git, webdev]",
      "    related_skills: [git, external-skill, automation]",
      '    suggested_skills: ["webdev", "unknown-skill"]',
      "    requires_tools: [bash, git]",
      "  openclaw:",
      "    suggested_skills: [demo, webdev, external-skill]",
      "    primary_triggers: [git, webdev]",
      "    requires_tools: [bash]",
      "---",
      "",
      "# demo",
      "",
      "Mention demo, git, and suggested_skills: [git] in prose.",
      "",
    ].join("\n");

    const first = transformSkillMd(inlineSample, "demo", "muse-demo", manifest);
    expect(first.nextContent).toContain("\nname: muse-demo\n");
    expect(first.nextContent).toContain('\naliases: ["d", "legacy-d", "demo"]\n');
    expect(first.nextContent).toContain('\n  aliases: ["d","demo"]\n');
    expect(first.nextContent).toContain('\n  suggested_skills: ["muse-demo", "muse-git", "external-skill"]\n');
    expect(first.nextContent).toContain("\n    related_skills: [muse-git, external-skill, muse-automation]\n");
    expect(first.nextContent).toContain('\n    suggested_skills: ["muse-webdev", "unknown-skill"]\n');
    expect(first.nextContent).toContain("\n    suggested_skills: [muse-demo, muse-webdev, external-skill]\n");
    // Unchanged fields & body prose:
    expect(first.nextContent).toContain('\ndescription: "Use demo to run git and webdev workflows."\n');
    expect(first.nextContent).toContain("\ntags: [demo, git, webdev]\n");
    expect(first.nextContent).toContain("\nrequires_tools: [bash, demo]\n");
    expect(first.nextContent).toContain("\nprimary_triggers: [demo, git]\n");
    expect(first.nextContent).toContain("\ncompatibility: [hermes, openclaw, demo]\n");
    expect(first.nextContent).toContain("\ntools: [bash, git]\n");
    expect(first.nextContent).toContain("\n    tags: [git, webdev]\n");
    expect(first.nextContent).toContain("\n    requires_tools: [bash, git]\n");
    expect(first.nextContent).toContain("\n    primary_triggers: [git, webdev]\n");
    expect(first.nextContent).toContain("\n    requires_tools: [bash]\n");
    expect(first.nextContent).toContain("\nMention demo, git, and suggested_skills: [git] in prose.\n");

    const second = transformSkillMd(first.nextContent, "demo", "muse-demo", manifest);
    expect(second.changes).toEqual([]);
    expect(second.nextContent).toBe(first.nextContent);

    const blockSample = [
      "---",
      "name: demo",
      "aliases:",
      "  - d",
      "metadata:",
      "  aliases:",
      '    - "d"',
      "  suggested_skills:",
      "    - git",
      "    - external-skill",
      "  hermes:",
      "    related_skills:",
      '      - "webdev"',
      '      - "unchanged-ref"',
      "    suggested_skills:",
      "      - automation",
      "    tags:",
      "      - git",
      "  openclaw:",
      "    suggested_skills:",
      "      - demo",
      "      - external-skill",
      "---",
      "",
      "Body stays untouched.",
      "",
    ].join("\n");

    const blockFirst = transformSkillMd(blockSample, "demo", "muse-demo", manifest);
    expect(blockFirst.nextContent).toContain("\nname: muse-demo\n");
    expect(blockFirst.nextContent).toContain("\naliases:\n  - d\n  - demo\n");
    expect(blockFirst.nextContent).toContain('\n  aliases:\n    - "d"\n    - "demo"\n');
    expect(blockFirst.nextContent).toContain("\n  suggested_skills:\n    - muse-git\n    - external-skill\n");
    expect(blockFirst.nextContent).toContain('\n    related_skills:\n      - "muse-webdev"\n      - "unchanged-ref"\n');
    expect(blockFirst.nextContent).toContain("\n    suggested_skills:\n      - muse-automation\n");
    expect(blockFirst.nextContent).toContain("\n    tags:\n      - git\n");
    expect(blockFirst.nextContent).toContain("\n    suggested_skills:\n      - muse-demo\n      - external-skill\n");

    const blockSecond = transformSkillMd(blockFirst.nextContent, "demo", "muse-demo", manifest);
    expect(blockSecond.changes).toEqual([]);
    expect(blockSecond.nextContent).toBe(blockFirst.nextContent);
  });

  test("unchanged skill updates structured cross-references without directory move or self-alias", () => {
    withTempDir((dir) => {
      const realRegistry = readRealRegistry();
      const secSkill = realRegistry.skills.find((s) => s.name === "muse-security");
      const devopsSkill = realRegistry.skills.find((s) => s.name === "muse-devops");
      if (!secSkill || !devopsSkill) throw new Error("Missing muse-security or muse-devops in skills.json");

      mkdirSync(join(dir, "skills/quality-review"), { recursive: true });
      mkdirSync(join(dir, "skills/agency-delivery"), { recursive: true });
      cpSync(join(REPO_ROOT, "skills/quality-review/muse-security"), join(dir, "skills/quality-review/muse-security"), {
        recursive: true,
      });
      cpSync(join(REPO_ROOT, "skills/agency-delivery/muse-devops"), join(dir, "skills/agency-delivery/devops"), {
        recursive: true,
      });

      const secMdPath = join(dir, "skills/quality-review/muse-security/SKILL.md");
      writeFileSync(
        secMdPath,
        restorePreMigrationSkillMd(readFileSync(secMdPath, "utf8"), "muse-security", "muse-security"),
        "utf8",
      );
      const secYamlPath = join(dir, "skills/quality-review/muse-security/agents/openai.yaml");
      writeFileSync(
        secYamlPath,
        restorePreMigrationOpenAiYaml(readFileSync(secYamlPath, "utf8"), "muse-security", "muse-security"),
        "utf8",
      );
      const devopsMdPath = join(dir, "skills/agency-delivery/devops/SKILL.md");
      writeFileSync(
        devopsMdPath,
        restorePreMigrationSkillMd(readFileSync(devopsMdPath, "utf8"), "devops", "muse-devops"),
        "utf8",
      );
      const devopsYamlPath = join(dir, "skills/agency-delivery/devops/agents/openai.yaml");
      writeFileSync(
        devopsYamlPath,
        restorePreMigrationOpenAiYaml(readFileSync(devopsYamlPath, "utf8"), "devops", "muse-devops"),
        "utf8",
      );

      const fixtureRegistry: SkillsRegistry = {
        skills: [
          structuredClone(secSkill),
          {
            ...structuredClone(devopsSkill),
            name: "devops",
            path: "skills/agency-delivery/devops/SKILL.md",
            aliases: (devopsSkill.aliases ?? []).filter((a) => a !== "devops"),
          },
        ],
      };
      writeFileSync(join(dir, "skills.json"), `${JSON.stringify(fixtureRegistry, null, 2)}\n`, "utf8");

      const manifest: MigrationManifest = {
        version: 1,
        namespace: "muse-",
        unchanged: ["muse-security"],
        renames: { devops: "muse-devops" },
      };
      writeFileSync(join(dir, "skills-migration.json"), `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

      const res = applyMigration(dir, manifest);
      expect(res.applied).toBe(true);
      expect(res.movedDirs).toBe(1);

      const secMd = readFileSync(join(dir, "skills/quality-review/muse-security/SKILL.md"), "utf8");
      expect(secMd).toMatch(/^name: muse-security$/m);
      expect(secMd).not.toContain('"muse-security"');
      expect(secMd).toContain(
        '  suggested_skills: ["code-review", "muse-devops", "webdev", "incident-response", "evidence-ledger"]',
      );
      expect(secMd).toContain(
        '    related_skills: ["code-review", "muse-devops", "webdev", "incident-response", "evidence-ledger"]',
      );

      const secYaml = readFileSync(join(dir, "skills/quality-review/muse-security/agents/openai.yaml"), "utf8");
      expect(secYaml).toContain(
        "Cooperate with suggested skills: code-review, muse-devops, webdev, incident-response, evidence-ledger.",
      );

      const second = applyMigration(dir, manifest);
      expect(second.applied).toBe(false);
    }, "muse-migration-unchanged-");
  });
});
