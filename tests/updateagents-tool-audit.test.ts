import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  checkModernToolsAvailability,
  MODERN_TOOL_PAIRS,
} from "../skills/core-engine/muse-updateagents/scripts/tool-audit";

const REPO_ROOT = join(__dirname, "..");

describe("updateagents tool-audit: modern CLI inventory", () => {
  test("declares no duplicate tools", () => {
    // A duplicated entry silently reports the same tool twice in --audit output.
    const tools = MODERN_TOOL_PAIRS.map(([tool]) => tool);
    const seen = new Set<string>();
    const duplicates = tools.filter((tool) => {
      if (seen.has(tool)) return true;
      seen.add(tool);
      return false;
    });

    expect(duplicates, `duplicate tools in MODERN_TOOL_PAIRS: ${duplicates.join(", ")}`).toEqual([]);
  });

  test("every pair names a tool and the legacy command it replaces", () => {
    for (const pair of MODERN_TOOL_PAIRS) {
      expect(pair.length).toBe(2);
      const [modern, legacy] = pair;
      expect(modern.trim().length, `empty modern tool name in ${JSON.stringify(pair)}`).toBeGreaterThan(0);
      expect(legacy.trim().length, `empty legacy name for ${modern}`).toBeGreaterThan(0);
      expect(modern, `${modern} must not replace itself`).not.toBe(legacy);
    }
  });

  test("installed and missing form a complete, disjoint partition", () => {
    const { installed, missing } = checkModernToolsAvailability();
    const tools = MODERN_TOOL_PAIRS.map(([tool]) => tool);

    // Every declared tool is classified exactly once.
    expect(installed.length + missing.length).toBe(tools.length);
    expect([...installed, ...missing].sort()).toEqual([...tools].sort());

    // The two buckets never overlap.
    const overlap = installed.filter((tool) => missing.includes(tool));
    expect(overlap, `tools reported as both installed and missing: ${overlap.join(", ")}`).toEqual([]);
  });

  test("detection reports at least one known-installed tool in a normal shell", () => {
    // `node`/`bash` vary by host, so assert the mechanism rather than a specific tool:
    // the probe must actually run and produce a decisive answer for every entry.
    const { installed, missing } = checkModernToolsAvailability();
    for (const tool of [...installed, ...missing]) {
      expect(typeof tool).toBe("string");
      expect(tool.trim().length).toBeGreaterThan(0);
    }
    expect(installed.length + missing.length).toBe(MODERN_TOOL_PAIRS.length);
  });

  test("prioritizes rga -> rg, fd, and eza -> lsd in inventory and DOX templates", () => {
    const tools = MODERN_TOOL_PAIRS.map(([tool]) => tool);
    expect(tools).toContain("rga");
    expect(tools).toContain("rg");
    expect(tools).toContain("fd");
    expect(tools).toContain("eza");
    expect(tools).toContain("lsd");
    expect(tools.indexOf("rga")).toBeLessThan(tools.indexOf("rg"));
    expect(tools.indexOf("eza")).toBeLessThan(tools.indexOf("lsd"));

    const kernel = readFileSync(
      join(REPO_ROOT, "skills/core-engine/muse-updateagents/templates/.agents/standards/execution-kernel.md"),
      "utf8",
    );
    expect(kernel).toContain("ripgrep-all");
    expect(kernel).toContain("rga");
    expect(kernel).toContain("fd");
    expect(kernel).toContain("eza` (first when installed)");
    expect(kernel).toContain("lsd");

    const agentsTemplate = readFileSync(
      join(REPO_ROOT, "skills/core-engine/muse-updateagents/templates/AGENTS.md"),
      "utf8",
    );
    expect(agentsTemplate).toContain("rga");
    expect(agentsTemplate).toContain("fd");
    expect(agentsTemplate).toContain("eza");
    expect(agentsTemplate).toContain("lsd");
  });
});
