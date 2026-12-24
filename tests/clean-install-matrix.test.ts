import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { runCleanInstallMatrix } from "../scripts/clean-install-matrix";

const REPO_ROOT = join(import.meta.dir, "..");

describe("clean-install matrix", () => {
  test("both global and project installs pass the shipped doctor from a clean sandbox", () => {
    const pkg = JSON.parse(readFileSync(join(REPO_ROOT, "package.json"), "utf8")) as { version: string };
    const report = runCleanInstallMatrix();
    expect(report.issues).toEqual([]);
    expect(report.ok).toBe(true);
    expect(report.cases.map((entry) => entry.scope)).toEqual(["global", "project"]);
    for (const entry of report.cases) {
      expect(entry.ok).toBe(true);
      expect(entry.version).toBe(`v${pkg.version}`);
      expect(entry.skills).toBeGreaterThanOrEqual(45);
      expect(entry.destinations).toHaveLength(2);
    }
  }, 120_000);

  test("release preflight runs the matrix before allowing a tag", () => {
    const source = readFileSync(join(REPO_ROOT, "scripts/check-release-ready.ts"), "utf8");
    expect(source).toContain("runCleanInstallMatrix");
    expect(source).toContain("clean global + project installs pass");
  });
});
