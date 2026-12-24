/**
 * End-to-end project-scope install regression.
 *
 * Defect: scripts/install.sh changed into the ephemeral clone before running
 * the exporter and doctor, so `--project` installed skills into the invoking
 * project but exported commands into the deleted clone, skipped the project
 * mirror, and let `doctor --fix` create a duplicate global install in $HOME.
 *
 * This builds a real local git snapshot of the working tree, shims only the
 * network clone, and runs the actual installer CLI in an isolated HOME and
 * project, then asserts on disk and with both doctors.
 */

import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { commandSurfaceCounts, getSkills } from "../scripts/export-commands";

const REPO_ROOT = path.resolve(import.meta.dir, "..");
const INSTALLER = path.join(REPO_ROOT, "scripts", "install.sh");
const REPO_DOCTOR = path.join(REPO_ROOT, "scripts", "muse.ts");

const SKILLS = getSkills();
const EXPECTED_SKILLS = SKILLS.length;
const EXPECTED_COMMANDS = commandSurfaceCounts(SKILLS).total;

function shellQuote(value: string): string {
  return `'${value.replace(/'/g, "'\\''")}'`;
}

function buildSnapshot(root: string): { repo: string; sha: string } {
  const repo = path.join(root, "snapshot-repo");
  fs.mkdirSync(repo, { recursive: true });
  for (const item of [
    "scripts",
    "skills",
    "package.json",
    "skills.json",
    "harness.json",
    "skills-migration.json",
    "LICENSE",
  ]) {
    fs.cpSync(path.join(REPO_ROOT, item), path.join(repo, item), { recursive: true });
  }
  const git = (...args: string[]) =>
    spawnSync("git", ["-c", "user.name=Installer Test", "-c", "user.email=test@example.invalid", ...args], {
      cwd: repo,
      encoding: "utf8",
    });
  expect(git("init", "-q").status).toBe(0);
  expect(git("add", "-A").status).toBe(0);
  const commit = git("commit", "-q", "-m", "test snapshot");
  expect(commit.status, commit.stderr).toBe(0);
  const sha = git("rev-parse", "HEAD").stdout.trim();
  return { repo, sha };
}

function writeCloneShim(binDir: string, snapshotRepo: string): void {
  const realGit = Bun.which("git");
  if (!realGit) throw new Error("git is required for the installer E2E test");
  fs.mkdirSync(binDir, { recursive: true });
  const shim = path.join(binDir, "git");
  fs.writeFileSync(
    shim,
    [
      "#!/usr/bin/env bash",
      "set -euo pipefail",
      `if [ "\${1:-}" = "clone" ]; then`,
      `  dest="\${@: -1}"`,
      `  exec ${shellQuote(realGit)} clone --quiet ${shellQuote(snapshotRepo)} "$dest"`,
      "fi",
      `exec ${shellQuote(realGit)} "$@"`,
      "",
    ].join("\n"),
    "utf8",
  );
  fs.chmodSync(shim, 0o755);
}

function countFiles(dir: string, extension: string): number {
  if (!fs.existsSync(dir)) return 0;
  return fs.readdirSync(dir).filter((file) => file.endsWith(extension)).length;
}

function installedSkillCount(dir: string): number {
  if (!fs.existsSync(dir)) return 0;
  return fs.readdirSync(dir).filter((entry) => fs.existsSync(path.join(dir, entry, "SKILL.md"))).length;
}

describe("installer --project end-to-end", () => {
  test("writes skills, mirrors, and commands into the invoking project and verifies that same root", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "installer-project-e2e-"));
    const home = path.join(root, "home");
    const project = path.join(root, "project");
    const bin = path.join(root, "bin");
    try {
      fs.mkdirSync(home, { recursive: true });
      for (const dir of [".git/hooks", ".claude", ".github", ".codex"]) {
        fs.mkdirSync(path.join(project, dir), { recursive: true });
      }
      const snapshot = buildSnapshot(root);
      writeCloneShim(bin, snapshot.repo);

      const env: NodeJS.ProcessEnv = {
        ...process.env,
        HOME: home,
        PATH: `${bin}:${process.env.PATH ?? ""}`,
        MUSE_SKILLS_REF: "local-test",
        MUSE_SKILLS_COMMIT: snapshot.sha,
      };
      delete env.MUSE_SKILLS_ALLOW_UNVERIFIED;

      const result = spawnSync("bash", [INSTALLER, "--non-interactive", "--project"], {
        cwd: project,
        encoding: "utf8",
        env,
        timeout: 180_000,
      });
      const output = `${result.stdout ?? ""}${result.stderr ?? ""}`;
      expect(result.status, output).toBe(0);
      expect(output).toContain("Install verified.");
      expect(output).toContain(`Installed ${EXPECTED_SKILLS} canonical departments`);
      expect(output).toContain(`${EXPECTED_COMMANDS} commands → ${path.join(project, ".claude", "commands")}`);
      expect(output).toContain(`${EXPECTED_COMMANDS} commands → ${path.join(project, ".github", "prompts")}`);

      const projectSkills = path.join(project, ".agents", "skills");
      expect(installedSkillCount(projectSkills)).toBe(EXPECTED_SKILLS);
      expect(countFiles(path.join(project, ".claude", "commands"), ".md")).toBe(EXPECTED_COMMANDS);
      expect(countFiles(path.join(project, ".github", "prompts"), ".prompt.md")).toBe(EXPECTED_COMMANDS);

      const projectMirror = path.join(project, ".claude", "skills");
      expect(installedSkillCount(projectMirror)).toBe(EXPECTED_SKILLS);
      expect(fs.realpathSync(path.join(projectMirror, SKILLS[0].name))).toBe(
        fs.realpathSync(path.join(projectSkills, SKILLS[0].name)),
      );

      // The old doctor --fix bug installed a second copy into the fresh HOME.
      expect(fs.existsSync(path.join(home, ".agents", "skills"))).toBe(false);
      expect(fs.existsSync(path.join(home, ".claude", "skills"))).toBe(false);
      expect(fs.existsSync(path.join(home, ".claude", "commands"))).toBe(false);

      const installedDoctor = path.join(projectSkills, "muse-updateagents", "scripts", "doctor.ts");
      const doctor = spawnSync("bun", [installedDoctor, "--project", "--json"], {
        cwd: project,
        encoding: "utf8",
        env,
        timeout: 120_000,
      });
      expect(doctor.status, doctor.stdout + doctor.stderr).toBe(0);
      const report = JSON.parse(doctor.stdout) as {
        ok: boolean;
        skillsRoot: string;
        version: string | null;
        skills: number;
        checks: Array<{ id: string; ok: boolean; detail: string }>;
      };
      const pkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "package.json"), "utf8")) as { version: string };
      expect(report.ok).toBe(true);
      expect(report.skillsRoot).toBe(projectSkills);
      expect(report.version).toBe(`v${pkg.version}`);
      expect(report.skills).toBe(EXPECTED_SKILLS);
      expect(report.checks.find((check) => check.id === "skill-mirror")?.detail).toContain(projectMirror);
      expect(report.checks.find((check) => check.id === "harness-surfaces")?.detail).toContain(
        "2 destination(s) complete",
      );

      // The repo doctor used in the release smoke must agree.
      const repoDoctor = spawnSync("bun", [REPO_DOCTOR, "doctor", "--project", "--json"], {
        cwd: project,
        encoding: "utf8",
        env,
        timeout: 120_000,
      });
      expect(repoDoctor.status, repoDoctor.stdout + repoDoctor.stderr).toBe(0);
      const repoReport = JSON.parse(repoDoctor.stdout) as { ok: boolean; skillsRoot: string };
      expect(repoReport.ok).toBe(true);
      expect(repoReport.skillsRoot).toBe(projectSkills);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  }, 180_000);
});
