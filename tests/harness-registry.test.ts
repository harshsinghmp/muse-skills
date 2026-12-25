import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import { join } from "node:path";
import {
  commandDestinations,
  harnessesByStatus,
  isOfficialDocsUrl,
  loadHarnessRegistry,
  OFFICIAL_DOCS_HOSTS,
  validateHarnessRegistry,
} from "../scripts/harness-registry";

const REPO_ROOT = join(import.meta.dir, "..");

describe("harness registry", () => {
  test("harness.json is valid and every harness is fully specified", () => {
    const registry = loadHarnessRegistry();
    expect(validateHarnessRegistry(registry)).toEqual([]);
    expect(registry.harnesses.length).toBeGreaterThanOrEqual(10);
    for (const harness of registry.harnesses) {
      expect(harness.docs.startsWith("https://")).toBe(true);
      expect(harness.skills.length).toBeGreaterThan(0);
    }
  });

  test("every harness docs URL points at an allowlisted vendor-owned domain", () => {
    const registry = loadHarnessRegistry();
    for (const harness of registry.harnesses) {
      expect(OFFICIAL_DOCS_HOSTS[harness.id]?.length ?? 0).toBeGreaterThan(0);
      expect(isOfficialDocsUrl(harness.id, harness.docs)).toBe(true);
    }
    const claude = registry.harnesses.find((harness) => harness.id === "claude-code");
    expect(claude?.docs).toBe("https://code.claude.com/docs/en/skills");
    const codex = registry.harnesses.find((harness) => harness.id === "codex");
    expect(codex?.docs).toBe("https://learn.chatgpt.com/docs/build-skills");
    expect(codex?.docsSignals).toContain(".agents/skills");
  });

  test("validation rejects third-party blog and SEO-guide docs URLs", () => {
    const registry = loadHarnessRegistry();
    const injected = structuredClone(registry);
    const claude = injected.harnesses.find((harness) => harness.id === "claude-code");
    const codex = injected.harnesses.find((harness) => harness.id === "codex");
    if (!claude || !codex) throw new Error("registry missing claude-code or codex");
    claude.docs = "https://continuumcode.ai/guides/claude-code-slash-commands/";
    codex.docs = "https://codex.danielvaughan.com/2026/04/10/migrating-custom-prompts-to-skills/";
    const problems = validateHarnessRegistry(injected);
    expect(problems.some((problem) => problem.includes('claude-code: docs host "continuumcode.ai"'))).toBe(true);
    expect(problems.some((problem) => problem.includes('codex: docs host "codex.danielvaughan.com"'))).toBe(true);

    const unknown = structuredClone(registry);
    const renamed = unknown.harnesses.find((harness) => harness.id === "opencode");
    if (!renamed) throw new Error("registry missing opencode");
    renamed.id = "new-harness";
    expect(
      validateHarnessRegistry(unknown).some((problem) => problem.includes("no official docs host allowlist")),
    ).toBe(true);
  });

  test("command destinations carry the extension their format requires", () => {
    const registry = loadHarnessRegistry();
    const destinations = commandDestinations(registry, { home: "/home/test", workspace: "/work" });
    expect(destinations.length).toBeGreaterThanOrEqual(15);
    for (const destination of destinations) {
      expect(destination.extension).toMatch(/^\.(md|toml|prompt|prompt\.md)$/);
      expect(destination.gate).toBe(join(destination.dir, ".."));
      expect(destination.dir.startsWith("/home/test") || destination.dir.startsWith("/work")).toBe(true);
    }
  });

  test("a reviewed harness records the verdict and a canonical docs URL", () => {
    const registry = loadHarnessRegistry();
    const windsurf = registry.harnesses.find((harness) => harness.id === "windsurf");
    // Verdict 2026-11-10: stays active, docs moved to the canonical Devin page.
    expect(windsurf?.status).toBe("active");
    expect(windsurf?.docs.startsWith("https://docs.devin.ai/")).toBe(true);
    expect(windsurf?.reviewedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(windsurf?.note ?? "").toContain("stays ACTIVE");
  });

  test("retired and skills-only surfaces are declared, not implied", () => {
    const registry = loadHarnessRegistry();
    const codex = registry.harnesses.find((harness) => harness.id === "codex");
    expect(codex?.status).toBe("skills-only");
    expect(codex?.commands).toBeNull();
    expect(codex?.retiredPaths).toContain("~/.codex/prompts");

    const gemini = registry.harnesses.find((harness) => harness.id === "gemini");
    expect(gemini?.status).toBe("legacy");
    expect(gemini?.commands?.format).toBe("toml");

    expect(harnessesByStatus(registry, "active").length).toBeGreaterThanOrEqual(8);
    expect(
      harnessesByStatus(registry, "skills-only")
        .map((h) => h.id)
        .sort(),
    ).toEqual(["amp", "antigravity", "codex", "hermes", "openclaw"]);
  });

  test("Kilo Code and Factory Droid are active Markdown command surfaces", () => {
    const registry = loadHarnessRegistry();
    for (const [id, globalDir, projectDir] of [
      ["kilo", "~/.config/kilo/commands", ".kilo/commands"],
      ["factory", "~/.factory/commands", ".factory/commands"],
    ] as const) {
      const harness = registry.harnesses.find((entry) => entry.id === id);
      expect(harness?.status).toBe("active");
      expect(harness?.commands).toEqual({
        format: "markdown",
        extension: ".md",
        global: globalDir,
        project: projectDir,
      });
      expect(harness?.skills).toEqual(["~/.agents/skills", ".agents/skills"]);
      expect(harness?.docs.startsWith("https://")).toBe(true);
      expect(harness?.reviewedAt).toBe("2026-12-25");
    }
  });

  test("every SKILL.md compatibility claim resolves to a harness.json entry", () => {
    const registry = loadHarnessRegistry();
    const ids = new Set(registry.harnesses.map((harness) => harness.id));
    // SKILL.md metadata uses the vendor-style "gemini-cli" label; the registry id is "gemini".
    const compatibilityAliases: Record<string, string> = { "gemini-cli": "gemini" };
    const catalog = JSON.parse(fs.readFileSync(join(REPO_ROOT, "skills.json"), "utf8")) as {
      skills: Array<{ name: string; path: string }>;
    };
    const problems: string[] = [];
    for (const skill of catalog.skills) {
      const source = fs.readFileSync(join(REPO_ROOT, skill.path), "utf8");
      const match = /^ {2}compatibility:\s*\[([^\]]+)\]\s*$/m.exec(source);
      if (!match) {
        problems.push(`${skill.name}: missing metadata.compatibility`);
        continue;
      }
      for (const rawToken of match[1].split(",")) {
        const token = rawToken.trim();
        const id = compatibilityAliases[token] ?? token;
        if (!ids.has(id)) problems.push(`${skill.name}: compatibility "${token}" has no harness.json entry`);
      }
    }
    expect(problems).toEqual([]);
    // The Hermes/OpenClaw claims above are real SKILL.md readers, not command surfaces.
    for (const id of ["hermes", "openclaw"]) {
      const harness = registry.harnesses.find((entry) => entry.id === id);
      expect(harness?.status).toBe("skills-only");
      expect(harness?.commands).toBeNull();
    }
  });

  test("the README harness table is generated from the registry", () => {
    const result = spawnSync("bun", ["scripts/sync-harness-docs.ts", "--check"], {
      cwd: REPO_ROOT,
      encoding: "utf8",
    });
    expect(result.stdout + result.stderr).toContain("matches harness.json");
    expect(result.status).toBe(0);
  });
});
