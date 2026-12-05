import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  checkReleaseBodyParity,
  compareReleaseBodies,
  extractReleaseSection,
  normalizeReleaseBody,
} from "../scripts/release-smoke";

const NOTES = `# 🏛️ Muse Skills v8.10.0 — Less Residue

Lead paragraph.

## ✨ Highlights
- Removal with evidence

---

# 🏛️ Muse Skills v8.9.0 — Previous

Old note.
`;

describe("release body extraction", () => {
  test("extracts the requested version and stops at the next version heading", () => {
    const section = extractReleaseSection(NOTES, "v8.10.0");
    expect(section.startsWith("# 🏛️ Muse Skills v8.10.0")).toBe(true);
    expect(section).toContain("## ✨ Highlights");
    expect(section).not.toContain("v8.9.0");
    expect(section).not.toContain("---");
  });

  test("returns an empty string when the version is absent", () => {
    expect(extractReleaseSection(NOTES, "v8.8.0")).toBe("");
  });

  test("requires the full version token, not a prefix", () => {
    expect(extractReleaseSection(NOTES, "v8.1")).toBe("");
  });

  test("finds the current package version in the real notes file", () => {
    const root = join(import.meta.dir, "..");
    const notes = readFileSync(join(root, "RELEASE_NOTES.md"), "utf8");
    const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
      version: string;
    };
    const section = extractReleaseSection(notes, `v${version}`);
    expect(section.startsWith("# ")).toBe(true);
    expect(section).toContain(`Muse Skills v${version}`);
    expect(section).toContain("## 📊 Verification");
  });
});

describe("release body normalization", () => {
  test("ignores trailing whitespace and trailing blank lines", () => {
    expect(normalizeReleaseBody("a  \n\nb\n\n\n")).toBe("a\n\nb");
  });

  test("normalizes CRLF line endings", () => {
    expect(normalizeReleaseBody("a\r\nb\r\n")).toBe("a\nb");
  });

  test("preserves internal structure and leading indentation", () => {
    expect(normalizeReleaseBody("a\n\n b\nc")).toBe("a\n\n b\nc");
  });
});

describe("published body parity", () => {
  test("passes when only trailing whitespace differs", () => {
    const result = compareReleaseBodies("# Note\n\nbody\n", "# Note\n\nbody  \n\n");
    expect(result.ok).toBe(true);
  });

  test("reports extra generated lines after the curated section", () => {
    const result = compareReleaseBodies(
      "# Note\n\nbody",
      "# Note\n\nbody\n\n## What's Changed\n* Release by @maintainer in #1\n",
    );
    expect(result.ok).toBe(false);
    expect(result.reason).toContain("extra line(s)");
    expect(result.reason).toContain("What's Changed");
  });

  test("reports a changed line", () => {
    const result = compareReleaseBodies("# Note\n\nbody", "# Note\n\nother");
    expect(result.ok).toBe(false);
    expect(result.reason).toContain("first difference at line 3");
  });

  test("reports a truncated body", () => {
    const result = compareReleaseBodies("# Note\n\nbody\nfooter", "# Note\n\nbody");
    expect(result.ok).toBe(false);
    expect(result.reason).toContain("ends 1 line(s) early");
    expect(result.reason).toContain("footer");
  });
});

describe("release body check", () => {
  test("skips tags that predate the curated template", () => {
    const result = checkReleaseBodyParity(NOTES, "v8.0.0", "generated body");
    expect(result.ok).toBe(true);
    expect(result.status).toContain("skipped");
  });

  test("passes when the published body matches the extracted section", () => {
    const section = extractReleaseSection(NOTES, "v8.10.0");
    const result = checkReleaseBodyParity(NOTES, "v8.10.0", `${section}\n`);
    expect(result.ok).toBe(true);
    expect(result.status).toContain("matches RELEASE_NOTES.md v8.10.0");
  });

  test("fails when the workflow appends a generated section", () => {
    const section = extractReleaseSection(NOTES, "v8.10.0");
    const result = checkReleaseBodyParity(NOTES, "v8.10.0", `${section}\n\n## What's Changed\n* #1\n`);
    expect(result.ok).toBe(false);
    expect(result.status).toContain("differs");
    expect(result.reason).toContain("What's Changed");
  });
});
