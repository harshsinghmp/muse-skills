#!/usr/bin/env bun
/**
 * check-harness-health — watches every documented harness for retirement.
 *
 * `harness.json` promises that a harness reads our files. Vendors break that
 * promise on their own schedule: Gemini CLI was retired in 2026 and Codex
 * removed its custom-prompts subsystem, both discovered by accident. This scans
 * each harness's docs page for a death sentence that names the harness.
 *
 *   bun scripts/check-harness-health.ts            # report, exit 0
 *   bun scripts/check-harness-health.ts --strict   # exit 1 on regressions or an unofficial redirect
 *   bun scripts/check-harness-health.ts --offline  # skip fetching (tests, no network)
 *   bun scripts/check-harness-health.ts --all      # also check legacy/skills-only entries
 */

import fs from "node:fs";
import path from "node:path";
import { type Harness, type HarnessRegistry, isOfficialDocsUrl, loadHarnessRegistry } from "./harness-registry";

const REPO_ROOT = path.resolve(import.meta.dir, "..");
const BASELINE_PATH = path.join(REPO_ROOT, "harness-health.baseline.json");

export interface Baseline {
  generatedAt: string;
  harnesses: Record<string, { matched: string[]; signals: string[] }>;
}

export function readBaseline(file = BASELINE_PATH): Baseline | null {
  if (!fs.existsSync(file)) return null;
  try {
    return JSON.parse(fs.readFileSync(file, "utf8")) as Baseline;
  } catch {
    return null;
  }
}

/** Signals this run found that the baseline did not record (docs grew). */
export function growthSignals(baseline: Baseline | null, findings: HealthFinding[]): Record<string, string[]> {
  const growth: Record<string, string[]> = {};
  for (const finding of findings) {
    if (!finding.matched || finding.matched.length === 0) continue;
    const known = baseline?.harnesses[finding.harness]?.matched ?? [];
    const added = finding.matched.filter((signal) => !known.includes(signal));
    if (added.length > 0) growth[finding.harness] = added;
  }
  return growth;
}

/** Signals the baseline recorded that this run no longer finds. */
export function droppedSignals(baseline: Baseline | null, harnessId: string, matched: string[]): string[] {
  const before = baseline?.harnesses[harnessId]?.matched ?? [];
  return before.filter((signal) => !matched.includes(signal));
}

const DEATH_SIGNAL =
  /\b(retired?|retiring|retirement|sunset(?:ting)?|deprecated|end[ -]of[ -]life|eol|shut(?:ting)? down|no longer (?:supported|available)|replaced by|transitioning)\b/i;

/** Words too generic to identify a harness inside a sentence. */
const GENERIC = new Set(["cli", "code", "the", "custom", "commands"]);

export type HealthSignal =
  "retired" | "surface-changed" | "regressed" | "redirected-unofficial" | "moved" | "unreachable" | "ok";

export interface HealthFinding {
  harness: string;
  status: Harness["status"];
  /** retired: announcement wording. surface-changed: docs no longer mention the path we write. */
  signal: HealthSignal;
  evidence?: string;
  /** Signals found on the page this run (used to refresh the baseline). */
  matched?: string[];
}

export interface FetchedDocs {
  html: string;
  finalUrl: string;
}

export type DocsFetcher = (url: string) => Promise<FetchedDocs | null>;

export interface HarnessHealthOptions {
  offline?: boolean;
  includeAll?: boolean;
  /** Test seam: replace the live fetch without touching the network. */
  fetcher?: DocsFetcher;
  /** Test seam: choose a baseline instead of the committed file. */
  baseline?: Baseline | null;
  /** Test seam: scan a subset of harnesses. */
  registry?: HarnessRegistry;
}

const CONTENT_FAILURE_SIGNALS: ReadonlySet<HealthSignal> = new Set(["retired", "surface-changed", "regressed"]);

/**
 * Signals that make `--strict` fail. Active and skills-only entries must keep
 * their documented surface; legacy entries are recorded but their expected
 * retirement announcement is not a failure. A redirect to a non-allowlisted
 * host fails for every scanned harness.
 */
export function strictFailures(findings: HealthFinding[]): HealthFinding[] {
  return findings.filter((finding) => {
    if (finding.signal === "redirected-unofficial") return true;
    if (finding.status === "legacy") return false;
    return CONTENT_FAILURE_SIGNALS.has(finding.signal);
  });
}

/**
 * Signals that block a release preflight. This is stricter than `--strict`:
 * even a redirect that stays on a vendor host is a docs move worth fixing
 * before tagging. Unreachable pages are intentionally ignored (network
 * flakiness must not fail a release), as are known legacy retirements.
 */
export function releaseHealthIssues(findings: HealthFinding[]): HealthFinding[] {
  const strict = new Set(strictFailures(findings));
  return findings.filter(
    (finding) => strict.has(finding) || (finding.status !== "legacy" && finding.signal === "moved"),
  );
}

/** Strip tags once, for both the sentence and the surface checks. */
function pageText(html: string): string {
  return (
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      // Vendors break long paths with <wbr> so they can wrap; it is not whitespace.
      // Stripping it as a normal tag would turn ".cursor/commands" into ". cursor/ commands".
      .replace(/<wbr\b[^>]*>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/&[a-z]+;/gi, " ")
      .replace(/\s+/g, " ")
      .trim()
  );
}

/**
 * The docs page must still mention at least one path we write to. This catches a
 * surface change even when the vendor never says "retired" — the Codex case.
 * A short page (a login wall, a JS shell) is inconclusive, never a failure.
 */
export function checkSurfaceSignals(html: string, harness: Harness): { ok: boolean; text: string; matched: string[] } {
  const signals = harness.docsSignals ?? [];
  if (signals.length === 0) return { ok: true, text: "", matched: [] };
  const text = pageText(html).toLowerCase();
  const matched = signals.filter((signal) => text.includes(signal.toLowerCase()));
  const substantial = text.length > 2000;
  if (!substantial) return { ok: true, text, matched };
  return { ok: matched.length > 0, text, matched };
}

export function harnessNames(harness: Harness): string[] {
  return [harness.id, ...harness.label.split(/\s+/)]
    .map((name) => name.trim())
    .filter((name) => name.length >= 3 && !GENERIC.has(name.toLowerCase()));
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Returns sentences that both signal retirement and name this harness. Requiring
 * the name in the same sentence is what keeps "TOML is deprecated" (Qwen's
 * format note) from being read as "Qwen Code is deprecated".
 */
export function detectRetirementSignals(html: string, harness: Harness): string[] {
  // Titles and descriptions are the densest signal on a page — and on several
  // vendor blogs the announcement text exists ONLY there (the body is rendered
  // client-side), so collect them before stripping tags.
  const headlines: string[] = [];
  const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1];
  if (title) headlines.push(title);
  for (const tag of html.match(/<meta[^>]*>/gi) ?? []) {
    const name = /(?:name|property)=["']([^"']+)["']/i.exec(tag)?.[1]?.toLowerCase();
    const content = /content=["']([^"']+)["']/i.exec(tag)?.[1];
    if (!name || !content) continue;
    if (/description|og:title|twitter:title|og:description|twitter:description/.test(name)) headlines.push(content);
  }

  const text = [
    headlines.join(". "),
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/&[a-z]+;/gi, " ")
      .replace(/\s+/g, " "),
  ].join(". ");

  const names = harnessNames(harness).map(escapeRegExp);
  if (names.length === 0) return [];
  const mentions = new RegExp(`\\b(?:${names.join("|")})\\b`, "i");

  return text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 20 && sentence.length < 400)
    .filter((sentence) => DEATH_SIGNAL.test(sentence) && mentions.test(sentence));
}

async function fetchDocs(url: string): Promise<FetchedDocs | null> {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(20_000),
      headers: { "user-agent": "muse-skills harness-health" },
      redirect: "follow",
    });
    if (!response.ok) return null;
    return { html: await response.text(), finalUrl: response.url };
  } catch {
    return null;
  }
}

export async function checkHarnessHealth(options: HarnessHealthOptions = {}): Promise<HealthFinding[]> {
  const registry = options.registry ?? loadHarnessRegistry();
  const fetcher = options.fetcher ?? fetchDocs;
  const baseline = options.baseline === undefined ? readBaseline() : options.baseline;
  const findings: HealthFinding[] = [];
  for (const harness of registry.harnesses) {
    if (!options.includeAll && harness.status !== "active") continue;
    if (options.offline) {
      findings.push({ harness: harness.id, status: harness.status, signal: "ok", evidence: "offline: not fetched" });
      continue;
    }
    const page = await fetcher(harness.docs);
    if (page === null) {
      findings.push({ harness: harness.id, status: harness.status, signal: "unreachable", evidence: harness.docs });
      continue;
    }
    // Redirects are followed to read the docs page, but the final landing URL
    // must stay on the harness's vendor-owned allowlist; an SEO guide or blog
    // is never an acceptable substitute even when it mirrors the docs.
    if (!isOfficialDocsUrl(harness.id, page.finalUrl)) {
      findings.push({
        harness: harness.id,
        status: harness.status,
        signal: "redirected-unofficial",
        evidence: `redirected to ${page.finalUrl} — host is not on the official allowlist for ${harness.id}`,
      });
      continue;
    }
    const signals = detectRetirementSignals(page.html, harness);
    if (signals.length > 0) {
      findings.push({ harness: harness.id, status: harness.status, signal: "retired", evidence: signals[0] });
      continue;
    }
    const surface = checkSurfaceSignals(page.html, harness);
    if (!surface.ok) {
      findings.push({
        harness: harness.id,
        status: harness.status,
        signal: "surface-changed",
        evidence: `docs no longer mention any of: ${(harness.docsSignals ?? []).join(", ")}`,
      });
      continue;
    }
    // A rewritten page can keep one signal while dropping another; compare
    // against the pinned baseline so a removal is still visible.
    const dropped = droppedSignals(baseline, harness.id, surface.matched);
    if (dropped.length > 0) {
      findings.push({
        harness: harness.id,
        status: harness.status,
        signal: "regressed",
        evidence: `documented signal(s) disappeared: ${dropped.join(", ")} (baseline ${baseline?.generatedAt ?? "unknown"})`,
        matched: surface.matched,
      });
      continue;
    }

    const moved = page.finalUrl.replace(/\/$/, "") !== harness.docs.replace(/\/$/, "");
    findings.push({
      harness: harness.id,
      status: harness.status,
      signal: moved ? "moved" : "ok",
      evidence: moved ? `redirected to ${page.finalUrl}` : surface.matched[0],
      matched: surface.matched,
    });
  }
  return findings;
}

function main(): void {
  const args = Bun.argv.slice(2);
  const strict = args.includes("--strict");
  const offline = args.includes("--offline");
  const includeAll = args.includes("--all");
  const json = args.includes("--json");

  checkHarnessHealth({ offline, includeAll })
    .then((findings) => {
      if (args.includes("--update-baseline")) {
        const baseline: Baseline = {
          generatedAt: new Date().toISOString().slice(0, 10),
          harnesses: Object.fromEntries(
            findings
              .filter((finding) => finding.matched && finding.matched.length > 0)
              .map((finding) => [finding.harness, { matched: finding.matched as string[], signals: [] }]),
          ),
        };
        fs.writeFileSync(BASELINE_PATH, `${JSON.stringify(baseline, null, 2)}\n`, "utf8");
        console.log(`✅ harness-health baseline updated (${Object.keys(baseline.harnesses).length} harnesses)`);
        process.exit(0);
      }

      const baseline = readBaseline();
      const growth = growthSignals(baseline, findings);
      if (json) {
        // Machine consumers pipe this into jq; keep stdout pure JSON.
        console.log(JSON.stringify({ findings, growth }, null, 2));
        process.exit(strict && strictFailures(findings).length > 0 ? 1 : 0);
      }

      console.log("🩺 Harness health — docs pages scanned for retirement\n");
      for (const finding of findings) {
        const icon =
          finding.signal === "retired" ||
          finding.signal === "surface-changed" ||
          finding.signal === "regressed" ||
          finding.signal === "redirected-unofficial"
            ? "❌"
            : finding.signal === "unreachable" || finding.signal === "moved"
              ? "⚠️ "
              : "✅";
        const suffix = finding.status === "active" ? "" : ` (${finding.status})`;
        console.log(`   ${icon} ${finding.harness.padEnd(14)}${suffix} ${finding.signal}`);
        if (finding.evidence) console.log(`      ${finding.evidence.slice(0, 220)}`);
      }

      const failures = strictFailures(findings);
      const unreachable = findings.filter((finding) => finding.signal === "unreachable");
      if (failures.length > 0) {
        console.error(
          `\n❌ ${failures.length} harness health failure(s): ${failures.map((finding) => finding.harness).join(", ")}`,
        );
        for (const failure of failures) {
          console.error(
            `   - ${failure.harness}: ${failure.signal}${failure.evidence ? ` — ${failure.evidence}` : ""}`,
          );
        }
        console.error(
          "   Update harness.json docs/status, point the page back at vendor-owned docs, or refresh the baseline only after confirming a real surface change.",
        );
        process.exit(strict ? 1 : 0);
      }
      if (Object.keys(growth).length > 0) {
        console.log(
          `\n📈 Baseline growth: ${Object.entries(growth)
            .map(([harness, signals]) => `${harness} (${signals.join(", ")})`)
            .join("; ")} — run with --update-baseline to record it.`,
        );
      }
      const moved = findings.filter((finding) => finding.signal === "moved");
      if (moved.length > 0) {
        console.log(
          `\n⚠️  ${moved.length} docs URL(s) redirect elsewhere: ${moved.map((f) => f.harness).join(", ")} — check whether the surface still exists.`,
        );
      }
      if (unreachable.length > 0) {
        // Network flakiness must not fail the gate; it is reported instead.
        console.log(`\n⚠️  ${unreachable.length} docs page(s) unreachable — not treated as a retirement signal.`);
      }
      console.log("\n✅ No failing harness health signals found.");
      process.exit(0);
    })
    .catch((error) => {
      console.error(`❌ harness health check failed: ${error instanceof Error ? error.message : String(error)}`);
      process.exit(2);
    });
}

if (import.meta.main) main();
