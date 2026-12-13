import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { commandSurfaceCounts, getSkills, pruneLegacyArtifacts } from "../scripts/export-commands";
import { pruneAfterUpdate, runDoctor } from "../scripts/muse";

const REPO_ROOT = join(import.meta.dir, "..");
const SETUP = join(REPO_ROOT, "scripts", "export-commands.ts");

const EXPECTED = commandSurfaceCounts(getSkills()).total;

function sandbox(): { home: string; workspace: string } {
  const root = mkdtempSync(join(tmpdir(), "muse-doctor-"));
  const home = join(root, "home");
  const workspace = join(root, "workspace");
  mkdirSync(home, { recursive: true });
  mkdirSync(workspace, { recursive: true });
  return { home, workspace };
}

describe("muse doctor", () => {
  test("reports a consistent install once skills, surfaces, and dispatch are present", () => {
    const { home, workspace } = sandbox();
    try {
      // A device with Claude Code and Gemini installed.
      mkdirSync(join(home, ".claude"), { recursive: true });
      mkdirSync(join(home, ".gemini"), { recursive: true });
      const setup = spawnSync("bun", [SETUP, "--setup"], {
        cwd: workspace,
        encoding: "utf8",
        env: { ...process.env, HOME: home },
      });
      expect(setup.status).toBe(0);

      const report = runDoctor({ home, workspace });
      const failed = report.checks.filter((check) => !check.ok).map((check) => `${check.id}: ${check.detail}`);
      expect(failed).toEqual([]);
      expect(report.ok).toBe(true);
      expect(report.installedVersion).toMatch(/^v\d+\.\d+\.\d+$/);
      expect(report.harnesses.length).toBeGreaterThanOrEqual(2);
      expect(report.harnesses.every((harness) => harness.files === EXPECTED)).toBe(true);
      expect(report.expectedCommands).toBe(EXPECTED);
      const posture = report.checks.find((check) => check.id === "audit-posture");
      expect(posture?.ok).toBe(true);
      expect(posture?.detail).toContain("standard 43");
    } finally {
      rmSync(join(home, ".."), { recursive: true, force: true });
    }
  }, 120_000);

  test("ignores command files owned by another installed skill suite", () => {
    const { home, workspace } = sandbox();
    try {
      mkdirSync(join(home, ".claude"), { recursive: true });
      spawnSync("bun", [SETUP, "--setup"], { cwd: workspace, encoding: "utf8", env: { ...process.env, HOME: home } });

      // A foreign skill installed beside ours, with its own exported commands.
      const foreignRoot = join(home, ".agents", "skills", "designscope");
      mkdirSync(foreignRoot, { recursive: true });
      writeFileSync(join(foreignRoot, "SKILL.md"), "---\nname: designscope\ndescription: foreign skill\n---\n", "utf8");
      const commandsDir = join(home, ".claude", "commands");
      writeFileSync(join(commandsDir, "designscope.md"), "# designscope\n", "utf8");
      writeFileSync(join(commandsDir, "designscope-audit.md"), "# designscope audit\n", "utf8");

      const report = runDoctor({ home, workspace });
      const failed = report.checks.filter((check) => !check.ok).map((check) => `${check.id}: ${check.detail}`);
      expect(failed).toEqual([]);
      expect(report.ok).toBe(true);
      expect(report.harnesses.every((harness) => harness.files === EXPECTED)).toBe(true);
      expect(report.harnesses.reduce((sum, harness) => sum + harness.foreign, 0)).toBe(2);
    } finally {
      rmSync(join(home, ".."), { recursive: true, force: true });
    }
  }, 120_000);

  test("detects a drifted harness surface and repairs it with --fix", () => {
    const { home, workspace } = sandbox();
    try {
      mkdirSync(join(home, ".claude"), { recursive: true });
      spawnSync("bun", [SETUP, "--setup"], { cwd: workspace, encoding: "utf8", env: { ...process.env, HOME: home } });

      const commandsDir = join(home, ".claude", "commands");
      const victims = readdirSync(commandsDir).slice(0, 3);
      for (const victim of victims) rmSync(join(commandsDir, victim), { force: true });

      const drifted = runDoctor({ home, workspace });
      expect(drifted.ok).toBe(false);
      const surfaceCheck = drifted.checks.find((check) => check.id === "command-surfaces");
      expect(surfaceCheck?.ok).toBe(false);
      expect(surfaceCheck?.detail).toContain(`${EXPECTED - victims.length}/${EXPECTED}`);

      const repaired = runDoctor({ home, workspace, fix: true });
      expect(repaired.checks.find((check) => check.id === "fix-applied")?.ok).toBe(true);
      expect(repaired.ok).toBe(true);
      expect(readdirSync(commandsDir).filter((file) => file.endsWith(".md")).length).toBe(EXPECTED);
    } finally {
      rmSync(join(home, ".."), { recursive: true, force: true });
    }
  }, 120_000);

  test("flags a dispatch directory that advertises a mode the installed skill lacks", () => {
    const { home, workspace } = sandbox();
    try {
      mkdirSync(join(home, ".claude"), { recursive: true });
      spawnSync("bun", [SETUP, "--setup"], { cwd: workspace, encoding: "utf8", env: { ...process.env, HOME: home } });

      const skillsRoot = join(home, ".agents", "skills");
      const victim = join(skillsRoot, "muse-webdev", "references", "audit.md");
      expect(existsSync(victim)).toBe(true);
      rmSync(victim, { force: true });

      const report = runDoctor({ home, workspace });
      const dispatch = report.checks.find((check) => check.id === "dispatch-resolves");
      expect(dispatch?.ok).toBe(false);
      expect(dispatch?.detail).toContain("muse-webdev:audit");
      expect(report.ok).toBe(false);
    } finally {
      rmSync(join(home, ".."), { recursive: true, force: true });
    }
  }, 120_000);

  test("reports an unversioned install as a warning, not a failure", () => {
    const { home, workspace } = sandbox();
    try {
      mkdirSync(join(home, ".agents", "skills"), { recursive: true });
      cpSync(join(REPO_ROOT, "skills"), join(home, ".agents", "skills"), { recursive: true });
      const report = runDoctor({ home, workspace });
      const marker = report.checks.find((check) => check.id === "version-marker");
      expect(marker?.ok).toBe(false);
      expect(report.installedVersion).toBeNull();
    } finally {
      rmSync(join(home, ".."), { recursive: true, force: true });
    }
  }, 120_000);

  test("clean install reports zero legacy drift in doctor", () => {
    const { home, workspace } = sandbox();
    try {
      mkdirSync(join(home, ".claude"), { recursive: true });
      const setup = spawnSync("bun", [SETUP, "--setup"], {
        cwd: workspace,
        encoding: "utf8",
        env: { ...process.env, HOME: home },
      });
      expect(setup.status).toBe(0);

      const report = runDoctor({ home, workspace });
      const legacyCheck = report.checks.find((check) => check.id === "legacy-artifacts");
      expect(legacyCheck?.ok).toBe(true);
      expect(legacyCheck?.detail).toContain("no legacy bare-name artifacts");
      expect(report.ok).toBe(true);
    } finally {
      rmSync(join(home, ".."), { recursive: true, force: true });
    }
  }, 120_000);

  test("upgrade scenario prunes legacy dirs and commands to external backup, keeps new install intact, and is idempotent", () => {
    const { home, workspace } = sandbox();
    try {
      mkdirSync(join(home, ".claude"), { recursive: true });
      mkdirSync(join(home, ".gemini"), { recursive: true });
      const setup = spawnSync("bun", [SETUP, "--setup"], {
        cwd: workspace,
        encoding: "utf8",
        env: { ...process.env, HOME: home },
      });
      expect(setup.status).toBe(0);

      const skillsRoot = join(home, ".agents", "skills");
      const legacySkillDir = join(skillsRoot, "webdev");
      mkdirSync(join(legacySkillDir, "references"), { recursive: true });
      writeFileSync(join(legacySkillDir, "SKILL.md"), "---\nname: webdev\ndescription: legacy\n---\n", "utf8");
      writeFileSync(join(legacySkillDir, "references", "audit.md"), "# Audit\n", "utf8");

      const claudeCmdDir = join(home, ".claude", "commands");
      const geminiCmdDir = join(home, ".gemini", "commands");
      const legacyClaudeSkillCmd = join(claudeCmdDir, "webdev.md");
      const legacyClaudeModeCmd = join(claudeCmdDir, "webdev-audit.md");
      const legacyGeminiCmd = join(geminiCmdDir, "webdev.toml");
      writeFileSync(
        legacyClaudeSkillCmd,
        "# Autonomous Agency Execution: `webdev`\n\n1. Read `~/.agents/skills/webdev/SKILL.md`.\n",
        "utf8",
      );
      writeFileSync(
        legacyClaudeModeCmd,
        "# Autonomous Agency Execution: `webdev` in `audit` mode\n\n1. Read `~/.agents/skills/webdev/references/audit.md`.\n",
        "utf8",
      );
      writeFileSync(
        legacyGeminiCmd,
        'description = "legacy"\nprompt = """\n# Autonomous Agency Execution: `webdev`\n"""\n',
        "utf8",
      );

      // Dry-run inspects without moving or creating backupRoot.
      const backupRoot = join(home, ".agents", "skill-backups", "test-run");
      const preview = pruneAfterUpdate({ home, workspace, skillsRoot, backupRoot, dryRun: true });
      expect(preview.moved.length).toBe(4);
      expect(existsSync(legacySkillDir)).toBe(true);
      expect(existsSync(legacyClaudeSkillCmd)).toBe(true);
      expect(existsSync(backupRoot)).toBe(false);

      // Doctor detects drift prior to --fix.
      const beforeFix = runDoctor({ home, workspace, backupRoot });
      const legacyBefore = beforeFix.checks.find((check) => check.id === "legacy-artifacts");
      expect(legacyBefore?.ok).toBe(false);
      expect(legacyBefore?.fixable).toBe(true);
      expect(beforeFix.ok).toBe(false);

      // --fix prunes to backup outside skillsRoot and leaves muse-webdev intact.
      const fixed = runDoctor({ home, workspace, fix: true, backupRoot });
      expect(fixed.ok).toBe(true);
      expect(fixed.checks.find((check) => check.id === "legacy-artifacts")?.ok).toBe(true);
      expect(existsSync(legacySkillDir)).toBe(false);
      expect(existsSync(legacyClaudeSkillCmd)).toBe(false);
      expect(existsSync(legacyClaudeModeCmd)).toBe(false);
      expect(existsSync(legacyGeminiCmd)).toBe(false);

      // New install untouched.
      expect(existsSync(join(skillsRoot, "muse-webdev", "SKILL.md"))).toBe(true);
      expect(existsSync(join(claudeCmdDir, "muse-webdev.md"))).toBe(true);
      expect(existsSync(join(geminiCmdDir, "muse-webdev.toml"))).toBe(true);

      // Backups exist outside skillsRoot.
      expect(backupRoot.startsWith(`${skillsRoot}/`)).toBe(false);
      expect(existsSync(join(backupRoot, "webdev", "SKILL.md"))).toBe(true);
      expect(existsSync(join(backupRoot, "commands", "claude-code-global", "webdev.md"))).toBe(true);
      expect(existsSync(join(backupRoot, "commands", "claude-code-global", "webdev-audit.md"))).toBe(true);
      expect(existsSync(join(backupRoot, "commands", "gemini-global", "webdev.toml"))).toBe(true);

      // Second run is a no-op.
      const second = pruneLegacyArtifacts({ home, workspace, skillsRoot, backupRoot });
      expect(second.moved).toEqual([]);
      expect(second.removedSymlinks).toEqual([]);
    } finally {
      rmSync(join(home, ".."), { recursive: true, force: true });
    }
  }, 120_000);

  test("preserves category dirs named <old> and skips ambiguous dirs without moving", () => {
    const { home, workspace } = sandbox();
    try {
      mkdirSync(join(home, ".claude"), { recursive: true });
      spawnSync("bun", [SETUP, "--setup"], {
        cwd: workspace,
        encoding: "utf8",
        env: { ...process.env, HOME: home },
      });

      const skillsRoot = join(home, ".agents", "skills");
      // 1. Pure category dir `devops` containing nested `sdlc-review/SKILL.md` (no `devops/SKILL.md`).
      const categoryDir = join(skillsRoot, "devops");
      mkdirSync(join(categoryDir, "sdlc-review"), { recursive: true });
      writeFileSync(join(categoryDir, "sdlc-review", "SKILL.md"), "---\nname: sdlc-review\n---\n", "utf8");

      // 2. Mismatched frontmatter name in `research/SKILL.md`.
      const mismatchedDir = join(skillsRoot, "research");
      mkdirSync(mismatchedDir, { recursive: true });
      writeFileSync(join(mismatchedDir, "SKILL.md"), "---\nname: custom-research\n---\n", "utf8");

      // 3. Ambiguous dir `ops` having both `ops/SKILL.md` (name: ops) AND nested `ops/subtool/SKILL.md`.
      const ambiguousDir = join(skillsRoot, "ops");
      mkdirSync(join(ambiguousDir, "subtool"), { recursive: true });
      writeFileSync(join(ambiguousDir, "SKILL.md"), "---\nname: ops\n---\n", "utf8");
      writeFileSync(join(ambiguousDir, "subtool", "SKILL.md"), "---\nname: subtool\n---\n", "utf8");

      const backupRoot = join(home, ".agents", "skill-backups", "cat-check");
      const result = pruneLegacyArtifacts({ home, workspace, skillsRoot, backupRoot });
      expect(result.moved).toEqual([]);
      expect(existsSync(join(categoryDir, "sdlc-review", "SKILL.md"))).toBe(true);
      expect(existsSync(join(mismatchedDir, "SKILL.md"))).toBe(true);
      expect(existsSync(join(ambiguousDir, "SKILL.md"))).toBe(true);
      expect(existsSync(join(ambiguousDir, "subtool", "SKILL.md"))).toBe(true);
      expect(existsSync(backupRoot)).toBe(false);

      expect(result.skipped.some((item) => item.oldName === "devops" && item.kind === "category-dir")).toBe(true);
      expect(result.skipped.some((item) => item.oldName === "research" && item.kind === "skill-dir")).toBe(true);
      expect(result.skipped.some((item) => item.oldName === "ops" && item.kind === "skill-dir")).toBe(true);

      const doctorReport = runDoctor({ home, workspace, backupRoot });
      const legacyDetail = doctorReport.checks.find((c) => c.id === "legacy-artifacts")?.detail ?? "";
      expect(legacyDetail).toContain("ambiguous");
      expect(legacyDetail).toContain("research");
      expect(legacyDetail).toContain("ops");
    } finally {
      rmSync(join(home, ".."), { recursive: true, force: true });
    }
  }, 120_000);

  test("removes dangling or legacy mirror symlinks, moves legacy mirror dirs, and leaves unrelated skills intact", () => {
    const { home, workspace } = sandbox();
    try {
      mkdirSync(join(home, ".claude", "skills"), { recursive: true });
      spawnSync("bun", [SETUP, "--setup"], {
        cwd: workspace,
        encoding: "utf8",
        env: { ...process.env, HOME: home },
      });

      const skillsRoot = join(home, ".agents", "skills");
      const mirrorRoot = join(home, ".claude", "skills");

      // Legacy dir + mirror symlink pointing to it -> dir moved, mirror symlink removed (not left dangling).
      const legacyWebdev = join(skillsRoot, "webdev");
      mkdirSync(legacyWebdev, { recursive: true });
      writeFileSync(join(legacyWebdev, "SKILL.md"), "---\nname: webdev\n---\n", "utf8");
      const webdevMirrorLink = join(mirrorRoot, "webdev");
      symlinkSync(legacyWebdev, webdevMirrorLink, "dir");

      // Already-dangling mirror symlink pointing into skillsRoot/git -> removed.
      const gitMirrorLink = join(mirrorRoot, "git");
      symlinkSync(join(skillsRoot, "git"), gitMirrorLink, "dir");

      // Unrelated user symlink named `seo` pointing outside skillsRoot -> untouched.
      const customSeo = join(home, "custom-seo-skill");
      mkdirSync(customSeo, { recursive: true });
      writeFileSync(join(customSeo, "SKILL.md"), "---\nname: custom-seo\n---\n", "utf8");
      const seoMirrorLink = join(mirrorRoot, "seo");
      symlinkSync(customSeo, seoMirrorLink, "dir");

      // Real legacy mirror directory `design` (name: design) -> moved to backup.
      const legacyDesignMirror = join(mirrorRoot, "design");
      mkdirSync(legacyDesignMirror, { recursive: true });
      writeFileSync(join(legacyDesignMirror, "SKILL.md"), "---\nname: design\n---\n", "utf8");

      // Real custom mirror directory `brand` (name: my-custom-brand) -> untouched.
      const customBrandMirror = join(mirrorRoot, "brand");
      mkdirSync(customBrandMirror, { recursive: true });
      writeFileSync(join(customBrandMirror, "SKILL.md"), "---\nname: my-custom-brand\n---\n", "utf8");

      const backupRoot = join(home, ".agents", "skill-backups", "mirrors-check");
      const result = pruneLegacyArtifacts({ home, workspace, skillsRoot, backupRoot });

      // Mirror symlinks removed cleanly (lstatSync throws ENOENT).
      expect(() => lstatSync(webdevMirrorLink)).toThrow();
      expect(() => lstatSync(gitMirrorLink)).toThrow();
      expect(result.removedSymlinks.map((i) => i.oldName).sort()).toEqual(["git", "webdev"]);

      // Legacy mirror dir moved to backup.
      expect(existsSync(legacyDesignMirror)).toBe(false);
      expect(existsSync(join(backupRoot, "mirrors", "home-.claude", "design", "SKILL.md"))).toBe(true);

      // Unrelated user skills untouched.
      expect(lstatSync(seoMirrorLink).isSymbolicLink()).toBe(true);
      expect(existsSync(join(customSeo, "SKILL.md"))).toBe(true);
      expect(existsSync(join(customBrandMirror, "SKILL.md"))).toBe(true);
    } finally {
      rmSync(join(home, ".."), { recursive: true, force: true });
    }
  }, 120_000);

  test("never touches command files with unrelated names or user content and rejects backup inside skillsRoot", () => {
    const { home, workspace } = sandbox();
    try {
      mkdirSync(join(home, ".claude", "commands"), { recursive: true });
      spawnSync("bun", [SETUP, "--setup"], {
        cwd: workspace,
        encoding: "utf8",
        env: { ...process.env, HOME: home },
      });

      const skillsRoot = join(home, ".agents", "skills");
      const commandsDir = join(home, ".claude", "commands");

      // Same name as legacy skill, but user-authored content -> untouched.
      const userWebdev = join(commandsDir, "webdev.md");
      writeFileSync(userWebdev, "# My Personal Webdev Checklist\n- Check fonts\n", "utf8");

      // Same prefix `<old>-<mode>`, but user-authored content -> untouched.
      const userWebdevCustom = join(commandsDir, "webdev-custom.md");
      writeFileSync(userWebdevCustom, "# Custom personal prompt\n", "utf8");

      // Unrelated filename containing generated text -> untouched.
      const unrelatedName = join(commandsDir, "my-notes.md");
      writeFileSync(unrelatedName, "# Autonomous Agency Execution: `webdev`\n", "utf8");

      const backupRoot = join(home, ".agents", "skill-backups", "cmd-guard");
      const cli = spawnSync(
        "bun",
        [
          SETUP,
          "--prune-legacy",
          "--home",
          home,
          "--workspace",
          workspace,
          "--skills-dest",
          skillsRoot,
          "--backup-dir",
          backupRoot,
          "--json",
        ],
        { cwd: workspace, encoding: "utf8" },
      );
      expect(cli.status).toBe(0);
      const parsed = JSON.parse(cli.stdout) as { moved: unknown[]; removedSymlinks: unknown[] };
      expect(parsed.moved).toEqual([]);
      expect(parsed.removedSymlinks).toEqual([]);

      expect(existsSync(userWebdev)).toBe(true);
      expect(existsSync(userWebdevCustom)).toBe(true);
      expect(existsSync(unrelatedName)).toBe(true);

      // Refuses backupRoot equal to or nested inside skillsRoot.
      expect(() =>
        pruneLegacyArtifacts({ home, workspace, skillsRoot, backupRoot: join(skillsRoot, "backups") }),
      ).toThrow(/inside skills root/i);
      expect(() => pruneLegacyArtifacts({ home, workspace, skillsRoot, backupRoot: skillsRoot })).toThrow(
        /inside skills root/i,
      );
    } finally {
      rmSync(join(home, ".."), { recursive: true, force: true });
    }
  }, 120_000);
});
