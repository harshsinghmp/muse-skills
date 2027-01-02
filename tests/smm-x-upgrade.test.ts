import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const REPO_ROOT = path.resolve(__dirname, "..");
const readRepo = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, rel), "utf8");

describe("muse-smm X copywriting and hooks upgrade", () => {
  test("x.md carries MVV, formats, hook levers, non-redundant image hook, and diagnostics", () => {
    const content = readRepo("skills/agency/muse-smm/references/x.md");
    for (const needle of [
      "Minimum Viable Virality",
      "TOFU-vs-BOFU Scope Split",
      "7 X Written Formats",
      "8 Viral Hook Levers",
      "6 Explicit CTA Types",
      "Hook-last drafting",
      "Non-Redundant Image Hook Rule",
      "70/20/10 split",
      "click-vs-hold",
      "3 Cs",
    ]) {
      expect(content).toContain(needle);
    }
  });

  test("x.md, carousel.md, and monograph template carry Dec 2026 X algorithm weights and 4:5 monograph starter", () => {
    const xContent = readRepo("skills/agency/muse-smm/references/x.md");
    for (const needle of [
      "Share via copy link",
      "Bookmarks are NOT a scored action",
      "older than 48 hours",
      "probability, not counts",
      "video continuation seconds",
      "Author diversity decay",
      "Temporal Race / Benign Debate",
    ]) {
      expect(xContent).toContain(needle);
    }

    const carouselContent = readRepo("skills/agency/muse-smm/references/carousel.md");
    expect(carouselContent).toContain("Track B — X (Twitter) 4:5 Editorial Monograph Carousel");
    expect(carouselContent).toContain("x-carousel");
    expect(carouselContent).toContain("1600×2000");
    expect(carouselContent).toContain("x-monograph.html");
    expect(carouselContent).toContain("render-monograph.ts");

    const smmContent = readRepo("skills/agency/muse-smm/references/content.md");
    expect(smmContent).toContain("Shareability Engineering");

    const smmCalendar = readRepo("skills/agency/muse-smm/references/calendar.md");
    expect(smmCalendar).toContain("48-hour");

    const smmAnalytics = readRepo("skills/agency/muse-smm/references/analytics.md");
    expect(smmAnalytics).toContain("video continuation seconds");

    const templateHtml = readRepo("skills/agency/muse-smm/templates/x-monograph.html");
    expect(templateHtml).toContain("1600px");
    expect(templateHtml).toContain("2000px");
    expect(templateHtml).toContain('id="monograph-data"');
  });

  test("render-monograph CLI validates starter template, swaps JSON data, and dumps standalone HTML", () => {
    const scriptPath = "skills/agency/muse-smm/scripts/render-monograph.ts";
    const exampleData = "skills/agency/muse-smm/templates/x-monograph-data.example.json";
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "monograph-test-"));
    try {
      const dumpPath = path.join(tmpDir, "monograph.html");
      const res = spawnSync("bun", [scriptPath, "--data", exampleData, "--dump-html", dumpPath, "--json"], {
        encoding: "utf8",
        cwd: REPO_ROOT,
      });
      expect(res.status).toBe(0);
      const out = JSON.parse(res.stdout);
      expect(out.valid).toBe(true);
      expect(out.dimensions).toBe("1600x2000");
      expect(out.ratio).toBe("4:5");
      expect(fs.existsSync(dumpPath)).toBe(true);
      expect(fs.readFileSync(dumpPath, "utf8")).toContain("Primary Flagship Asset");

      const badData = path.join(tmpDir, "bad.json");
      fs.writeFileSync(badData, JSON.stringify({ meta: {} }), "utf8");
      const badRes = spawnSync("bun", [scriptPath, "--data", badData, "--check"], {
        encoding: "utf8",
        cwd: REPO_ROOT,
      });
      expect(badRes.status).toBe(1);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
