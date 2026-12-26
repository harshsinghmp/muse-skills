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

describe("muse-animate documentation accuracy (Stage 5)", () => {
  const animateRoot = "skills/design-interface/muse-animate";

  test("Motion acceleration guidance treats shorthands and transform strings as compositor-driven", () => {
    const docs = {
      skill: read(`${animateRoot}/SKILL.md`),
      motionDev: read(`${animateRoot}/references/motion-dev.md`),
      performance: read(`${animateRoot}/references/performance.md`),
      reviewChecklist: read(`${animateRoot}/references/review-checklist.md`),
    };
    const combined = Object.values(docs).join("\n");
    for (const stale of [
      "not hardware-accelerated",
      "drops frames under load",
      "drop frames under load",
      "run on the main thread",
      "shorthands under load",
      "`x`/`y`/`scale` on busy pages",
      "main thread (rAF)",
      "full `transform` string keeps it accelerated",
    ]) {
      expect(combined).not.toContain(stale);
    }
    for (const [name, content] of Object.entries(docs)) {
      const acceleratedBoth = content
        .split("\n")
        .some(
          (line) =>
            /`x`\/`y`\/`scale`/i.test(line) &&
            /`transform` strings?|full `transform`/i.test(line) &&
            /compositor|hardware-accelerated/i.test(line),
        );
      expect({ name, acceleratedBoth }).toEqual({ name, acceleratedBoth: true });
    }
    expect(combined).toMatch(/independent transforms are a Motion advantage over WAAPI\/CSS/i);
  });

  test("Motion mini import and spring examples use one verified API", () => {
    const motionDev = read(`${animateRoot}/references/motion-dev.md`);
    expect(motionDev).toContain('import { useAnimate } from "motion/react-mini"');
    const springDocs = [
      read(`${animateRoot}/SKILL.md`),
      motionDev,
      read(`${animateRoot}/references/review-checklist.md`),
      read(`${animateRoot}/references/css-animations.md`),
    ];
    for (const content of springDocs) {
      expect(content).not.toContain("framer-motion/mini");
      expect(content).toContain('{ type: "spring", visualDuration: 0.4, bounce: 0.2 }');
      expect(content).not.toContain('{ type: "spring", duration: 0.5, bounce: 0.2 }');
    }
    expect(motionDev).toContain("`duration` + `bounce` still works");
  });

  test("Anime.js v4.x section uses only verified named-export APIs", () => {
    const skill = read(`${animateRoot}/SKILL.md`);
    const other = read(`${animateRoot}/references/other-libraries.md`);
    const sectionMatch = other.match(/^## 1\. Anime\.js[^\n]*\n[\s\S]*?(?=^## 2\. )/m);
    expect(sectionMatch).not.toBeNull();
    const section = sectionMatch?.[0] ?? "";
    expect(section).toMatch(/^## 1\. Anime\.js v4\.x —/);
    expect(section).not.toMatch(/\b(?:current|latest)\b/i);
    expect(section).toContain('import { animate, createTimeline, stagger, svg, spring, steps, utils } from "animejs";');
    expect(section).toContain("ease:");
    expect(section).toContain("createTimeline({ autoplay: false");
    expect(section).toContain("svg.createDrawable(");
    expect(section).toContain("svg.createMotionPath(");
    expect(section).toContain("svg.morphTo(");
    expect(section).toContain("stagger(");
    expect(section).toContain("steps(5)");
    expect(section).toContain("spring({");
    expect(section).toContain("utils.round(0)");
    expect(section).toContain(".play()");
    expect(section).toContain(".seek(");
    expect(section).toContain(".revert()");
    for (const stale of [
      'import anime from "animejs"',
      "anime.stagger",
      "anime.timeline",
      "anime.setDashoffset",
      "anime.path",
      "anime.set(",
      "anime.get(",
      "anime.remove(",
      "easing:",
      '"steps(5)"',
      "round:",
    ]) {
      expect(section).not.toContain(stale);
    }
    expect(section).not.toMatch(/\banime\s*\(/);
    expect(section).not.toMatch(/spring\(\s*\d/);
    expect(skill).toContain("**Anime.js v4.x**");
  });
});
