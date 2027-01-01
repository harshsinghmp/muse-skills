import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";

const REPO_ROOT = path.resolve(__dirname, "..");
const readRepo = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, rel), "utf8");

function assertContainsAll(content: string, needles: string[]): void {
  for (const needle of needles) {
    expect(content).toContain(needle);
  }
}

describe("muse-growth positioning and CRO copy upgrade", () => {
  test("positioning.md covers sophistication ladder, trade-offs, alternatives, and Swap Test", () => {
    const rel = "skills/agency/muse-growth/references/positioning.md";
    const content = readRepo(rel);
    assertContainsAll(content, [
      "Market Sophistication Ladder",
      "Remove the Trade-Off",
      "Sell Out of the Alternatives",
      "Swap Test",
    ]);

    const steps = content
      .split("\n")
      .map((line) => line.match(/^(\d+)\.\s/))
      .filter(Boolean)
      .map((match) => Number(match?.[1]));
    expect(steps.length, rel).toBeGreaterThan(0);
    expect(new Set(steps).size, rel).toBe(steps.length);
    expect(steps, rel).toEqual(steps.map((_, idx) => idx + 1));
  });

  test("cro.md covers hero quote, live recency proof, and high-intent ad LP minimalism", () => {
    assertContainsAll(readRepo("skills/agency/muse-growth/references/cro.md"), [
      "Hero Quote & Live Recency Proof",
      "High-Intent Ad Landing Page Minimalism & Fix-Order Triage",
      "7-Block Minimal Order",
      "1 Page Per Promise, Not Per Ad",
      "7 Things to Delete",
      "Mobile-Data Phone Test & Fix Order",
    ]);
  });
});
