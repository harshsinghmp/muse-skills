/**
 * Temp-directory leak guard.
 *
 * A `mkdtempSync` in production code without a matching cleanup leaks a real
 * directory on someone's machine. That is not hypothetical: `new-project`'s
 * Instatic branch removed its staging clone only on the success path, and 60
 * directories (2.1GB) accumulated before anyone noticed.
 *
 * This guard fails when a production file allocates a temp directory but never
 * removes one. It checks for the *presence* of cleanup, not its control flow:
 * proving a `finally` wraps every path needs a real parser, whereas "allocates
 * but never releases" catches the regression that actually happened and stays
 * readable.
 *
 * Scope is production code (`skills/`, `scripts/`). Tests are excluded on
 * purpose: they allocate sandboxes constantly and `tests/helpers.ts` already
 * owns that contract.
 */

import { readFileSync } from "node:fs";
import { join, relative } from "node:path";

export interface TempDirViolation {
  file: string;
  allocators: number;
  removers: number;
}

export interface TempDirAudit {
  valid: boolean;
  scanned: number;
  violations: TempDirViolation[];
}

const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "build", "coverage", ".agents", ".memory"]);

/** Files that legitimately allocate without removing, with the reason. */
const ALLOWLIST: Record<string, string> = {};

function walk(root: string, out: string[]): void {
  const fs = require("node:fs") as typeof import("node:fs");
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      walk(join(root, entry.name), out);
    } else if (entry.isFile() && entry.name.endsWith(".ts")) {
      out.push(join(root, entry.name));
    }
  }
}

export function auditTempDirCleanup(root: string): TempDirAudit {
  const files: string[] = [];
  for (const dir of ["skills", "scripts"]) {
    const abs = join(root, dir);
    try {
      walk(abs, files);
    } catch {
      // A missing top-level dir is not a violation.
    }
  }

  const violations: TempDirViolation[] = [];
  for (const file of files) {
    const rel = relative(root, file);
    if (rel in ALLOWLIST) continue;

    const source = readFileSync(file, "utf8");
    const allocators = (source.match(/\bmkdtempSync\s*\(/g) ?? []).length;
    if (allocators === 0) continue;

    const removers = (source.match(/\brmSync\s*\(/g) ?? []).length;
    if (removers === 0) {
      violations.push({ file: rel, allocators, removers });
    }
  }

  return { valid: violations.length === 0, scanned: files.length, violations };
}
