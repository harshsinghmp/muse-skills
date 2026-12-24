#!/usr/bin/env bun
/**
 * clean-install-matrix — prove both install scopes from an empty machine.
 *
 * Runs the real `scripts/install.sh` against a local git snapshot (no network)
 * in two fresh sandboxes:
 *   - `--global`: skills, mirror, and global harness commands land under HOME;
 *     existing project harness directories are skipped explicitly, never written
 *     into the workspace, and never reported as exported destinations.
 *   - `--project`: skills, mirror, and project harness commands land under the
 *     invoking workspace; existing global harness directories are skipped, no
 *     duplicate `~/.agents/skills` is created, and the doctor verifies the same
 *     project root.
 *
 * Every "Exported … → <dir>" line is checked on disk after the installer exits,
 * so a phantom destination in the deleted temp clone can never pass again.
 */

import { spawnSync } from "node:child_process";
import {
  chmodSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, sep } from "node:path";
import { commandSurfaceCounts, getSkills } from "./export-commands";

export type CleanInstallScope = "global" | "project";

export interface CleanInstallCaseReport {
  scope: CleanInstallScope;
  ok: boolean;
  version: string | null;
  skills: number;
  destinations: string[];
  doctorRoot: string | null;
  issues: string[];
}

export interface CleanInstallMatrixReport {
  ok: boolean;
  cases: CleanInstallCaseReport[];
  issues: string[];
}

function shellQuote(value: string): string {
  return `'${value.replace(/'/g, "'\\''")}'`;
}

function buildSnapshot(root: string, repoRoot: string): { repo: string; sha: string } {
  const repo = join(root, "snapshot-repo");
  mkdirSync(repo, { recursive: true });
  for (const item of [
    "scripts",
    "skills",
    "package.json",
    "skills.json",
    "harness.json",
    "skills-migration.json",
    "LICENSE",
  ]) {
    cpSync(join(repoRoot, item), join(repo, item), { recursive: true });
  }
  const git = (...args: string[]) =>
    spawnSync("git", ["-c", "user.name=Clean Install Matrix", "-c", "user.email=test@example.invalid", ...args], {
      cwd: repo,
      encoding: "utf8",
    });
  const init = git("init", "-q");
  if (init.status !== 0) throw new Error(`snapshot git init failed: ${init.stderr.trim()}`);
  const add = git("add", "-A");
  if (add.status !== 0) throw new Error(`snapshot git add failed: ${add.stderr.trim()}`);
  const commit = git("commit", "-q", "-m", "clean-install snapshot");
  if (commit.status !== 0) throw new Error(`snapshot git commit failed: ${commit.stderr.trim()}`);
  return { repo, sha: git("rev-parse", "HEAD").stdout.trim() };
}

function writeCloneShim(binDir: string, snapshotRepo: string, realGit: string): void {
  mkdirSync(binDir, { recursive: true });
  const shim = join(binDir, "git");
  writeFileSync(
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
  chmodSync(shim, 0o755);
}

function countFiles(dir: string, extension: string): number {
  if (!existsSync(dir)) return 0;
  return readdirSync(dir).filter((file) => file.endsWith(extension)).length;
}

function installedSkillCount(dir: string): number {
  if (!existsSync(dir)) return 0;
  return readdirSync(dir).filter((entry) => existsSync(join(dir, entry, "SKILL.md"))).length;
}

function checkCase(
  scope: CleanInstallScope,
  root: string,
  repoRoot: string,
  snapshot: { repo: string; sha: string },
  realGit: string,
  expectedVersion: string,
): CleanInstallCaseReport {
  const home = join(root, "home");
  const workspace = join(root, "workspace");
  const bin = join(root, "bin");
  const skillsCount = getSkills().length;
  const commandCount = commandSurfaceCounts(getSkills()).total;
  const issues: string[] = [];

  // Both scopes start with real harness directories on the machine so the
  // "other scope" path is exercised, not merely absent.
  for (const dir of [".claude", ".qwen", ".config/kilo", ".factory"]) {
    mkdirSync(join(home, dir), { recursive: true });
  }
  for (const dir of [".git/hooks", ".claude", ".github", ".kilo", ".factory"]) {
    mkdirSync(join(workspace, dir), { recursive: true });
  }
  writeCloneShim(bin, snapshot.repo, realGit);

  const env: NodeJS.ProcessEnv = {
    ...process.env,
    HOME: home,
    PATH: `${bin}:${process.env.PATH ?? ""}`,
    MUSE_SKILLS_REF: "clean-install-matrix",
    MUSE_SKILLS_COMMIT: snapshot.sha,
  };
  delete env.MUSE_SKILLS_ALLOW_UNVERIFIED;

  const installerArgs = [join(repoRoot, "scripts", "install.sh"), "--non-interactive", `--${scope}`];
  const installer = spawnSync("bash", installerArgs, {
    cwd: workspace,
    encoding: "utf8",
    env,
    timeout: 180_000,
  });
  const output = `${installer.stdout ?? ""}${installer.stderr ?? ""}`;
  if (installer.status !== 0) {
    issues.push(
      `installer exited ${installer.status ?? "without status"}: ${output.trim().slice(-400) || installer.error?.message}`,
    );
  }
  if (!output.includes("Install verified.")) issues.push("installer did not print 'Install verified.'");
  if (!output.includes(`Installed ${skillsCount} canonical departments`)) {
    issues.push(`installer did not report installing ${skillsCount} skills`);
  }

  const targetRoot = scope === "global" ? home : workspace;
  const expectedDestinations =
    scope === "global"
      ? [
          join(home, ".claude", "commands"),
          join(home, ".qwen", "commands"),
          join(home, ".config", "kilo", "commands"),
          join(home, ".factory", "commands"),
        ]
      : [
          join(workspace, ".claude", "commands"),
          join(workspace, ".kilo", "commands"),
          join(workspace, ".factory", "commands"),
          join(workspace, ".github", "prompts"),
        ];
  const expectedSkipped =
    scope === "global"
      ? "Project harness destinations left untouched by this global install: claude-code (project), kilo (project), factory (project), copilot (project)"
      : "Global harness destinations left untouched by this project install: claude-code (global), qwen (global), kilo (global), factory (global)";

  const exported = [...output.matchAll(/Exported (\d+) (?:commands|workflows) → (.+)$/gm)].map((match) => ({
    count: Number(match[1]),
    dir: match[2].trim(),
  }));
  for (const destination of exported) {
    if (destination.count !== commandCount) {
      issues.push(`${destination.dir}: exported ${destination.count}, expected ${commandCount}`);
    }
    if (!destination.dir.startsWith(`${targetRoot}${sep}`)) {
      issues.push(`exported destination is outside the ${scope} root: ${destination.dir}`);
    }
    if (!existsSync(destination.dir)) {
      issues.push(`exported destination did not persist (phantom): ${destination.dir}`);
    }
  }
  const reportedDirs = exported.map((destination) => destination.dir).sort();
  if (JSON.stringify(reportedDirs) !== JSON.stringify([...expectedDestinations].sort())) {
    issues.push(
      `exported destinations ${JSON.stringify(reportedDirs)} != expected ${JSON.stringify(expectedDestinations)}`,
    );
  }
  if (scope === "global" && output.includes("(Local): Exported")) {
    issues.push("global install reported a local harness export");
  }
  if (scope === "project" && output.includes("(Global): Exported")) {
    issues.push("project install reported a global harness export");
  }
  if (!output.includes(expectedSkipped)) issues.push(`missing explicit skip notice: ${expectedSkipped}`);

  const skillsRoot = scope === "global" ? join(home, ".agents", "skills") : join(workspace, ".agents", "skills");
  const mirror = scope === "global" ? join(home, ".claude", "skills") : join(workspace, ".claude", "skills");
  if (installedSkillCount(skillsRoot) !== skillsCount) {
    issues.push(`${skillsRoot} has ${installedSkillCount(skillsRoot)} skills, expected ${skillsCount}`);
  }
  if (installedSkillCount(mirror) !== skillsCount) {
    issues.push(`${mirror} mirror has ${installedSkillCount(mirror)} skills, expected ${skillsCount}`);
  }
  for (const dir of expectedDestinations) {
    const extension = dir.endsWith("prompts") ? ".prompt.md" : ".md";
    if (countFiles(dir, extension) !== commandCount) {
      issues.push(`${dir} has ${countFiles(dir, extension)} command files, expected ${commandCount}`);
    }
  }

  if (scope === "global") {
    for (const forbidden of [
      join(workspace, ".agents", "skills"),
      join(workspace, ".claude", "skills"),
      join(workspace, ".claude", "commands"),
      join(workspace, ".kilo", "commands"),
      join(workspace, ".factory", "commands"),
      join(workspace, ".github", "prompts"),
    ]) {
      if (existsSync(forbidden)) issues.push(`global install wrote project path: ${forbidden}`);
    }
  } else {
    for (const forbidden of [
      join(home, ".agents", "skills"),
      join(home, ".claude", "skills"),
      join(home, ".claude", "commands"),
      join(home, ".qwen", "commands"),
      join(home, ".config", "kilo", "commands"),
      join(home, ".factory", "commands"),
    ]) {
      if (existsSync(forbidden)) issues.push(`project install wrote global path: ${forbidden}`);
    }
  }

  let version: string | null = null;
  let reportedSkills = 0;
  let doctorRoot: string | null = null;
  const installedDoctor = join(skillsRoot, "muse-updateagents", "scripts", "doctor.ts");
  const doctor = spawnSync("bun", [installedDoctor, `--${scope}`, "--json"], {
    cwd: workspace,
    encoding: "utf8",
    env,
    timeout: 120_000,
  });
  try {
    const report = JSON.parse(doctor.stdout) as {
      ok: boolean;
      skillsRoot: string;
      version: string | null;
      skills: number;
      checks: Array<{ id: string; ok: boolean; detail: string }>;
    };
    version = report.version;
    reportedSkills = report.skills;
    doctorRoot = report.skillsRoot;
    if (doctor.status !== 0) issues.push(`doctor exited ${doctor.status}`);
    if (!report.ok) {
      const failed = report.checks
        .filter((check) => !check.ok)
        .map((check) => `${check.id}: ${check.detail}`)
        .join("; ");
      issues.push(`doctor expected ok but reported: ${failed}`);
    }
    if (report.skillsRoot !== skillsRoot) {
      issues.push(`doctor checked ${report.skillsRoot}, expected ${skillsRoot}`);
    }
    if (report.version !== expectedVersion) {
      issues.push(`doctor reported version ${report.version ?? "missing"}, expected ${expectedVersion}`);
    }
    if (report.skills !== skillsCount) {
      issues.push(`doctor reported ${report.skills} skills, expected ${skillsCount}`);
    }
    const surfaces = report.checks.find((check) => check.id === "harness-surfaces");
    if (!surfaces?.ok) {
      issues.push(`doctor harness-surfaces failed: ${surfaces?.detail ?? "missing check"}`);
    } else if (!surfaces.detail.includes(`${expectedDestinations.length} destination(s) complete`)) {
      issues.push(`doctor harness-surfaces unexpected detail: ${surfaces.detail}`);
    }
    const mirrorCheck = report.checks.find((check) => check.id === "skill-mirror");
    if (!mirrorCheck?.ok) {
      issues.push(`doctor skill-mirror failed: ${mirrorCheck?.detail ?? "missing check"}`);
    } else if (!mirrorCheck.detail.includes(mirror)) {
      issues.push(`doctor skill-mirror checked the wrong root: ${mirrorCheck.detail}`);
    }
  } catch {
    issues.push(`doctor produced no parseable report: ${doctor.stderr.trim() || doctor.stdout.trim()}`);
  }

  return {
    scope,
    ok: issues.length === 0,
    version,
    skills: reportedSkills,
    destinations: reportedDirs,
    doctorRoot,
    issues,
  };
}

export function runCleanInstallMatrix(
  options: { repoRoot?: string; expectedTag?: string } = {},
): CleanInstallMatrixReport {
  const repoRoot = options.repoRoot ?? join(import.meta.dir, "..");
  const pkg = JSON.parse(readFileSync(join(repoRoot, "package.json"), "utf8")) as { version: string };
  const expectedVersion = options.expectedTag ?? `v${pkg.version}`;
  const realGit = Bun.which("git");
  if (!realGit) {
    return { ok: false, cases: [], issues: ["git is required to build the clean-install snapshot"] };
  }

  const root = mkdtempSync(join(tmpdir(), "muse-clean-install-matrix-"));
  try {
    const snapshot = buildSnapshot(root, repoRoot);
    const cases: CleanInstallCaseReport[] = [];
    for (const scope of ["global", "project"] as const) {
      const caseRoot = join(root, scope);
      mkdirSync(caseRoot, { recursive: true });
      cases.push(checkCase(scope, caseRoot, repoRoot, snapshot, realGit, expectedVersion));
    }
    const issues = cases.flatMap((entry) => entry.issues.map((issue) => `${entry.scope}: ${issue}`));
    return { ok: issues.length === 0, cases, issues };
  } catch (error) {
    return { ok: false, cases: [], issues: [error instanceof Error ? error.message : String(error)] };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

if (import.meta.main) {
  const report = runCleanInstallMatrix();
  if (!report.ok) {
    console.error("❌ clean-install matrix failed:");
    for (const issue of report.issues) console.error(`   - ${issue}`);
    process.exit(1);
  }
  console.log(
    `✅ clean-install matrix passed: ${report.cases
      .map((entry) => `${entry.scope} ${entry.skills} skills / ${entry.destinations.length} destinations`)
      .join("; ")}`,
  );
}
