#!/usr/bin/env bun
/**
 * muse — one command to verify or refresh an installed muse-skills surface.
 *
 *   bun scripts/muse.ts doctor   [--json] [--fix] [--dry-run]  # is this device consistent?
 *   bun scripts/muse.ts update   [--check] [--ref vX.Y.Z] [--project] [--dry-run]
 *   bun scripts/muse.ts prune    [--dry-run] [--json]          # back up & prune legacy bare-name installs
 *   bun scripts/muse.ts version
 *
 * `doctor` inspects what is actually installed (~/.agents/skills or
 * ./.agents/skills, every detected harness command surface, hooks, legacy
 * bare-name drift, and the installed dispatch directory) instead of trusting a
 * green setup log.
 *
 * `update` resolves the latest release tag, re-runs the pinned, checksum-
 * verified installer for it, prunes legacy bare-name artifacts to an external
 * backup root, then runs `doctor` so "updated" is proven.
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  commandSurfaceCounts,
  formatLegacyPruneReport,
  getSkillModeCommands,
  getSkills,
  type LegacyPruneReport,
  loadMigrationManifest,
  MUSE_VERSION_MARKER,
  pruneLegacyArtifacts,
  SUBMODE_ALIASES,
} from "./export-commands";
import { commandDestinations, expandHarnessPath, type InstallScope, loadHarnessRegistry } from "./harness-registry";
import { formatPrivilegeSummary, loadPrivilegeRegistry, summarizePrivileges } from "./skill-privileges";

const REPO_ROOT = path.resolve(import.meta.dir, "..");
const OWNER_REPO = "harshsinghmp/muse-skills";
const VERSION_MARKER = MUSE_VERSION_MARKER;

export interface DoctorCheck {
  id: string;
  ok: boolean;
  detail: string;
  fixable?: boolean;
}

export interface DoctorReport {
  ok: boolean;
  skillsRoot: string;
  installedVersion: string | null;
  expectedCommands: number;
  harnesses: Array<{
    label: string;
    dir: string;
    files: number;
    expected: number;
    foreign: number;
    extension: string;
    ok: boolean;
    legacy: boolean;
  }>;
  checks: DoctorCheck[];
  legacyPrune?: LegacyPruneReport;
}

export interface MusePathOptions {
  home?: string;
  workspace?: string;
  skillsRoot?: string;
  backupRoot?: string;
  dryRun?: boolean;
}

export function resolveSkillsRoot(
  home: string,
  workspace: string,
  skillsRootOverride?: string,
  scope: InstallScope = "all",
): string {
  if (skillsRootOverride) return path.resolve(skillsRootOverride);
  if (scope === "project") return path.join(workspace, ".agents", "skills");
  if (scope === "global") return path.join(home, ".agents", "skills");
  const project = path.join(workspace, ".agents", "skills");
  if (fs.existsSync(project)) return project;
  return path.join(home, ".agents", "skills");
}

/**
 * Post-update legacy prune helper: moves legacy bare-name skill directories,
 * mirror entries, and generated legacy slash commands into an external backup
 * tree without touching unrelated user skills or category directories.
 */
export function pruneAfterUpdate(options: MusePathOptions = {}): LegacyPruneReport {
  const home = options.home ?? process.env.HOME ?? os.homedir();
  const workspace = options.workspace ?? process.cwd();
  const skillsRoot = resolveSkillsRoot(home, workspace, options.skillsRoot);
  return pruneLegacyArtifacts({
    home,
    workspace,
    skillsRoot,
    backupRoot: options.backupRoot,
    dryRun: options.dryRun,
  });
}

function readInstalledVersion(skillsRoot: string): string | null {
  const marker = path.join(skillsRoot, VERSION_MARKER);
  if (!fs.existsSync(marker)) return null;
  const value = fs.readFileSync(marker, "utf8").trim();
  return value === "" ? null : value;
}

/**
 * Every mode the installed dispatch directory advertises must exist as
 * `references/<mode>.md` in the installed skill. This is the check that
 * catches a stale dispatch.md shipped next to newer (or older) skills.
 */
function checkDispatchResolves(skillsRoot: string): { ok: boolean; detail: string } {
  const dispatch = path.join(skillsRoot, "muse-secretary", "references", "dispatch.md");
  if (!fs.existsSync(dispatch)) return { ok: false, detail: "muse-secretary/references/dispatch.md is not installed" };
  const text = fs.readFileSync(dispatch, "utf8");
  const start = text.indexOf("<!-- agency-directory:start -->");
  const end = text.indexOf("<!-- agency-directory:end -->");
  if (start === -1 || end <= start) return { ok: false, detail: "dispatch directory markers are missing" };
  const unresolved: string[] = [];
  let modes = 0;
  for (const line of text.slice(start, end).split("\n")) {
    const skill = line.match(/^\|\s*\*\*`([a-z0-9-]+)`\*\*\s*\|/)?.[1];
    if (!skill) continue;
    const cells = line
      .split("|")
      .slice(1, -1)
      .map((cell) => cell.trim());
    for (const match of (cells[1] ?? "").matchAll(/`([a-z0-9-]+)`/g)) {
      modes += 1;
      if (!fs.existsSync(path.join(skillsRoot, skill, "references", `${match[1]}.md`))) {
        unresolved.push(`${skill}:${match[1]}`);
      }
    }
  }
  if (modes === 0) return { ok: false, detail: "dispatch directory advertises no modes" };
  return {
    ok: unresolved.length === 0,
    detail:
      unresolved.length === 0
        ? `${modes} advertised modes resolve to installed references`
        : `${unresolved.length} advertised mode(s) missing: ${unresolved.slice(0, 5).join(", ")}`,
  };
}

function summarizeLegacyDrift(
  legacy: LegacyPruneReport,
  dryRun: boolean,
): { ok: boolean; detail: string; fixable: boolean } {
  const skillDirs = legacy.moved.filter((item) => item.kind === "skill-dir").length;
  const mirrorDirs = legacy.moved.filter((item) => item.kind === "mirror-dir").length;
  const mirrorLinks = legacy.removedSymlinks.length;
  const commandFiles = legacy.moved.filter((item) => item.kind === "command-file").length;
  const pending = legacy.pendingUpgrade.length;
  const ambiguous = legacy.skipped.filter((item) => item.kind !== "category-dir");
  const driftCount = skillDirs + mirrorDirs + mirrorLinks + commandFiles + pending;

  if (driftCount === 0) {
    if (ambiguous.length > 0) {
      const sample = ambiguous
        .slice(0, 3)
        .map((item) => `${item.oldName} (${item.reason})`)
        .join("; ");
      return {
        ok: true,
        detail: `no prunable legacy artifacts; skipped ${ambiguous.length} ambiguous dir(s): ${sample}`,
        fixable: false,
      };
    }
    return { ok: true, detail: "no legacy bare-name artifacts", fixable: false };
  }

  const parts: string[] = [];
  if (skillDirs > 0) parts.push(`${skillDirs} legacy skill dir(s)`);
  if (mirrorDirs + mirrorLinks > 0) parts.push(`${mirrorDirs + mirrorLinks} legacy mirror entry(s)`);
  if (commandFiles > 0) parts.push(`${commandFiles} legacy command file(s)`);
  if (pending > 0) parts.push(`${pending} legacy item(s) awaiting muse-* install`);
  if (ambiguous.length > 0) parts.push(`${ambiguous.length} ambiguous dir(s) skipped`);

  const suffix = dryRun ? ` (dry-run; backup target: ${legacy.backupRoot})` : " — run with --fix to back up and prune";
  return { ok: false, detail: `${parts.join(", ")}${suffix}`, fixable: true };
}

/**
 * Skill names installed beside ours that we do not own (another suite sharing
 * the same skills root, e.g. designscope or paseo). Their exported commands
 * live in the same harness directories and must never count as our drift.
 */
function discoverForeignSkillNames(skillsRoot: string, skills: ReturnType<typeof getSkills>): string[] {
  const owned = new Set<string>();
  for (const skill of skills) {
    owned.add(skill.name);
    for (const alias of skill.aliases ?? []) owned.add(alias);
  }
  for (const oldName of Object.keys(loadMigrationManifest().renames)) owned.add(oldName);

  const foreign: string[] = [];
  try {
    for (const entry of fs.readdirSync(skillsRoot, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name.startsWith(".") || owned.has(entry.name)) continue;
      if (fs.existsSync(path.join(skillsRoot, entry.name, "SKILL.md"))) foreign.push(entry.name);
    }
  } catch {
    // A missing skills root is already reported by the skills-installed check.
  }
  return foreign;
}

export function runDoctor(
  options: {
    home?: string;
    workspace?: string;
    skillsRoot?: string;
    scope?: InstallScope;
    fix?: boolean;
    dryRun?: boolean;
    backupRoot?: string;
    quiet?: boolean;
  } = {},
): DoctorReport {
  const home = options.home ?? process.env.HOME ?? os.homedir();
  const workspace = options.workspace ?? process.cwd();
  const scope = options.scope ?? "all";
  const skills = getSkills();
  const skillsRoot = resolveSkillsRoot(home, workspace, options.skillsRoot, scope);
  const expected = commandSurfaceCounts(skills).total;
  const checks: DoctorCheck[] = [];
  const dryRun = options.dryRun === true;

  // Repair first, then inspect: the report must describe the post-fix state.
  let fixResult: { ok: boolean; detail: string } | undefined;
  if (options.fix && !dryRun) {
    // Remove only files we generated into surfaces the vendor no longer reads.
    const known = new Set([
      ...skills.map((skill) => skill.name),
      ...SUBMODE_ALIASES.map((alias) => alias.command),
      ...getSkillModeCommands(skills).map((entry) => entry.command),
    ]);
    let pruned = 0;
    for (const harness of loadHarnessRegistry().harnesses) {
      for (const template of harness.retiredPaths ?? []) {
        const dir = expandHarnessPath(template, { home, workspace });
        if (!fs.existsSync(dir)) continue;
        for (const file of fs.readdirSync(dir)) {
          if (!file.endsWith(".md") || !known.has(file.slice(0, -".md".length))) continue;
          fs.rmSync(path.join(dir, file), { force: true });
          pruned += 1;
        }
      }
    }
    if (pruned > 0 && !options.quiet) {
      console.log(`🧹 removed ${pruned} stale file(s) from retired harness surfaces`);
    }
    const setup = spawnSync(
      "bun",
      [path.join(REPO_ROOT, "scripts", "export-commands.ts"), "--setup", "--skills-dest", skillsRoot, "--scope", scope],
      {
        cwd: workspace,
        encoding: "utf8",
        env: { ...process.env, HOME: home },
      },
    );
    let legacyNote = "";
    if (setup.status === 0) {
      const legacyReport = pruneLegacyArtifacts({
        home,
        workspace,
        skillsRoot,
        backupRoot: options.backupRoot,
        dryRun: false,
      });
      const movedCount = legacyReport.moved.length;
      const symlinkCount = legacyReport.removedSymlinks.length;
      if (movedCount > 0 || symlinkCount > 0) {
        legacyNote = `; moved ${movedCount} legacy artifact(s) to ${legacyReport.backupRoot}${
          symlinkCount > 0 ? ` and removed ${symlinkCount} mirror symlink(s)` : ""
        }`;
      }
    }
    fixResult = {
      ok: setup.status === 0,
      detail:
        setup.status === 0
          ? `re-exported the command surface into detected harnesses${legacyNote}`
          : `--fix failed: ${setup.stderr.trim()}`,
    };
  }

  const missingSkills = skills.filter((skill) => !fs.existsSync(path.join(skillsRoot, skill.name, "SKILL.md")));
  checks.push({
    id: "skills-installed",
    ok: missingSkills.length === 0,
    detail:
      missingSkills.length === 0
        ? `${skills.length} skills present in ${skillsRoot}`
        : `${missingSkills.length} missing (e.g. ${missingSkills
            .slice(0, 3)
            .map((s) => s.name)
            .join(", ")})`,
  });

  const version = readInstalledVersion(skillsRoot);
  checks.push({
    id: "version-marker",
    ok: version !== null,
    detail: version
      ? `${VERSION_MARKER} = ${version}`
      : `no ${VERSION_MARKER} in ${skillsRoot} (reinstall to stamp it)`,
  });

  const dispatch = checkDispatchResolves(skillsRoot);
  checks.push({ id: "dispatch-resolves", ...dispatch });

  // Claude Code (and Amp's fallback) read their own skill root; if it exists it
  // must mirror the canonical tree rather than hold a stale copy.
  const mirrors =
    scope === "global"
      ? [path.join(home, ".claude", "skills")]
      : scope === "project"
        ? [path.join(workspace, ".claude", "skills")]
        : [path.join(home, ".claude", "skills"), path.join(workspace, ".claude", "skills")];
  for (const mirror of mirrors) {
    if (!fs.existsSync(path.dirname(mirror))) continue;
    const missing = skills.filter((skill) => !fs.existsSync(path.join(mirror, skill.name, "SKILL.md")));
    checks.push({
      id: `skill-mirror:${path.basename(path.dirname(mirror))}`,
      ok: missing.length === 0,
      detail:
        missing.length === 0
          ? `${mirror} carries all ${skills.length} skills`
          : `${missing.length} skill(s) missing from ${mirror}`,
      fixable: true,
    });
  }

  const registry = loadHarnessRegistry();
  const foreignSkillNames = discoverForeignSkillNames(skillsRoot, skills);
  const harnesses: DoctorReport["harnesses"] = [];
  for (const destination of commandDestinations(registry, { home, workspace }, scope)) {
    if (!fs.existsSync(destination.gate)) continue; // harness not installed on this device
    const entries = fs.existsSync(destination.dir)
      ? fs.readdirSync(destination.dir).filter((file) => file.endsWith(destination.extension))
      : [];
    const isForeign = (file: string) => {
      const base = file.slice(0, -destination.extension.length);
      return foreignSkillNames.some((name) => base === name || base.startsWith(`${name}-`));
    };
    const files = entries.filter((file) => !isForeign(file)).length;
    const foreign = entries.length - files;
    const legacy = destination.harness.status === "legacy";
    harnesses.push({
      label: `${destination.harness.id} (${destination.scope}${legacy ? ", legacy" : ""})`,
      dir: destination.dir,
      files,
      expected,
      foreign,
      extension: destination.extension,
      ok: files === expected,
      legacy,
    });
  }
  const staleSurfaces = harnesses.filter((harness) => !harness.ok);
  // Surfaces the vendor no longer reads: files we used to write are dead weight.
  const retired: string[] = [];
  for (const harness of registry.harnesses) {
    for (const template of harness.retiredPaths ?? []) {
      const dir = expandHarnessPath(template, { home, workspace });
      if (!fs.existsSync(dir)) continue;
      const files = fs.readdirSync(dir).filter((file) => file.endsWith(".md"));
      if (files.length > 0) retired.push(`${dir} (${files.length} file(s))`);
    }
  }
  checks.push({
    id: "retired-surfaces",
    ok: retired.length === 0,
    detail:
      retired.length === 0
        ? "no files left in surfaces the vendor removed"
        : `${retired.join("; ")} — run with --fix to remove our stale files`,
    fixable: retired.length > 0,
  });

  const foreignCommands = harnesses.reduce((sum, harness) => sum + harness.foreign, 0);
  checks.push({
    id: "command-surfaces",
    ok: staleSurfaces.length === 0,
    detail:
      harnesses.length === 0
        ? "no harness command directory detected"
        : staleSurfaces.length === 0
          ? `${harnesses.length} destination(s) current at ${expected} commands${
              foreignCommands > 0 ? ` (${foreignCommands} command(s) from other skills ignored)` : ""
            }`
          : staleSurfaces.map((h) => `${h.label}: ${h.files}/${h.expected}`).join("; "),
    fixable: staleSurfaces.length > 0,
  });

  const hookTargets = harnesses
    .map((harness) => path.dirname(path.dirname(harness.dir)))
    .filter((root) => fs.existsSync(path.join(root, "scripts", "hooks", "install-hooks.sh")));
  const missingHooks = hookTargets.filter(
    (root) => fs.existsSync(path.join(root, ".git")) && !fs.existsSync(path.join(root, ".git", "hooks", "pre-commit")),
  );
  checks.push({
    id: "hooks",
    ok: missingHooks.length === 0,
    detail:
      hookTargets.length === 0
        ? "no project with scripts/hooks detected (hooks are per-repo)"
        : missingHooks.length === 0
          ? `${hookTargets.length} project(s) carry git boundary hooks`
          : `${missingHooks.length} project(s) missing hooks: ${missingHooks.join(", ")}`,
  });

  const legacy = pruneLegacyArtifacts({
    home,
    workspace,
    skillsRoot,
    backupRoot: options.backupRoot,
    dryRun: true,
  });
  const legacySummary = summarizeLegacyDrift(legacy, dryRun);
  checks.push({ id: "legacy-artifacts", ...legacySummary });

  const privileges = summarizePrivileges(loadPrivilegeRegistry(REPO_ROOT));
  checks.push({
    id: "audit-posture",
    ok: privileges.unclassified.length === 0,
    detail: formatPrivilegeSummary(privileges),
  });

  if (fixResult) checks.push({ id: "fix-applied", ...fixResult });

  const hasLegacyDetails =
    dryRun ||
    legacy.moved.length > 0 ||
    legacy.removedSymlinks.length > 0 ||
    legacy.pendingUpgrade.length > 0 ||
    legacy.skipped.some((item) => item.kind !== "category-dir");

  return {
    ok: checks.every((check) => check.ok || check.id === "version-marker"),
    skillsRoot,
    installedVersion: version,
    expectedCommands: expected,
    harnesses,
    checks,
    ...(hasLegacyDetails ? { legacyPrune: legacy } : {}),
  };
}

/** Latest published tag, from gh when available, else the GitHub API. */
export function resolveLatestVersion(): string | null {
  const gh = spawnSync("gh", ["api", `repos/${OWNER_REPO}/releases/latest`, "--jq", ".tag_name"], {
    encoding: "utf8",
  });
  if (gh.status === 0 && gh.stdout.trim()) return gh.stdout.trim();

  const curl = spawnSync(
    "curl",
    [
      "-fsSL",
      "-H",
      "Accept: application/vnd.github+json",
      `https://api.github.com/repos/${OWNER_REPO}/releases/latest`,
    ],
    { encoding: "utf8" },
  );
  if (curl.status === 0) {
    try {
      const tag = (JSON.parse(curl.stdout) as { tag_name?: string }).tag_name;
      if (tag) return tag;
    } catch {
      return null;
    }
  }
  return null;
}

function report(reportValue: DoctorReport): void {
  console.log(`\n🩺 muse doctor — ${reportValue.skillsRoot}`);
  console.log(
    `   installed: ${reportValue.installedVersion ?? "unversioned"} · expected surface: ${reportValue.expectedCommands} commands\n`,
  );
  for (const harness of reportValue.harnesses) {
    console.log(
      `   ${harness.ok ? "✅" : "❌"} ${harness.label.padEnd(24)} ${harness.files}/${harness.expected} ${harness.extension}`,
    );
  }
  if (reportValue.harnesses.length > 0) console.log("");
  for (const check of reportValue.checks) {
    console.log(
      `   ${check.ok ? "✅" : check.id === "version-marker" ? "⚠️ " : "❌"} ${check.id.padEnd(20)} ${check.detail}`,
    );
  }
  console.log(
    reportValue.ok
      ? "\n✅ Device is consistent."
      : "\n❌ Device needs attention (run `bun scripts/muse.ts doctor --fix`).",
  );
}

function main(): void {
  const args = Bun.argv.slice(2);
  const command = args[0] ?? "doctor";
  const json = args.includes("--json");
  const dryRun = args.includes("--dry-run");
  const argValue = (flag: string): string | undefined => {
    const index = args.indexOf(flag);
    return index === -1 ? undefined : args[index + 1];
  };
  const home = argValue("--home") ?? process.env.HOME ?? os.homedir();
  const workspace = argValue("--workspace") ?? process.cwd();
  const skillsRootArg = argValue("--skills-root");
  const backupRootArg = argValue("--backup-dir");

  if (command === "doctor") {
    if (args.includes("--project") && args.includes("--global")) {
      console.error("❌ --project and --global are mutually exclusive.");
      process.exit(2);
    }
    const scope: InstallScope = args.includes("--project") ? "project" : args.includes("--global") ? "global" : "all";
    const reportValue = runDoctor({
      fix: args.includes("--fix"),
      dryRun,
      home,
      workspace,
      skillsRoot: skillsRootArg,
      scope,
      backupRoot: backupRootArg,
      quiet: json,
    });
    if (json) console.log(JSON.stringify(reportValue, null, 2));
    else report(reportValue);
    process.exit(reportValue.ok ? 0 : 1);
  }

  if (command === "prune") {
    const pruneReport = pruneAfterUpdate({
      home,
      workspace,
      skillsRoot: skillsRootArg,
      backupRoot: backupRootArg,
      dryRun,
    });
    if (json) console.log(JSON.stringify(pruneReport, null, 2));
    else console.log(formatLegacyPruneReport(pruneReport));
    process.exit(pruneReport.ok ? 0 : 1);
  }

  if (command === "version") {
    const skillsRoot = resolveSkillsRoot(home, workspace, skillsRootArg);
    const installed = readInstalledVersion(skillsRoot);
    const latest = resolveLatestVersion();
    console.log(`installed: ${installed ?? "unversioned"}${latest ? ` · latest: ${latest}` : ""}`);
    process.exit(0);
  }

  if (command === "update") {
    const check = args.includes("--check");
    const isProject = args.includes("--project");
    const skillsRoot = resolveSkillsRoot(
      home,
      workspace,
      skillsRootArg ?? (isProject ? path.join(workspace, ".agents", "skills") : undefined),
    );
    const installed = readInstalledVersion(skillsRoot);

    if (dryRun) {
      const pruneReport = pruneAfterUpdate({
        home,
        workspace,
        skillsRoot,
        backupRoot: backupRootArg,
        dryRun: true,
      });
      if (json) console.log(JSON.stringify(pruneReport, null, 2));
      else console.log(formatLegacyPruneReport(pruneReport));
      process.exit(pruneReport.ok ? 0 : 1);
    }

    const latest = resolveLatestVersion();
    if (!latest) {
      console.error("❌ Could not resolve the latest release (network or gh unavailable).");
      process.exit(1);
    }
    const upToDate = installed === latest;
    console.log(`installed: ${installed ?? "unversioned"} · latest: ${latest}`);
    if (check) process.exit(upToDate ? 0 : 1);
    if (upToDate && !args.includes("--force")) {
      console.log("✅ Already current.");
      const reportValue = runDoctor({ home, workspace, skillsRoot, backupRoot: backupRootArg, quiet: json });
      if (json) console.log(JSON.stringify(reportValue, null, 2));
      else report(reportValue);
      process.exit(reportValue.ok ? 0 : 1);
    }

    const target = isProject ? "--project" : "--global";
    const ref = argValue("--ref") ?? latest;
    console.log(`\n⬆️  Installing ${ref} (${target}) with the pinned, checksum-verified installer…`);
    const install = spawnSync(
      "bash",
      [path.join(REPO_ROOT, "scripts", "install.sh"), "--non-interactive", "--all", target],
      {
        cwd: workspace,
        stdio: "inherit",
        env: { ...process.env, HOME: home, MUSE_SKILLS_REF: ref },
      },
    );
    if (install.status !== 0) {
      console.error("❌ Update failed; the previous installation is untouched.");
      process.exit(install.status ?? 1);
    }
    const pruneReport = pruneAfterUpdate({
      home,
      workspace,
      skillsRoot,
      backupRoot: backupRootArg,
      dryRun: false,
    });
    if (
      !json &&
      (pruneReport.moved.length > 0 || pruneReport.removedSymlinks.length > 0 || pruneReport.skipped.length > 0)
    ) {
      console.log(`\n🧹 Legacy cleanup:\n${formatLegacyPruneReport(pruneReport)}`);
    }
    const reportValue = runDoctor({ home, workspace, skillsRoot, backupRoot: backupRootArg, quiet: json });
    if (json) console.log(JSON.stringify(reportValue, null, 2));
    else report(reportValue);
    process.exit(reportValue.ok ? 0 : 1);
  }

  console.error(
    "Usage: bun scripts/muse.ts <doctor|update|prune|version> [--json] [--fix] [--dry-run] [--check] [--ref vX.Y.Z] [--project]",
  );
  process.exit(2);
}

if (import.meta.main) main();
