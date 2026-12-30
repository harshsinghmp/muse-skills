import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  buildEmulationPlan,
  decodePng,
  diffRasterImages,
  encodePng,
  findSystemBrowser,
  type RasterImage,
  selectProfiles,
  systemBrowserCandidates,
  VIEWPORT_PROFILES,
  writeBaselineFile,
} from "../skills/agency-delivery/muse-design/scripts/visual-qa-runner";

const REPO_ROOT = path.resolve(__dirname, "..");
const RUNNER = path.join(REPO_ROOT, "skills/agency-delivery/muse-design/scripts/visual-qa-runner.ts");
const CONTRAST = path.join(REPO_ROOT, "skills/agency-delivery/muse-design/scripts/scope/check_contrast.py");

describe("visual-qa-runner — emulated 4K/5K profiles", () => {
  test("plans 4K and 5K CSS viewports with emulated-layout evidence", () => {
    const profiles = selectProfiles(["4k", "5k"]);
    expect(profiles.map((profile) => [profile.id, profile.width, profile.height, profile.deviceScaleFactor])).toEqual([
      ["4k", 3840, 2160, 1],
      ["5k", 5120, 2880, 1],
    ]);

    const plan = buildEmulationPlan("https://example.test/", profiles);
    expect(plan.evidence).toBe("emulated-layout");
    expect(plan.physicalDisplay).toBe("NOT RUN");
    expect(plan.profiles.map((profile) => profile.screenshot)).toEqual(["4k-3840x2160.png", "5k-5120x2880.png"]);
    expect(plan.note).toContain("Physical 4K/5K");
  });

  test("supports all profiles and rejects unknown selectors", () => {
    expect(selectProfiles(["all"])).toHaveLength(VIEWPORT_PROFILES.length);
    expect(() => selectProfiles(["unknown-screen"])).toThrow(/Unknown viewport profile/);
    expect(selectProfiles(["390", "1280"])[0]?.width).toBe(390);
    expect(selectProfiles(["390", "1280"])[1]?.width).toBe(1280);
  });

  test("CLI plan-only works without a browser and emits valid JSON", () => {
    const result = spawnSync("bun", [RUNNER, "--plan-only", "--profiles", "4k,5k", "--json"], {
      cwd: REPO_ROOT,
      encoding: "utf8",
    });
    expect(result.status).toBe(0);
    const plan = JSON.parse(result.stdout) as {
      evidence: string;
      physicalDisplay: string;
      profiles: Array<{ viewport: { width: number; height: number }; evidence: string }>;
    };
    expect(plan.evidence).toBe("emulated-layout");
    expect(plan.physicalDisplay).toBe("NOT RUN");
    expect(plan.profiles.map((profile) => profile.viewport)).toEqual([
      { width: 3840, height: 2160 },
      { width: 5120, height: 2880 },
    ]);
    expect(plan.profiles.every((profile) => profile.evidence === "emulated-layout")).toBe(true);
  });
});

describe("visual-qa-runner — system browser discovery", () => {
  test("scans known paths and PATH entries for Chromium-family browsers", () => {
    const candidates = systemBrowserCandidates("linux", { PATH: "/custom/bin:/usr/local/bin" });
    expect(candidates).toContain("/usr/bin/google-chrome");
    expect(candidates).toContain("/usr/bin/chromium");
    expect(candidates).toContain("/custom/bin/chromium");
    expect(candidates).toContain("/usr/local/bin/google-chrome-stable");
    expect(candidates.some((candidate) => candidate.endsWith("chrome.exe"))).toBe(false);
  });

  test("returns the first existing candidate and null when none exist", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "visual-qa-browser-"));
    try {
      const fakeBrowser = path.join(dir, "chromium");
      fs.writeFileSync(fakeBrowser, "#!/bin/sh\n", "utf8");
      expect(findSystemBrowser([path.join(dir, "missing"), fakeBrowser])).toBe(fakeBrowser);
      expect(findSystemBrowser([path.join(dir, "missing")])).toBeNull();
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("visual-qa-runner — built-in PNG pixel diff", () => {
  const solid = (width: number, height: number, rgba: [number, number, number, number]): RasterImage => {
    const data = new Uint8Array(width * height * 4);
    for (let i = 0; i < width * height; i++) data.set(rgba, i * 4);
    return { width, height, data };
  };

  test("encodes and decodes PNG rasters with alpha preserved", () => {
    const source: RasterImage = {
      width: 2,
      height: 2,
      data: new Uint8Array([255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 128, 255, 255, 255, 255]),
    };
    const decoded = decodePng(encodePng(source));
    expect(decoded).not.toBeNull();
    expect(decoded?.width).toBe(2);
    expect(decoded?.height).toBe(2);
    expect(Array.from(decoded?.data ?? [])).toEqual(Array.from(source.data));
  });

  test("reports identical images as unchanged and marks changed pixels with a diff image", () => {
    const base = solid(2, 2, [10, 20, 30, 255]);
    const same = diffRasterImages(base, base);
    expect(same.changed).toBe(false);
    expect(same.diffPixels).toBe(0);
    expect(same.diffPercent).toBe(0);
    expect(same.diffImage).toBeNull();

    const changed = solid(2, 2, [10, 20, 30, 255]);
    changed.data[0] = 255; // one pixel differs beyond tolerance
    changed.data[1] = 255;
    const diff = diffRasterImages(changed, base, 16, 0.1);
    expect(diff.changed).toBe(true);
    expect(diff.diffPixels).toBe(1);
    expect(diff.totalPixels).toBe(4);
    expect(diff.diffPercent).toBe(25);
    expect(diff.diffImage?.width).toBe(2);
    expect(diff.diffImage?.height).toBe(2);
    expect(diff.diffImage?.data[0]).toBe(255);
    expect(diff.diffImage?.data[1]).toBe(0);
  });

  test("tolerates sub-threshold antialiasing differences and dimension mismatches fail", () => {
    const base = solid(2, 2, [10, 20, 30, 255]);
    const slightlyDifferent = solid(2, 2, [12, 20, 30, 255]);
    const tolerance = diffRasterImages(slightlyDifferent, base, 16, 0.1);
    expect(tolerance.changed).toBe(false);
    expect(tolerance.dimensionMismatch).toBe(false);

    const oneByOne = solid(1, 1, [10, 20, 30, 255]);
    const mismatch = diffRasterImages(oneByOne, base);
    expect(mismatch.changed).toBe(true);
    expect(mismatch.dimensionMismatch).toBe(true);
    expect(mismatch.diffPercent).toBe(75);
    expect(mismatch.diffImage?.width).toBe(1);
    expect(mismatch.diffImage?.height).toBe(1);
    expect(mismatch.dimensions).toEqual({
      current: { width: 1, height: 1 },
      baseline: { width: 2, height: 2 },
    });

    const largerCurrent = solid(2, 2, [10, 20, 30, 255]);
    const smallerBaseline = solid(1, 1, [10, 20, 30, 255]);
    const larger = diffRasterImages(largerCurrent, smallerBaseline);
    expect(larger.changed).toBe(true);
    expect(larger.diffPixels).toBe(3);
    expect(larger.diffImage?.width).toBe(2);
    // Extra out-of-baseline pixels are marked red in the diff image.
    expect(larger.diffImage?.data[12]).toBe(255);
    expect(larger.diffImage?.data[13]).toBe(0);
    expect(larger.diffImage?.data[0]).toBe(238);
  });
});

describe("visual-qa-runner — baseline approval mode", () => {
  test("writes approved baseline files into a new baseline directory", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "visual-qa-baseline-"));
    try {
      const baselineDir = path.join(dir, "nested", "baseline");
      const bytes = new Uint8Array([1, 2, 3, 4]);
      const written = writeBaselineFile(baselineDir, "390-390x844.png", bytes);
      expect(written).toBe(path.join(baselineDir, "390-390x844.png"));
      expect(Array.from(fs.readFileSync(written))).toEqual([1, 2, 3, 4]);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  test("CLI rejects --update-baseline without baseline-dir and out", () => {
    const result = spawnSync("bun", [RUNNER, "--url", "https://example.test/", "--update-baseline", "--plan-only"], {
      cwd: REPO_ROOT,
      encoding: "utf8",
    });
    expect(result.status).toBe(0); // plan-only returns before write validation
    const runResult = spawnSync("bun", [RUNNER, "--url", "https://example.test/", "--update-baseline"], {
      cwd: REPO_ROOT,
      encoding: "utf8",
    });
    expect(runResult.status).toBe(2);
    expect(runResult.stderr).toContain("--update-baseline requires both --baseline-dir and --out");
  });
});

describe("contrast checker — APCA is optional secondary evidence", () => {
  test("reports APCA Lc alongside WCAG 2.2 grades without replacing them", () => {
    const result = spawnSync(
      "python3",
      [
        CONTRAST,
        "--pair",
        "#000000,#ffffff:black-white",
        "--pair",
        "oklch(0.65 0.24 260),oklch(0.98 0.005 260):accent-light",
        "--json",
      ],
      { cwd: REPO_ROOT, encoding: "utf8" },
    );
    expect(result.status).toBe(0);
    const data = JSON.parse(result.stdout) as {
      results: Array<{
        label: string;
        ratio: number;
        grades: { AA_normal: boolean };
        apca_lc: number;
        apca_note: string;
      }>;
    };
    const blackWhite = data.results.find((item) => item.label === "black-white");
    expect(blackWhite?.ratio).toBe(21);
    expect(blackWhite?.grades.AA_normal).toBe(true);
    expect(blackWhite?.apca_lc).toBeGreaterThan(100);
    expect(blackWhite?.apca_note).toContain("WCAG 2.2 AA remains the compliance gate");

    const accent = data.results.find((item) => item.label === "accent-light");
    expect(accent?.grades.AA_normal).toBe(false);
    expect(accent?.apca_note.toLowerCase()).toContain("informational");
  });
});
