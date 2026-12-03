import { describe, expect, test } from "bun:test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { auditTempDirCleanup } from "../scripts/audit-temp-dirs";
import { withTempDir } from "./helpers";

function scaffold(root: string, files: Record<string, string>): void {
  for (const [rel, body] of Object.entries(files)) {
    const abs = join(root, rel);
    mkdirSync(join(abs, ".."), { recursive: true });
    writeFileSync(abs, body, "utf8");
  }
}

describe("audit-temp-dirs: production temp cleanup guard", () => {
  test("passes when an allocator has a matching remover", () => {
    withTempDir((root) => {
      scaffold(root, {
        "scripts/ok.ts": `
          import { mkdtempSync, rmSync } from "node:fs";
          const dir = mkdtempSync("/tmp/x-");
          try { work(); } finally { rmSync(dir, { recursive: true, force: true }); }
        `,
      });
      const audit = auditTempDirCleanup(root);
      expect(audit.valid).toBe(true);
      expect(audit.violations).toEqual([]);
    }, "muse-audit-temp-");
  });

  test("flags the exact regression that shipped: allocate, never remove", () => {
    withTempDir((root) => {
      scaffold(root, {
        // Mirrors the old new-project Instatic branch: cleanup only on success.
        "skills/new-project/scripts/broken.ts": `
          import { mkdtempSync } from "node:fs";
          const stagingDir = mkdtempSync("/tmp/instatic-scaffold-");
          let cloned = false;
          try {
            cloned = attemptClone(stagingDir);
          } catch {
            cloned = false;
          }
        `,
      });
      const audit = auditTempDirCleanup(root);
      expect(audit.valid).toBe(false);
      expect(audit.violations).toHaveLength(1);
      expect(audit.violations[0].file).toContain("broken.ts");
      expect(audit.violations[0].allocators).toBe(1);
      expect(audit.violations[0].removers).toBe(0);
    }, "muse-audit-temp-");
  });

  test("ignores files that never allocate a temp dir", () => {
    withTempDir((root) => {
      scaffold(root, { "scripts/plain.ts": "export const x = 1;\n" });
      const audit = auditTempDirCleanup(root);
      expect(audit.valid).toBe(true);
      expect(audit.violations).toEqual([]);
    }, "muse-audit-temp-");
  });

  test("skips non-production directories", () => {
    withTempDir((root) => {
      scaffold(root, {
        "tests/leaky.test.ts": "mkdtempSync('/tmp/x-');\n",
        "node_modules/pkg/index.ts": "mkdtempSync('/tmp/x-');\n",
      });
      const audit = auditTempDirCleanup(root);
      expect(audit.valid).toBe(true);
    }, "muse-audit-temp-");
  });

  test("the real repository is clean", () => {
    const root = join(import.meta.dir, "..");
    const audit = auditTempDirCleanup(root);
    expect(audit.scanned).toBeGreaterThan(0);
    expect(
      audit.violations,
      `production temp dirs without cleanup: ${audit.violations.map((v) => v.file).join(", ")}`,
    ).toEqual([]);
  });
});
