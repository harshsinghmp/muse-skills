#!/usr/bin/env bun

/**
 * 📰 X Editorial Monograph Renderer — muse-smm:carousel (Track B)
 *
 * Injects a Monograph JSON payload into templates/x-monograph.html, validates
 * required slide sections, optionally exports resolved HTML (--dump-html), or
 * renders 1600x2000 (4:5) JPG slides via playwright-core Chromium (--out <dir>).
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { parseArgs } from "node:util";
import { validateDimensions } from "./aspect-ratio-guard.ts";

const DEFAULT_TEMPLATE = resolve(import.meta.dir, "../templates/x-monograph.html");
const REQUIRED_SECTIONS = [
  "meta",
  "cover",
  "architecture",
  "scoring",
  "deepDive",
  "translation",
  "receipts",
  "reference",
  "closing",
] as const;

export const MONOGRAPH_WIDTH = 1600;
export const MONOGRAPH_HEIGHT = 2000;

export function validateMonographPayload(payload: unknown): { valid: boolean; missing: string[] } {
  if (!payload || typeof payload !== "object") {
    return { valid: false, missing: [...REQUIRED_SECTIONS] };
  }
  const obj = payload as Record<string, unknown>;
  const missing = REQUIRED_SECTIONS.filter((key) => !obj[key] || typeof obj[key] !== "object");
  return { valid: missing.length === 0, missing: [...missing] };
}

export function injectMonographData(templateHtml: string, payload: unknown): string {
  const safeJson = JSON.stringify(payload, null, 2).replace(/<\/script/gi, "<\\/script");
  const pattern = /(<script\s+id="monograph-data"\s+type="application\/json">)[\s\S]*?(<\/script>)/i;
  if (!pattern.test(templateHtml)) {
    throw new Error('Template is missing <script id="monograph-data" type="application/json"> block.');
  }
  return templateHtml.replace(pattern, `$1\n${safeJson}\n$2`);
}

export async function renderMonographSlides(options: {
  templatePath?: string;
  dataPath?: string;
  outDir: string;
}): Promise<{ slides: string[]; width: number; height: number }> {
  const templatePath = options.templatePath ? resolve(options.templatePath) : DEFAULT_TEMPLATE;
  const html = readFileSync(templatePath, "utf8");
  const finalHtml = options.dataPath
    ? injectMonographData(html, JSON.parse(readFileSync(resolve(options.dataPath), "utf8")))
    : html;

  const { chromium } = await import("playwright-core");
  mkdirSync(options.outDir, { recursive: true });
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: MONOGRAPH_WIDTH, height: MONOGRAPH_HEIGHT },
      deviceScaleFactor: 1,
    });
    await page.setContent(finalHtml, { waitUntil: "load" });
    const count = await page.locator(".page").count();
    const slides: string[] = [];
    for (let i = 0; i < count; i++) {
      const outFile = resolve(options.outDir, `slide-${i + 1}.jpg`);
      await page.locator(".page").nth(i).screenshot({ path: outFile, type: "jpeg", quality: 92 });
      const check = validateDimensions(MONOGRAPH_WIDTH, MONOGRAPH_HEIGHT, "x-carousel");
      if (!check.valid) throw new Error(check.message);
      slides.push(outFile);
    }
    return { slides, width: MONOGRAPH_WIDTH, height: MONOGRAPH_HEIGHT };
  } finally {
    await browser.close();
  }
}

if (import.meta.main) {
  const { values } = parseArgs({
    args: process.argv.slice(2),
    options: {
      template: { type: "string", default: DEFAULT_TEMPLATE },
      data: { type: "string" },
      out: { type: "string" },
      "dump-html": { type: "string" },
      check: { type: "boolean", default: false },
      json: { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
  });

  if (values.help) {
    console.log(`
📰 render-monograph.ts — X 4:5 Editorial Monograph Renderer

Usage:
  bun render-monograph.ts [options]

Options:
  --template <path>    Path to x-monograph.html (defaults to ../templates/x-monograph.html)
  --data <path>        Optional Monograph JSON payload to inject
  --dump-html <path>   Write resolved standalone HTML without launching Chromium
  --out <dir>          Render 1600x2000 JPG slides via playwright-core Chromium
  --check              Validate template and optional --data JSON payload
  --json               Emit machine-readable JSON output
  -h, --help           Show help
`);
    process.exit(0);
  }

  const templatePath = resolve(values.template);
  if (!existsSync(templatePath)) {
    console.error(`❌ Template not found: ${templatePath}`);
    process.exit(1);
  }

  const templateHtml = readFileSync(templatePath, "utf8");
  let payload: unknown;
  if (values.data) {
    const dataPath = resolve(values.data);
    if (!existsSync(dataPath)) {
      console.error(`❌ Data file not found: ${dataPath}`);
      process.exit(1);
    }
    payload = JSON.parse(readFileSync(dataPath, "utf8"));
  } else {
    const match = templateHtml.match(/<script\s+id="monograph-data"\s+type="application\/json">([\s\S]*?)<\/script>/i);
    payload = match ? JSON.parse(match[1]) : null;
  }

  const validation = validateMonographPayload(payload);
  if (!validation.valid) {
    console.error(`❌ Invalid Monograph JSON. Missing sections: ${validation.missing.join(", ")}`);
    process.exit(1);
  }

  const resolvedHtml = values.data ? injectMonographData(templateHtml, payload) : templateHtml;

  if (values["dump-html"]) {
    const dumpPath = resolve(values["dump-html"]);
    mkdirSync(dirname(dumpPath), { recursive: true });
    writeFileSync(dumpPath, resolvedHtml, "utf8");
  }

  if (values.out) {
    const result = await renderMonographSlides({
      templatePath,
      dataPath: values.data,
      outDir: resolve(values.out),
    });
    if (values.json) console.log(JSON.stringify(result, null, 2));
    else console.log(`✅ Rendered ${result.slides.length} slides (${result.width}x${result.height}) to ${values.out}`);
    process.exit(0);
  }

  const ratioCheck = validateDimensions(MONOGRAPH_WIDTH, MONOGRAPH_HEIGHT, "x-carousel");
  const summary = {
    valid: validation.valid && ratioCheck.valid,
    dimensions: `${MONOGRAPH_WIDTH}x${MONOGRAPH_HEIGHT}`,
    ratio: ratioCheck.ratioType,
    dumpedHtml: values["dump-html"] ? resolve(values["dump-html"]) : null,
  };
  if (values.json) console.log(JSON.stringify(summary, null, 2));
  else console.log(`✅ Monograph valid (${summary.dimensions}, ${summary.ratio})`);
}
