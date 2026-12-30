#!/usr/bin/env bun
/**
 * doctor.ts — portable install check that ships INSIDE the skill.
 *
 * `scripts/muse.ts doctor` needs a clone of the repository. This script is
 * installed with the skills, so any machine can answer "is my install current?"
 * with no repo and no network:
 *
 *   bun ~/.agents/skills/muse-updateagents/scripts/doctor.ts [--json] [--fix]
 *
 * It validates the installed tree against itself: every skill present, every
 * installed mode reachable from its SKILL.md, the installed dispatch directory
 * resolving, the recorded version marker, the harness command surfaces declared
 * in `.muse/harness.json`, and the Claude/Amp skill mirror.
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

interface HarnessCommands {
  format: string;
  extension: string;
  global?: string;
  project?: string;
}

interface Harness {
  id: string;
  label: string;
  status: string;
  commands: HarnessCommands | null;
  skills: string[];
}

interface Registry {
  harnesses: Harness[];
  skillRoots?: { mirrors?: string[] };
}

interface Check {
  id: string;
  ok: boolean;
  detail: string;
}

const MODE_REF = /^[a-z0-9-]+\.md$/;

/**
 * Support references live under references/ but are non-routed guidance loaded
 * by section from a mode playbook. They intentionally ship no command file, so
 * the installed surface check must not expect one.
 */
const NON_ROUTED_REFERENCES: Record<string, Set<string>> = {
  "muse-design": new Set([
    "visual-foundations.md",
    "interface-patterns.md",
    "evidence-protocol.md",
    "decision-adoption.md",
    "web-standards.md",
    "design-critic.md",
    "color-tokens.md",
    "responsive-css.md",
    "semantics-accessibility.md",
    "motion-performance.md",
    "visual-qa.md",
  ]),
  "muse-obliterate": new Set(["pacman-orphans.md"]),
};

function isDir(target: string): boolean {
  try {
    return fs.statSync(target).isDirectory();
  } catch {
    return false;
  }
}

export type DoctorScope = "all" | "global" | "project";

/**
 * Resolve the skills root the installer targeted. Explicit scope never falls
 * back to the other root: a project install must not verify (or repair) a
 * global install, and a global install must not verify a project one.
 * Without a scope, a project-scoped install wins over the global one.
 */
export function resolveSkillsRoot(home: string, workspace: string, scope: DoctorScope = "all"): string {
  if (scope === "project") return path.join(workspace, ".agents", "skills");
  if (scope === "global") return path.join(home, ".agents", "skills");
  const project = path.join(workspace, ".agents", "skills");
  return isDir(project) ? project : path.join(home, ".agents", "skills");
}

/** Every routable mode a skill ships, derived from the installed tree alone. */
function modesOf(skillDir: string): string[] {
  const refs = path.join(skillDir, "references");
  if (!isDir(refs)) return [];
  const nonRouted = NON_ROUTED_REFERENCES[path.basename(skillDir)] ?? new Set<string>();
  return fs
    .readdirSync(refs)
    .filter((file) => MODE_REF.test(file) && !nonRouted.has(file))
    .map((file) => file.replace(/\.md$/, ""))
    .sort();
}

function readRegistry(skillsRoot: string): Registry | null {
  for (const candidate of [path.join(skillsRoot, ".muse", "harness.json"), path.join(skillsRoot, "harness.json")]) {
    if (!fs.existsSync(candidate)) continue;
    try {
      return JSON.parse(fs.readFileSync(candidate, "utf8")) as Registry;
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Muse-owned skill names, read from the installed dispatch directory. The
 * shared skills root can contain unrelated suites (for example `find-skills`);
 * those directories and their commands must never be counted as Muse drift.
 */
function readDispatchSkillNames(skillsRoot: string): string[] {
  const dispatchPath = path.join(skillsRoot, "muse-secretary", "references", "dispatch.md");
  if (!fs.existsSync(dispatchPath)) return [];
  try {
    const text = fs.readFileSync(dispatchPath, "utf8");
    const start = text.indexOf("<!-- agency-directory:start -->");
    const end = text.indexOf("<!-- agency-directory:end -->");
    if (start === -1 || end <= start) return [];
    const names = new Set<string>();
    for (const line of text.slice(start, end).split("\n")) {
      const skill = line.match(/^\|\s*\*\*`([a-z0-9-]+)`\*\*\s*\|/)?.[1];
      if (skill) names.add(skill);
    }
    return [...names];
  } catch {
    return [];
  }
}

/**
 * The two surface checks cannot be repaired from an installed tree: the
 * registry and the dispatch generator live in the source repository and are
 * deliberately not shipped. `--fix` can only re-export when the workspace *is*
 * a source checkout.
 */
function repairHint(canReexport: boolean, repairedSurfaces: boolean): string | null {
  if (!canReexport) return null; // installed device: the generator is not shipped
  if (repairedSurfaces) return "regenerated by --fix";
  return "run `bun run setup` in this checkout to regenerate";
}

function expand(template: string, home: string, workspace: string): string {
  const expanded = template.replace(/^~/, home).replace(/^<project>/, workspace);
  return path.isAbsolute(expanded) ? expanded : path.join(workspace, expanded);
}

export function runPortableDoctor(
  options: { home?: string; workspace?: string; fix?: boolean; scope?: DoctorScope } = {},
): {
  ok: boolean;
  skillsRoot: string;
  version: string | null;
  skills: number;
  modes: number;
  checks: Check[];
} {
  const home = options.home ?? process.env.HOME ?? os.homedir();
  const workspace = options.workspace ?? process.cwd();
  const scope = options.scope ?? "all";
  const skillsRoot = resolveSkillsRoot(home, workspace, scope);
  const checks: Check[] = [];

  // Repair BEFORE evaluating, into the tree the checks actually read. A global
  // install and a workspace install are different roots; fixing the other one
  // (or fixing after the verdict) leaves the failing check exactly as it was.
  let repairedSurfaces = false;
  const exporter = path.join(workspace, "scripts", "export-commands.ts");
  const canReexport = fs.existsSync(exporter);
  if (options.fix && canReexport) {
    const isBun = typeof (globalThis as { Bun?: unknown }).Bun !== "undefined";
    const runner = isBun ? process.execPath : process.platform === "win32" ? "npx.cmd" : "npx";
    const runnerArgs = isBun
      ? [exporter, "--skills-dest", skillsRoot, "--scope", scope]
      : ["--yes", "tsx@4.19.2", exporter, "--skills-dest", skillsRoot, "--scope", scope];
    const result = spawnSync(runner, runnerArgs, { cwd: workspace, encoding: "utf8" });
    repairedSurfaces = result.status === 0;
  }

  // A skill directory is one that contains SKILL.md. Only Muse-owned skills
  // count: unrelated suites sharing the skills root are ignored everywhere.
  const installedSkills = isDir(skillsRoot)
    ? fs
        .readdirSync(skillsRoot)
        .filter((entry) => fs.existsSync(path.join(skillsRoot, entry, "SKILL.md")))
        .sort()
    : [];
  const dispatchSkillNames = new Set(readDispatchSkillNames(skillsRoot));
  const ownedSkill = (name: string) =>
    dispatchSkillNames.size > 0 ? dispatchSkillNames.has(name) : name.startsWith("muse-");
  const skills = installedSkills.filter(ownedSkill);
  const foreignSkills = installedSkills.length - skills.length;
  checks.push({
    id: "skills-installed",
    ok: skills.length > 0,
    detail:
      skills.length > 0
        ? `${skills.length} skills in ${skillsRoot}${foreignSkills > 0 ? ` (${foreignSkills} unrelated skill(s) ignored)` : ""}`
        : `no skills found in ${skillsRoot}`,
  });

  const marker = path.join(skillsRoot, ".muse-version");
  const version = fs.existsSync(marker) ? fs.readFileSync(marker, "utf8").trim() || null : null;
  checks.push({
    id: "version-marker",
    ok: version !== null,
    detail: version ? `installed ${version}` : `no .muse-version (reinstall to stamp it)`,
  });

  let modes = 0;
  const unresolved: string[] = [];
  for (const skill of skills) {
    for (const mode of modesOf(path.join(skillsRoot, skill))) {
      modes += 1;
      if (!fs.existsSync(path.join(skillsRoot, skill, "references", `${mode}.md`))) unresolved.push(`${skill}:${mode}`);
    }
  }
  checks.push({
    id: "modes-resolve",
    ok: modes > 0 && unresolved.length === 0,
    detail:
      modes === 0
        ? "no routable modes found — the install looks incomplete"
        : unresolved.length === 0
          ? `${modes} modes across ${skills.length} skills`
          : `${unresolved.length} mode(s) missing references`,
  });

  // Installed dispatch must describe the installed tree, not a different release.
  const dispatchPath = path.join(skillsRoot, "muse-secretary", "references", "dispatch.md");
  if (fs.existsSync(dispatchPath)) {
    const text = fs.readFileSync(dispatchPath, "utf8");
    const start = text.indexOf("<!-- agency-directory:start -->");
    const end = text.indexOf("<!-- agency-directory:end -->");
    const missing: string[] = [];
    let advertised = 0;
    if (start !== -1 && end > start) {
      for (const line of text.slice(start, end).split("\n")) {
        const skill = line.match(/^\|\s*\*\*`([a-z0-9-]+)`\*\*\s*\|/)?.[1];
        if (!skill) continue;
        const cells = line
          .split("|")
          .slice(1, -1)
          .map((cell) => cell.trim());
        for (const match of (cells[1] ?? "").matchAll(/`([a-z0-9-]+)`/g)) {
          advertised += 1;
          if (!fs.existsSync(path.join(skillsRoot, skill, "references", `${match[1]}.md`))) {
            missing.push(`${skill}:${match[1]}`);
          }
        }
      }
    }
    checks.push({
      id: "dispatch-resolves",
      ok: advertised > 0 && missing.length === 0,
      detail:
        missing.length === 0
          ? `${advertised} advertised modes resolve`
          : `${missing.length} advertised mode(s) missing: ${missing.slice(0, 4).join(", ")}`,
    });
  } else {
    checks.push({
      id: "dispatch-resolves",
      ok: false,
      detail: `muse-secretary/references/dispatch.md is not installed — ${
        repairHint(canReexport, repairedSurfaces) ?? "reinstall: the dispatch generator is not shipped"
      }`,
    });
  }

  // Harness command surfaces, from the registry shipped with the install.
  const registry = readRegistry(skillsRoot);
  let missingCommands = 0;
  let checkedDestinations = 0;
  if (!registry) {
    checks.push({
      id: "harness-surfaces",
      ok: false,
      detail: `no .muse/harness.json — ${repairHint(canReexport, repairedSurfaces) ?? "reinstall so doctor knows the destinations"}`,
    });
  } else {
    const detail: string[] = [];
    for (const harness of registry.harnesses) {
      if (!harness.commands) continue;
      for (const destinationScope of ["global", "project"] as const) {
        if (scope !== "all" && scope !== destinationScope) continue;
        const template = destinationScope === "global" ? harness.commands.global : harness.commands.project;
        if (!template) continue;
        const dir = expand(template, home, workspace);
        if (!isDir(path.dirname(dir))) continue; // harness not installed on this machine
        checkedDestinations += 1;
        const present = isDir(dir) ? new Set(fs.readdirSync(dir)) : new Set<string>();
        const missing = skills.filter((skill) => !present.has(`${skill}${harness.commands?.extension}`));
        missingCommands += missing.length;
        for (const skill of skills) {
          for (const mode of modesOf(path.join(skillsRoot, skill))) {
            if (!present.has(`${skill}-${mode}${harness.commands?.extension}`)) missingCommands += 1;
          }
        }
        if (missing.length > 0) {
          detail.push(`${harness.id} (${destinationScope}): ${missing.length} skill command(s) missing`);
        }
      }
    }
    checks.push({
      id: "harness-surfaces",
      ok: missingCommands === 0,
      detail:
        checkedDestinations === 0
          ? "no harness command directory detected"
          : missingCommands === 0
            ? `${checkedDestinations} destination(s) complete`
            : `${detail.slice(0, 3).join("; ")} (${missingCommands} missing file(s))`,
    });
  }

  // Claude Code reads its own root; keep the mirror resolvable. Scope filters
  // the mirror so a project install does not report a missing global mirror
  // (or vice versa) for a root it was never meant to touch.
  for (const mirrorTemplate of registry?.skillRoots?.mirrors ?? []) {
    if (!mirrorTemplate.includes(".claude")) continue;
    if (scope === "global" && !mirrorTemplate.startsWith("~")) continue;
    if (scope === "project" && !mirrorTemplate.startsWith("<project>")) continue;
    const mirror = expand(mirrorTemplate, home, workspace);
    if (!isDir(path.dirname(mirror))) continue;
    let repaired = 0;
    if (options.fix && isDir(skillsRoot)) {
      fs.mkdirSync(mirror, { recursive: true });
      for (const skill of skills) {
        const dest = path.join(mirror, skill);
        if (fs.existsSync(dest)) continue;
        try {
          fs.symlinkSync(path.join(skillsRoot, skill), dest, "dir");
          repaired += 1;
        } catch {
          // copy where symlinks are unavailable
          try {
            fs.cpSync(path.join(skillsRoot, skill), dest, { recursive: true });
            repaired += 1;
          } catch {
            // reported below
          }
        }
      }
    }
    const missing = skills.filter((skill) => !fs.existsSync(path.join(mirror, skill, "SKILL.md")));
    checks.push({
      id: "skill-mirror",
      ok: missing.length === 0,
      detail:
        missing.length === 0
          ? `${mirror} carries all ${skills.length} skills`
          : `${missing.length} skill(s) missing from ${mirror}${repaired > 0 ? ` (linked ${repaired})` : " — run --fix"}`,
    });
  }

  // Repository safety net: the branch guard lives in .git/hooks, which no
  // installer can reach for you, so a fresh clone silently loses it.
  const gitHooks = path.join(workspace, ".git", "hooks");
  if (isDir(path.join(workspace, ".git")) && isDir(gitHooks)) {
    const preCommitPath = path.join(gitHooks, "pre-commit");
    const preCommit = fs.existsSync(preCommitPath) ? fs.readFileSync(preCommitPath, "utf8") : "";
    let guarded = preCommit.includes("branch-guard-pre-commit.sh");
    let note = "";
    // --fix runs the repository's own installer, when this workspace has one.
    // An installed device has no scripts/ tree, so the message stays the fix there.
    const installer = path.join(workspace, "scripts", "hooks", "install-hooks.sh");
    if (!guarded && options.fix && fs.existsSync(installer)) {
      const result = spawnSync("bash", [installer], { cwd: workspace, encoding: "utf8" });
      const after = fs.existsSync(preCommitPath) ? fs.readFileSync(preCommitPath, "utf8") : "";
      guarded = after.includes("branch-guard-pre-commit.sh");
      note = result.status === 0 && guarded ? " (installed by --fix)" : " (installer did not add the guard)";
    }
    checks.push({
      id: "branch-guard",
      ok: guarded,
      detail: guarded
        ? `pre-commit refuses ordinary commits on integration branches${note}`
        : "not installed — run `bash scripts/hooks/install-hooks.sh`",
    });
  }

  return {
    ok: checks.every((check) => check.ok || ADVISORY.has(check.id)),
    skillsRoot,
    version,
    skills: skills.length,
    modes,
    checks,
  };
}

/** Checks that inform but do not fail the report. */
const ADVISORY = new Set(["version-marker", "branch-guard"]);

function main(): void {
  const args = process.argv.slice(2);
  const json = args.includes("--json");
  if (args.includes("--project") && args.includes("--global")) {
    console.error("❌ --project and --global are mutually exclusive.");
    process.exit(2);
  }
  const scope: DoctorScope = args.includes("--project") ? "project" : args.includes("--global") ? "global" : "all";
  const report = runPortableDoctor({ fix: args.includes("--fix"), scope });
  if (json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`\n🩺 muse doctor (portable) — ${report.skillsRoot}`);
    console.log(`   ${report.skills} skills · ${report.modes} modes · ${report.version ?? "unversioned"}\n`);
    for (const check of report.checks) {
      const icon = check.ok ? "✅" : ADVISORY.has(check.id) ? "⚠️ " : "❌";
      console.log(`   ${icon} ${check.id.padEnd(18)} ${check.detail}`);
    }
    console.log(
      report.ok
        ? "\n✅ This device is consistent."
        : "\n❌ This device needs attention (try --fix, or re-run the installer).",
    );
  }
  process.exit(report.ok ? 0 : 1);
}

function isEntryPoint(): boolean {
  if (typeof import.meta.main === "boolean") return import.meta.main;
  const entry = process.argv[1];
  if (!entry) return false;
  try {
    return path.resolve(entry) === fileURLToPath(import.meta.url);
  } catch {
    return false;
  }
}

if (isEntryPoint()) main();
