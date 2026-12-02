import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/**
 * Shared test filesystem helpers.
 *
 * Before this module existed, 34 test files each inlined
 * `mkdtempSync(path.join(tmpdir(), "<prefix>"))` and most forgot to remove the
 * directory, leaving ~19 orphaned dirs in /tmp per full suite run.
 *
 * Prefer `withTempDir` over `makeTempDir`: it guarantees cleanup even when the
 * test throws, which is the failure mode that caused the leak.
 */

/** Create a temp directory. Callers are responsible for removing it. */
export function makeTempDir(prefix = "muse-test-"): string {
  return mkdtempSync(join(tmpdir(), prefix));
}

/** Remove a temp directory, ignoring a missing path. */
export function removeTempDir(dir: string): void {
  rmSync(dir, { recursive: true, force: true });
}

/**
 * Run `fn` with a fresh temp directory, always removing it afterwards.
 * Supports both sync and async callbacks.
 */
export function withTempDir<T>(fn: (dir: string) => T, prefix = "muse-test-"): T {
  const dir = makeTempDir(prefix);
  try {
    const result = fn(dir);
    if (result instanceof Promise) {
      return result.finally(() => removeTempDir(dir)) as T;
    }
    removeTempDir(dir);
    return result;
  } catch (error) {
    removeTempDir(dir);
    throw error;
  }
}
