import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  type Baseline,
  checkHarnessHealth,
  checkSurfaceSignals,
  detectRetirementSignals,
  droppedSignals,
  growthSignals,
  readBaseline,
  releaseHealthIssues,
  strictFailures,
} from "../scripts/check-harness-health";
import { type Harness, type HarnessRegistry, loadHarnessRegistry } from "../scripts/harness-registry";

const registry = loadHarnessRegistry();
const gemini = registry.harnesses.find((harness) => harness.id === "gemini") as Harness;
const qwen = registry.harnesses.find((harness) => harness.id === "qwen") as Harness;

describe("harness retirement detection", () => {
  test("catches the real Gemini retirement announcement", () => {
    const html = `<html><body><h1>An important update</h1>
      <p>Announcement for the sunsetting of Gemini CLI in favor of Antigravity CLI, a more robust, agent-first platform.</p>
      <p>Gemini CLI will also remain accessible via paid API keys.</p></body></html>`;
    const signals = detectRetirementSignals(html, gemini);
    expect(signals.length).toBeGreaterThan(0);
    expect(signals[0]).toContain("sunsetting");
  });

  test("catches a signal that exists only in meta tags", () => {
    // The real Gemini blog rendered its announcement client-side; the only
    // server-side copy lived in <title> and <meta description>.
    const html = `<html><head><title>An important update: Transitioning Gemini CLI to Antigravity CLI</title>
      <meta name="description" content="Announcement for the sunsetting of Gemini CLI in favor of Antigravity CLI." /></head>
      <body><div id="root"></div></body></html>`;
    const signals = detectRetirementSignals(html, gemini);
    expect(signals.length).toBeGreaterThan(0);
    expect(signals.join(" ")).toContain("sunsetting");
  });

  test("does not read a deprecated file format as a retired harness", () => {
    // Qwen Code's docs say TOML is deprecated; the harness itself is fine.
    const html = `<html><body><h1>Commands</h1>
      <p>Custom commands now use Markdown format. TOML format is deprecated but still supported for backwards compatibility.</p>
      <p>Qwen Code commands are triggered through specific prefixes.</p></body></html>`;
    expect(detectRetirementSignals(html, qwen)).toEqual([]);
  });

  test("ignores retirement language that names a different product", () => {
    const html = "<p>We are retiring the old dashboard in favour of the new one.</p>";
    expect(detectRetirementSignals(html, qwen)).toEqual([]);
  });

  test("flags a docs page that no longer mentions the path we write to", () => {
    const opencode = registry.harnesses.find((harness) => harness.id === "opencode") as Harness;
    const substantial = `<p>${"Documentation about agent configuration. ".repeat(80)}</p>`;
    const stillThere = `${substantial}<p>Put commands in .opencode/commands/</p>`;
    const gone = `${substantial}<p>Use the new plugin registry instead.</p>`;

    expect(checkSurfaceSignals(stillThere, opencode).ok).toBe(true);
    expect(checkSurfaceSignals(gone, opencode).ok).toBe(false);
  });

  test("keeps hyphenated paths intact when vendors insert <wbr> word-break tags", () => {
    const cursor = registry.harnesses.find((harness) => harness.id === "cursor") as Harness;
    const substantial = `<p>${"Documentation about agent configuration. ".repeat(80)}</p>`;
    // docs.grok.com renders ~/.cursor/commands/ with <wbr> after each segment.
    const page = `${substantial}<code>~/<wbr/>.<wbr/>cursor/<wbr/>commands/</code>`;
    const result = checkSurfaceSignals(page, cursor);
    expect(result.matched).toContain(".cursor/commands");
    expect(result.ok).toBe(true);
  });

  test("a short or JS-only page is inconclusive, never a surface failure", () => {
    const opencode = registry.harnesses.find((harness) => harness.id === "opencode") as Harness;
    // Login wall / client-rendered shell: nothing to judge from.
    expect(checkSurfaceSignals("<html><body><div id=root></div></body></html>", opencode).ok).toBe(true);
  });

  test("a rewritten page that drops a baseline signal is a regression", () => {
    const baseline: Baseline = {
      generatedAt: "2026-11-01",
      harnesses: { opencode: { matched: [".opencode/commands", "commands/"], signals: [] } },
    };
    // Still documents one path (so surface-changed would not fire) but lost one.
    expect(droppedSignals(baseline, "opencode", ["commands/"])).toEqual([".opencode/commands"]);
    expect(droppedSignals(baseline, "opencode", ["commands/", ".opencode/commands"])).toEqual([]);
    // A harness with no baseline entry cannot regress.
    expect(droppedSignals(baseline, "roo", [])).toEqual([]);
    expect(droppedSignals(null, "opencode", [])).toEqual([]);
  });

  test("growth is reported separately from a regression", () => {
    const baseline: Baseline = {
      generatedAt: "2026-11-01",
      harnesses: { opencode: { matched: ["commands/"], signals: [] } },
    };
    const grown = growthSignals(baseline, [
      { harness: "opencode", status: "active", signal: "ok", matched: ["commands/", ".opencode/commands"] },
    ]);
    expect(grown).toEqual({ opencode: [".opencode/commands"] });

    const unchanged = growthSignals(baseline, [
      { harness: "opencode", status: "active", signal: "ok", matched: ["commands/"] },
    ]);
    expect(unchanged).toEqual({});
    // A brand-new harness counts as growth, never as a regression.
    expect(growthSignals(baseline, [{ harness: "roo", status: "active", signal: "ok", matched: ["x"] }])).toEqual({
      roo: ["x"],
    });
  });

  test("the committed baseline is populated for every harness with documented signals", () => {
    const baseline = readBaseline(join(import.meta.dir, "..", "harness-health.baseline.json"));
    expect(baseline).not.toBeNull();
    expect(baseline?.generatedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const ids = Object.keys(baseline?.harnesses ?? {});
    expect(ids).toContain("opencode");
    expect(ids).toContain("windsurf");
    for (const id of ids) {
      expect((baseline?.harnesses[id].matched ?? []).length).toBeGreaterThan(0);
    }
    // Sanity: the file is parseable JSON, not a stub.
    JSON.parse(readFileSync(join(import.meta.dir, "..", "harness-health.baseline.json"), "utf8"));
  });

  test("offline mode reports every active harness without fetching", async () => {
    const findings = await checkHarnessHealth({ offline: true });
    expect(findings.length).toBe(registry.harnesses.filter((harness) => harness.status === "active").length);
    expect(findings.every((finding) => finding.signal === "ok")).toBe(true);
    expect(findings.every((finding) => finding.status === "active")).toBe(true);
  });

  test("--all includes legacy and skills-only harnesses", async () => {
    const findings = await checkHarnessHealth({ offline: true, includeAll: true });
    expect(findings.map((finding) => finding.harness)).toContain("codex");
    expect(findings.map((finding) => finding.harness)).toContain("gemini");
  });
});

const REPO_ROOT = join(import.meta.dir, "..");
const substantialPage = (signals: string[]) =>
  `<html><body><p>${"Documentation about agent commands and configuration. ".repeat(60)}</p>${signals
    .map((signal) => `<p>${signal}</p>`)
    .join("")}</body></html>`;

function oneHarness(harness: Harness): HarnessRegistry {
  return { ...registry, harnesses: [harness] };
}

describe("live harness health offline-safe guards", () => {
  test("a redirect to a non-allowlisted host is a strict and release failure", async () => {
    const opencode = registry.harnesses.find((harness) => harness.id === "opencode") as Harness;
    const findings = await checkHarnessHealth({
      registry: oneHarness(opencode),
      baseline: null,
      fetcher: async () => ({
        html: substantialPage([".opencode/commands"]),
        finalUrl: "https://continuumcode.ai/guides/opencode-commands/",
      }),
    });
    expect(findings).toHaveLength(1);
    expect(findings[0].signal).toBe("redirected-unofficial");
    expect(findings[0].evidence).toContain("continuumcode.ai");
    expect(strictFailures(findings).map((finding) => finding.harness)).toEqual(["opencode"]);
    expect(releaseHealthIssues(findings).map((finding) => finding.harness)).toEqual(["opencode"]);
  });

  test("an allowlisted redirect reports moved: release-blocking, strict-warning", async () => {
    const opencode = registry.harnesses.find((harness) => harness.id === "opencode") as Harness;
    const findings = await checkHarnessHealth({
      registry: oneHarness(opencode),
      baseline: null,
      fetcher: async () => ({
        html: substantialPage([".opencode/commands"]),
        finalUrl: "https://opencode.ai/docs/agents/",
      }),
    });
    expect(findings[0].signal).toBe("moved");
    expect(findings[0].evidence).toContain("https://opencode.ai/docs/agents/");
    expect(strictFailures(findings)).toEqual([]);
    expect(releaseHealthIssues(findings).map((finding) => finding.harness)).toEqual(["opencode"]);
  });

  test("unreachable pages stay non-fatal for strict and release checks", async () => {
    const opencode = registry.harnesses.find((harness) => harness.id === "opencode") as Harness;
    const findings = await checkHarnessHealth({
      registry: oneHarness(opencode),
      baseline: null,
      fetcher: async () => null,
    });
    expect(findings[0].signal).toBe("unreachable");
    expect(strictFailures(findings)).toEqual([]);
    expect(releaseHealthIssues(findings)).toEqual([]);
  });

  test("skills-only regressions fail strict, while legacy retirement stays informational", async () => {
    const codex = registry.harnesses.find((harness) => harness.id === "codex") as Harness;
    const codexFindings = await checkHarnessHealth({
      registry: oneHarness(codex),
      includeAll: true,
      baseline: null,
      fetcher: async () => ({
        html: substantialPage(["skills"]),
        finalUrl: codex.docs,
      }),
    });
    expect(codexFindings[0].signal).toBe("surface-changed");
    expect(strictFailures(codexFindings).map((finding) => finding.harness)).toEqual(["codex"]);

    const legacyFindings = await checkHarnessHealth({
      registry: oneHarness(gemini),
      includeAll: true,
      baseline: null,
      fetcher: async () => ({
        html: "<p>Gemini CLI is retiring in favour of Antigravity CLI.</p>",
        finalUrl: gemini.docs,
      }),
    });
    expect(legacyFindings[0].signal).toBe("retired");
    expect(strictFailures(legacyFindings)).toEqual([]);
    expect(releaseHealthIssues(legacyFindings)).toEqual([]);
  });

  test("--json prints parseable JSON only so the growth PR job can read it", () => {
    const result = spawnSync("bun", ["scripts/check-harness-health.ts", "--offline", "--all", "--json"], {
      cwd: REPO_ROOT,
      encoding: "utf8",
    });
    expect(result.status, result.stderr).toBe(0);
    const parsed = JSON.parse(result.stdout) as { findings: unknown[]; growth: Record<string, string[]> };
    expect(parsed.findings).toHaveLength(registry.harnesses.length);
    expect(parsed.growth).toEqual({});
  });
});
