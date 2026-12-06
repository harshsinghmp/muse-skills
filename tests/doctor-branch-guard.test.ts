import { describe, expect, test } from "bun:test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { runPortableDoctor } from "../skills/core-engine/muse-updateagents/scripts/doctor";
import { makeTempDir, removeTempDir, withTempDir } from "./helpers";

function workspaceWithHook(root: string, contents: string): string {
  mkdirSync(join(root, ".git", "hooks"), { recursive: true });
  writeFileSync(join(root, ".git", "hooks", "pre-commit"), contents, "utf8");
  return root;
}

const checkFor = (root: string) =>
  runPortableDoctor({ home: join(root, "home"), workspace: root }).checks.find((check) => check.id === "branch-guard");

describe("doctor reports the repository safety net", () => {
  test("flags a clone whose pre-commit hook has no branch guard", () => {
    withTempDir((root) => {
      workspaceWithHook(root, "#!/bin/sh\nmemory harvest-auto\n");
      const check = checkFor(root);
      expect(check?.ok).toBe(false);
      expect(check?.detail).toContain("install-hooks.sh");
    }, "muse-doctor-");
  });

  test("passes when the guard is installed", () => {
    withTempDir((root) => {
      workspaceWithHook(root, "#!/bin/sh\nbash scripts/hooks/branch-guard-pre-commit.sh || exit 1\n");
      expect(checkFor(root)?.ok).toBe(true);
    }, "muse-doctor-");
  });

  test("is advisory — a missing guard does not make the device broken", () => {
    withTempDir((root) => {
      workspaceWithHook(root, "#!/bin/sh\n");
      const report = runPortableDoctor({ home: join(root, "home"), workspace: root });
      expect(report.checks.find((check) => check.id === "branch-guard")?.ok).toBe(false);
      // Report health is decided by the blocking checks, not this one.
      expect(report.ok).toBe(
        report.checks.every((check) => check.ok || ["version-marker", "branch-guard"].includes(check.id)),
      );
    }, "muse-doctor-");
  });

  test("non-git directories are not flagged", () => {
    const root = makeTempDir("muse-nogit-");
    try {
      expect(checkFor(root)).toBeUndefined();
    } finally {
      removeTempDir(root);
    }
  });
});

describe("doctor --fix installs the guard", () => {
  test("runs the workspace installer when one exists", () => {
    withTempDir((root) => {
      workspaceWithHook(root, "#!/bin/sh\n");
      mkdirSync(join(root, "scripts", "hooks"), { recursive: true });
      writeFileSync(
        join(root, "scripts", "hooks", "install-hooks.sh"),
        '#!/bin/sh\nprintf "%s\\n" "bash scripts/hooks/branch-guard-pre-commit.sh" >> .git/hooks/pre-commit\n',
        "utf8",
      );
      const check = runPortableDoctor({ home: join(root, "home"), workspace: root, fix: true }).checks.find(
        (entry) => entry.id === "branch-guard",
      );
      expect(check?.ok).toBe(true);
      expect(check?.detail).toContain("installed by --fix");
    }, "muse-doctor-");
  });

  test("leaves an installed device alone — no scripts tree, no attempt", () => {
    withTempDir((root) => {
      workspaceWithHook(root, "#!/bin/sh\n");
      const check = runPortableDoctor({ home: join(root, "home"), workspace: root, fix: true }).checks.find(
        (entry) => entry.id === "branch-guard",
      );
      expect(check?.ok).toBe(false);
      expect(check?.detail).toContain("install-hooks.sh");
    }, "muse-doctor-");
  });
});
