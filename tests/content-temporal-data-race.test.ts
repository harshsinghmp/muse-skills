import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";

const REPO_ROOT = path.resolve(__dirname, "..");

describe("muse-content video Temporal Data-Race archetype", () => {
  test("video.md documents Temporal Data-Race / Ranking Reveal short-form format", () => {
    const content = fs.readFileSync(path.join(REPO_ROOT, "skills/agency/muse-content/references/video.md"), "utf8");
    expect(content).toContain("Temporal Data-Race / Ranking Reveal");
    expect(content).toContain("video continuation seconds");
  });
});
