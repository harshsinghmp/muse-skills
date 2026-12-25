import { describe, expect, test } from "bun:test";
import { checkReleaseReady, type ReleaseFacts } from "../scripts/check-release-ready";

const GREEN: ReleaseFacts = {
  tag: "v9.0.0",
  head: "a1b2c3d4e5f6",
  main: "a1b2c3d4e5f6",
  localTagExists: false,
  remoteTagExists: false,
  packageVersion: "9.0.0",
  changelogHeading: true,
  notesHeading: true,
  notesCompareLink: true,
  notesPlaceholders: [],
  ledgerTag: "v9.0.0",
  healthFindings: [],
};

describe("release preflight", () => {
  test("a consistent release passes", () => {
    expect(checkReleaseReady(GREEN)).toEqual([]);
  });

  test("a tag on a commit that is not origin/main is refused", () => {
    // The v8.6.0 mistake: the tag was created against a stale origin/main.
    const issues = checkReleaseReady({ ...GREEN, head: "ffffffffffff" });
    expect(issues).toHaveLength(1);
    expect(issues[0]).toContain("not origin/main");
  });

  test("an existing tag is refused on either side", () => {
    expect(checkReleaseReady({ ...GREEN, localTagExists: true })[0]).toContain("locally");
    expect(checkReleaseReady({ ...GREEN, remoteTagExists: true })[0]).toContain("remote");
  });

  test("version surfaces must agree", () => {
    expect(checkReleaseReady({ ...GREEN, packageVersion: "8.6.0" })[0]).toContain("package.json");
    expect(checkReleaseReady({ ...GREEN, ledgerTag: "v8.6.0" })[0]).toContain("docs ledger");
    expect(checkReleaseReady({ ...GREEN, changelogHeading: false })[0]).toContain("CHANGELOG");
    expect(checkReleaseReady({ ...GREEN, notesHeading: false })[0]).toContain("RELEASE_NOTES");
    expect(checkReleaseReady({ ...GREEN, notesCompareLink: false })[0]).toContain("compare link");
  });

  test("unfilled release-note placeholders are refused", () => {
    const issues = checkReleaseReady({ ...GREEN, notesPlaceholders: ["<one line for humans>", "<headline>"] });
    expect(issues).toHaveLength(1);
    expect(issues[0]).toContain("placeholders");
    expect(issues[0]).toContain("<one line for humans>");
  });

  test("the tag must be semver", () => {
    expect(checkReleaseReady({ ...GREEN, tag: "9.0.0" })[0]).toContain("vMAJOR.MINOR.PATCH");
  });

  test("an unresolved remote ref is reported rather than assumed", () => {
    expect(checkReleaseReady({ ...GREEN, main: "" })[0]).toContain("git fetch");
  });

  test("moved or retired harness docs block a release", () => {
    const moved = checkReleaseReady({
      ...GREEN,
      healthFindings: [
        { harness: "opencode", status: "active", signal: "moved", evidence: "redirected to https://opencode.ai/docs/" },
      ],
    });
    expect(moved).toHaveLength(1);
    expect(moved[0]).toContain("opencode");
    expect(moved[0]).toContain("moved");

    const retired = checkReleaseReady({
      ...GREEN,
      healthFindings: [
        { harness: "codex", status: "skills-only", signal: "retired", evidence: "Codex CLI is retired." },
      ],
    });
    expect(retired).toHaveLength(1);
    expect(retired[0]).toContain("codex");
    expect(retired[0]).toContain("retired");
  });

  test("unofficial redirects block a release; unreachable pages and legacy retirement do not", () => {
    const redirected = checkReleaseReady({
      ...GREEN,
      healthFindings: [
        {
          harness: "claude-code",
          status: "active",
          signal: "redirected-unofficial",
          evidence: "redirected to https://continuumcode.ai/guides/",
        },
      ],
    });
    expect(redirected).toHaveLength(1);
    expect(redirected[0]).toContain("redirected-unofficial");
    expect(redirected[0]).toContain("continuumcode.ai");

    const nonBlocking = checkReleaseReady({
      ...GREEN,
      healthFindings: [
        {
          harness: "opencode",
          status: "active",
          signal: "unreachable",
          evidence: "https://opencode.ai/docs/commands/",
        },
        { harness: "gemini", status: "legacy", signal: "retired", evidence: "Gemini CLI is retiring." },
      ],
    });
    expect(nonBlocking).toEqual([]);
  });
});
