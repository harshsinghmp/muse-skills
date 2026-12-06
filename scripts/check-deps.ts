#!/usr/bin/env bun
/**
 * check-deps — dependency smoke gate.
 *
 * Fails when a production direct dependency is behind the registry, when a
 * devDependency lags by a minor or major version (or any drift under
 * `--strict`), or when the pinned musememory MCP runtime cannot report its
 * version. Patch-only devDependency drift warns in default PR mode so an
 * unrelated patch release does not break open PRs mid-flight.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export interface OutdatedRow {
  name: string;
  current: string;
  update: string;
  latest: string;
}

export interface PackageManifest {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}

export interface OutdatedClassification {
  blocking: OutdatedRow[];
  warnings: OutdatedRow[];
}

const REPO_ROOT = join(import.meta.dir, "..");

function parseSemverTriple(version: string): [number, number, number] | null {
  const match = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(version.trim());
  if (!match) return null;
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

/** Return true only when `latest` advances solely the patch segment of `current`. */
export function isPatchOnlyUpgrade(current: string, latest: string): boolean {
  const cur = parseSemverTriple(current);
  const nxt = parseSemverTriple(latest);
  if (!cur || !nxt) return false;
  return cur[0] === nxt[0] && cur[1] === nxt[1] && nxt[2] > cur[2];
}

/** Parse the table printed by `bun outdated` (ASCII or box-drawing borders). */
export function parseBunOutdatedTable(stdout: string): OutdatedRow[] {
  const rows: OutdatedRow[] = [];
  for (const rawLine of stdout.split("\n")) {
    const line = rawLine.trim();
    if (!(line.startsWith("|") || line.startsWith("│"))) continue;
    if (line.includes("---") || line.includes("───")) continue;
    const cells = line
      .replace(/^[|│]|[|│]$/g, "")
      .split(/[|│]/)
      .map((cell) => cell.trim());
    if (cells.length !== 4 || cells[0] === "Package") continue;
    rows.push({
      name: cells[0].replace(/ \(dev\)$/, ""),
      current: cells[1],
      update: cells[2],
      latest: cells[3],
    });
  }
  return rows;
}

/** Partition outdated direct dependencies into blocking vs warn-only rows. */
export function classifyOutdatedDeps(
  rows: OutdatedRow[],
  pkg: PackageManifest,
  options: { strict?: boolean } = {},
): OutdatedClassification {
  const prodDeps = new Set(Object.keys(pkg.dependencies ?? {}));
  const devDeps = new Set(Object.keys(pkg.devDependencies ?? {}));
  const strict = options.strict ?? false;

  const blocking: OutdatedRow[] = [];
  const warnings: OutdatedRow[] = [];

  for (const row of rows) {
    // musememory is intentionally on the `latest` dist-tag: it is an owned project
    // evolving rapidly, so a patch release must not fail unrelated PRs. The runtime
    // start check below is the invariant.
    if (row.name === "musememory") continue;
    if (!(prodDeps.has(row.name) || devDeps.has(row.name))) continue;

    const isDevOnly = devDeps.has(row.name) && !prodDeps.has(row.name);
    if (isDevOnly && !strict && isPatchOnlyUpgrade(row.current, row.latest)) {
      warnings.push(row);
    } else {
      blocking.push(row);
    }
  }

  return { blocking, warnings };
}

function main(): void {
  const strict = process.argv.includes("--strict");
  const pkg = JSON.parse(readFileSync(join(REPO_ROOT, "package.json"), "utf8")) as PackageManifest;

  const outdated = spawnSync("bun", ["outdated"], { cwd: REPO_ROOT, encoding: "utf8", timeout: 60_000 });
  if (outdated.status !== 0 && outdated.status !== null) {
    console.error(outdated.stdout || outdated.stderr);
    console.error("❌ bun outdated failed; cannot verify the dependency surface.");
    process.exit(1);
  }

  const rows = parseBunOutdatedTable(outdated.stdout ?? "");
  const { blocking, warnings } = classifyOutdatedDeps(rows, pkg, { strict });

  if (warnings.length > 0) {
    console.warn("⚠️  Patch-only devDependency updates available (non-blocking without --strict):");
    for (const row of warnings) {
      console.warn(`   - ${row.name}: ${row.current} -> ${row.latest}`);
    }
  }

  if (blocking.length > 0) {
    console.error("❌ Direct dependencies are behind the registry:");
    for (const row of blocking) {
      console.error(`   - ${row.name}: ${row.current} -> ${row.latest}`);
    }
    console.error("   Run `bun update` and re-run the suite, or document a pin rationale.");
    process.exit(1);
  }

  const musememory = join(REPO_ROOT, "node_modules/.bin/musememory");
  if (!existsSync(musememory)) {
    console.error("❌ musememory binary is missing; run `bun install`.");
    process.exit(1);
  }
  const version = spawnSync(musememory, ["--version"], { encoding: "utf8", timeout: 15_000 });
  if (version.status !== 0) {
    console.error(`❌ musememory MCP runtime failed to start: ${version.stderr || version.stdout}`);
    process.exit(1);
  }

  console.log(`✅ dependencies current; ${version.stdout.trim() || "musememory"} starts cleanly.`);
}

if (import.meta.main) {
  main();
}
