import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const REPO_ROOT = path.resolve(__dirname, "..");

/**
 * Companion/external skills referenced in metadata that live outside this
 * repository's 46-skill catalog (for example notification/telemetry companions
 * referenced by muse-telegram).
 */
const EXTERNAL_COMPANION_ALLOWLIST = new Set(["sentry", "user-onboarding", "email-notification"]);

/**
 * Historical records and migration fixtures that intentionally preserve
 * pre-migration `skills/<division>/<name>/` paths.
 */
const HISTORICAL_PATH_ALLOWLIST = new Set([
  "docs/README-v5.0.0.md",
  "CHANGELOG.md",
  "RELEASE_NOTES.md",
  "docs/CHANGELOG.md",
  ".docs-ledger.json",
  "tests/skill-namespace-migration.test.ts",
]);

interface RegistrySkill {
  name: string;
  path: string;
  aliases?: string[];
  suggested_skills?: string[];
}

interface MigrationManifest {
  unchanged: string[];
  renames: Record<string, string>;
}

function loadRegistry(): { skills: RegistrySkill[] } {
  return JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "skills.json"), "utf8")) as {
    skills: RegistrySkill[];
  };
}

function loadManifest(): MigrationManifest {
  return JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "skills-migration.json"), "utf8")) as MigrationManifest;
}

function parseInlineStringList(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed.startsWith("[") || !trimmed.endsWith("]")) return [];
  const inner = trimmed.slice(1, -1).trim();
  if (inner.length === 0) return [];
  return inner
    .split(",")
    .map((item) => item.trim().replace(/^["']|["']$/g, ""))
    .filter(Boolean);
}

function extractSkillRefEntries(skillMdContent: string): Array<{ key: string; line: number; value: string }> {
  const lines = skillMdContent.split(/\r?\n/);
  if (lines[0]?.trim() !== "---") return [];
  const endIdx = lines.indexOf("---", 1);
  if (endIdx === -1) return [];

  const refs: Array<{ key: string; line: number; value: string }> = [];
  for (let i = 1; i < endIdx; i++) {
    const line = lines[i];
    const inlineMatch = /^\s*(suggested_skills|related_skills):\s*(\[.*\])\s*(?:#.*)?$/.exec(line);
    if (inlineMatch) {
      for (const value of parseInlineStringList(inlineMatch[2])) {
        refs.push({ key: inlineMatch[1], line: i + 1, value });
      }
      continue;
    }

    const blockMatch = /^(\s*)(suggested_skills|related_skills):\s*(?:#.*)?$/.exec(line);
    if (blockMatch) {
      const keyIndent = blockMatch[1].length;
      for (let j = i + 1; j < endIdx; j++) {
        const sub = lines[j];
        if (/^\s*(?:#.*)?$/.test(sub)) continue;
        const itemMatch = /^(\s*)-\s*(?:"([^"\n]*)"|'([^'\n]*)'|([^\s#\n]+))/.exec(sub);
        if (!itemMatch || itemMatch[1].length < keyIndent) break;
        const value = itemMatch[2] ?? itemMatch[3] ?? itemMatch[4] ?? "";
        if (value) refs.push({ key: blockMatch[2], line: j + 1, value });
        i = j;
      }
    }
  }
  return refs;
}

describe("skill reference integrity", () => {
  const registry = loadRegistry();
  const manifest = loadManifest();
  const validTargets = new Set<string>();
  for (const skill of registry.skills) {
    validTargets.add(skill.name);
    for (const alias of skill.aliases ?? []) {
      validTargets.add(alias);
    }
  }

  test("every skills.json suggested_skills entry resolves to a current skill name, alias, or companion allowlist", () => {
    const unresolved: string[] = [];
    for (const skill of registry.skills) {
      for (const ref of skill.suggested_skills ?? []) {
        if (!validTargets.has(ref) && !EXTERNAL_COMPANION_ALLOWLIST.has(ref)) {
          unresolved.push(`${skill.name}: ${ref}`);
        }
      }
    }
    expect(unresolved).toEqual([]);
  });

  test("every SKILL.md suggested_skills/related_skills entry (all nesting depths) resolves", () => {
    const unresolved: string[] = [];
    for (const skill of registry.skills) {
      const content = fs.readFileSync(path.join(REPO_ROOT, skill.path), "utf8");
      for (const entry of extractSkillRefEntries(content)) {
        if (!validTargets.has(entry.value) && !EXTERNAL_COMPANION_ALLOWLIST.has(entry.value)) {
          unresolved.push(`${skill.path}:${entry.line} (${entry.key}): ${entry.value}`);
        }
      }
    }
    expect(unresolved).toEqual([]);
  });

  test("every legacy name in skills-migration.json appears as an alias in skills.json", () => {
    const byName = new Map(registry.skills.map((skill) => [skill.name, skill]));
    const missing: string[] = [];
    for (const [oldName, newName] of Object.entries(manifest.renames)) {
      const entry = byName.get(newName);
      if (!entry) {
        missing.push(`${oldName} -> ${newName}: target missing from skills.json`);
        continue;
      }
      if (!(entry.aliases ?? []).includes(oldName)) {
        missing.push(`${newName}: missing legacy alias "${oldName}" in skills.json`);
      }
    }
    expect(missing).toEqual([]);
  });

  test('every "skills/<division>/<name>/" path in tracked text files resolves on disk', () => {
    const ls = spawnSync("git", ["ls-files"], { cwd: REPO_ROOT, encoding: "utf8" });
    expect(ls.status).toBe(0);

    const tracked = ls.stdout.split("\n").filter(Boolean);
    const textExt = /\.(md|ts|tsx|js|mjs|py|sh|yaml|yml|json|txt|cmd|ps1|toml)$/;
    // Both separators: POSIX docs use "/", Windows scripts (ci.yml PowerShell)
    // use "\". A backslash path that no longer exists is just as broken.
    const skillPathRe =
      /skills[\\/](?:agency-delivery|core-engine|context-orchestration|quality-review|design-interface|reflection-maintenance)[\\/]([a-z0-9-]+)[\\/]/g;

    const broken: string[] = [];
    for (const relPath of tracked) {
      if (HISTORICAL_PATH_ALLOWLIST.has(relPath)) continue;
      if (!textExt.test(relPath)) continue;
      const fullPath = path.join(REPO_ROOT, relPath);
      if (!fs.existsSync(fullPath)) continue;
      const content = fs.readFileSync(fullPath, "utf8");
      for (const match of content.matchAll(skillPathRe)) {
        const dirRel = match[0].slice(0, -1).split(/[\\/]/).join("/");
        if (!fs.existsSync(path.join(REPO_ROOT, dirRel))) {
          broken.push(`${relPath}: ${match[0]}`);
        }
      }
    }

    expect(broken).toEqual([]);
  });
});
