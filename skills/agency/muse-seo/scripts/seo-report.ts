#!/usr/bin/env bun
/**
 * seo-report.ts: Generate a single, offline, self-contained HTML client report.
 *
 * Reads site-check.json (from aeo-audit.ts --live) and optional results.json
 * (from aeo-workflow.ts --score), emitting a clean mobile/print-ready HTML page
 * with zero external resources, zero executable scripts, and escaped output.
 *
 * Usage:
 *   bun seo-report.ts --site <site-check.json> [--aeo <results.json>] --out <report.html>
 */

import fs from "node:fs";
import path from "node:path";
import type { LiveSiteAeoReport } from "./aeo-audit.ts";
import type { ResultsPayload } from "./aeo-workflow.ts";

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeHref(raw: string): string | null {
  try {
    const u = new URL(raw);
    return u.protocol === "http:" || u.protocol === "https:" ? escapeHtml(u.toString()) : null;
  } catch {
    return null;
  }
}

export function renderSeoReportHtml(site: LiveSiteAeoReport, aeo?: ResultsPayload): string {
  const dateStr = new Date().toISOString().slice(0, 10);
  const criticalIssues = site.issues.filter((i) => i.severity === "critical");
  const warningIssues = site.issues.filter((i) => i.severity === "warning");
  const topIssues = [...criticalIssues, ...warningIssues].slice(0, 3);

  const verdict =
    topIssues.length === 0
      ? `${site.domain} passed all live crawler, canonical, and raw-HTML checks with zero blocking issues.`
      : `${site.domain} has ${criticalIssues.length} critical and ${warningIssues.length} warning issue(s); fix ${topIssues[0].id} first.`;

  const movesHtml =
    topIssues.length === 0
      ? `<p class="note">No blocking technical moves required right now. Keep monitoring with scheduled drift snapshots.</p>`
      : `<ol class="plan">${topIssues
          .map((issue) => {
            const safeUrl = safeHref(issue.url);
            const urlMarkup = safeUrl
              ? `<a href="${safeUrl}" target="_blank" rel="noopener">${escapeHtml(issue.url)}</a>`
              : `<code>${escapeHtml(issue.url)}</code>`;
            return `<li><strong>${escapeHtml(issue.id)}</strong> (${escapeHtml(issue.severity)}) — ${escapeHtml(issue.detail)}<br><span>Target: ${urlMarkup}${issue.hint ? ` · ${escapeHtml(issue.hint)}` : ""}</span></li>`;
          })
          .join("\n")}</ol>`;

  const stackLine = site.stackDetected.length > 0 ? site.stackDetected.map(escapeHtml).join(", ") : "not detected";
  const agenticBits = [
    `llms.txt: ${site.agenticDiscovery.llmsTxt ? "yes" : "no"}`,
    `UCP: ${site.agenticDiscovery.ucpWellKnown ? "yes" : "no"}`,
    `agentic sitemap: ${site.agenticDiscovery.agenticSitemap ? "yes" : "no"}`,
    `markdown Vary: Accept: ${site.agenticDiscovery.markdownNegotiation ? "yes" : "no"}`,
  ].join(" · ");

  const aeoSection = aeo
    ? `<section>
  <h2>AI visibility summary</h2>
  <div class="facts">
    <p><b>${escapeHtml(String(aeo.summary.mention_rate_pct ?? 0))}%</b><span>mention rate</span></p>
    <p><b>${escapeHtml(String(aeo.summary.recommendation_rate_pct ?? 0))}%</b><span>recommendation rate</span></p>
    <p><b>${escapeHtml(String(aeo.summary.own_citation_rate_pct ?? 0))}%</b><span>own-site citation rate</span></p>
  </div>
</section>`
    : "";

  const issueRows = site.issues
    .map(
      (i) =>
        `<tr><td>${escapeHtml(i.severity)}</td><td><code>${escapeHtml(i.id)}</code></td><td>${escapeHtml(i.url)}</td><td>${escapeHtml(i.detail)}</td></tr>`,
    )
    .join("\n");

  const hintItems = site.stackHints.map((h) => `<li>${escapeHtml(h)}</li>`).join("\n");
  const crawlRows = site.crawl
    .map(
      (p) =>
        `<tr><td>${escapeHtml(p.url)}</td><td>${escapeHtml(String(p.status ?? "ERR"))}</td><td>${escapeHtml(String(p.textChars))}</td><td>${p.noindex ? "yes" : "no"}</td><td>${escapeHtml(p.canonical ?? "—")}</td></tr>`,
    )
    .join("\n");

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>SEO &amp; AEO Audit: ${escapeHtml(site.domain)}</title>
<style>
:root{--bg:#fff;--fg:#0a0a0a;--fg2:#454545;--muted:#6f6f6f;--rule:#e5e5e5;--sunk:#fafafa}
*{box-sizing:border-box}
body{margin:0;padding:32px 20px 72px;background:var(--bg);color:var(--fg);font:16px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif}
.wrap{max-width:860px;margin:0 auto}
h1{font-size:32px;line-height:1.15;margin:0 0 8px}
h2{font-size:20px;margin:32px 0 12px;padding-top:16px;border-top:1px solid var(--rule)}
.byline,.note{color:var(--fg2);font-size:14px}
.verdict{font-size:20px;font-weight:600;margin:20px 0}
.facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin:16px 0}
.facts p{margin:0;padding:12px 14px;background:var(--sunk);border:1px solid var(--rule);border-radius:8px}
.facts b{display:block;font-size:22px}
.facts span{font-size:13px;color:var(--muted)}
.plan{padding-left:20px}.plan li{margin:10px 0}.plan span{color:var(--fg2);font-size:14px}
table{width:100%;border-collapse:collapse;font-size:14px;margin:12px 0}
th,td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--rule);vertical-align:top;word-break:break-word}
th{background:var(--sunk);font-weight:600}
details{margin:20px 0;padding:12px 14px;background:var(--sunk);border:1px solid var(--rule);border-radius:8px}
summary{cursor:pointer;font-weight:600}
code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.9em}
a{color:#0a58ca}
@media print{body{padding:0}details{border:none;background:none}}
</style>
</head>
<body>
<div class="wrap">
<h1>SEO &amp; AEO Audit: ${escapeHtml(site.domain)}</h1>
<p class="byline">Generated ${escapeHtml(dateStr)} · Stack detected: ${stackLine} · Zero external assets</p>
<p class="verdict">${escapeHtml(verdict)}</p>

<div class="facts">
  <p><b>HTTP ${escapeHtml(String(site.homepage.status ?? "ERR"))}</b><span>homepage</span></p>
  <p><b>${escapeHtml(String(site.homepage.rawHtmlTextChars))}</b><span>raw HTML chars</span></p>
  <p><b>${escapeHtml(String(site.homepage.jsonLdTypes.length))}</b><span>JSON-LD types</span></p>
  <p><b>${escapeHtml(String(site.sitemap.urlsCounted))}</b><span>sitemap URLs</span></p>
</div>

<h2>What to do</h2>
${movesHtml}
${aeoSection}

<h2>Readiness snapshot</h2>
<ul>
  <li>AI search bots allowed: ${site.robotsTxt.isSafeForAiSearch ? "yes" : "no"} (${escapeHtml(site.robotsTxt.allowedSearchBots.join(", ") || "none")})</li>
  <li>Agentic discovery: ${escapeHtml(agenticBits)}</li>
  <li>Pricing page: HTTP ${escapeHtml(String(site.pricingPage.status ?? "ERR"))} · prices found: ${escapeHtml(site.pricingPage.pricesInRawHtml.slice(0, 6).join(", ") || "none")}</li>
  <li>Sitemap freshness: ${escapeHtml(String(site.sitemap.urlsWithLastmod))}/${escapeHtml(String(site.sitemap.urlsCounted))} URLs with lastmod (newest: ${escapeHtml(site.sitemap.newestLastmod ?? "none")})</li>
</ul>
${hintItems ? `<h3>Stack-specific advisory hints</h3><ul>${hintItems}</ul>` : ""}

${
  site.issues.length > 0
    ? `<h2>All detected issues</h2>
<table><thead><tr><th>Severity</th><th>Issue</th><th>URL</th><th>Detail</th></tr></thead><tbody>${issueRows}</tbody></table>`
    : ""
}

<details>
  <summary>Evidence and crawl sample (${escapeHtml(String(site.crawl.length))} pages)</summary>
  <table><thead><tr><th>URL</th><th>Status</th><th>Text chars</th><th>noindex</th><th>Canonical</th></tr></thead><tbody>${crawlRows}</tbody></table>
  <p class="note">${escapeHtml(site.crawlerFetchCaveat)}</p>
</details>

<h2>How this report was made</h2>
<p>Generated locally by <code>muse-seo</code> (<code>aeo-audit.ts</code> + <code>seo-report.ts</code>) on ${escapeHtml(dateStr)}. Observations reflect the crawl date and sample only; verify any CDN block in server logs before changing rules.</p>
</div>
</body>
</html>
`;
  if (Buffer.byteLength(html, "utf8") > 80_000) {
    // Keep client reports compact by design; caller still receives full JSON separately.
    return `${html.slice(0, 79_900)}\n</div></body></html>\n`;
  }
  return html;
}

async function runCli() {
  const args = process.argv.slice(2);
  const siteIdx = args.indexOf("--site");
  const outIdx = args.indexOf("--out");
  if (siteIdx === -1 || !args[siteIdx + 1]) {
    console.error("Usage: bun seo-report.ts --site <site-check.json> [--aeo <results.json>] --out <report.html>");
    process.exit(1);
  }
  const site = JSON.parse(fs.readFileSync(path.resolve(args[siteIdx + 1]), "utf8")) as LiveSiteAeoReport;
  const aeoIdx = args.indexOf("--aeo");
  const aeo =
    aeoIdx !== -1 && args[aeoIdx + 1]
      ? (JSON.parse(fs.readFileSync(path.resolve(args[aeoIdx + 1]), "utf8")) as ResultsPayload)
      : undefined;
  const outPath =
    outIdx !== -1 && args[outIdx + 1] ? path.resolve(args[outIdx + 1]) : path.resolve(`${site.domain}-seo-report.html`);
  const html = renderSeoReportHtml(site, aeo);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, "utf8");
  console.log(`✅ Generated offline HTML SEO report (${Buffer.byteLength(html, "utf8")} bytes): ${outPath}`);
}

if (import.meta.main) {
  await runCli();
}
