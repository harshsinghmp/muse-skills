import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { makeTempDir, removeTempDir, withTempDir } from "./helpers";

describe("tests/helpers: temp directory lifecycle", () => {
  test("makeTempDir creates a real directory under the OS temp root", () => {
    const dir = makeTempDir("muse-helper-test-");
    try {
      expect(existsSync(dir)).toBe(true);
    } finally {
      removeTempDir(dir);
    }
    expect(existsSync(dir)).toBe(false);
  });

  test("withTempDir removes the directory after a successful callback", () => {
    let captured = "";
    withTempDir((dir) => {
      captured = dir;
      expect(existsSync(dir)).toBe(true);
      return "ok";
    }, "muse-helper-test-");
    expect(existsSync(captured)).toBe(false);
  });

  test("withTempDir removes the directory when the callback throws", () => {
    // This is the leak that motivated the helper: a thrown assertion skipped cleanup.
    let captured = "";
    expect(() =>
      withTempDir((dir) => {
        captured = dir;
        throw new Error("boom");
      }, "muse-helper-test-"),
    ).toThrow("boom");
    expect(existsSync(captured)).toBe(false);
  });

  test("withTempDir removes the directory when an async callback rejects", async () => {
    let captured = "";
    await expect(
      withTempDir(async (dir) => {
        captured = dir;
        await Promise.resolve();
        throw new Error("async boom");
      }, "muse-helper-test-"),
    ).rejects.toThrow("async boom");
    expect(existsSync(captured)).toBe(false);
  });

  test("withTempDir returns the callback value", () => {
    const value = withTempDir(() => 42, "muse-helper-test-");
    expect(value).toBe(42);
  });
});
