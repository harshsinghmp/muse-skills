import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";

const REPO_ROOT = path.resolve(__dirname, "..");

describe("muse-design socials Print Monograph archetype", () => {
  test("socials.md includes X 4:5 monograph carousel dims and HTML/Playwright Print Monograph pattern", () => {
    const content = fs.readFileSync(path.join(REPO_ROOT, "skills/design/muse-design/references/socials.md"), "utf8");
    expect(content).toContain("Print Monograph");
    expect(content).toContain("1600×2000");
    expect(content).toContain("Playwright");
  });
});
