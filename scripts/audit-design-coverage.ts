#!/usr/bin/env bun
/**
 * audit-design-coverage.ts — verify the muse-design §5 register coverage matrix.
 *
 * The committed matrix maps every P0/P1 coverage-register row to a shipped
 * muse-design file and an existing section anchor. This gate fails when:
 *   - an entry is missing, duplicated, or has an invalid priority,
 *   - the P0/P1 counts drift from the recorded register totals,
 *   - a target file is outside the shipped skill or does not exist,
 *   - an anchor is absent from its target file.
 *
 * Usage: bun scripts/audit-design-coverage.ts [--json]
 */
import fs from "node:fs";
import path from "node:path";

const REPO_ROOT = path.resolve(import.meta.dir, "..");
const DESIGN_DIR = path.join(REPO_ROOT, "skills/agency-delivery/muse-design");
const MATRIX_PATH = path.join(REPO_ROOT, "tests/fixtures/muse-design-coverage-matrix.json");

export interface CoverageEntry {
  id: string;
  priority: "P0" | "P1";
  file: string;
  anchor: string;
}

export interface CoverageMatrix {
  version: number;
  register: string;
  expectedCounts: Record<"P0" | "P1", number>;
  consolidation: Record<string, string>;
  entries: CoverageEntry[];
}

export interface CoverageAuditResult {
  ok: boolean;
  total: number;
  counts: Record<"P0" | "P1", number>;
  errors: string[];
}

export function auditDesignCoverage(matrixPath = MATRIX_PATH): CoverageAuditResult {
  const errors: string[] = [];
  let matrix: CoverageMatrix;
  try {
    matrix = JSON.parse(fs.readFileSync(matrixPath, "utf8")) as CoverageMatrix;
  } catch (error) {
    return {
      ok: false,
      total: 0,
      counts: { P0: 0, P1: 0 },
      errors: [`cannot read coverage matrix: ${(error as Error).message}`],
    };
  }

  if (!Array.isArray(matrix.entries)) {
    return { ok: false, total: 0, counts: { P0: 0, P1: 0 }, errors: ["coverage matrix has no entries"] };
  }

  const counts: Record<"P0" | "P1", number> = { P0: 0, P1: 0 };
  const seen = new Set<string>();
  const designRoot = path.resolve(DESIGN_DIR) + path.sep;

  for (const entry of matrix.entries) {
    if (!entry || typeof entry.id !== "string" || entry.id.trim() === "") {
      errors.push("entry with missing id");
      continue;
    }
    if (seen.has(entry.id)) {
      errors.push(`${entry.id}: duplicate register ID`);
      continue;
    }
    seen.add(entry.id);

    if (entry.priority !== "P0" && entry.priority !== "P1") {
      errors.push(`${entry.id}: priority must be P0 or P1 (got ${String(entry.priority)})`);
      continue;
    }
    counts[entry.priority] += 1;

    if (typeof entry.file !== "string" || entry.file.trim() === "") {
      errors.push(`${entry.id}: missing target file`);
      continue;
    }
    const resolved = path.resolve(REPO_ROOT, entry.file);
    if (!resolved.startsWith(designRoot)) {
      errors.push(`${entry.id}: target file is outside muse-design: ${entry.file}`);
      continue;
    }
    if (!fs.existsSync(resolved)) {
      errors.push(`${entry.id}: target file does not exist: ${entry.file}`);
      continue;
    }
    if (typeof entry.anchor !== "string" || entry.anchor.trim() === "") {
      errors.push(`${entry.id}: missing anchor for ${entry.file}`);
      continue;
    }
    const content = fs.readFileSync(resolved, "utf8");
    const lines = content.split("\n").map((line) => line.trim());
    if (!lines.includes(entry.anchor.trim())) {
      errors.push(`${entry.id}: anchor not found in ${entry.file}: ${entry.anchor}`);
    }
  }

  for (const priority of ["P0", "P1"] as const) {
    const expected = matrix.expectedCounts?.[priority];
    if (typeof expected !== "number") {
      errors.push(`expectedCounts.${priority} is missing`);
    } else if (counts[priority] !== expected) {
      errors.push(`expected ${expected} ${priority} entries, found ${counts[priority]}`);
    }
  }

  return { ok: errors.length === 0, total: matrix.entries.length, counts, errors };
}

function main(): void {
  const result = auditDesignCoverage();
  if (Bun.argv.includes("--json")) {
    console.log(JSON.stringify(result, null, 2));
  } else if (result.ok) {
    console.log(
      `✅ Design coverage audit passed: ${result.total}/${result.total} P0/P1 register IDs mapped (P0 ${result.counts.P0}, P1 ${result.counts.P1}).`,
    );
  } else {
    console.error("❌ Design coverage audit failed:");
    for (const error of result.errors) console.error(`  - ${error}`);
  }
  if (!result.ok) process.exit(1);
}

if (import.meta.main) main();
