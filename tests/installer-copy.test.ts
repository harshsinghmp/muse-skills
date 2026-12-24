/**
 * Installer copy must match the shipped package.
 *
 * The banner still said "MIT License." after the Apache-2.0 migration, and the
 * flag help still said "45 skills" after the 46th skill landed. Both are keyed
 * to the canonical manifests here so future bumps fail loudly.
 */

import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";

const REPO_ROOT = path.resolve(import.meta.dir, "..");
const INSTALLER = path.join(REPO_ROOT, "scripts", "install.sh");

function manifestFacts(): { license: string; skillCount: number } {
  const pkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "package.json"), "utf8")) as { license?: string };
  const registry = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "skills.json"), "utf8")) as {
    skills?: unknown[];
  };
  if (!pkg.license) throw new Error("package.json is missing license");
  if (!Array.isArray(registry.skills)) throw new Error("skills.json is missing skills[]");
  return { license: pkg.license, skillCount: registry.skills.length };
}

describe("installer copy matches the shipped package", () => {
  test("license banner matches package.json", () => {
    const installer = fs.readFileSync(INSTALLER, "utf8");
    const { license } = manifestFacts();
    expect(installer).toContain(`Curated suite of `);
    expect(installer).toContain(`. ${license} License.`);
    expect(installer).not.toMatch(/\bMIT License\b/);
    expect(installer).not.toMatch(/\bMIT\b/);
  });

  test("every skill-count phrase matches skills.json", () => {
    const installer = fs.readFileSync(INSTALLER, "utf8");
    const { skillCount } = manifestFacts();
    const mentions = [...installer.matchAll(/\b(\d+)\s+(?:[A-Za-z]+\s+){0,3}(?:skills?|departments?)\b/gi)].map(
      (match) => ({ text: match[0], count: Number(match[1]) }),
    );
    expect(mentions.length).toBeGreaterThanOrEqual(5);
    const drifted = mentions.filter((mention) => mention.count !== skillCount);
    expect(drifted).toEqual([]);
  });
});
