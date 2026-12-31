import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";

const REPO_ROOT = path.resolve(__dirname, "..");
const readRepo = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, rel), "utf8");

describe("muse-smm X copywriting and hooks upgrade", () => {
  test("x.md carries MVV, formats, hook levers, non-redundant image hook, and diagnostics", () => {
    const content = readRepo("skills/agency/muse-smm/references/x.md");
    for (const needle of [
      "Minimum Viable Virality",
      "TOFU-vs-BOFU Scope Split",
      "7 X Written Formats",
      "8 Viral Hook Levers",
      "6 Explicit CTA Types",
      "Hook-last drafting",
      "Non-Redundant Image Hook Rule",
      "70/20/10 split",
      "click-vs-hold",
      "3 Cs",
    ]) {
      expect(content).toContain(needle);
    }
  });
});
