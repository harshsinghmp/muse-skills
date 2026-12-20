#!/usr/bin/env bun
/**
 * seo-drift.ts: Snapshot & diff SEO/AEO readiness baselines across deploys.
 *
 * Detects critical regressions (HTTP 200 -> 4xx/5xx, added noindex, dropped
 * canonical/schema/title/h1, >40% raw HTML text drop, blocked AI bots) and
 * lists matching algorithm updates from data/algorithm-updates.json.
 *
 * Usage:
 *   bun seo-drift.ts --snapshot <site-check.json> --out <baseline.json>
 *   bun seo-drift.ts --diff <baseline.json> <current-site-check.json> [--json]
 */

import fs from "node:fs";
import path from "node:path";
import type { LiveSiteAeoReport } from "./aeo-audit.ts";

export interface DriftFinding {
  severity: "critical" | "warning" | "info";
  scope: "homepage" | "robots" | "sitemap" | "page";
  target: string;
  field: string;
  before: string;
  after: string;
}

export interface DriftSnapshot {
  capturedAt: string;
  domain: string;
  report: LiveSiteAeoReport;
}

export interface DriftDiffReport {
  domain: string;
  baselineCapturedAt: string;
  comparedAt: string;
  criticalCount: number;
  warningCount: number;
  findings: DriftFinding[];
  recentAlgorithmUpdates: Array<{ id: string; date: string; endDate?: string; name: string; type: string }>;
}

const DEFAULT_UPDATES_PATH = path.resolve(import.meta.dir, "..", "data", "algorithm-updates.json");

function loadAlgorithmUpdates(baselineDate: string): DriftDiffReport["recentAlgorithmUpdates"] {
  if (!fs.existsSync(DEFAULT_UPDATES_PATH)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(DEFAULT_UPDATES_PATH, "utf8")) as {
      updates?: Array<{ id: string; date: string; endDate?: string; name: string; type: string }>;
    };
    const cutoff = baselineDate.slice(0, 10);
    return (raw.updates ?? []).filter((u) => (u.endDate ?? u.date) >= cutoff);
  } catch {
    return [];
  }
}

export function diffSiteReports(baseline: DriftSnapshot, current: LiveSiteAeoReport): DriftDiffReport {
  const findings: DriftFinding[] = [];
  const b = baseline.report;
  const c = current;

  // Homepage regressions
  if (b.homepage.status === 200 && c.homepage.status !== 200) {
    findings.push({
      severity: "critical",
      scope: "homepage",
      target: c.baseUrl,
      field: "status",
      before: String(b.homepage.status),
      after: String(c.homepage.status ?? "ERR"),
    });
  }
  if (!b.homepage.noindex && c.homepage.noindex) {
    findings.push({
      severity: "critical",
      scope: "homepage",
      target: c.baseUrl,
      field: "noindex",
      before: "false",
      after: "true",
    });
  }
  if (b.homepage.canonical !== c.homepage.canonical) {
    findings.push({
      severity: b.homepage.canonical && !c.homepage.canonical ? "critical" : "warning",
      scope: "homepage",
      target: c.baseUrl,
      field: "canonical",
      before: b.homepage.canonical ?? "none",
      after: c.homepage.canonical ?? "none",
    });
  }
  if (b.homepage.title && !c.homepage.title) {
    findings.push({
      severity: "critical",
      scope: "homepage",
      target: c.baseUrl,
      field: "title",
      before: b.homepage.title,
      after: "none",
    });
  } else if (b.homepage.title && c.homepage.title && b.homepage.title !== c.homepage.title) {
    findings.push({
      severity: "info",
      scope: "homepage",
      target: c.baseUrl,
      field: "title",
      before: b.homepage.title,
      after: c.homepage.title,
    });
  }
  if ((b.homepage.h1Count ?? 0) > 0 && (c.homepage.h1Count ?? 0) === 0) {
    findings.push({
      severity: "warning",
      scope: "homepage",
      target: c.baseUrl,
      field: "h1Count",
      before: String(b.homepage.h1Count),
      after: "0",
    });
  }
  if (b.homepage.rawHtmlTextChars >= 200 && c.homepage.rawHtmlTextChars < b.homepage.rawHtmlTextChars * 0.6) {
    findings.push({
      severity: "critical",
      scope: "homepage",
      target: c.baseUrl,
      field: "rawHtmlTextChars",
      before: String(b.homepage.rawHtmlTextChars),
      after: String(c.homepage.rawHtmlTextChars),
    });
  }
  const droppedSchema = b.homepage.jsonLdTypes.filter((t) => !c.homepage.jsonLdTypes.includes(t));
  if (droppedSchema.length > 0) {
    findings.push({
      severity: "warning",
      scope: "homepage",
      target: c.baseUrl,
      field: "jsonLdTypes.dropped",
      before: droppedSchema.join(", "),
      after: "missing",
    });
  }

  // Robots regressions
  const newlyBlocked = c.robotsTxt.blockedSearchBots.filter((bot) => !b.robotsTxt.blockedSearchBots.includes(bot));
  if (newlyBlocked.length > 0) {
    findings.push({
      severity: "critical",
      scope: "robots",
      target: `${c.baseUrl}/robots.txt`,
      field: "blockedSearchBots",
      before: b.robotsTxt.blockedSearchBots.join(", ") || "none",
      after: newlyBlocked.join(", "),
    });
  }

  // Sitemap drop
  if (b.sitemap.urlsCounted >= 10 && c.sitemap.urlsCounted < b.sitemap.urlsCounted * 0.7) {
    findings.push({
      severity: "warning",
      scope: "sitemap",
      target: c.baseUrl,
      field: "urlsCounted",
      before: String(b.sitemap.urlsCounted),
      after: String(c.sitemap.urlsCounted),
    });
  }

  // Per-page regressions
  const prevPages = new Map(b.crawl.map((p) => [p.url, p]));
  for (const cur of c.crawl) {
    const prev = prevPages.get(cur.url);
    if (!prev) continue;
    if (prev.status === 200 && cur.status !== 200) {
      findings.push({
        severity: cur.status === 429 ? "warning" : "critical",
        scope: "page",
        target: cur.url,
        field: "status",
        before: String(prev.status),
        after: String(cur.status ?? "ERR"),
      });
    }
    if (!prev.noindex && cur.noindex) {
      findings.push({
        severity: "critical",
        scope: "page",
        target: cur.url,
        field: "noindex",
        before: "false",
        after: "true",
      });
    }
    if (prev.canonical && !cur.canonical) {
      findings.push({
        severity: "warning",
        scope: "page",
        target: cur.url,
        field: "canonical",
        before: prev.canonical,
        after: "none",
      });
    }
    if (prev.textChars >= 200 && cur.textChars < prev.textChars * 0.6) {
      findings.push({
        severity: "warning",
        scope: "page",
        target: cur.url,
        field: "textChars",
        before: String(prev.textChars),
        after: String(cur.textChars),
      });
    }
  }

  const comparedAt = new Date().toISOString();
  return {
    domain: c.domain,
    baselineCapturedAt: baseline.capturedAt,
    comparedAt,
    criticalCount: findings.filter((f) => f.severity === "critical").length,
    warningCount: findings.filter((f) => f.severity === "warning").length,
    findings,
    recentAlgorithmUpdates: loadAlgorithmUpdates(baseline.capturedAt),
  };
}

async function runCli() {
  const args = process.argv.slice(2);
  const isJson = args.includes("--json");
  const snapIdx = args.indexOf("--snapshot");
  if (snapIdx !== -1 && args[snapIdx + 1]) {
    const src = path.resolve(args[snapIdx + 1]);
    const outIdx = args.indexOf("--out");
    const out =
      outIdx !== -1 && args[outIdx + 1] ? path.resolve(args[outIdx + 1]) : path.resolve("drift-baseline.json");
    const report = JSON.parse(fs.readFileSync(src, "utf8")) as LiveSiteAeoReport;
    const snapshot: DriftSnapshot = { capturedAt: new Date().toISOString(), domain: report.domain, report };
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");
    console.log(`✅ Saved drift baseline for ${report.domain}: ${out}`);
    process.exit(0);
  }

  const diffIdx = args.indexOf("--diff");
  if (diffIdx !== -1 && args[diffIdx + 1] && args[diffIdx + 2]) {
    const baseline = JSON.parse(fs.readFileSync(path.resolve(args[diffIdx + 1]), "utf8")) as DriftSnapshot;
    const current = JSON.parse(fs.readFileSync(path.resolve(args[diffIdx + 2]), "utf8")) as LiveSiteAeoReport;
    const diff = diffSiteReports(baseline, current);
    if (isJson) {
      console.log(JSON.stringify(diff, null, 2));
    } else {
      console.log(`\n📉 [SEO Drift Report] ${diff.domain} (baseline ${diff.baselineCapturedAt.slice(0, 10)})`);
      console.log(`Critical: ${diff.criticalCount} | Warnings: ${diff.warningCount}`);
      for (const f of diff.findings) {
        console.log(`  • [${f.severity.toUpperCase()}] ${f.target} (${f.field}): ${f.before} → ${f.after}`);
      }
      if (diff.recentAlgorithmUpdates.length > 0) {
        console.log("\n🗓️ Overlapping / Recent Algorithm Updates:");
        for (const u of diff.recentAlgorithmUpdates) {
          console.log(`  • ${u.date}${u.endDate ? `–${u.endDate}` : ""} — ${u.name}`);
        }
      }
      if (diff.findings.length === 0) console.log("✅ No SEO drift regressions detected.");
    }
    process.exit(diff.criticalCount > 0 ? 1 : 0);
  }

  console.error(
    "Usage: bun seo-drift.ts --snapshot <site-check.json> --out <baseline.json> | --diff <baseline.json> <current.json> [--json]",
  );
  process.exit(1);
}

if (import.meta.main) {
  await runCli();
}
