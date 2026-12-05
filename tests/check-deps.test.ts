import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  classifyOutdatedDeps,
  isPatchOnlyUpgrade,
  type PackageManifest,
  parseBunOutdatedTable,
} from "../scripts/check-deps";

const ROOT = join(import.meta.dir, "..");

describe("check-deps", () => {
  test("isPatchOnlyUpgrade accepts only same major.minor patch increases", () => {
    expect(isPatchOnlyUpgrade("2.6.9", "2.6.10")).toBe(true);
    expect(isPatchOnlyUpgrade("v1.4.0", "v1.4.3")).toBe(true);
    expect(isPatchOnlyUpgrade("2.6.9", "2.7.0")).toBe(false);
    expect(isPatchOnlyUpgrade("2.6.9", "3.0.0")).toBe(false);
    expect(isPatchOnlyUpgrade("2.6.9", "2.6.9")).toBe(false);
    expect(isPatchOnlyUpgrade("2.6.10", "2.6.9")).toBe(false);
    expect(isPatchOnlyUpgrade("1.0.0-rc.1", "1.0.0")).toBe(false);
    expect(isPatchOnlyUpgrade("1.0.0", "1.0.1-beta.1")).toBe(false);
  });

  test("parseBunOutdatedTable handles ASCII and box-drawing tables and strips (dev)", () => {
    const ascii = [
      "bun outdated v1.4.3 (c6da4a4d3)",
      "|------------------------------------------------|",
      "| Package              | Current | Update | Latest |",
      "|----------------------|---------|--------|--------|",
      "| musememory           | 3.4.7   | 3.6.0  | 3.6.0  |",
      "| @biomejs/biome (dev) | 2.6.9   | 2.6.10 | 2.6.10 |",
      "|------------------------------------------------|",
    ].join("\n");

    expect(parseBunOutdatedTable(ascii)).toEqual([
      { name: "musememory", current: "3.4.7", update: "3.6.0", latest: "3.6.0" },
      { name: "@biomejs/biome", current: "2.6.9", update: "2.6.10", latest: "2.6.10" },
    ]);

    const unicode = [
      "┌────────────────┬─────────┬────────┬────────┐",
      "│ Package        │ Current │ Update │ Latest │",
      "├────────────────┼─────────┼────────┼────────┤",
      "│ typescript (dev) │ 7.0.2 │ 7.1.0  │ 7.1.0  │",
      "└────────────────┴─────────┴────────┴────────┘",
    ].join("\n");

    expect(parseBunOutdatedTable(unicode)).toEqual([
      { name: "typescript", current: "7.0.2", update: "7.1.0", latest: "7.1.0" },
    ]);
  });

  test("classifyOutdatedDeps warns on dev patch drift by default and blocks minor/major/prod/strict", () => {
    const manifest: PackageManifest = {
      dependencies: {
        musememory: "latest",
        "prod-pkg": "1.0.0",
      },
      devDependencies: {
        "@biomejs/biome": "2.6.9",
        "bun-types": "1.4.5",
        typescript: "^7.0.2",
        "prerelease-dev": "1.0.0-rc.1",
      },
    };

    const rows = [
      { name: "musememory", current: "3.4.7", update: "3.6.0", latest: "3.6.0" },
      { name: "transitive-dep", current: "1.0.0", update: "2.0.0", latest: "2.0.0" },
      { name: "@biomejs/biome", current: "2.6.9", update: "2.6.10", latest: "2.6.10" },
      { name: "bun-types", current: "1.4.5", update: "1.5.0", latest: "1.5.0" },
      { name: "typescript", current: "7.0.2", update: "8.0.0", latest: "8.0.0" },
      { name: "prerelease-dev", current: "1.0.0-rc.1", update: "1.0.0", latest: "1.0.0" },
      { name: "prod-pkg", current: "1.0.0", update: "1.0.1", latest: "1.0.1" },
    ];

    const defaultResult = classifyOutdatedDeps(rows, manifest);
    expect(defaultResult.warnings.map((r) => r.name)).toEqual(["@biomejs/biome"]);
    expect(defaultResult.blocking.map((r) => r.name)).toEqual([
      "bun-types",
      "typescript",
      "prerelease-dev",
      "prod-pkg",
    ]);

    const strictResult = classifyOutdatedDeps(rows, manifest, { strict: true });
    expect(strictResult.warnings).toEqual([]);
    expect(strictResult.blocking.map((r) => r.name)).toEqual([
      "@biomejs/biome",
      "bun-types",
      "typescript",
      "prerelease-dev",
      "prod-pkg",
    ]);
  });

  test("strict mode is wired into dependency-refresh and cut-release while PR CI stays default", () => {
    const ci = readFileSync(join(ROOT, ".github/workflows/ci.yml"), "utf8");
    const refresh = readFileSync(join(ROOT, ".github/workflows/dependency-refresh.yml"), "utf8");
    const cutRelease = readFileSync(join(ROOT, "scripts/cut-release.ts"), "utf8");

    expect(ci).toContain("bun run check:deps\n");
    expect(refresh).toContain("bun run check:deps --strict");
    expect(cutRelease).toContain('"check:deps", "--strict"');
  });
});
