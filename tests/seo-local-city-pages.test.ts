import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";

const REPO_ROOT = path.resolve(__dirname, "..");
const readRepo = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, rel), "utf8");

describe("muse-seo gbp mode split and local city-pages playbook", () => {
  test("gbp.md owns Google Business Profile workings and enforces policy/anti-hallucination guardrails", () => {
    const gbp = readRepo("skills/agency/muse-seo/references/gbp.md");
    for (const needle of [
      "Ask Maps",
      "13 checks",
      "Map Pack",
      "Review Machine",
      "incentivize staff only",
      "business name",
      "sparse SERP",
      "Proxy CTR is dead",
      "Never invent",
      "EXIF",
    ]) {
      expect(gbp).toContain(needle);
    }
    expect(gbp.toLowerCase()).not.toContain("jacky");
    expect(gbp.toLowerCase()).not.toContain("chou");
  });

  test("local.md covers city-pages matrix, 6-point doorway test, schema, and delegates GBP work to muse-seo:gbp", () => {
    const local = readRepo("skills/agency/muse-seo/references/local.md");
    for (const needle of [
      "muse-seo:gbp",
      "references/gbp.md",
      "6-Point Doorway Page Test",
      "Swap test",
      "merge test",
      "Hub-and-Spoke Internal Linking",
      "FAQPage",
      "stopped showing FAQ rich results in 2026",
      "Practitioner & Team Bio Pages",
      "On-page fluff to skip",
      "Never invent",
    ]) {
      expect(local).toContain(needle);
    }
    expect(local.toLowerCase()).not.toContain("jacky");
    expect(local.toLowerCase()).not.toContain("chou");
  });

  test("aeo.md, audit.md, and SKILL.md cross-route GBP work to muse-seo:gbp", () => {
    expect(readRepo("skills/agency/muse-seo/references/aeo.md")).toContain("muse-seo:gbp");
    expect(readRepo("skills/agency/muse-seo/references/audit.md")).toContain("(`gbp`)");
    const skill = readRepo("skills/agency/muse-seo/SKILL.md");
    expect(skill).toContain("fifteen modes");
    expect(skill).toContain("| **gbp** |");
    expect(skill).toContain("[references/gbp.md](references/gbp.md)");
  });
});
