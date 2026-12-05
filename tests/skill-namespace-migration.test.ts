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

function buildMinimalFixture(
  dir: string,
  options: { withGit?: boolean; customBody?: string } = {},
): {
  manifest: MigrationManifest;
} {
  const realRegistry = readRealRegistry();
  const gitSkill = realRegistry.skills.find((s) => s.name === "git");
  const updatedocsSkill = realRegistry.skills.find((s) => s.name === "updatedocs");
  if (!gitSkill || !updatedocsSkill) {
    throw new Error("Expected git and updatedocs in skills.json");
  }

  mkdirSync(join(dir, "skills/core-engine"), { recursive: true });
  cpSync(join(REPO_ROOT, "skills/core-engine/git"), join(dir, "skills/core-engine/git"), { recursive: true });
  cpSync(join(REPO_ROOT, "skills/core-engine/updatedocs"), join(dir, "skills/core-engine/updatedocs"), {
    recursive: true,
  });

  if (options.customBody) {
    const gitMdPath = join(dir, "skills/core-engine/git/SKILL.md");
    const original = readFileSync(gitMdPath, "utf8");
    const fmEnd = original.indexOf("\n---\n", 4);
    const frontmatter = original.slice(0, fmEnd + 5);
    writeFileSync(gitMdPath, `${frontmatter}${options.customBody}`, "utf8");
  }

  const fixtureRegistry: SkillsRegistry = {
    skills: [
      {
        ...structuredClone(updatedocsSkill),
        suggested_skills: ["git", "code-review"],
      },
      {
        ...structuredClone(gitSkill),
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

    const result = validateManifest(manifest, registry);
    expect(result).toEqual({ valid: true, errors: [] });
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
        /^ {2}aliases: \["git-flow","git-lifecycle","github-workflow","git-workflow","github-release","git"\]$/m,
      );

      const updatedGitYaml = readFileSync(join(dir, "skills/core-engine/muse-git/agents/openai.yaml"), "utf8");
      expect(updatedGitYaml).toMatch(/^name: muse-git$/m);
      expect(updatedGitYaml).toContain("name: bash");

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
      expect(afterYaml.replace(/^name: muse-git$/m, "name: git")).toBe(beforeYaml);
    }, "muse-migration-prose-");
  });

  test("transformOpenAiYaml updates nested skill.name without touching agent.name or tool names", () => {
    const databaseYaml = readFileSync(join(REPO_ROOT, "skills/agency-delivery/database/agents/openai.yaml"), "utf8");
    const { nextContent, changes } = transformOpenAiYaml(databaseYaml, "database", "muse-database");
    expect(changes).toEqual(["openai.yaml skill.name: database -> muse-database"]);
    expect(nextContent).toContain("skill:\n  name: muse-database\n");
    expect(nextContent).toContain("  agent:\n    name: database-agent\n");
    expect(nextContent).toContain("path: database/SKILL.md");

    const idempotent = transformOpenAiYaml(nextContent, "database", "muse-database");
    expect(idempotent.changes).toEqual([]);
    expect(idempotent.nextContent).toBe(nextContent);
  });

  test("transformSkillMd only modifies top-level name and metadata.aliases idempotently", () => {
    const sample = [
      "---",
      "name: demo",
      'aliases: ["d"]',
      'description: "Use demo to run demo workflows."',
      "metadata:",
      "  category: core-engine",
      '  aliases: ["d"]',
      '  suggested_skills: ["demo", "git"]',
      "---",
      "",
      "# demo",
      "",
      "Mention demo in prose.",
      "",
    ].join("\n");

    const first = transformSkillMd(sample, "demo", "muse-demo");
    expect(first.changes).toEqual(["frontmatter name: demo -> muse-demo", 'metadata.aliases: append "demo"']);
    expect(first.nextContent).toContain("\nname: muse-demo\n");
    expect(first.nextContent).toContain('\n  aliases: ["d","demo"]\n');
    expect(first.nextContent).toContain('\naliases: ["d"]\n');
    expect(first.nextContent).toContain('\n  suggested_skills: ["demo", "git"]\n');
    expect(first.nextContent).toContain("\nMention demo in prose.\n");

    const second = transformSkillMd(first.nextContent, "demo", "muse-demo");
    expect(second.changes).toEqual([]);
    expect(second.nextContent).toBe(first.nextContent);
  });
});
