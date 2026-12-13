import { describe, expect, test } from "bun:test";
import { join } from "node:path";
import {
  formatPrivilegeSummary,
  isPrivilegeLevel,
  loadPrivilegeRegistry,
  PRIVILEGE_LEVELS,
  summarizePrivileges,
} from "../scripts/skill-privileges";

const ROOT = join(import.meta.dir, "..");

describe("skill privileges", () => {
  test("every shipped skill has exactly one valid level", () => {
    const registry = loadPrivilegeRegistry(ROOT);
    const summary = summarizePrivileges(registry);
    expect(summary.unclassified).toEqual([]);
    expect(summary.total).toBe((registry.skills ?? []).length);
    expect(Object.values(registry.privileges ?? {}).every((level) => isPrivilegeLevel(level))).toBe(true);
  });

  test("destructive skills are exactly the first-class removers", () => {
    const summary = summarizePrivileges(loadPrivilegeRegistry(ROOT));
    expect(summary.excluded.sort()).toEqual(["muse-clean-system-cache", "muse-database", "muse-obliterate"]);
  });

  test("the standard selection matches the non-destructive set", () => {
    const summary = summarizePrivileges(loadPrivilegeRegistry(ROOT));
    const result = Bun.spawnSync(["bun", "scripts/select-skills.ts", "standard", "--format", "json"], {
      cwd: ROOT,
      encoding: "utf8",
    });
    expect(result.exitCode).toBe(0);
    const selected = JSON.parse(result.stdout) as string[];
    expect(selected.sort()).toEqual(summary.standard.sort());
  });

  test("the summary names every level", () => {
    const text = formatPrivilegeSummary(summarizePrivileges(loadPrivilegeRegistry(ROOT)));
    for (const level of PRIVILEGE_LEVELS) expect(text).toContain(level);
    expect(text).toContain("standard 43");
  });

  test("an unclassified skill fails the summary", () => {
    const summary = summarizePrivileges({ skills: [{ name: "muse-x" }], privileges: {} });
    expect(summary.unclassified).toEqual(["muse-x"]);
    expect(formatPrivilegeSummary(summary)).toContain("muse-x");
  });
});
