#!/usr/bin/env bun
/**
 * release-smoke — verify a published release is installable and reproducible.
 *
 * Checks: tag exists, tag commit matches the release checksum asset, the
 * published body matches the curated RELEASE_NOTES.md section, the installer
 * default ref matches the package version, the release is public, and — the
 * part that matters to a user — this exact tag installs into a sandbox and
 * passes the portable doctor.
 *
 * Usage:
 *   bun scripts/release-smoke.ts [tag]
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const REPO_ROOT = join(import.meta.dir, "..");
const pkg = JSON.parse(readFileSync(join(REPO_ROOT, "package.json"), "utf8")) as { version: string };
const tag = process.argv[2] ?? process.env.RELEASE_TAG ?? `v${pkg.version}`;

function run(command: string, args: string[]) {
  const result = spawnSync(command, args, { cwd: REPO_ROOT, encoding: "utf8" });
  return { code: result.status ?? 1, out: `${result.stdout ?? ""}`, err: `${result.stderr ?? ""}` };
}

function fail(message: string): never {
  console.error(`❌ release smoke failed: ${message}`);
  process.exit(1);
}

/**
 * Extract the curated section for one version from RELEASE_NOTES.md using the
 * same boundaries as the Release workflow: a `# ` heading containing
 * "Muse Skills vX.Y.Z " starts the section, and the next `# ` heading
 * containing "Muse Skills " ends it. Trailing blank lines and `---` rules are
 * dropped exactly as the workflow does before publishing.
 */
export function extractReleaseSection(notes: string, version: string): string {
  const marker = `Muse Skills ${version} `;
  const section: string[] = [];
  let capturing = false;
  for (const line of notes.split(/\r?\n/)) {
    if (line.startsWith("# ") && line.includes("Muse Skills ")) {
      if (capturing) break;
      if (line.includes(marker)) capturing = true;
    }
    if (capturing) section.push(line);
  }
  while (section.length > 0) {
    const last = section[section.length - 1].trim();
    if (last !== "" && last !== "---") break;
    section.pop();
  }
  return section.join("\n");
}

/**
 * Normalize a release body the way `diff -u -Z` does: ignore CRLF, trailing
 * whitespace on each line, and trailing blank lines. Everything else is
 * significant — a generated PR list or a second compare link must fail.
 */
export function normalizeReleaseBody(body: string): string {
  return body
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[ \t]+$/, ""))
    .join("\n")
    .replace(/\n+$/, "");
}

export function compareReleaseBodies(expected: string, published: string): { ok: boolean; reason: string } {
  const want = normalizeReleaseBody(expected);
  const got = normalizeReleaseBody(published);
  if (want === got) return { ok: true, reason: "published body matches the curated section" };

  const wantLines = want.split("\n");
  const gotLines = got.split("\n");
  let line = 1;
  while (line <= Math.min(wantLines.length, gotLines.length) && wantLines[line - 1] === gotLines[line - 1]) {
    line++;
  }

  if (line > wantLines.length) {
    const extra = gotLines.slice(wantLines.length).find((value) => value.trim() !== "");
    return {
      ok: false,
      reason: `published body has ${gotLines.length - wantLines.length} extra line(s) after the curated section${
        extra ? `, starting with ${JSON.stringify(extra)}` : ""
      }`,
    };
  }
  if (line > gotLines.length) {
    const missing = wantLines.slice(gotLines.length).find((value) => value.trim() !== "");
    return {
      ok: false,
      reason: `published body ends ${wantLines.length - gotLines.length} line(s) early${
        missing ? `, missing ${JSON.stringify(missing)}` : ""
      }`,
    };
  }
  return {
    ok: false,
    reason: `first difference at line ${line}: expected ${JSON.stringify(
      wantLines[line - 1],
    )}, published ${JSON.stringify(gotLines[line - 1])}`,
  };
}

export interface ReleaseBodyCheck {
  ok: boolean;
  status: string;
  reason: string;
}

/**
 * Historical tags predate RELEASE_NOTES.md, so a missing section is a skip
 * rather than a failure. A present section must match the published body.
 */
export function checkReleaseBodyParity(notes: string, version: string, published: string): ReleaseBodyCheck {
  const expected = extractReleaseSection(notes, version);
  if (expected === "") {
    return {
      ok: true,
      status: "no curated section in RELEASE_NOTES.md (skipped)",
      reason: "",
    };
  }
  const comparison = compareReleaseBodies(expected, published);
  return comparison.ok
    ? { ok: true, status: `matches RELEASE_NOTES.md ${version} section`, reason: "" }
    : {
        ok: false,
        status: "published body differs from RELEASE_NOTES.md",
        reason: comparison.reason,
      };
}

export function installSmoke(): { version: string; destinations: number; skills: number } {
  const root = mkdtempSync(join(tmpdir(), "release-smoke-install-"));
  const home = join(root, "home");
  const workspace = join(root, "workspace");
  try {
    mkdirSync(home, { recursive: true });
    mkdirSync(workspace, { recursive: true });
    // Two harnesses present => two destinations the doctor will verify.
    for (const dir of [join(home, ".claude"), join(home, ".qwen")]) mkdirSync(dir, { recursive: true });

    const env = { ...process.env, HOME: home };
    const setup = spawnSync("bun", [join(REPO_ROOT, "scripts/export-commands.ts"), "--setup"], {
      cwd: workspace,
      encoding: "utf8",
      env,
    });
    if (setup.status !== 0) fail(`install into a clean sandbox failed: ${setup.stderr.trim() || setup.stdout.trim()}`);

    const doctor = spawnSync(
      "bun",
      [join(REPO_ROOT, "skills/core-engine/muse-updateagents/scripts/doctor.ts"), "--json"],
      {
        cwd: workspace,
        encoding: "utf8",
        env,
      },
    );
    let report: {
      ok: boolean;
      version: string | null;
      skills: number;
      checks: Array<{ id: string; ok: boolean; detail: string }>;
    };
    try {
      report = JSON.parse(doctor.stdout);
    } catch {
      fail(`doctor produced no parseable report: ${doctor.stderr.trim() || doctor.stdout.trim()}`);
    }
    const failed = report.checks.filter((check) => !check.ok).map((check) => `${check.id}: ${check.detail}`);
    if (!report.ok || failed.length > 0) fail(`installed tree is inconsistent: ${failed.join("; ")}`);
    if (report.version !== tag) fail(`installed version marker is ${report.version ?? "missing"}, expected ${tag}`);
    if (doctor.status !== 0) fail(`doctor exited ${doctor.status} despite reporting ok`);

    const surfaces = report.checks.find((check) => check.id === "harness-surfaces");
    if (!surfaces?.ok) fail(`installed harness surfaces incomplete: ${surfaces?.detail ?? "missing check"}`);
    return { version: report.version, destinations: 2, skills: report.skills };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

function main(): void {
  if (!/^v\d+\.\d+\.\d+$/.test(tag)) fail(`tag '${tag}' is not vMAJOR.MINOR.PATCH`);
  if (tag !== `v${pkg.version}`) fail(`tag ${tag} does not match package.json v${pkg.version}`);

  const tagCommit = run("git", ["rev-parse", `${tag}^{}`]);
  if (tagCommit.code !== 0) fail(`tag ${tag} is not present locally: ${tagCommit.err.trim()}`);
  const commit = tagCommit.out.trim();

  const release = run("gh", ["release", "view", tag, "--json", "tagName,isDraft,isPrerelease,assets,url,body"]);
  if (release.code !== 0) fail(`GitHub release ${tag} not found: ${release.err.trim()}`);
  let releaseData: {
    tagName: string;
    isDraft: boolean;
    isPrerelease: boolean;
    assets: Array<{ name: string }>;
    url: string;
    body: string;
  };
  try {
    releaseData = JSON.parse(release.out);
  } catch {
    fail(`could not parse gh release output for ${tag}`);
  }
  if (releaseData.isDraft) fail(`release ${tag} is still a draft`);
  if (!releaseData.assets.some((asset) => asset.name === "checksums.txt")) {
    fail(`release ${tag} has no checksums.txt asset`);
  }

  // The published body must be exactly the curated section. This catches a
  // workflow that still appends GitHub's generated PR list and compare link.
  const bodyCheck = checkReleaseBodyParity(
    readFileSync(join(REPO_ROOT, "RELEASE_NOTES.md"), "utf8"),
    tag,
    releaseData.body,
  );
  if (!bodyCheck.ok) {
    fail(
      `${bodyCheck.status} — ${bodyCheck.reason}\n` +
        "   The Release workflow must publish body_path with generate_release_notes: false.",
    );
  }

  const checksums = run("gh", ["release", "download", tag, "--pattern", "checksums.txt", "--output", "-"]);
  if (checksums.code !== 0) fail(`could not download checksums.txt: ${checksums.err.trim()}`);
  const sourceCommit = checksums.out
    .split("\n")
    .map((line) => line.trim().split(/\s+/))
    .find((parts) => parts[1] === "source-commit")?.[0];
  if (!sourceCommit) fail("checksums.txt has no source-commit entry");
  if (sourceCommit !== commit) fail(`checksum source-commit ${sourceCommit} != tag commit ${commit}`);

  const installer = readFileSync(join(REPO_ROOT, "scripts/install.sh"), "utf8");
  // The installer defaults to the latest release and keeps this tag as the
  // offline fallback, so both halves have to be present.
  if (!installer.includes(`PINNED_REF="${tag}"`)) {
    fail(`install.sh fallback ref does not match ${tag}`);
  }
  if (!installer.includes("releases/latest")) {
    fail("install.sh does not resolve the latest release");
  }
  if (!installer.includes(`releases/download/\${MUSE_SKILLS_REF}/checksums.txt`)) {
    fail("install.sh does not verify the release checksum asset");
  }

  /**
   * Install this tag into a throwaway HOME and run the doctor that ships inside
   * the skill. Checksums prove the artifact is intact; this proves it is usable.
   */

  const installed = installSmoke();

  console.log(
    [
      `✅ release smoke passed`,
      `   tag:      ${tag} (${commit.slice(0, 12)})`,
      `   release:  ${releaseData.url}`,
      `   body:     ${bodyCheck.status}`,
      `   asset:    checksums.txt (source-commit verified)`,
      `   installer default: latest release (fallback ${tag})`,
      `   install smoke: ${installed.skills} skills, ${installed.destinations} harness destinations, doctor green (${installed.version})`,
    ].join("\n"),
  );
}

if (import.meta.main) main();
