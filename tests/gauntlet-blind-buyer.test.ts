import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";

const REPO_ROOT = path.resolve(__dirname, "..");
const readRepo = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, rel), "utf8");

describe("muse-gauntlet-loop blind skeptical BUYER critic variant", () => {
  test("bar-selection-and-blind-critique.md defines the bounded blind BUYER gate", () => {
    const content = readRepo("skills/quality/muse-gauntlet-loop/references/bar-selection-and-blind-critique.md");
    for (const needle of ["Blind Skeptical `BUYER` Critic Variant", "STOPPED", "SCROLLED", "NEEDS INFO", "3 rounds"]) {
      expect(content).toContain(needle);
    }
  });
});
