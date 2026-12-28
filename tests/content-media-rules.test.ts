import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { getSkills } from "../scripts/export-commands";
import {
  auditUgcScript,
  exportCreatorBrief,
  scaffoldUgc,
} from "../skills/agency-delivery/muse-content/scripts/ugc-generator";

const REPO_ROOT = path.resolve(import.meta.dir, "..");
const CONTENT_DIR = path.join(REPO_ROOT, "skills/agency-delivery/muse-content");
const CONTENT_REFS = path.join(CONTENT_DIR, "references");
const DESIGN_TEMPLATES = path.join(REPO_ROOT, "skills/agency-delivery/muse-design/templates");
const UGC_GENERATOR_PATH = path.join(CONTENT_DIR, "scripts/ugc-generator.ts");

const SAMPLE_UGC_OPTIONS = {
  product: "SpeedCRM",
  targetAudience: "Agency Founders",
  painPoint: "slow lead responses",
  solution: "instant AI voice qualification",
  offer: "Use code SPEED30 for 30% off",
};

function assertContainsAll(content: string, required: string[]): void {
  for (const token of required) {
    expect({ required: token, present: content.includes(token) }).toEqual({ required: token, present: true });
  }
}

describe("muse-content media generation rules — video, UGC, and thumbnail prompts", () => {
  test("thumbnails prompt architecture carries brief, guardrails, provenance, rights, and review boundaries", () => {
    const file = path.join(CONTENT_REFS, "thumbnails.md");
    const content = fs.readFileSync(file, "utf8");
    assertContainsAll(content, [
      "## 2. Brief and relevance gate before generation",
      "scripts/media-brief.ts check",
      "templates/media-generation.md",
      "## 3. Generative AI Prompt Architecture for Thumbnails",
      "[Subject & Action], [Composition & Framing], [Lighting & Material], [Color Roles], [Background Context], [Negative Constraints]",
      "living-artist",
      "third-party brands",
      "Negative Constraints",
      "unlicensed likeness/voice",
      "seed/style reference",
      "overlay real copy",
      "120px",
      "Asset log",
      "reference rights",
      "Consent and disclosure",
      "PASS / FAIL / NOT RUN / N/A",
      "Verified / Not tested / Inferred / Blocked",
      "six fields",
      "never generates media, inspects pixels, or clears rights",
      "## 5. Quality gate",
    ]);
    expect(content.toLowerCase()).not.toContain("midjourney");
    expect(content.toLowerCase()).not.toContain("imagen");
    expect(content.toLowerCase()).not.toContain("flux");
    expect(content).not.toContain("http://");
    expect(content).not.toContain("https://");
  });

  test("video and UGC references carry generated-media rules alongside their existing modes", () => {
    const video = fs.readFileSync(path.join(CONTENT_REFS, "video.md"), "utf8");
    assertContainsAll(video, [
      "### 7. Generated Media Rules, Provenance, and Rights",
      "templates/media-generation.md",
      "scripts/media-brief.ts check",
      "Brief and relevance gate",
      "Prompt guardrails",
      "living-artist",
      "third-party brands",
      "unlicensed likeness or voice",
      "overlay real type, captions",
      "15–25s",
      "durationReason",
      "Provenance and rights",
      "consent",
      "disclosure line",
      "never claim legal clearance",
      "PASS / FAIL / NOT RUN / N/A",
      "six-field findings",
      "audio-by-ear status",
      "NOT RUN",
    ]);
    expect(video).toContain("## Quality gate");
    expect(video).toContain("Generated/edited shots, voice, stills, or thumbnails carry a validated media brief");

    const ugc = fs.readFileSync(path.join(CONTENT_REFS, "ugc.md"), "utf8");
    assertContainsAll(ugc, [
      "### 5. Media Generation, Rights, and Disclosure Gate (UGC-005)",
      "templates/media-generation.md",
      "scripts/media-brief.ts check",
      "Relevance gate",
      "Prompt guardrails",
      "living-artist",
      "third-party brands",
      "unlicensed person's likeness or voice",
      "overlay real type, captions",
      "Provenance",
      "assetLog",
      "reference rights",
      "releases",
      "attribution",
      "disclosure",
      "legal clearance",
      "PASS / FAIL / NOT RUN / N/A",
      "six fields",
      "never generates media, inspects pixels, listens to audio, or clears rights",
      "UGC-005",
    ]);
    expect(ugc).toContain("## 🎬 Two-Column A/V Storyboard Template");
    expect(ugc).toContain("UGC-001");
    expect(ugc).toContain("UGC-004");
  });

  test("muse-content SKILL, README, changelog, and design prompt library are wired without changing mode counts", () => {
    const skill = fs.readFileSync(path.join(CONTENT_DIR, "SKILL.md"), "utf8");
    expect(skill).toContain("version: 2.1.0");
    assertContainsAll(skill, [
      "### Media generation rules for video, UGC, and thumbnails",
      "templates/media-generation.md",
      "scripts/media-brief.ts check",
      "Video, UGC, and thumbnail work using generated/edited media",
      "fake customer/testimonial",
      "fourteen modes",
    ]);
    const description = getSkills().find((entry) => entry.name === "muse-content")?.description ?? "";
    expect(description.length).toBeGreaterThan(0);
    expect(description.length).toBeLessThanOrEqual(1024);
    expect(description).toContain("generated-media guardrails");
    expect(description).toContain("thumbnail prompts");
    expect(skill.match(/^\|\s*\*\*[a-z-]+\*\*\s*\|/gm)?.length ?? 0).toBe(14);

    const readme = fs.readFileSync(path.join(CONTENT_DIR, "README.md"), "utf8");
    assertContainsAll(readme, [
      "## Media rules for video, UGC, and thumbnails",
      "templates/media-generation.md",
      "scripts/media-brief.ts check",
      "living-artist",
      "audience",
      "provenance asset log",
      "never claims legal clearance",
    ]);

    const changelog = fs.readFileSync(path.join(REPO_ROOT, "CHANGELOG.md"), "utf8");
    expect(changelog).toContain("Media generation rules for `muse-content` video, UGC, and thumbnail prompts");
    expect(changelog).toContain("tests/content-media-rules.test.ts");

    const promptLibrary = fs.readFileSync(path.join(DESIGN_TEMPLATES, "prompt-library.md"), "utf8");
    assertContainsAll(promptLibrary, [
      "templates/media-generation.md",
      "scripts/media-brief.ts check",
      "living-artist styles, third-party",
      "unlicensed likeness/voice",
    ]);
    expect(getSkills()).toHaveLength(46);
  });

  test("ugc-generator scaffold and audit enforce UGC-005 media guardrails", () => {
    const scaffold = scaffoldUgc(SAMPLE_UGC_OPTIONS);
    assertContainsAll(scaffold, [
      "UGC-005: Media Generation, Rights & Disclosure",
      "templates/media-generation.md",
      "scripts/media-brief.ts check",
      "negative constraints",
      "Provenance asset log",
      "consent",
      "Disclosure",
      "NOT RUN",
    ]);

    const cleanAudit = auditUgcScript(scaffold);
    expect(cleanAudit.valid).toBe(true);
    expect(cleanAudit.hasHookMatrix).toBe(true);
    expect(cleanAudit.hasSafeZoneVisuals).toBe(true);
    expect(cleanAudit.hasMediaGuardrails).toBe(true);
    expect(cleanAudit.score).toBe(100);
    expect(cleanAudit.issues).toEqual([]);

    const marker = "## UGC-005: Media Generation, Rights & Disclosure";
    const start = scaffold.indexOf(marker);
    expect(start).toBeGreaterThan(0);
    const withoutMediaGate = scaffold.slice(0, start);
    const missingAudit = auditUgcScript(withoutMediaGate);
    expect(missingAudit.valid).toBe(false);
    expect(missingAudit.hasMediaGuardrails).toBe(false);
    expect(missingAudit.score).toBe(90);
    expect(missingAudit.issues.join(" ")).toContain("UGC-005 Violation");

    const brief = exportCreatorBrief({ ...SAMPLE_UGC_OPTIONS, creatorName: "Sarah" });
    assertContainsAll(brief, [
      "## 🧾 Media Generation, Rights & Disclosure",
      "templates/media-generation.md",
      "scripts/media-brief.ts check",
      "Provenance asset log",
      "Consent and releases",
      "Disclosure",
      "Human review",
      "PASS / FAIL / NOT RUN / N/A",
      "NOT RUN",
      "Do NOT fake proof",
      "Never present generated people, invented testimonials",
      "living-artist styles",
      "legal clearance",
    ]);
  });

  test("ugc-generator CLI reports hasMediaGuardrails in JSON and still fails dirty scripts", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "content-media-rules-"));
    try {
      const cleanPath = path.join(dir, "clean-ugc.md");
      const dirtyPath = path.join(dir, "dirty-ugc.md");
      fs.writeFileSync(cleanPath, scaffoldUgc(SAMPLE_UGC_OPTIONS), "utf8");
      fs.writeFileSync(
        dirtyPath,
        `# UGC Script
| Scene & Time | Visual Direction | Spoken Dialogue |
| :--- | :--- | :--- |
| Beat 1 | [Shot: Front] | Our revolutionary product is a game-changer! |
`,
        "utf8",
      );

      const clean = spawnSync("bun", [UGC_GENERATOR_PATH, "--audit-script", cleanPath, "--json"], {
        encoding: "utf8",
        cwd: REPO_ROOT,
      });
      expect(clean.status).toBe(0);
      const cleanData = JSON.parse(clean.stdout) as { valid: boolean; hasMediaGuardrails: boolean; score: number };
      expect(cleanData.valid).toBe(true);
      expect(cleanData.hasMediaGuardrails).toBe(true);
      expect(cleanData.score).toBe(100);

      const dirty = spawnSync("bun", [UGC_GENERATOR_PATH, "--audit-script", dirtyPath, "--json"], {
        encoding: "utf8",
        cwd: REPO_ROOT,
      });
      expect(dirty.status).toBe(1);
      const dirtyData = JSON.parse(dirty.stdout) as { valid: boolean; hasMediaGuardrails: boolean; issues: string[] };
      expect(dirtyData.valid).toBe(false);
      expect(dirtyData.hasMediaGuardrails).toBe(false);
      expect(dirtyData.issues.join(" ")).toContain("UGC-005");

      const source = fs.readFileSync(UGC_GENERATOR_PATH, "utf8");
      expect(source).toContain("export interface UgcAuditResult");
      expect(source).toContain("hasMediaGuardrails: boolean");
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
