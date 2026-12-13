#!/usr/bin/env bun
/**
 * select-skills.ts — resolve a named selection into a concrete skill list.
 *
 * skills.json carries four selection primitives:
 *   - per-skill `scope`: "global" (agent-level, install once, works in any
 *     workspace: continuity, orchestration, personal workflow, maintenance)
 *     or "local" (per-project: docs, git lifecycle, review, design, audits)
 *   - top-level `categories[]`: the five divisions
 *   - top-level `privileges{}`: one capability level per skill
 *   - top-level `selections{}`: named bundles resolving to
 *     scope:/category:/privilege:/all-except:/names:
 *
 * Usage:
 *   bun scripts/select-skills.ts list                      # all named selections
 *   bun scripts/select-skills.ts <selection> [--format names|install|json]
 *
 * Formats:
 *   names    one skill name per line (default)
 *   install  copy-pasteable `npx skills add` commands
 *   json     JSON array
 *
 * Exit codes: 0 ok, 2 usage/unknown selection.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..");
const REG_PATH = join(ROOT, "skills.json");
const MIGRATION_PATH = join(ROOT, "skills-migration.json");

// biome-ignore lint/suspicious/noExplicitAny: skills.json is untyped JSON registry
function load(): any {
  if (!existsSync(REG_PATH)) fail(`registry not found: ${REG_PATH}`);
  return JSON.parse(readFileSync(REG_PATH, "utf8"));
}

function loadMigrationRenames(): Record<string, string> {
  if (!existsSync(MIGRATION_PATH)) return {};
  try {
    const parsed = JSON.parse(readFileSync(MIGRATION_PATH, "utf8")) as { renames?: Record<string, string> };
    return parsed.renames && typeof parsed.renames === "object" ? parsed.renames : {};
  } catch {
    return {};
  }
}

function fail(msg: string): never {
  console.error(`[select-skills] ${msg}`);
  process.exit(2);
}

interface SkillReg {
  skills?: Array<{ scope?: string; category?: string; name?: string; aliases?: string[] }>;
  selections?: Record<string, { resolve?: string }>;
  categories?: Array<{ id: string }>;
  privileges?: Record<string, string>;
}

function resolveSkillIdentifier(
  skills: Array<{ scope?: string; category?: string; name?: string; aliases?: string[] }>,
  renames: Record<string, string>,
  token: string,
): string | null {
  const direct = skills.find((s) => s.name === token);
  if (direct?.name) return direct.name;

  if (Object.hasOwn(renames, token)) {
    const mapped = renames[token];
    const migrated = skills.find((s) => s.name === mapped);
    if (migrated?.name) return migrated.name;
  }

  const byAlias = skills.find((s) => Array.isArray(s.aliases) && s.aliases.includes(token));
  if (byAlias?.name) return byAlias.name;

  return null;
}

function resolveSelection(reg: SkillReg, sel: string, renames: Record<string, string> = {}): string[] {
  const skills = reg.skills ?? [];
  const named = reg.selections?.[sel];
  if (named) {
    const rule: string = named.resolve ?? "";
    const [kind, arg] = [rule.slice(0, rule.indexOf(":")), rule.slice(rule.indexOf(":") + 1)];
    if (kind === "scope") return skills.filter((s) => s.scope === arg).map((s) => s.name ?? "");
    if (kind === "category") return skills.filter((s) => s.category === arg).map((s) => s.name ?? "");
    if (kind === "privilege")
      return skills.filter((s) => reg.privileges?.[s.name ?? ""] === arg).map((s) => s.name ?? "");
    if (kind === "all-except")
      return skills.filter((s) => reg.privileges?.[s.name ?? ""] !== arg).map((s) => s.name ?? "");
    if (kind === "names")
      return arg
        .split(",")
        .map((n) => n.trim())
        .filter(Boolean)
        .map((n) => resolveSkillIdentifier(skills, renames, n) ?? n);
    fail(`selection "${sel}" has unknown resolve rule: ${rule}`);
  }
  if (sel === "all") return skills.map((s) => s.name ?? "");
  if (sel === "categories" || sel === "categories list") {
    return (reg.categories ?? []).map((c) => c.id);
  }
  const cat = (reg.categories ?? []).find((c) => c.id === sel);
  if (cat) return skills.filter((s) => s.category === cat.id).map((s) => s.name ?? "");
  const resolved = resolveSkillIdentifier(skills, renames, sel);
  if (resolved) return [resolved];
  fail(`unknown selection "${sel}". Run: bun scripts/select-skills.ts list`);
}

function main(): void {
  const argv = process.argv.slice(2);
  const formatIdx = argv.indexOf("--format");
  const format = formatIdx >= 0 && argv[formatIdx + 1] ? argv[formatIdx + 1] : "names";
  const positional = argv.filter((a, i) => a !== "--format" && !(formatIdx >= 0 && i === formatIdx + 1));
  const reg = load();
  const renames = loadMigrationRenames();
  const sel = positional[0] ?? "all";

  if (sel === "list") {
    console.log("Named selections:");
    for (const [k, v] of Object.entries(reg.selections ?? {}))
      console.log(`  ${k.padEnd(10)} ${(v as { description?: string }).description}`);
    console.log("\nCategories (usable as selections):");
    for (const c of reg.categories ?? []) console.log(`  ${c.id.padEnd(10)} ${c.label}`);
    console.log("  all        Every skill in the suite");
    return;
  }

  const names = resolveSelection(reg, sel, renames);
  if (!names.length) fail(`selection "${sel}" resolved to zero skills`);

  if (format === "json") {
    console.log(JSON.stringify(names, null, 2));
  } else if (format === "install") {
    console.log(`# ${sel} → ${names.length} skill(s)`);
    for (const n of names) console.log(`npx skills add harshsinghmp/muse-skills --skill ${n}`);
  } else {
    for (const n of names) console.log(n);
  }
}

main();
