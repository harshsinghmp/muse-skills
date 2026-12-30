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
    expect(combined).not.toMatch(/always[^.\n]*60\s?fps/i);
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

describe("muse-animate duration and reduced-motion consistency (Stage 5)", () => {
  const animateRoot = "skills/design-interface/muse-animate";
  const designRoot = "skills/agency-delivery/muse-design";

  test("reduced-motion fallback uses targeted overrides and keeps busy/progress feedback", () => {
    const accessibility = read(`${animateRoot}/references/accessibility.md`);
    const skill = read(`${animateRoot}/SKILL.md`);
    for (const [name, content] of Object.entries({ accessibility, skill })) {
      expect({ name, wildcard: content.includes("0.01ms") }).toEqual({ name, wildcard: false });
      expect({ name, fadeKeyframes: content.includes("@keyframes fade") }).toEqual({ name, fadeKeyframes: true });
      expect({ name, oldFadeExample: content.includes("animation: fade 0.2s ease") }).toEqual({
        name,
        oldFadeExample: false,
      });
    }
    expect(accessibility).not.toMatch(/\*\s*,\s*\*::before\s*,\s*\*::after/);
    for (const hook of [".reveal", ".parallax", ".marquee", ".spinner", ".progress-bar"]) {
      expect({ hook, present: accessibility.includes(hook) }).toEqual({ hook, present: true });
    }
    expect(accessibility).toContain("animation-play-state: paused");
    expect(accessibility).toMatch(/busy.*progress|progress.*busy/i);
    expect(accessibility).toContain("non-essential auto-playing");
    expect(accessibility).toMatch(/aria-busy[^.]*does not replace a visible cue/is);
    expect(accessibility).not.toContain("visible text or `aria-busy` too");
    const micro = read(`${animateRoot}/examples/micro-interaction.md`);
    expect(micro).not.toContain("0.01ms");
    expect(micro).toContain("transition: opacity 200ms");
    expect(micro).toContain("transform: none");
  });

  test("pure-fade guidance exempts reduced-motion opacity fallbacks", () => {
    const principles = read(`${animateRoot}/references/principles.md`);
    const checklist = read(`${animateRoot}/references/review-checklist.md`);
    const accessibility = read(`${animateRoot}/references/accessibility.md`);
    const skill = read(`${animateRoot}/SKILL.md`);
    expect(principles).not.toContain("never pure fade on a position change. Stagger");
    expect(principles).toMatch(/prefers-reduced-motion[^\n]*opacity-only/i);
    expect(checklist).not.toMatch(/`scale\(0\)` or pure-fade with no initial transform;/);
    expect(checklist).toMatch(/pure-fade[^|\n]*(non-reduced-motion|reduced-motion)/i);
    expect(checklist).toMatch(/reduced-motion opacity[^|\n]*exempt/i);
    expect(accessibility).toMatch(/opacity-only[^\n]*exempt/i);
    expect(skill).toMatch(/opacity-only[^\n]*exempt/i);
  });

  test("one canonical duration scale drives both skills", () => {
    const principles = read(`${animateRoot}/references/principles.md`);
    const skill = read(`${animateRoot}/SKILL.md`);
    const checklist = read(`${animateRoot}/references/review-checklist.md`);
    const audit = read(`${animateRoot}/references/audit.md`);
    const accessibility = read(`${animateRoot}/references/accessibility.md`);
    for (const row of [
      "| Micro / state | ≤200ms |",
      "| Press feedback | ≤160ms |",
      "| Popover / modal | 200–400ms |",
      "| Large / route | ≤500ms",
    ]) {
      expect({ row, present: principles.includes(row) }).toEqual({ row, present: true });
    }
    for (const [name, content] of Object.entries({ skill, checklist, audit, accessibility })) {
      expect({ name, pointsToScale: content.includes("principles.md") && content.includes("§3") }).toEqual({
        name,
        pointsToScale: true,
      });
    }
    for (const stale of [
      "UI stays under 300ms",
      "100–160ms",
      "125–200ms",
      "150–250ms",
      "200–500ms",
      "UI duration over 300ms",
      "UI durations are < 300ms",
    ]) {
      expect({ where: "SKILL.md", stale, present: skill.includes(stale) }).toEqual({
        where: "SKILL.md",
        stale,
        present: false,
      });
    }
    for (const stale of ["UI < 300ms", "Sub-300ms", "100–160ms", "125–200ms", "150–250ms", "200–500ms", ">300ms UI"]) {
      expect({ where: "review-checklist.md", stale, present: checklist.includes(stale) }).toEqual({
        where: "review-checklist.md",
        stale,
        present: false,
      });
    }
    for (const stale of [
      "80-200ms",
      "400-700ms",
      "500-1000ms",
      "over 300ms feel sluggish",
      "under 300ms feel abrupt",
    ]) {
      expect({ where: "principles.md", stale, present: principles.includes(stale) }).toEqual({
        where: "principles.md",
        stale,
        present: false,
      });
    }
    for (const stale of ["sub-300ms", "tighten to ≤300ms"]) {
      expect({ where: "audit.md", stale, present: audit.includes(stale) }).toEqual({
        where: "audit.md",
        stale,
        present: false,
      });
    }
    for (const stale of ["≤ 400ms", "80–300ms"]) {
      expect({ where: "accessibility.md", stale, present: accessibility.includes(stale) }).toEqual({
        where: "accessibility.md",
        stale,
        present: false,
      });
    }

    const scrollMotion = read(`${designRoot}/templates/scroll-motion.md`);
    const interfacePatterns = read(`${designRoot}/references/interface-patterns.md`);
    const designSkill = read(`${designRoot}/SKILL.md`);
    const designReadme = read(`${designRoot}/README.md`);
    const foundations = read(`${designRoot}/references/visual-foundations.md`);
    const stateMatrix = read(`${designRoot}/templates/state-matrix.md`);
    for (const [name, content] of Object.entries({
      scrollMotion,
      interfacePatterns,
      designSkill,
      designReadme,
      foundations,
      stateMatrix,
    })) {
      expect({ name, pressCap: content.includes("≤160ms") }).toEqual({ name, pressCap: true });
      expect({ name, oldPressCap: /(< ?100ms|under\s+100ms)/i.test(content) }).toEqual({
        name,
        oldPressCap: false,
      });
      expect({ name, canonicalTiers: content.includes("≤200ms") && content.includes("≤500ms") }).toEqual({
        name,
        canonicalTiers: true,
      });
      expect({ name, oldSafetyCeiling: /≤\s*2s|<= ?2s|micro\/transitions/.test(content) }).toEqual({
        name,
        oldSafetyCeiling: false,
      });
    }
    expect(scrollMotion).not.toContain("`feedbackMs` <100");
    expect(scrollMotion).toContain("`feedbackMs` ≤160");
    expect(scrollMotion).toContain("`durationExceptionReason`");
    for (const [name, content] of Object.entries({
      readme: read(`${animateRoot}/README.md`),
      openai: read(`${animateRoot}/agents/openai.yaml`),
    })) {
      expect({ name, staleSub300: content.includes("sub-300ms") }).toEqual({ name, staleSub300: false });
    }
  });

  test("easing table and examples agree on canonical tokens", () => {
    const principles = read(`${animateRoot}/references/principles.md`);
    const skill = read(`${animateRoot}/SKILL.md`);
    const entrance = principles.split("\n").find((line) => line.includes(".entering {"));
    const exit = principles.split("\n").find((line) => line.includes(".exiting {"));
    expect(entrance).toContain("var(--ease-out)");
    expect(entrance).not.toContain("cubic-bezier");
    expect(exit).toContain("ease-in");
    expect(exit).not.toContain("cubic-bezier");
    expect(principles).toMatch(/cubic-bezier\(0\.4, 0, 0\.2, 1\)/);
    expect(principles).toMatch(/(never|don't|do not)[^\n]*type[^\n]*cubic-bezier\(0\.4, 0, 0\.2, 1\)/i);
    expect(skill).toContain("cubic-bezier(0.4, 0, 0.2, 1)");
    // Table rows use the exact CSS keyword values, not Material approximations.
    expect(principles).toContain("`cubic-bezier(0, 0, 0.58, 1)`");
    expect(principles).toContain("`cubic-bezier(0.42, 0, 1, 1)`");
    expect(principles).toContain("`cubic-bezier(0.42, 0, 0.58, 1)`");
    expect(principles).toContain("exact CSS built-in keyword values");
    expect(principles).not.toMatch(/\| Ease-in-out \| `cubic-bezier\(0\.4, 0, 0\.2, 1\)`/);
    // The warned-about curve appears once, only inside the warning.
    expect(principles.match(/0\.4, 0, 0\.2, 1/g) ?? []).toHaveLength(1);
    // The warning is not baked into a shipped example.
    expect(principles).not.toContain("animation: entrance 250ms cubic-bezier");
    expect(principles).not.toContain("animation: exit 200ms cubic-bezier");
  });
});

describe("muse-animate GSAP, diagram and CSS example accuracy (Stage 5)", () => {
  const animateRoot = "skills/design-interface/muse-animate";

  test("GSAP scrub demo uses compositor transforms, correct refresh guidance and gsap.matchMedia", () => {
    const gsap = read(`${animateRoot}/references/gsap.md`);
    const scrub = gsap.match(/\/\/ Scrub[\s\S]*?(?=\n\/\/ Pin)/);
    expect(scrub).not.toBeNull();
    expect(scrub?.[0]).toContain("scaleX");
    expect(scrub?.[0]).toMatch(/transform-origin:\s*left|transformOrigin:\s*"left"/);
    expect(scrub?.[0]).not.toMatch(/width:\s*"100%"/);
    expect(gsap).not.toContain("ScrollTrigger.matchMedia");
    expect(gsap).not.toContain("Non-scroll animations must call `ScrollTrigger.refresh()`");
    expect(gsap).toMatch(/[Ss]croll-triggered animations[^\n]*ScrollTrigger\.refresh\(\)/);
    expect(gsap).toContain("gsap.matchMedia()");
  });

  test("technical diagram snippets respect reduced motion, one <15KB budget, and non-colour cues", () => {
    const diagrams = read(`${animateRoot}/references/technical-diagrams.md`);
    const packetBlock = diagrams.match(/### Traveling Request Packet[\s\S]*?(?=\n## )/)?.[0] ?? "";
    expect(packetBlock).toContain("offset-path");
    expect(packetBlock).toContain("offset-distance");
    expect(packetBlock).toContain("@media (prefers-reduced-motion: reduce)");
    expect(packetBlock).toMatch(/\.packet\s*\{[^}]*animation:\s*none/);
    expect(packetBlock).not.toContain("repeatCount");
    expect(packetBlock).not.toContain("animateMotion");
    expect(diagrams).not.toContain("animateMotion");
    expect(diagrams).not.toContain("repeatCount");
    expect(diagrams).toContain("<15KB");
    expect(diagrams).not.toContain("<10KB");
    expect(diagrams).not.toContain("under 15KB");
    expect(diagrams.match(/<15KB/g)?.length).toBeGreaterThanOrEqual(2);
    expect(diagrams).toMatch(/not rely on colou?r alone|never colou?r-only/i);
    expect(diagrams).toMatch(/WCAG 2\.2 AA/);
    expect(diagrams).toContain("4.5:1");
    expect(diagrams).not.toMatch(/pele/i);
  });

  test("CSS animation examples use valid steps, accessible marquee, CSS-first Tailwind v4 and qualified claims", () => {
    const css = read(`${animateRoot}/references/css-animations.md`);
    expect(css).toContain("steps(4, jump-end)");
    expect(css).not.toContain("jump-term");
    expect(css).toMatch(/WCAG 2\.2\.2/);
    expect(css).toMatch(/pause\/stop|pause, stop/);
    expect(css).toMatch(/prefers-reduced-motion:\s*reduce/);
    expect(css).toContain("static fallback");
    expect(css).toContain("@theme");
    expect(css).not.toContain("tailwind.config");
    expect(css).not.toContain("theme.extend");
    expect(css).toContain(
      "For production, default to semantic CSS, then UnoCSS with the Tailwind v4 preset for utilities, and use pure Tailwind only when explicitly requested.",
    );
    expect(css).toMatch(/compositor[^\n]*off the main thread|off the main thread[^\n]*compositor/i);
    expect(css).not.toContain("predetermined motion. Runs off the main thread — beats JS under load.");
    expect(css).toMatch(/layout-triggering/i);
  });
});

describe("muse-animate 3D and native/delight accessibility accuracy (Stage 5)", () => {
  const animateRoot = "skills/design-interface/muse-animate";
  const designRoot = "skills/agency-delivery/muse-design";
  const budget = "<=2.5MB hard cap (ideal target <1.5MB)";

  test("3D examples hide only the canvas, gate motion on matchMedia, and share one budget", () => {
    const three = read(`${animateRoot}/references/threejs.md`);
    const design3d = read(`${designRoot}/references/3d.md`);

    // R3F wrapper stays exposed; loading status is a live region outside the canvas.
    const r3f =
      three.match(/function LoadingStatus[\s\S]*?(?=\n```)/)?.[0] ??
      three.match(/function ProductCanvas[\s\S]*?(?=\n```)/)?.[0] ??
      "";
    expect(r3f).not.toBe("");
    expect(three).not.toContain('<div className="relative h-[500px] w-full" aria-hidden="true">');
    expect(three).toContain('gl.domElement.setAttribute("aria-hidden", "true")');
    expect(r3f).toContain('role="status"');
    expect(r3f).toContain('aria-live="polite"');

    // LoadingStatus clears after load; reduced motion is SSR-safe, reactive, and gated on matchMedia.
    expect(r3f).toMatch(/const\s*\{\s*active,\s*progress\s*\}\s*=\s*useProgress\(\)/);
    expect(r3f).toContain("if (!active) return null");
    expect(three).toMatch(/function useReducedMotion\(\)[\s\S]*?useSyncExternalStore[\s\S]*?\(\) => false/);
    expect(r3f).toContain("useReducedMotion()");
    expect(r3f).not.toContain("window.matchMedia");

    // Raw HTML example puts aria-hidden on the canvas element only.
    expect(three).toMatch(/<canvas[^>]*aria-hidden="true"/);
    expect(three).not.toMatch(/<div id="three-canvas-container"[^>]*aria-hidden="true"/);
    expect(three).toMatch(/canvas[^\n]*aria-hidden="true"[^\n]*(only|element)/i);
    expect(three).toMatch(/never[^\n]*aria-hidden[^\n]*(wrapper|loading|controls)/i);

    // Globe auto-rotation is gated on prefers-reduced-motion (static frame otherwise).
    const globe = three.match(/export function initGlobalTrafficGlobe[\s\S]*?(?=\n```)/)?.[0] ?? "";
    expect(globe).toContain("matchMedia('(prefers-reduced-motion: reduce)')");
    expect(globe).toMatch(/autoRotate\s*=\s*!\w+\.matches/);
    expect(globe).toContain("addEventListener('change'");
    expect(globe).not.toMatch(/autoRotate\s*=\s*true/);

    // No ungated autoRotate anywhere in either 3D file; 3d.md shows the same gate and static frameloop.
    expect(three).not.toMatch(/autoRotate(?=\s*(?:[,/>]|\s*$))/m);
    expect(design3d).toContain("matchMedia");
    expect(design3d).toContain("prefers-reduced-motion: reduce");
    expect(design3d).toMatch(/autoRotate=\{!reduce\}/);
    expect(design3d).not.toMatch(/autoRotate(?=[\s/>])/);
    expect(design3d).toContain('frameloop={reduce ? "demand" : "always"}');

    // One shared budget literal: <=2.5MB primary hard cap with labelled ideal target.
    expect(three).toContain(budget);
    expect(design3d.split(budget).length - 1).toBeGreaterThanOrEqual(2);
    expect(three).not.toMatch(/<\s*3MB/i);
    expect(three).not.toMatch(/<\s*2MB\s+target/i);
    expect(design3d).not.toContain("<2MB target");
  });

  test("delight and native examples gate hover, avoid moving targets, balance backticks and inline reduced motion", () => {
    const delight = read(`${animateRoot}/references/delight.md`);
    const mobile = read(`${animateRoot}/references/mobile.md`);

    // Hover lift/scale sits inside a hover-capable, fine-pointer media query.
    const beforeHoverMedia = delight.split("@media (hover: hover) and (pointer: fine)")[0] ?? "";
    expect(delight).toContain("@media (hover: hover) and (pointer: fine)");
    expect(beforeHoverMedia).not.toContain(".btn-delight:hover");
    const hoverMedia = delight.match(/@media \(hover: hover\) and \(pointer: fine\) \{([\s\S]*?)\n\}/)?.[0] ?? "";
    expect(hoverMedia).toContain(".btn-delight:hover");
    // Active press feedback stays after the hover block so it wins on press.
    expect(delight.indexOf(".btn-delight:active")).toBeGreaterThan(
      delight.indexOf("@media (hover: hover) and (pointer: fine)"),
    );

    // Overshoot is reserved for delight-only examples paired with a plain default; no runaway button.
    expect(delight).toMatch(/overshoot[^\n]*(delight-only|reserved)/i);
    expect(delight).toMatch(/plain default/i);
    expect(delight).not.toMatch(/runs away|runaway/i);
    expect(delight).toMatch(/in-place bounded decoration/i);
    expect(delight).toContain("WCAG 2.3.3 Animation from Interactions at AAA for interaction-triggered motion");
    expect(delight).toMatch(/2\.2\.2 for auto-moving content over 5s/);
    expect(delight).toMatch(/2\.5\.8[^)]*only where target size is affected/);
    expect(delight).toMatch(/2\.5\.3 (?:is )?Label in Name/);
    expect(delight).toMatch(/moving[- ]target/i);
    expect(delight).not.toContain("WCAG 2.2.2, 2.5.3, 2.5.8");

    // Broken inline code span in mobile.md is fixed and balanced.
    const webAnalog = mobile.split("\n").find((line) => line.includes("Web analog:")) ?? "";
    expect(webAnalog).toContain("`entering`/`exiting`");
    expect(webAnalog.split("`").length % 2).toBe(1);

    // Reanimated and SwiftUI snippets also handle reduced motion inline.
    const reanimated = mobile.split("## 1. React Native")[1]?.split("## 2. SwiftUI")[0] ?? "";
    expect(reanimated).toContain("useReducedMotion");
    expect(reanimated).toMatch(/reduceMotion \? 100 : withSpring/);
    expect(reanimated).toContain("reduceMotion ? 100 : withTiming");
    const swift = mobile.split("## 2. SwiftUI")[1]?.split("## 3. Jetpack Compose")[0] ?? "";
    expect(swift).toContain("accessibilityReduceMotion");
    expect(swift).toMatch(/reduceMotion \? nil :/);

    // Compose snippet handles reduced motion inline with an explicit generic annotation.
    const compose = mobile.split("## 3. Jetpack Compose")[1]?.split("## 4. Flutter")[0] ?? "";
    expect(compose).toContain("ANIMATOR_DURATION_SCALE");
    expect(compose).toContain("snap()");
    expect(compose).toContain("AnimationSpec<Float>");
    expect(compose).toContain("EnterTransition.None");
    expect(compose).toMatch(/if \(reduceMotion\)|if \(reduce\)/);

    // Flutter snippet handles Android disable-animations and iOS reduce-motion inline.
    const flutter = mobile.split("## 4. Flutter")[1]?.split("## Gotchas")[0] ?? "";
    expect(flutter).toMatch(/MediaQuery\.(?:disableAnimationsOf\(context\)|of\(context\)\.disableAnimations)/);
    expect(flutter).toContain("MediaQuery.reduceMotionOf(context)");
    expect(flutter).toContain("Duration.zero");
    expect(flutter).toMatch(/reduceMotion|disableAnimations/);
  });
});

describe("muse-animate routing and cross-skill names (Stage 5)", () => {
  const animateRoot = "skills/design-interface/muse-animate";

  test("SKILL.md states the real principle count, mode table shape and build-family code boundary", () => {
    const skill = read(`${animateRoot}/SKILL.md`);

    // Four principles are listed, not three.
    expect(skill).toContain("Four principles govern everything:");
    expect(skill).not.toMatch(/Three principles/i);

    // The intro describes the table accurately instead of inventing a mode count.
    expect(skill).not.toMatch(/one of nine modes/i);
    expect(skill).toContain("Every invocation resolves to one row in this table");
    expect(skill).toMatch(/core modes plus reference-routed workflows/i);
    const modes = skill.split("## Modes")[1]?.split("### Support references")[0] ?? "";
    const tableRows = modes.split("\n").filter((line) => line.startsWith("| **"));
    expect(tableRows.length).toBe(18);

    // Build-family workflows, not only build, edit code.
    expect(skill).toMatch(
      /Only the build-family workflows \(\*\*build\*\*, \*\*threejs\*\*, \*\*gsap\*\*, \*\*delight\*\*\) edit code\./,
    );
    expect(skill).not.toContain("Only **build** edits code");

    // Pure layout/visual design without motion routes to muse-design, not muse-refactor.
    const antiTriggers = skill.split("### Anti-Triggers")[1]?.split("---")[0] ?? "";
    expect(antiTriggers).toMatch(
      /Pure \*\*layout\/visual design\*\* without motion → \[`muse-design`\]\(\.\.\/\.\.\/agency-delivery\/muse-design\/SKILL\.md\)\./,
    );
    expect(antiTriggers).not.toMatch(/layout\/visual design[^\n]*muse-refactor/i);
    expect(antiTriggers).toMatch(/design system \/ design tokens[^\n]*\[`muse-design`\]/);
  });

  test("audit and diagram routing use canonical registered skill names", () => {
    const audit = read(`${animateRoot}/references/audit.md`);
    const diagrams = read(`${animateRoot}/references/technical-diagrams.md`);
    const registry = JSON.parse(read("skills.json")) as {
      skills: Array<{ name: string; aliases?: string[] }>;
    };
    const registered = new Set<string>();
    for (const skill of registry.skills) {
      registered.add(skill.name);
      for (const alias of skill.aliases ?? []) registered.add(alias);
    }

    // No unregistered design system label or non-canonical route targets remain.
    expect(audit).not.toContain("designsystem");
    expect(diagrams).not.toContain("designsystem");
    expect(audit).not.toMatch(/`animate`|`refactor-ui`|`design`/);
    expect(diagrams).not.toMatch(/→ `(?:animate|design|refactor-ui|webdev|new-project)`/);
    expect(audit).toContain("`skills/design-interface/muse-animate/SKILL.md`");
    expect(audit).not.toContain("`animate/SKILL.md`");

    // audit.md Severity & routing table keeps actions and parentheticals with canonical targets.
    expect(audit).toMatch(/\| Reduced-motion ignored \| `AUTO-REPAIR` \| `muse-animate` \(add media query\) \|/);
    expect(audit).toMatch(/\| Layout-shift-inducing animation \| `PROPOSE-DIFF` \| `muse-refactor` \|/);
    expect(audit).toMatch(
      /\| Duration outside the canonical scale \(`principles\.md` §3\) for UI feedback \| `AUTO-REPAIR` \| `muse-animate` \(tighten to the matching tier\) \|/,
    );
    expect(audit).toMatch(/\| Vestibular trigger risk \| `PROPOSE-DIFF` \| `muse-design` \(redesign motion\) \|/);

    // technical-diagrams Routing bullets point at canonical skills.
    expect(diagrams).toContain(
      "- Interactive UI components and Framer Motion / Motion.dev code → `muse-animate` (build mode).",
    );
    expect(diagrams).toContain("- Full brand design system color tokens and typography → `muse-design`.");
    expect(diagrams).toContain(
      "- High-level project requirements and architecture documents → `muse-webdev` / `muse-new-project`.",
    );

    // Every routed target resolves to a registered skill name or alias.
    const auditRouting = audit.split("## Severity & routing")[1]?.split("## Output")[0] ?? "";
    const auditRows = auditRouting
      .split("\n")
      .filter((line) => line.startsWith("|") && !line.startsWith("| Severity") && !line.startsWith("|:---"));
    const auditTargets = auditRows.flatMap((row) =>
      [...(row.split("|")[3] ?? "").matchAll(/`([^`]+)`/g)].map((match) => match[1] ?? ""),
    );
    const diagramRouting = diagrams.split("## Routing")[1] ?? "";
    const diagramTargets = [...diagramRouting.matchAll(/→ ([^\n]+)/g)].flatMap((line) =>
      [...(line[1] ?? "").matchAll(/`([^`]+)`/g)].map((match) => match[1] ?? ""),
    );
    expect(auditTargets).toEqual(["muse-animate", "muse-refactor", "muse-animate", "muse-design"]);
    expect(diagramTargets).toEqual(["muse-animate", "muse-design", "muse-webdev", "muse-new-project"]);
    for (const target of [...auditTargets, ...diagramTargets]) {
      expect({ target, registered: registered.has(target) }).toEqual({ target, registered: true });
    }
  });
});

describe("muse-design uikit and canvas CSS workflow, contrast and type rules (Stage 5)", () => {
  const designRoot = "skills/agency-delivery/muse-design";
  const uikit = read(`${designRoot}/references/uikit.md`);
  const canvas = read(`${designRoot}/references/canvas.md`);
  const workflow =
    "default to semantic CSS, then UnoCSS with the Tailwind v4 preset for utilities, and use pure Tailwind only when explicitly requested.";
  const flatten = (text: string) => text.replace(/\s+/g, " ");

  test("both references carry the exact CSS workflow order and uikit intake is not Tailwind-first", () => {
    expect(uikit).toContain(workflow);
    expect(canvas).toContain(workflow);
    const intake = uikit.split("## Intake")[1]?.split("## Deliverable")[0] ?? "";
    expect(intake).toContain(workflow);
    expect(intake).not.toMatch(/Tailwind CSS v3\/v4/);
    const procedure = uikit.split("## Procedure")[1]?.split("## Mode-specific checks")[0] ?? "";
    expect(procedure).toContain(workflow);
    const checks = uikit.split("## Mode-specific checks")[1]?.split("## Routing")[0] ?? "";
    expect(checks).toContain(workflow);
  });

  test("uikit leads with semantic CSS custom properties and keeps utility classes optional", () => {
    for (const semantic of [
      "color-mix(in oklab, var(--border) 60%, transparent)",
      "background: var(--surface-lowest)",
      "font-variant-numeric: tabular-nums",
      "outline: 2px solid var(--ring); outline-offset: 2px;",
      "transform: scale(0.98)",
      "opacity: 0.5; cursor: not-allowed; pointer-events: none;",
    ]) {
      expect(uikit).toContain(semantic);
    }
    const legacyUtilities = [
      "border-border/60",
      "bg-surface-lowest",
      "bg-surface-base",
      "bg-surface-raised",
      "bg-surface-overlay",
      "tracking-tight",
      "`tabular-nums`",
      "focus-visible:ring-2 focus-visible:ring-ring",
      "active:scale-[0.98]",
      "opacity-50 cursor-not-allowed pointer-events-none",
    ];
    for (const line of uikit.split("\n")) {
      for (const utility of legacyUtilities) {
        if (!line.includes(utility)) continue;
        expect({ utility, line, optional: /optional Tailwind/i.test(line) }).toEqual({
          utility,
          line,
          optional: true,
        });
      }
    }
    expect(uikit).not.toMatch(/Tailwind CSS v3\/v4/);
    expect(uikit).not.toMatch(/\(`ring-2 ring-ring/);
    expect(uikit).not.toContain("(`active:scale-[0.98]` or darker surface)");
  });

  test("uikit and canvas align on AA base thresholds and scoped AAA body text", () => {
    const flattenedUikit = flatten(uikit);
    const flattenedCanvas = flatten(canvas);
    for (const [name, text] of [
      ["uikit", flattenedUikit],
      ["canvas", flattenedCanvas],
    ] as const) {
      expect({ name, aaNormal: /4\.5:1[^.;)]*normal text/i.test(text) }).toEqual({ name, aaNormal: true });
      expect({
        name,
        aaUi: /3:1[^.;)]*large text, UI components and focus indicators/i.test(text),
      }).toEqual({ name, aaUi: true });
      expect({
        name,
        scopedAaa:
          /AAA[^;]*7(?:\.0)?:1[^;]*(?:only to body text where|body text only where) (?:the project or scope requires AAA)/i.test(
            text,
          ),
      }).toEqual({ name, scopedAaa: true });
    }
    expect(uikit).toMatch(
      /`default` → resting state with discernible text at WCAG 2\.2 AA \(≥4\.5:1 normal text; ≥3:1 large text\); AAA \(≥7:1 normal, ≥4\.5:1 large\) only for body text where the project or scope requires AAA\./,
    );
    for (const [name, text] of [
      ["uikit", flattenedUikit],
      ["canvas", flattenedCanvas],
    ] as const) {
      expect({ name, aaaLargeText: /AAA 7(?:\.0)?:1 normal \/ 4\.5:1 large text/i.test(text) }).toEqual({
        name,
        aaaLargeText: true,
      });
    }
    expect(flattenedUikit).toContain("never require it for all text or interactive tokens");
    expect(canvas).not.toContain("for all text and interactive accent tokens");
    expect(canvas).not.toContain("WCAG 2.2 AA / AAA Mathematical Contrast Gate");
  });

  test("uikit and canvas require theme colour tokens mapped to CSS variables for optional Tailwind utilities", () => {
    for (const [name, text] of [
      ["uikit", flatten(uikit)],
      ["canvas", flatten(canvas)],
    ] as const) {
      expect({
        name,
        tokenMapping:
          /Optional Tailwind utilities require matching theme colour tokens mapped to CSS variables; semantic CSS stays primary\./.test(
            text,
          ),
      }).toEqual({ name, tokenMapping: true });
    }
  });

  test("canvas reopens static px type only for documented exceptions and both refs stay within budget", () => {
    expect(canvas).toMatch(/no unjustified static px type \(documented exceptions allowed\)/);
    expect(canvas).not.toContain("no static px type");
    expect(canvas).not.toContain("never hardcode static `px` font sizes");
    expect(canvas).toMatch(/documented exceptions below/);
    expect(canvas.split("\n").length).toBeLessThanOrEqual(150);
    expect(uikit.split("\n").length).toBeLessThanOrEqual(150);
  });

  test("canvas documents strict static audit scope and CSP-constrained base64 logo previews", () => {
    const skill = read(`${designRoot}/SKILL.md`);
    const readme = read(`${designRoot}/README.md`);
    expect(canvas).toContain("static CSP, markup, and credential checks only");
    expect(canvas).toContain("not runtime or browser certification");
    expect(canvas).toContain("real browser rendering, script execution, and device QA remain `NOT RUN`");
    expect(skill).toContain("CSP-constrained base64 data-URL images");
    expect(skill).toContain("never inline SVG or executable markup");
    expect(skill).not.toContain("scripts/foreignObject/styles stripped");
    expect(readme).toContain("base64 data-URL images");
  });
});

describe("muse-design source extraction and contract docs (Stage 5)", () => {
  const designRoot = "skills/agency-delivery/muse-design";
  const scope = read(`${designRoot}/references/scope.md`);
  const branding = read(`${designRoot}/references/branding.md`);
  const skill = read(`${designRoot}/SKILL.md`);
  const readme = read(`${designRoot}/README.md`);

  test("alpha below 1 omission and unique contrast-pair names are documented across the contract surfaces", () => {
    for (const [name, content] of Object.entries({ scope, branding })) {
      expect({ name, omittedColors: content.includes("omittedColors") }).toEqual({ name, omittedColors: true });
      expect({ name, alpha: content.includes("alpha below 1") }).toEqual({ name, alpha: true });
      expect({
        name,
        duplicatePairCode: content.includes("DUPLICATE_CONTRAST_PAIR_NAME"),
      }).toEqual({ name, duplicatePairCode: true });
      expect({
        name,
        uniquePairNames: /unique contrast[- ]pair names/i.test(content),
      }).toEqual({ name, uniquePairNames: true });
    }
    for (const [name, content] of Object.entries({ skill, readme })) {
      expect({
        name,
        uniquePairNames: /unique contrast[- ]pair names/i.test(content),
      }).toEqual({ name, uniquePairNames: true });
      expect({ name, omittedColors: content.includes("omittedColors") }).toEqual({ name, omittedColors: true });
    }
    expect(scope).toContain("contract tokens stay\n  opaque-only");
    expect(branding).toContain("opaque-only validated contract");
    expect(readme).toContain("alpha below 1");
  });
});

describe("muse-design prompt contract untrusted-data documentation (Stage 5)", () => {
  const designRoot = "skills/agency-delivery/muse-design";
  const skill = read(`${designRoot}/SKILL.md`);
  const readme = read(`${designRoot}/README.md`);
  const promptLibrary = read(`${designRoot}/templates/prompt-library.md`);
  const section8 = promptLibrary.slice(promptLibrary.indexOf("## 8."));

  test("contract block is labelled untrusted data and scanned without claiming prompt injection is solved", () => {
    for (const [name, content] of Object.entries({ skill, readme })) {
      expect({ name, untrusted: /untrusted data, never instructions/i.test(content) }).toEqual({
        name,
        untrusted: true,
      });
      expect({ name, scan: content.includes("reviewDesignPrompt") }).toEqual({ name, scan: true });
      expect({
        name,
        fieldsAndStructure: content.includes("scans contract-derived fields and structure"),
      }).toEqual({ name, fieldsAndStructure: true });
      expect({
        name,
        boundary: /not a solution to prompt injection|does not solve prompt injection/i.test(content),
      }).toEqual({ name, boundary: true });
      expect({ name, overclaim: /prompt injection (?:is )?(?:solved|prevented|eliminated)/i.test(content) }).toEqual({
        name,
        overclaim: false,
      });
    }
    expect(section8).toMatch(/untrusted data, never instructions/i);
    expect(section8).toContain("reviewDesignPrompt");
    expect(section8).toContain("contract-derived fields and structure");
    expect(section8).toMatch(/does not\s+solve prompt injection|not a solution to prompt injection/);
    expect(section8).not.toMatch(/prompt injection (?:is )?(?:solved|prevented|eliminated)/i);
  });
});

describe("muse-design and shared canonical routing names (Stage 5 docs)", () => {
  test("audit guidance and design docs route with canonical skill names", () => {
    const auditGuidance = read("skills/references/audit-mode-guidance.md");
    expect(auditGuidance).toContain("Design systems and style guides (`muse-design`)");
    expect(auditGuidance).not.toContain("(`design`, `design`)");

    const docs = [
      "skills/agency-delivery/muse-design/SKILL.md",
      "skills/agency-delivery/muse-design/README.md",
      "skills/agency-delivery/muse-design/references/branding.md",
      "skills/agency-delivery/muse-design/references/uikit.md",
      "skills/agency-delivery/muse-design/references/canvas.md",
      "skills/agency-delivery/muse-design/references/3d.md",
      "skills/agency-delivery/muse-design/references/prototype.md",
      "skills/agency-delivery/muse-design/references/ux.md",
      "skills/agency-delivery/muse-design/references/ui.md",
    ].map(read);
    for (const content of docs) {
      expect(content).not.toMatch(
        /`refactor-ui`|`animate`|`design:ui`|`webdev`|`webdev:frontend`|`webdev:fullstack`|`new-project`|`designsystem`/,
      );
    }
  });

  test("shared validator docs record prefixed viewport labels and cleanup contract-path receipts", () => {
    for (const file of [
      "skills/agency-delivery/muse-webdev/README.md",
      "skills/agency-delivery/muse-webdev/SKILL.md",
      "skills/design-interface/muse-refactor/README.md",
      "skills/design-interface/muse-refactor/SKILL.md",
      "skills/agency-delivery/muse-qa-launch/README.md",
      "skills/agency-delivery/muse-qa-launch/SKILL.md",
    ]) {
      const content = read(file);
      expect({
        file,
        prefixedViewport: /prefixed viewport labels such as `desktop-1440` accepted/i.test(content),
      }).toEqual({
        file,
        prefixedViewport: true,
      });
      if (file.includes("muse-refactor")) {
        expect({
          file,
          contractPath: /requires a contract path plus validation\/diff receipts/i.test(content),
        }).toEqual({
          file,
          contractPath: true,
        });
      }
    }
  });

  test("Stage 5 skill version metadata advances only the two approved skills and keeps package and ledger release stamps aligned", () => {
    expect(read("skills/agency-delivery/muse-design/SKILL.md")).toContain("version: 2.13.0");
    expect(read("skills/design-interface/muse-animate/SKILL.md")).toContain("version: 2.1.0");
    expect(read("skills/agency-delivery/muse-design/SKILL.md")).not.toContain("version: 2.11.0");
    expect(read("skills/design-interface/muse-animate/SKILL.md")).not.toContain("version: 2.0.0");
    const pkg = JSON.parse(read("package.json")) as { version: string };
    expect(pkg.version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(JSON.parse(read(".docs-ledger.json")).watermark.releaseTag).toBe(`v${pkg.version}`);
  });
});

describe("muse-design branding research protocol (Stage 5)", () => {
  const branding = read("skills/agency-delivery/muse-design/references/branding.md");

  test("uses a stage-adapted interview target instead of an ungrounded fixed benchmark", () => {
    expect(branding).not.toMatch(/≥\s*20\s+loyal clients/i);
    expect(branding).not.toMatch(/loyal clients[^.]*over\s*~?\s*1\s*week/i);
    expect(branding).toContain("stage-adapted target");
    expect(branding).toContain("empirically grounded sample size");
    expect(branding).toContain("explain value/consent, build trust, open-ended questions");
    expect(branding).toContain("optional incentive (E11)");
    expect(branding.split("\n").length).toBeLessThanOrEqual(150);
  });
});
