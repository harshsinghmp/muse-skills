import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";

const REPO_ROOT = path.resolve(__dirname, "..");
const readRepo = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, rel), "utf8");

describe("muse-paidads meta direct-response ad script upgrade", () => {
  test("meta.md carries the 6-part ad script architecture with sequential steps", () => {
    const rel = "skills/agency/muse-paidads/references/meta.md";
    const content = readRepo(rel);
    for (const needle of [
      "6-Part Direct-Response Ad Script Architecture",
      "Mute Test",
      "3-Nods Rule",
      "4.0–4.7★",
      "Langer, Blank & Chanowitz 1978",
      "5 beginner traps",
    ]) {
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
