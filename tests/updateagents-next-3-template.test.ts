import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  detectAgentTemplateProfile,
  renderAgentsTemplate,
} from "../skills/core-engine/muse-updateagents/scripts/agents-template";

const REPO_ROOT = path.resolve(__dirname, "..");
const TEMPLATE_PATH = path.join(REPO_ROOT, "skills/core-engine/muse-updateagents/templates/AGENTS.md");
const UPDATEAGENTS_SCRIPT = path.join(REPO_ROOT, "skills/core-engine/muse-updateagents/scripts/updateagents.ts");

function withTempDir<T>(fn: (dir: string) => T): T {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "updateagents-next3-"));
  try {
    return fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

describe("updateagents template: Next 3 follow-ups", () => {
  test("renders the rule and protocol without unresolved placeholders", () => {
    withTempDir((dir) => {
      const template = fs.readFileSync(TEMPLATE_PATH, "utf8");
      const rendered = renderAgentsTemplate(template, detectAgentTemplateProfile(dir));

      expect(rendered).toContain("**Next 3** block after the Layman Report");
      expect(rendered).toContain("**Next 3 (after the Layman Report, highly technical work only)**");
      expect(rendered).toMatch(/highly technical/i);
      expect(rendered).toContain("most important first");
      expect(rendered).toContain("Never replaces, truncates, or reorders the technical report");
      expect(rendered).not.toMatch(/\{\{[A-Z_]+\}\}/);
    });
  });

  test("scaffolding a fresh project writes AGENTS.md with the Next 3 rule", () => {
    withTempDir((dir) => {
      const res = spawnSync("bun", [UPDATEAGENTS_SCRIPT, dir], { encoding: "utf8" });
      expect(res.status, res.stderr).toBe(0);

      const agentsPath = path.join(dir, "AGENTS.md");
      expect(fs.existsSync(agentsPath)).toBe(true);
      const content = fs.readFileSync(agentsPath, "utf8");

      expect(content).toContain("**Next 3** block after the Layman Report");
      expect(content).toContain("**Next 3 (after the Layman Report, highly technical work only)**");
      expect(content).toContain("Layman Report");
      expect(content).not.toMatch(/\{\{[A-Z_]+\}\}/);
    }, 30000);
  });
});

const STANDARDS_DIR = path.join(REPO_ROOT, "skills/core-engine/muse-updateagents/templates/.agents/standards");
const VALIDATOR = path.join(REPO_ROOT, "skills/core-engine/muse-updateagents/scripts/validate-memory-file.sh");

describe("updateagents template: size ceiling and instruction integrity", () => {
  test("scaffolded AGENTS.md passes the skill's own validator (single source of truth for the ceiling)", () => {
    withTempDir((dir) => {
      const res = spawnSync("bun", [UPDATEAGENTS_SCRIPT, dir], { encoding: "utf8" });
      expect(res.status, res.stderr).toBe(0);

      const agentsPath = path.join(dir, "AGENTS.md");
      const content = fs.readFileSync(agentsPath, "utf8");
      expect(content).not.toMatch(/\{\{[A-Z_]+\}\}/);

      // Run the real gate rather than restating its number here: a duplicated threshold
      // silently diverges from validate-memory-file.sh and starts certifying the wrong thing.
      const validator = spawnSync("bash", [VALIDATOR, agentsPath], { encoding: "utf8" });
      expect(validator.status, `${validator.stdout}\n${validator.stderr}`).toBe(0);
    }, 30000);
  });

  test("no redundant middle-layer standard re-states rules that already have a home", () => {
    // Rules point straight at their owning standard. A "working-rules"-style catch-all would
    // duplicate those standards and create a router -> catch-all -> standard two-hop chain.
    expect(fs.existsSync(path.join(STANDARDS_DIR, "working-rules.md"))).toBe(false);
  });

  test("every rule keeps a distinct headline and the router stays compact", () => {
    const router = fs.readFileSync(TEMPLATE_PATH, "utf8");
    for (let n = 1; n <= 18; n++) {
      expect(router, `router is missing rule ${n}`).toMatch(new RegExp(`^${n}\\. \\*\\*`, "m"));
    }
  });

  test("every standard a rule points at actually exists", () => {
    const router = fs.readFileSync(TEMPLATE_PATH, "utf8");
    const linked = [...router.matchAll(/\.\/\.agents\/standards\/([a-z0-9-]+\.md)/g)].map((m) => m[1]);

    expect(linked.length).toBeGreaterThan(0);
    for (const file of new Set(linked)) {
      expect(fs.existsSync(path.join(STANDARDS_DIR, file)), `router links missing standard: ${file}`).toBe(true);
    }
  });

  test("no instruction is lost: safety-critical text survives in the router", () => {
    const router = fs.readFileSync(TEMPLATE_PATH, "utf8");

    // Rules 7, 12 and 17 are stated in full in the router because no standard owns them.
    for (const phrase of [
      "blast radius",
      "LANDED",
      "LOCAL",
      "SELF-AUDIT COMPLETE",
      "SELF-AUDIT PENDING",
      "--hygiene --consolidate",
      "updateagents --promote",
      "updateagents --sync-ide",
      "updateagents --install-excludes",
      "updateagents --sanitize",
      "narration between tool calls",
      "input language never changes",
      "record session state only through the project's memory tooling or CLI",
      "Default to global-standard layout first",
      "~/.claude/settings.json",
      "Two-Tier Identity & Context Resolution Cascade",
      "vision.md",
      ".agents/artifacts/<topic>/",
      "Unreleased",
      "## Session Report Protocol",
    ]) {
      expect(router, `lost instruction text: ${phrase}`).toContain(phrase);
    }
  });
});
