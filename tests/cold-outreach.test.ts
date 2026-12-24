import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";

const REPO_ROOT = path.resolve(__dirname, "..");
const read = (file: string) => fs.readFileSync(path.join(REPO_ROOT, file), "utf8");

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(path.join(REPO_ROOT, dir), { withFileTypes: true })) {
    const rel = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(rel));
    else out.push(rel);
  }
  return out;
}

describe("cold outreach consolidation", () => {
  test("growth:cold is one integrated playbook with explicit cross-routes", () => {
    const cold = read("skills/agency-delivery/muse-growth/references/cold.md");
    expect(cold).toContain("single integrated playbook");
    expect(cold).toContain("Gooseworks 4-Tier Fit-Intent Matrix");
    expect(cold).toContain("Reply handling and handover");
    expect(cold).toContain("muse-content:copy");
    expect(cold).toContain("muse-crm:deliverability");
    expect(cold).toContain("muse-sales-enablement:objection");
    expect(cold).toContain("muse-analytics:reporting");
    expect(cold).toContain("muse-gtm");
  });

  test("growth mode table exposes cold and advertises fifteen modes", () => {
    const skill = read("skills/agency-delivery/muse-growth/SKILL.md");
    expect(skill).toContain("| **cold** |");
    expect(skill).toContain("fifteen modes");
    expect(skill).not.toMatch(/^aliases:.*"gtm"/m);
  });

  test("muse-gtm is scoped to Google Tag Manager and tag-level attribution", () => {
    const skill = read("skills/agency-delivery/muse-gtm/SKILL.md");
    expect(skill).toContain("Google Tag Manager");
    expect(skill).toContain("setup");
    expect(skill).toContain("conversions");
    expect(skill).not.toContain("Outbound & Developer GTM");
    expect(skill).not.toContain("cold email sequence");
  });

  test("former third-party integration name is absent from shipped content", () => {
    const shipped = [...walk("skills"), ...walk("docs"), "README.md", "CHANGELOG.md", "llms.txt", "skills.json"];
    const retiredToolName = ["ad", "plug"].join("");
    const offenders = shipped.filter((file) => read(file).toLowerCase().includes(retiredToolName));
    expect(offenders).toEqual([]);
  });
});
