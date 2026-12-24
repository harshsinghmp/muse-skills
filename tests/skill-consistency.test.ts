import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";

const REPO_ROOT = path.resolve(__dirname, "..");
const read = (file: string) => fs.readFileSync(path.join(REPO_ROOT, file), "utf8");

describe("skill documentation consistency (#380)", () => {
  test("lease window, layer count, packet sections, and database caps agree", () => {
    expect(read("skills/context-orchestration/muse-coupling-router/scripts/worktree-federation.ts")).not.toContain(
      "300 * 1000",
    );
    expect(read("skills/agency-delivery/muse-design/references/scope.md")).not.toContain("5 analysis layers");

    const relay =
      read("skills/context-orchestration/muse-relay/SKILL.md") +
      read("skills/context-orchestration/muse-relay/README.md");
    expect(relay).not.toContain("7-section");
    expect(relay).not.toContain("7 outbound");
    expect(relay).not.toContain("All 7");
    expect(relay).not.toContain("/handoff");

    const database = read("skills/agency-delivery/muse-database/SKILL.md");
    expect(database).not.toContain("100 rows × 10 cols");
    expect(database).toContain("10,000-row cap");
  });

  test("updatedocs and updateagents report the real step/asset counts", () => {
    const updatedocs =
      read("skills/core-engine/muse-updatedocs/SKILL.md") + read("skills/core-engine/muse-updatedocs/README.md");
    expect(updatedocs).not.toContain("20-Step");
    expect(updatedocs).not.toContain("All 20");
    expect(updatedocs).not.toContain("all 20");

    const updateagents = read("skills/core-engine/muse-updateagents/README.md");
    expect(updateagents).not.toContain("13-Asset");
    expect(updateagents).toContain("14-Asset");
  });

  test("ordered procedures have unique step numbers", () => {
    const steps = (file: string) =>
      read(file)
        .split("\n")
        .map((line) => line.match(/^(\d+)\.\s/))
        .filter(Boolean)
        .map((match) => Number(match?.[1]));
    for (const file of [
      "skills/agency-delivery/muse-paidads/references/audit.md",
      "skills/agency-delivery/muse-sales-enablement/references/demo.md",
    ]) {
      const numbers = steps(file);
      expect(numbers.length).toBeGreaterThan(3);
      expect(new Set(numbers).size).toBe(numbers.length);
    }
    expect(read("skills/agency-delivery/muse-paidads/references/audit.md")).toContain("## Severity & routing");
  });

  test("no dated, host-specific, or internal-batch claims in shipped docs", () => {
    expect(read("skills/reflection-maintenance/muse-clean-system-cache/SKILL.md")).not.toContain("2026-10-08");
    const mobile = [
      "skills/agency-delivery/muse-mobile/SKILL.md",
      "skills/agency-delivery/muse-mobile/README.md",
      "skills/agency-delivery/muse-mobile/references/expo.md",
      "skills/agency-delivery/muse-mobile/scripts/expo-scaffold.ts",
    ]
      .map(read)
      .join("\n");
    expect(mobile).not.toContain("SDK 52");
    expect(mobile).not.toContain("~52.0.0");

    const gtm = read("skills/agency-delivery/muse-gtm/SKILL.md") + read("skills/quality-review/muse-pua/SKILL.md");
    expect(gtm).not.toContain("lane-a-");
    expect(gtm).not.toContain("lane-d-");

    const ledger = read("skills/context-orchestration/muse-evidence-ledger/SKILL.md");
    expect(ledger).not.toContain("Post-hook**: `handoff`");
    expect(ledger).not.toContain("invoke `handoff`");
  });

  test("gtm is scoped to Google Tag Manager and tag-level attribution, not launch or outbound", () => {
    const gtm = read("skills/agency-delivery/muse-gtm/SKILL.md");
    expect(gtm).not.toContain('"launch audit"');
    expect(gtm).not.toContain("gtm launch audit");
    expect(gtm).toContain("Google Tag Manager");
    expect(gtm).not.toContain("cold email sequence");
    expect(read("skills/agency-delivery/muse-growth/references/launch.md")).toContain(
      "Launch-readiness & anti-puffery audit",
    );
  });
});
