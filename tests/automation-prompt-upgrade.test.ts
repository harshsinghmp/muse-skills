import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";

const REPO_ROOT = path.resolve(__dirname, "..");
const readRepo = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, rel), "utf8");

describe("muse-automation prompt grounding and Socratic discovery upgrade", () => {
  test("prompt.md defines NEEDS INFO grounding and XML-tagged discovery flow with sequential steps", () => {
    const rel = "skills/agency/muse-automation/references/prompt.md";
    const content = readRepo(rel);
    for (const needle of ["NEEDS INFO", "<discovery_flow>", "<teaching_methodology>", "<conversation_style>"]) {
      expect(content).toContain(needle);
    }

    const steps = content
      .split("\n")
      .map((line) => line.match(/^(\d+)\.\s/))
      .filter(Boolean)
      .map((match) => Number(match?.[1]));
    expect(steps.length, rel).toBeGreaterThan(0);
    expect(new Set(steps).size, rel).toBe(steps.length);
    expect(steps, rel).toEqual(steps.map((_, idx) => idx + 1));
  });
});
