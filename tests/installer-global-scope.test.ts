/**
 * End-to-end global-scope install regression.
 *
 * Defect: a default global install ran from inside the ephemeral clone, so it
 * exported local-only harnesses (GitHub Copilot prompts) into the temp checkout,
 * counted them in the success total, printed a path that disappeared on exit,
 * and could leave project files in the caller's workspace.
 *
 * This runs the actual installer CLI with a local snapshot + clone shim and
 * asserts that every reported destination persisted under HOME, project
 * destinations are explicitly skipped, and the doctor verifies the global root.
 */

import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { commandSurfaceCounts, getSkills } from "../scripts/export-commands";

const REPO_ROOT = path.resolve(import.meta.dir, "..");
const INSTALLER = path.join(REPO_ROOT, "scripts", "install.sh");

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

describe("installer --global end-to-end", () => {
  test("reports only persisted global destinations and explicitly skips project harnesses", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "installer-global-e2e-"));
    const home = path.join(root, "home");
    const project = path.join(root, "project");
    const bin = path.join(root, "bin");
    try {
      for (const dir of [".claude", ".qwen"]) {
        fs.mkdirSync(path.join(home, dir), { recursive: true });
      }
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

      const result = spawnSync("bash", [INSTALLER, "--non-interactive", "--global"], {
        cwd: project,
        encoding: "utf8",
        env,
        timeout: 180_000,
      });
      const output = `${result.stdout ?? ""}${result.stderr ?? ""}`;
      expect(result.status, output).toBe(0);
      expect(output).toContain("Install verified.");
      expect(output).toContain(`Installed ${EXPECTED_SKILLS} canonical departments`);

      const exported = [...output.matchAll(/Exported (\d+) (?:commands|workflows) → (.+)$/gm)].map((match) => ({
        count: Number(match[1]),
        dir: match[2].trim(),
      }));
      expect(exported).toHaveLength(2);
      for (const destination of exported) {
        expect(destination.count).toBe(EXPECTED_COMMANDS);
        expect(destination.dir.startsWith(`${home}${path.sep}`), destination.dir).toBe(true);
        // The temp clone is deleted on exit: a phantom export fails here.
        expect(fs.existsSync(destination.dir), destination.dir).toBe(true);
        expect(countFiles(destination.dir, ".md")).toBe(EXPECTED_COMMANDS);
      }
      const exportedTotal = exported.reduce((sum, destination) => sum + destination.count, 0);
      expect(output).toContain(`(${exportedTotal} slash commands exported)`);
      expect(output).not.toContain("GitHub Copilot (Local): Exported");
      expect(output).toContain(
        "Project harness destinations left untouched by this global install: claude-code (project), copilot (project)",
      );

      const globalSkills = path.join(home, ".agents", "skills");
      expect(installedSkillCount(globalSkills)).toBe(EXPECTED_SKILLS);
      expect(installedSkillCount(path.join(home, ".claude", "skills"))).toBe(EXPECTED_SKILLS);
      expect(countFiles(path.join(home, ".claude", "commands"), ".md")).toBe(EXPECTED_COMMANDS);
      expect(countFiles(path.join(home, ".qwen", "commands"), ".md")).toBe(EXPECTED_COMMANDS);

      // A global install must never write project-scoped files into the caller.
      expect(fs.existsSync(path.join(project, ".agents", "skills"))).toBe(false);
      expect(fs.existsSync(path.join(project, ".claude", "skills"))).toBe(false);
      expect(fs.existsSync(path.join(project, ".claude", "commands"))).toBe(false);
      expect(fs.existsSync(path.join(project, ".github", "prompts"))).toBe(false);

      const installedDoctor = path.join(globalSkills, "muse-updateagents", "scripts", "doctor.ts");
      const doctor = spawnSync("bun", [installedDoctor, "--global", "--json"], {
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
      expect(report.skillsRoot).toBe(globalSkills);
      expect(report.version).toBe(`v${pkg.version}`);
      expect(report.skills).toBe(EXPECTED_SKILLS);
      expect(report.checks.find((check) => check.id === "harness-surfaces")?.detail).toContain(
        "2 destination(s) complete",
      );
      expect(report.checks.find((check) => check.id === "skill-mirror")?.detail).toContain(
        path.join(home, ".claude", "skills"),
      );

      const repoDoctor = spawnSync(
        "bun",
        [path.join(REPO_ROOT, "scripts", "muse.ts"), "doctor", "--global", "--json"],
        {
          cwd: project,
          encoding: "utf8",
          env,
          timeout: 120_000,
        },
      );
      expect(repoDoctor.status, repoDoctor.stdout + repoDoctor.stderr).toBe(0);
      const repoReport = JSON.parse(repoDoctor.stdout) as { ok: boolean; skillsRoot: string };
      expect(repoReport.ok).toBe(true);
      expect(repoReport.skillsRoot).toBe(globalSkills);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  }, 180_000);
});
