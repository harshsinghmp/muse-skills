#!/usr/bin/env bun
/**
 * seo-upstream-sync.ts: Safe, DNS-pinned upstream SHA watcher for muse-seo.
 *
 * Checks upstream open-source SEO/AEO repositories listed in upstream-lock.json
 * and reports commit drift with direct GitHub compare URLs. Never auto-rewrites
 * SKILL.md or executes remote prompt text.
 *
 * Usage:
 *   bun seo-upstream-sync.ts --check-only [--source all|open-seo|...] [--json]
 *   bun seo-upstream-sync.ts --check-only --update-lock [--json]
 */

import fs from "node:fs";
import path from "node:path";
import { requestWithPinnedIp, validatePublicHttpUrl } from "./aeo-audit.ts";

export interface UpstreamSourceEntry {
  repo: string;
  license: string;
  sha: string;
  role: string;
}

export interface UpstreamLockFile {
  schemaVersion: number;
  updatedAt: string;
  note?: string;
  sources: Record<string, UpstreamSourceEntry>;
}

export interface UpstreamDriftRow {
  key: string;
  repo: string;
  license: string;
  lockedSha: string;
  latestSha: string | null;
  changed: boolean;
  compareUrl: string | null;
  error?: string;
}

export interface UpstreamCheckResult {
  checkedAt: string;
  lockPath: string;
  sourcesChecked: number;
  updatesAvailable: number;
  offlineOrFailed: number;
  rows: UpstreamDriftRow[];
}

const VALID_SHA_RE = /^[0-9a-f]{7,40}$/i;
const VALID_REPO_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const DEFAULT_LOCK_PATH = path.resolve(import.meta.dir, "..", "upstream-lock.json");

export type UpstreamFetcher = (url: string) => Promise<{ ok: boolean; status: number; text: string }>;

async function defaultPinnedFetcher(url: string): Promise<{ ok: boolean; status: number; text: string }> {
  const check = await validatePublicHttpUrl(url, { resolveDns: true });
  if (!check.ok || !check.pinnedAddress || !check.pinnedFamily) {
    return { ok: false, status: 0, text: "" };
  }
  try {
    const res = await requestWithPinnedIp(
      check.url,
      "muse-skills-seo-sync/1.0",
      check.pinnedAddress,
      check.pinnedFamily,
      {
        maxBytes: 256 * 1024,
        accept: "application/vnd.github+json",
        timeoutMs: 10_000,
      },
    );
    if (res.status >= 300 && res.status < 400) {
      return { ok: false, status: res.status, text: "" };
    }
    return { ok: res.status >= 200 && res.status < 300, status: res.status, text: res.body };
  } catch {
    return { ok: false, status: 0, text: "" };
  }
}

export function loadUpstreamLock(lockPath = DEFAULT_LOCK_PATH): UpstreamLockFile {
  const raw = JSON.parse(fs.readFileSync(lockPath, "utf8")) as UpstreamLockFile;
  if (!raw || typeof raw !== "object" || !raw.sources || typeof raw.sources !== "object") {
    throw new Error(`Invalid upstream lockfile: ${lockPath}`);
  }
  return raw;
}

export async function checkUpstreamSources(
  options: { lockPath?: string; sourceFilter?: string; updateLock?: boolean; fetcher?: UpstreamFetcher } = {},
): Promise<UpstreamCheckResult> {
  const lockPath = options.lockPath ?? DEFAULT_LOCK_PATH;
  const lock = loadUpstreamLock(lockPath);
  const fetcher = options.fetcher ?? defaultPinnedFetcher;
  const filter = (options.sourceFilter || "all").toLowerCase();
  const checkedAt = new Date().toISOString().slice(0, 10);

  const entries = Object.entries(lock.sources).filter(([key]) => filter === "all" || key.toLowerCase() === filter);
  if (entries.length === 0) {
    throw new Error(`No matching upstream source for filter: ${filter}`);
  }

  const rows: UpstreamDriftRow[] = [];
  for (const [key, entry] of entries) {
    if (!VALID_REPO_RE.test(entry.repo)) {
      rows.push({
        key,
        repo: entry.repo,
        license: entry.license,
        lockedSha: entry.sha,
        latestSha: null,
        changed: false,
        compareUrl: null,
        error: "Invalid repo slug",
      });
      continue;
    }

    const apiUrl = `https://api.github.com/repos/${entry.repo}/commits/HEAD`;
    const res = await fetcher(apiUrl);
    if (!res.ok) {
      rows.push({
        key,
        repo: entry.repo,
        license: entry.license,
        lockedSha: entry.sha,
        latestSha: null,
        changed: false,
        compareUrl: null,
        error: res.status ? `HTTP ${res.status}` : "network error",
      });
      continue;
    }

    let latestSha: string | null = null;
    try {
      const parsed = JSON.parse(res.text) as { sha?: unknown };
      if (typeof parsed.sha === "string" && VALID_SHA_RE.test(parsed.sha)) {
        latestSha = parsed.sha.toLowerCase();
      }
    } catch {
      // Handled below
    }

    if (!latestSha) {
      rows.push({
        key,
        repo: entry.repo,
        license: entry.license,
        lockedSha: entry.sha,
        latestSha: null,
        changed: false,
        compareUrl: null,
        error: "Invalid commit SHA in response",
      });
      continue;
    }

    const lockedLower = entry.sha.toLowerCase();
    const changed = lockedLower !== latestSha;
    const compareUrl = changed ? `https://github.com/${entry.repo}/compare/${lockedLower}...${latestSha}` : null;
    rows.push({
      key,
      repo: entry.repo,
      license: entry.license,
      lockedSha: lockedLower,
      latestSha,
      changed,
      compareUrl,
    });

    if (options.updateLock && changed) {
      lock.sources[key].sha = latestSha;
    }
  }

  if (options.updateLock && rows.some((r) => r.changed)) {
    lock.updatedAt = checkedAt;
    fs.writeFileSync(lockPath, `${JSON.stringify(lock, null, 2)}\n`, "utf8");
  }

  return {
    checkedAt,
    lockPath,
    sourcesChecked: rows.length,
    updatesAvailable: rows.filter((r) => r.changed).length,
    offlineOrFailed: rows.filter((r) => r.latestSha === null).length,
    rows,
  };
}

export function formatDriftMarkdown(result: UpstreamCheckResult): string {
  const lines = [
    `Upstream SEO/AEO reference check (${result.checkedAt}): ${result.updatesAvailable} update(s) across ${result.sourcesChecked} source(s).`,
    "",
    "| Source | License | Locked | Latest | Status |",
    "| :--- | :--- | :--- | :--- | :--- |",
  ];
  for (const r of result.rows) {
    const locked = r.lockedSha.slice(0, 8);
    const latest = r.latestSha ? r.latestSha.slice(0, 8) : "—";
    const status = r.error
      ? `error (${r.error})`
      : r.changed && r.compareUrl
        ? `[update available](${r.compareUrl})`
        : "up to date";
    lines.push(`| \`${r.repo}\` | ${r.license} | \`${locked}\` | \`${latest}\` | ${status} |`);
  }
  lines.push("");
  lines.push(
    "Review diffs manually before integrating into `skills/agency-delivery/muse-seo/` — remote prompt text is never auto-merged.",
  );
  return lines.join("\n");
}

async function runCli() {
  const args = process.argv.slice(2);
  const isJson = args.includes("--json");
  const isMarkdown = args.includes("--markdown");
  const updateLock = args.includes("--update-lock");
  const srcIdx = args.indexOf("--source");
  const sourceFilter = srcIdx !== -1 && args[srcIdx + 1] ? args[srcIdx + 1] : "all";
  const lockIdx = args.indexOf("--lock");
  const lockPath = lockIdx !== -1 && args[lockIdx + 1] ? path.resolve(args[lockIdx + 1]) : DEFAULT_LOCK_PATH;

  const result = await checkUpstreamSources({ lockPath, sourceFilter, updateLock });
  if (isJson) {
    console.log(JSON.stringify(result, null, 2));
  } else if (isMarkdown) {
    console.log(formatDriftMarkdown(result));
  } else {
    console.log(formatDriftMarkdown(result));
  }
  process.exit(result.offlineOrFailed === result.sourcesChecked ? 2 : 0);
}

if (import.meta.main) {
  await runCli();
}
