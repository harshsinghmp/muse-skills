/**
 * Installer Node fallback contract.
 *
 * The remote installer supports Bun and Node (via pinned tsx). Bun-only module
 * APIs (`import.meta.dir`, `__dirname`) and globals (`Bun.spawnSync`,
 * `Bun.argv`) throw under Node/tsx, so the setup engine and doctor must stay
 * runtime-neutral and the installer must find Bun outside PATH when present.
 */

import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";

const REPO_ROOT = path.resolve(import.meta.dir, "..");
const read = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, rel), "utf8");

const NODE_FALLBACK_MODULES = [
  "scripts/harness-registry.ts",
  "scripts/export-commands.ts",
  "skills/core/muse-updateagents/scripts/doctor.ts",
  "skills/core/muse-updateagents/scripts/updateagents.ts",
  "skills/core/muse-updateagents/scripts/github-scaffold.ts",
  "skills/core/muse-new-project/scripts/new-project.ts",
];

describe("installer Node fallback compatibility", () => {
  test("setup engine and doctor avoid Bun-only module and global APIs", () => {
    for (const rel of NODE_FALLBACK_MODULES) {
      const content = read(rel);
      expect(content, `${rel} uses import.meta.dir`).not.toMatch(/\bimport\.meta\.dir\b/);
      expect(content, `${rel} uses __dirname`).not.toMatch(/\b__dirname\b/);
      expect(content, `${rel} uses Bun globals`).not.toMatch(/\bBun\./);
    }
  });

  test("installer finds Bun outside PATH before falling back to Node", () => {
    const installer = read("scripts/install.sh");
    expect(installer).toContain("find_bun()");
    expect(installer).toContain('"${HOME}/.local/bin/bun"');
    expect(installer).toContain('"${HOME}/.bun/bin/bun"');
    expect(installer).toContain('"${BUN_BIN}" "$@"');
    expect(installer).toContain('npx --yes tsx@4.19.2 "$@"');
  });
});
