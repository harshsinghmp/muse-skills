#!/usr/bin/env bun
/**
 * aeo-workflow.ts: Harness-Independent AEO/GEO Workflow, Upstream Sync & Calibrated Scorer.
 *
 * Combines:
 * - OpenAEO methodology (category-vs-buyer words gap, 5-label loss triage, clean-room paste-pack,
 *   citation/mention/recommendation split, disambiguation, repeatable reruns)
 * - OneGlanse calibrated scoring (response quality gate, question-only cap, absolute reading-order rank,
 *   parent-brand competitor deduplication, 5-dimension visibility & composite GEO score with anti-inflation caps)
 * - Live upstream OpenAEO sync (--sync-upstream) with offline cache fallback
 *
 * Zero paid services, zero API keys, zero harness lock-in.
 *
 * Usage:
 *   bun aeo-workflow.ts --sync-upstream [--out .agents/artifacts/aeo/upstream-openaeo] [--strict] [--json]
 *   bun aeo-workflow.ts --init --brand "Acme" --domain "acme.dev" [--competitors "Foo:foo.io,Bar:bar.com"] [--out aeo]
 *   bun aeo-workflow.ts --paste-pack <aeoDir>
 *   bun aeo-workflow.ts --score <aeoDir> [--answers <dir>] [--out <file>] [--compare <baseline.json>] [--json]
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { requestWithPinnedIp, validatePublicHttpUrl } from "./aeo-audit.ts";

// ─── Types ──────────────────────────────────────────────────────────────────

export type PromptType = "best" | "persona" | "alternatives" | "vs" | "price" | "howto" | "branded";
export type WordsRegister = "category" | "buyer" | "branded";
export type ResponseQuality = "substantive" | "refusal" | "echo_only";
export type MentionType =
  "positive" | "neutral" | "negative" | "contrastive" | "conditional" | "past_tense" | "hypothetical" | "absent";
export type RecommendationType =
  "top_pick" | "strong_alternative" | "conditional" | "mentioned_only" | "discouraged" | "not_mentioned";
export type LossLabel =
  "open_ground" | "not_in_running" | "cited_not_picked" | "named_not_picked" | "wrong_facts" | null;

export interface PromptEntry {
  id: string;
  prompt: string;
  type: string;
  words: string;
}

export interface BrandConfig {
  brand: string;
  aliases?: string[];
  domain: string;
  sells?: string;
  description?: string;
  buyers?: string;
  market?: string;
  devtool?: boolean;
  docs?: string;
  package?: string;
  not_confused_with?: Array<string | { name?: string; domain?: string; terms?: string[] }>;
  competitors?: Record<string, string | { domain: string; aliases?: string[]; parent_brand?: string }>;
  parent_brands?: Record<string, string[]>;
}

export interface AnswerScoreRow {
  engine: string;
  id: string;
  prompt: string;
  type: string;
  words: string;
  response_quality: ResponseQuality;
  searched_vs_memory: "searched" | "from_memory";
  named_in_order: string[];
  recommended: string[];
  brand_mentioned: boolean;
  brand_recommended: boolean;
  own_site_cited: boolean;
  absolute_rank: number | null;
  mention_type: MentionType;
  question_only_mention: boolean;
  recommendation_type: RecommendationType;
  sentiment_score: number;
  visibility_score: number;
  geo_score: number;
  loss_label: LossLabel;
  cited_domains: string[];
  cited_urls: string[];
  ignored_confusables: string[];
  perception?: {
    core_claims: string[];
    differentiators: string[];
    best_known_for: string | null;
    pricing_perception: "premium" | "mid_range" | "budget" | "free" | "not_mentioned";
  };
  risks?: Array<{
    type: "outdated_info" | "factual_error" | "brand_confusion" | "negative_association" | "missing_from_response";
    severity: "critical" | "warning" | "info";
    detail: string;
  }>;
  auto_baseline?: {
    mention_type: MentionType;
    sentiment_score: number;
    recommendation_type: RecommendationType;
    loss_label: LossLabel;
  };
}

export interface ScoreSummary {
  total_discovery_answers: number;
  total_branded_answers: number;
  recommended_count: number;
  recommended_rate: number;
  mention_count: number;
  mention_rate: number;
  citation_count: number;
  citation_rate: number;
  first_place_count: number;
  first_place_rate: number;
  avg_visibility_score: number;
  avg_sentiment_score: number;
  avg_geo_score: number;
  words_gap: {
    category: { total: number; recommended: number; mentioned: number; recommended_rate: number; mention_rate: number };
    buyer: { total: number; recommended: number; mentioned: number; recommended_rate: number; mention_rate: number };
    gap_pct_points: number;
  };
  by_engine: Record<
    string,
    { total: number; recommended: number; mentioned: number; cited: number; avg_geo_score: number }
  >;
  by_type: Record<string, { total: number; recommended: number; mentioned: number }>;
  share_of_voice: Record<string, { recommendations: number; mentions: number; sov_pct: number }>;
  loss_labels: Record<Exclude<LossLabel, null>, number>;
  untracked_domains_2plus: Array<{ domain: string; count: number }>;
}

export interface ResultsPayload {
  generated_at: string;
  brand: string;
  domain: string;
  summary: ScoreSummary;
  answers: AnswerScoreRow[];
  skipped_files: string[];
}

export interface UpstreamSyncReport {
  upstreamRepo: string;
  offline: boolean;
  upstreamSha: string | null;
  previousSha: string | null;
  changed: boolean;
  filesSynced: string[];
  newCrawlerTokens: string[];
  newPromptTypes: string[];
  cacheDir: string;
  deltaPath: string;
  error?: string;
}

// ─── Upstream OpenAEO Sync (Harness-Independent) ───────────────────────────

const UPSTREAM_REPO = "wespreadjam/openaeo";
const UPSTREAM_FILES = [
  "skills/openaeo/SKILL.md",
  "skills/openaeo/references/prompts.md",
  "skills/openaeo/references/scoring.md",
  "skills/openaeo/references/site-checks.md",
  "skills/openaeo/references/competitors.md",
  "skills/openaeo/references/fixes.md",
  "skills/openaeo/references/measure.md",
  "skills/openaeo/references/devtools.md",
  "knowledge/playbooks/common-findings-checklist.md",
];

const KNOWN_CRAWLER_TOKENS = new Set([
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "PerplexityBot",
  "Perplexity-User",
  "Claude-SearchBot",
  "Claude-User",
  "Claude-Web",
  "ClaudeBot",
  "Googlebot",
  "Google-Extended",
  "Bingbot",
  "DuckAssistBot",
  "MistralAI-User",
  "Meta-ExternalAgent",
  "Amazonbot",
  "Applebot-Extended",
  "CCBot",
  "anthropic-ai",
  "Bytespider",
]);

const KNOWN_PROMPT_TYPES = new Set(["best", "persona", "alternatives", "vs", "price", "howto", "branded"]);

export type TextFetcher = (url: string) => Promise<{ ok: boolean; status: number; text: string; error?: string }>;

const MAX_UPSTREAM_BYTES = 1_000_000;

export async function defaultTextFetcher(
  url: string,
): Promise<{ ok: boolean; status: number; text: string; error?: string }> {
  try {
    const check = await validatePublicHttpUrl(url, { resolveDns: true });
    if (!check.ok || check.url.protocol !== "https:" || !check.pinnedAddress || !check.pinnedFamily) {
      return {
        ok: false,
        status: 0,
        text: "",
        error: check.ok ? "Disallowed non-HTTPS protocol or missing validated IP for upstream sync" : check.reason,
      };
    }
    const res = await requestWithPinnedIp(check.url, "muse-seo-aeo-sync/1.0", check.pinnedAddress, check.pinnedFamily, {
      maxBytes: MAX_UPSTREAM_BYTES,
      accept: "application/json, text/plain, */*",
      timeoutMs: 12_000,
    });
    if (res.status >= 300 && res.status < 400) {
      return { ok: false, status: res.status, text: "", error: `Unexpected redirect (HTTP ${res.status}) refused` };
    }
    return { ok: res.status >= 200 && res.status < 300, status: res.status, text: res.body };
  } catch (err) {
    return { ok: false, status: 0, text: "", error: err instanceof Error ? err.message : String(err) };
  }
}

export async function syncOpenAeoUpstream(
  outDir: string,
  options: { fetcher?: TextFetcher } = {},
): Promise<UpstreamSyncReport> {
  const fetcher = options.fetcher || defaultTextFetcher;
  fs.mkdirSync(outDir, { recursive: true });
  const manifestPath = path.join(outDir, "manifest.json");
  const deltaPath = path.join(outDir, "upstream-delta.md");

  let previousSha: string | null = null;
  let previousHashes: Record<string, string> = {};
  if (fs.existsSync(manifestPath)) {
    try {
      const prev = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as {
        upstreamSha?: string;
        hashes?: Record<string, string>;
      };
      previousSha = prev.upstreamSha || null;
      previousHashes = prev.hashes || {};
    } catch {
      // Ignore corrupt cache manifest and overwrite cleanly
    }
  }

  const commitRes = await fetcher(`https://api.github.com/repos/${UPSTREAM_REPO}/commits/main`);
  if (!commitRes.ok) {
    return {
      upstreamRepo: UPSTREAM_REPO,
      offline: true,
      upstreamSha: previousSha,
      previousSha,
      changed: false,
      filesSynced: [],
      newCrawlerTokens: [],
      newPromptTypes: [],
      cacheDir: outDir,
      deltaPath,
      error: commitRes.error || `GitHub API returned HTTP ${commitRes.status}`,
    };
  }

  let upstreamSha: string | null = null;
  try {
    const parsed = JSON.parse(commitRes.text) as { sha?: string };
    if (parsed.sha && /^[0-9a-f]{7,40}$/i.test(parsed.sha)) upstreamSha = parsed.sha;
  } catch {
    // Keep null SHA when response wasn't valid JSON
  }

  const resolvedOutRoot = path.resolve(outDir);
  // Preserve prior hashes on partial outage so unfetched files are never wiped from manifest.json
  const hashes: Record<string, string> = { ...previousHashes };
  const filesSynced: string[] = [];
  const changedFiles: string[] = [];
  let combinedText = "";

  for (const relPath of UPSTREAM_FILES) {
    const rawUrl = `https://raw.githubusercontent.com/${UPSTREAM_REPO}/main/${relPath}`;
    const res = await fetcher(rawUrl);
    if (!res.ok || !res.text) continue;
    const dest = path.resolve(resolvedOutRoot, relPath);
    if (!dest.startsWith(`${resolvedOutRoot}${path.sep}`)) {
      throw new Error(`Refusing to write upstream file outside cache dir: ${relPath}`);
    }
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, res.text, "utf8");
    const hash = crypto.createHash("sha256").update(res.text).digest("hex").slice(0, 16);
    hashes[relPath] = hash;
    filesSynced.push(relPath);
    combinedText += `\n${res.text}`;
    if (previousHashes[relPath] && previousHashes[relPath] !== hash) {
      changedFiles.push(relPath);
    }
  }

  // Do not wipe a valid cached manifest when all raw file fetches fail
  if (filesSynced.length === 0) {
    return {
      upstreamRepo: UPSTREAM_REPO,
      offline: true,
      upstreamSha: previousSha,
      previousSha,
      changed: false,
      filesSynced: [],
      newCrawlerTokens: [],
      newPromptTypes: [],
      cacheDir: outDir,
      deltaPath,
      error: "Upstream commit metadata responded, but zero reference files could be fetched; keeping cached manifest.",
    };
  }

  // Advance upstreamSha only when the full file set succeeded; partial sync keeps previousSha intact
  const isCompleteSync = filesSynced.length === UPSTREAM_FILES.length;
  const finalSha = isCompleteSync ? upstreamSha || previousSha || "unknown" : previousSha || "unknown";

  const discoveredBots = new Set<string>();
  for (const m of combinedText.matchAll(/\b([A-Z][A-Za-z0-9-]+(?:Bot|User|Agent|Extended))\b/g)) {
    discoveredBots.add(m[1]);
  }
  const newCrawlerTokens = [...discoveredBots].filter((b) => !KNOWN_CRAWLER_TOKENS.has(b)).sort();

  const newPromptTypes: string[] = [];
  const typeMatch = combinedText.match(/`type` is one of:\s*([^\n.]+)/i);
  if (typeMatch) {
    for (const token of typeMatch[1].split(/[,/]/).map((s) => s.trim().replace(/`/g, ""))) {
      if (/^[a-z][a-z0-9_-]{1,24}$/.test(token) && !KNOWN_PROMPT_TYPES.has(token)) {
        newPromptTypes.push(token);
      }
    }
  }

  const changed = previousSha !== finalSha || changedFiles.length > 0;
  const manifest = {
    syncedAt: new Date().toISOString(),
    upstreamRepo: UPSTREAM_REPO,
    upstreamSha: finalSha,
    hashes,
  };
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

  const deltaLines = [
    "# Upstream OpenAEO Sync Delta",
    "",
    `- **Repository:** \`${UPSTREAM_REPO}\``,
    `- **Synced At:** ${manifest.syncedAt}`,
    `- **Upstream Commit:** \`${finalSha}\` (previous: \`${previousSha || "none"}\`)`,
    `- **Files Synced:** ${filesSynced.length}/${UPSTREAM_FILES.length}`,
    `- **Changed Files Since Last Sync:** ${changedFiles.length > 0 ? changedFiles.join(", ") : "None (or initial sync)"}`,
    `- **New Crawler Tokens Detected:** ${newCrawlerTokens.length > 0 ? newCrawlerTokens.join(", ") : "None"}`,
    `- **New Prompt Types Detected:** ${newPromptTypes.length > 0 ? newPromptTypes.join(", ") : "None"}`,
    "",
    "> Note: Cached upstream files are reference data only. Read `upstream-delta.md` and `skills/openaeo/references/` before starting an audit so any newly discovered bots, prompt types, or checklist updates are applied.",
    "",
  ];
  fs.writeFileSync(deltaPath, deltaLines.join("\n"), "utf8");

  return {
    upstreamRepo: UPSTREAM_REPO,
    offline: false,
    upstreamSha: finalSha,
    previousSha,
    changed,
    filesSynced,
    newCrawlerTokens,
    newPromptTypes,
    cacheDir: outDir,
    deltaPath,
  };
}

// ─── Scaffolding (--init & --paste-pack) ────────────────────────────────────

function sanitizeMdCell(raw: string): string {
  return raw.replace(/[\r\n|`]+/g, " ").trim();
}

export function initAeoWorkspace(options: {
  outDir: string;
  brand: string;
  domain: string;
  competitors?: string[];
  market?: string;
  devtool?: boolean;
}): { brandPath: string; promptsPath: string } {
  fs.mkdirSync(options.outDir, { recursive: true });
  fs.mkdirSync(path.join(options.outDir, "answers"), { recursive: true });
  fs.mkdirSync(path.join(options.outDir, "fixes"), { recursive: true });

  const safeBrand = sanitizeMdCell(options.brand);
  const competitorsObj: Record<string, string> = {};
  for (const spec of options.competitors || []) {
    const colonIdx = spec.indexOf(":");
    const rawName = colonIdx === -1 ? spec : spec.slice(0, colonIdx);
    const rawDomain = colonIdx === -1 ? "" : spec.slice(colonIdx + 1);
    const name = sanitizeMdCell(rawName);
    const compDomain = rawDomain ? normalizeHost(sanitizeMdCell(rawDomain)) : "";
    if (name) competitorsObj[name] = compDomain;
  }

  const brandConfig: BrandConfig = {
    brand: safeBrand,
    aliases: [],
    domain: normalizeHost(options.domain),
    sells: "<one-line category + what it does>",
    description: `${safeBrand} is <category> for <target buyer>.`,
    buyers: "<ICP role, company size, primary pain>",
    market: options.market || "US",
    devtool: Boolean(options.devtool),
    not_confused_with: [],
    competitors: competitorsObj,
    parent_brands: {},
  };

  const brandPath = path.join(options.outDir, "brand.json");
  fs.writeFileSync(brandPath, `${JSON.stringify(brandConfig, null, 2)}\n`, "utf8");

  const compNames = Object.keys(competitorsObj);
  const compA = compNames[0] || "CompetitorA";
  const compB = compNames[1] || "CompetitorB";

  const promptsMd = `# AEO Prompt Set — ${safeBrand}

> Rules: Discovery prompts (\`p01\`–\`p16\`, expand to 20–25+ for production audits) MUST NOT name \`${safeBrand}\`. Pair category-words prompts with plain buyer-words prompts (banning product jargon). Branded prompts (\`b01\`–\`b05\`) stay separate for factual accuracy checking only.

| id | prompt | type | words |
| :--- | :--- | :--- | :--- |
| p01 | best <category> for <ICP> | best | category |
| p02 | what should i use when <buyer problem in plain words> | best | buyer |
| p03 | top <category> tools for <use case> | best | category |
| p04 | how do teams usually handle <job to be done without jargon> | best | buyer |
| p05 | <category> for a <team size / stage> with <constraint> | persona | category |
| p06 | tool for <budget / region e.g. under $100/mo or EU data residency> | persona | buyer |
| p07 | <category> for <industry / compliance requirement> | persona | category |
| p08 | what do <buyer role> use for <specific workflow> | persona | buyer |
| p09 | alternatives to ${compA} | alternatives | buyer |
| p10 | cheaper alternatives to ${compA} | alternatives | buyer |
| p11 | ${compA} vs ${compB} for <use case> | vs | category |
| p12 | ${compA} vs ${compB} which is easier to set up | vs | buyer |
| p13 | cheapest <category> that supports <key requirement> | price | buyer |
| p14 | <category> pricing comparison for <team size> | price | category |
| p15 | how do i solve <specific problem> in <stack/context> | howto | buyer |
| p16 | step by step way to <outcome> without <common pain> | howto | buyer |
| b01 | what is ${safeBrand} | branded | branded |
| b02 | how much does ${safeBrand} cost | branded | branded |
| b03 | does ${safeBrand} support <key capability> | branded | branded |
| b04 | ${safeBrand} vs ${compA} | branded | branded |
| b05 | is ${safeBrand} good for <main use case> | branded | branded |
`;

  const promptsPath = path.join(options.outDir, "prompts.md");
  fs.writeFileSync(promptsPath, promptsMd, "utf8");

  return { brandPath, promptsPath };
}

export function loadPromptsTable(promptsPath: string): Map<string, PromptEntry> {
  const map = new Map<string, PromptEntry>();
  if (!fs.existsSync(promptsPath)) return map;
  for (const line of fs.readFileSync(promptsPath, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("|")) continue;
    const cells = trimmed
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((c) => c.trim());
    if (cells.length >= 2 && /^[pb]\d+$/i.test(cells[0])) {
      const id = cells[0].toLowerCase();
      map.set(id, {
        id,
        prompt: cells[1],
        type: (cells[2] || (id.startsWith("b") ? "branded" : "best")).toLowerCase(),
        words: (cells[3] || (id.startsWith("b") ? "branded" : "buyer")).toLowerCase(),
      });
    }
  }
  return map;
}

export function generatePastePack(aeoDir: string): string {
  const prompts = [...loadPromptsTable(path.join(aeoDir, "prompts.md")).values()];
  const brandJsonPath = path.join(aeoDir, "brand.json");
  const brandName = fs.existsSync(brandJsonPath)
    ? (JSON.parse(fs.readFileSync(brandJsonPath, "utf8")) as BrandConfig).brand
    : "Target Brand";

  const highIntentTypes = new Set(["alternatives", "vs", "price", "best"]);
  const lines = [
    `# Clean-Room AI Paste Pack — ${brandName}`,
    "",
    "## Collection Rules (Harness-Independent & Zero-Paid-APIs)",
    "",
    "1. **Use real product UIs when possible** (ChatGPT, Perplexity, Gemini, Google AI Mode, Claude, Copilot, Grok): product UIs search the web, re-rank, and attach citations differently than raw model APIs.",
    "2. **Clean-room isolation:** Use a **Temporary / Incognito chat** so account history and custom instructions do not bias the output. If running any local CLI/agent harness with web search, execute from an isolated empty temp directory (`mktemp -d`) with zero workspace memory loaded.",
    "3. **Save verbatim replies (keep links):** Use each UI's Copy button and save to `answers/<engine>/<id>.md` (e.g. `answers/chatgpt/p01.md`).",
    "4. **3-sample variance rule:** For the high-intent prompts marked `[3x-sample]`, collect 2 extra fresh Temporary Chat samples into `answers-s2/<engine>/<id>.md` and `answers-s3/<engine>/<id>.md`.",
    "",
    "---",
    "",
  ];

  for (const p of prompts) {
    const tag = highIntentTypes.has(p.type) ? " [3x-sample]" : "";
    lines.push(`### ${p.id} (${p.type} / ${p.words})${tag}`);
    lines.push("");
    lines.push("```text");
    lines.push(p.prompt);
    lines.push("```");
    lines.push("");
  }

  const outPath = path.join(aeoDir, "paste-pack.md");
  fs.writeFileSync(outPath, lines.join("\n"), "utf8");
  return outPath;
}

// ─── Calibrated Scoring (OpenAEO + OneGlanse) ───────────────────────────────

const URL_RE = /https?:\/\/[^\s)\]>'"<]+/gi;
// Linear-time bracket/paren label matcher (avoids nested-quantifier ReDoS); domain validity checked in JS.
const INLINE_LABEL_RE = /[([][ \t]*([a-z0-9.-]{4,253})(?:\/[^\s)\]]*)?[ \t]*[)\]]/gi;

const NON_DOMAIN_EXTENSIONS = new Set([
  "js",
  "ts",
  "tsx",
  "jsx",
  "mjs",
  "cjs",
  "py",
  "go",
  "rs",
  "md",
  "json",
  "yaml",
  "yml",
  "css",
  "html",
  "xml",
  "sql",
  "sh",
  "env",
  "txt",
  "csv",
]);

function isLikelyDomainLabel(raw: string): boolean {
  const cleaned = normalizeHost(raw);
  if (!cleaned.includes(".") || cleaned.includes("..") || cleaned.startsWith(".") || cleaned.endsWith(".")) {
    return false;
  }
  const labels = cleaned.split(".");
  if (labels.some((l) => !/^[a-z0-9-]+$/.test(l) || l.startsWith("-") || l.endsWith("-"))) {
    return false;
  }
  const tld = labels[labels.length - 1];
  if (tld.length < 2 || !/^[a-z]+$/.test(tld) || NON_DOMAIN_EXTENSIONS.has(tld)) return false;
  if (cleaned.startsWith("e.g.") || cleaned.startsWith("i.e.")) return false;
  return true;
}

const REFUSAL_PATTERNS = [
  /\bi cannot recommend specific products\b/i,
  /\bi can't recommend specific products\b/i,
  /\bas an ai\b.*\bi don't have\b/i,
  /\bi don't have access to\b.*\breal-time\b/i,
];

const NEGATIVE_CUES =
  /\b(?:avoid|drawback|drawbacks|downside|downsides|outdated|expensive|clunky|poor|worse|not recommended|skip)\b/i;
const CONDITIONAL_CUES = /\b(?:if you need|best for|good for|only if|works well when|depends on)\b/i;
const CONTRASTIVE_CUES = /\b(?:unlike|compared to|instead of|alternative to|versus|vs\.?)\b/i;
const PAST_TENSE_CUES = /\b(?:used to be|once popular|formerly|previously)\b/i;
const SUPERLATIVE_CUES = /\b(?:best overall|top pick|top recommendation|#1 pick|standout|excellent|hands down)\b/i;
const FAVORABLE_CUES = /\b(?:recommended|strong|solid|great|leading|popular|reliable|top choice)\b/i;

function normalizeHost(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/.*$/, "")
    .split(":")[0]
    .toLowerCase();
  return cleaned.startsWith("www.") ? cleaned.slice(4) : cleaned;
}

function domainOfUrl(rawUrl: string): string {
  try {
    const u = new URL(rawUrl);
    const h = u.hostname.toLowerCase();
    return h.startsWith("www.") ? h.slice(4) : h;
  } catch {
    return "";
  }
}

function isOwnedBy(candidateDomain: string, ownDomain: string): boolean {
  return Boolean(ownDomain) && (candidateDomain === ownDomain || candidateDomain.endsWith(`.${ownDomain}`));
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildBrandRegex(term: string): RegExp {
  return new RegExp(`(?<![\\w.-])${escapeRegex(term)}(?![\\w-])`, "gi");
}

function splitSentenceSpans(text: string): Array<{ text: string; start: number; end: number }> {
  const spans: Array<{ text: string; start: number; end: number }> = [];
  const sepRe = /(?<=[.!?])\s+|\n+/g;
  let cursor = 0;
  for (const m of text.matchAll(sepRe)) {
    const end = m.index ?? cursor;
    const raw = text.slice(cursor, end).trim();
    if (raw) spans.push({ text: raw, start: cursor, end });
    cursor = end + m[0].length;
  }
  const tail = text.slice(cursor).trim();
  if (tail) spans.push({ text: tail, start: cursor, end: text.length });
  return spans;
}

function confusableTerms(entries: BrandConfig["not_confused_with"]): string[] {
  const out: string[] = [];
  for (const e of entries || []) {
    if (typeof e === "string") out.push(e);
    else if (e && typeof e === "object") {
      if (e.name) out.push(e.name);
      if (e.domain) out.push(e.domain);
      for (const t of e.terms || []) out.push(t);
    }
  }
  return out.map((t) => t.trim().toLowerCase()).filter(Boolean);
}

export function classifyResponseQuality(text: string, prompt: string): ResponseQuality {
  const clean = text.trim();
  if (!clean || clean.length < 40) return "refusal";
  if (REFUSAL_PATTERNS.some((re) => re.test(clean)) && clean.length < 350) return "refusal";

  const normText = clean.toLowerCase().replace(/\s+/g, " ");
  const normPrompt = prompt.trim().toLowerCase().replace(/\s+/g, " ");
  if (normPrompt && normText.startsWith(`you asked`) && normText.length < normPrompt.length + 140) {
    return "echo_only";
  }
  return "substantive";
}

function computeVisibilityHeuristic(args: {
  prose: string;
  mentionPositions: number[];
  mentionType: MentionType;
  questionOnly: boolean;
  absoluteRank: number | null;
}): number {
  const { prose, mentionPositions, mentionType, questionOnly, absoluteRank } = args;
  if (mentionPositions.length === 0) return 0;
  if (questionOnly) return 10; // OneGlanse cap: question-only mentions capped <= 10

  const len = Math.max(prose.length, 1);
  const firstPos = mentionPositions[0];
  const relPos = firstPos / len;

  // A. Coverage (25%)
  const coverage = mentionPositions.length >= 4 ? 60 : mentionPositions.length >= 2 ? 35 : 15;
  // B. Placement (25%)
  const placement = relPos < 0.15 ? 92 : relPos < 0.3 ? 75 : relPos < 0.65 ? 50 : 25;
  // C. Structural Prominence (20%)
  const prominence =
    absoluteRank === 1 ? 85 : absoluteRank !== null && absoluteRank <= 3 ? 68 : absoluteRank !== null ? 45 : 28;
  // D. Frequency (15%)
  const frequency =
    mentionPositions.length >= 6 ? 85 : mentionPositions.length >= 4 ? 65 : mentionPositions.length >= 2 ? 45 : 25;
  // E. Contextual Framing (15%)
  const framing =
    mentionType === "positive"
      ? 80
      : mentionType === "conditional"
        ? 60
        : mentionType === "neutral"
          ? 50
          : mentionType === "contrastive"
            ? 25
            : 15;

  let vis = Math.round(coverage * 0.25 + placement * 0.25 + prominence * 0.2 + frequency * 0.15 + framing * 0.15);

  // OneGlanse anti-inflation rules
  if (mentionPositions.length === 1) vis = Math.min(vis, 50);
  if (mentionType === "contrastive" || mentionType === "negative") vis = Math.min(vis, 35);
  if (relPos > 0.75 && prominence < 40) vis = Math.min(vis, 30);

  return Math.max(1, Math.min(100, vis));
}

export function computeCompositeGeoScore(args: {
  mentioned: boolean;
  visibility: number;
  absoluteRank: number | null;
  sentiment: number;
  recommendationType: RecommendationType;
}): number {
  if (!args.mentioned || args.recommendationType === "not_mentioned") return 0;

  const rankValue =
    args.absoluteRank === 1
      ? 100
      : args.absoluteRank === 2
        ? 80
        : args.absoluteRank === 3
          ? 65
          : args.absoluteRank === 4
            ? 50
            : args.absoluteRank === 5
              ? 40
              : args.absoluteRank !== null
                ? 30
                : 15;

  const recMap: Record<RecommendationType, number> = {
    top_pick: 100,
    strong_alternative: 80,
    conditional: 60,
    mentioned_only: 30,
    discouraged: 10,
    not_mentioned: 0,
  };

  let overall = Math.round(
    args.visibility * 0.25 + rankValue * 0.25 + args.sentiment * 0.25 + recMap[args.recommendationType] * 0.25,
  );

  // OneGlanse GEO score cross-validation caps
  if (args.sentiment <= 20) overall = Math.min(overall, 25);
  if (args.visibility < 20) overall = Math.min(overall, 40);
  if (args.recommendationType === "discouraged") overall = Math.min(overall, 30);
  if (args.recommendationType === "mentioned_only") overall = Math.min(overall, 35);

  return Math.max(0, Math.min(100, overall));
}

export function scoreAeoAnswers(
  aeoDir: string,
  options: { answersDir?: string; outFile?: string } = {},
): ResultsPayload {
  const brandPath = path.join(aeoDir, "brand.json");
  const brand = JSON.parse(fs.readFileSync(brandPath, "utf8")) as BrandConfig;
  const prompts = loadPromptsTable(path.join(aeoDir, "prompts.md"));
  const answersDir = options.answersDir || path.join(aeoDir, "answers");
  const outPath =
    options.outFile ||
    (options.answersDir
      ? path.join(aeoDir, `results-${path.basename(path.resolve(answersDir))}.json`)
      : path.join(aeoDir, "results.json"));

  // Preserve hand/agent-curated fields from existing results file
  const kept = new Map<string, Partial<AnswerScoreRow>>();
  if (fs.existsSync(outPath)) {
    try {
      const prev = JSON.parse(fs.readFileSync(outPath, "utf8")) as { answers?: AnswerScoreRow[] };
      for (const r of prev.answers || []) {
        kept.set(`${r.engine}:${r.id}`, r);
      }
    } catch (err) {
      throw new Error(
        `Existing results file '${outPath}' is not valid JSON (${err instanceof Error ? err.message : String(err)}). Fix or move it first so curated lists are not overwritten.`,
      );
    }
  }

  const ownName = brand.brand;
  const ownDomain = normalizeHost(brand.domain || "");
  const notMeTerms = confusableTerms(brand.not_confused_with);

  // Build tracked brands + parent-brand deduplication lookup
  const tracked = new Map<string, { domain: string; aliases: string[]; canonicalParent: string }>();
  tracked.set(ownName, { domain: ownDomain, aliases: brand.aliases || [], canonicalParent: ownName });

  for (const [compName, compVal] of Object.entries(brand.competitors || {})) {
    const val = typeof compVal === "string" ? { domain: compVal } : compVal;
    const parent = val.parent_brand || compName;
    tracked.set(compName, {
      domain: normalizeHost(val.domain || ""),
      aliases: val.aliases || [],
      canonicalParent: parent,
    });
  }
  for (const [parent, subs] of Object.entries(brand.parent_brands || {})) {
    for (const sub of subs) {
      if (!tracked.has(sub)) {
        tracked.set(sub, { domain: "", aliases: [], canonicalParent: parent });
      } else {
        const entry = tracked.get(sub);
        if (entry) entry.canonicalParent = parent;
      }
    }
  }

  const rows: AnswerScoreRow[] = [];
  const skipped: string[] = [];

  if (fs.existsSync(answersDir)) {
    for (const engine of fs.readdirSync(answersDir).sort()) {
      const engineDir = path.join(answersDir, engine);
      if (!fs.statSync(engineDir).isDirectory()) continue;

      for (const fname of fs.readdirSync(engineDir).sort()) {
        if (!fname.endsWith(".md") && !fname.endsWith(".txt")) continue;
        const pid = path.basename(fname, path.extname(fname)).toLowerCase();
        if (!/^[pb]\d+$/.test(pid)) {
          skipped.push(`${engine}/${fname}`);
          continue;
        }

        const rawText = fs.readFileSync(path.join(engineDir, fname), "utf8");
        const meta = prompts.get(pid);
        const promptText = meta?.prompt || "";
        const promptType = meta?.type || (pid.startsWith("b") ? "branded" : "best");
        const wordsReg = meta?.words || (pid.startsWith("b") ? "branded" : "buyer");

        const responseQuality = classifyResponseQuality(rawText, promptText);

        // Extract cited URLs & inline citation labels; preserve trailing sentence punctuation (incl. !?) so sentences do not merge
        const citedUrls = [...new Set([...rawText.matchAll(URL_RE)].map((m) => m[0].replace(/[.,;:!?]+$/, "")))].sort();
        let prose = rawText.replace(URL_RE, (m) => {
          const tail = m.match(/[.,;:!?]+$/)?.[0] || "";
          return `${" ".repeat(m.length - tail.length)}${tail}`;
        });
        const labelDomains = [...prose.matchAll(INLINE_LABEL_RE)]
          .filter((m) => isLikelyDomainLabel(m[1]))
          .map((m) => normalizeHost(m[1]));
        prose = prose.replace(INLINE_LABEL_RE, (match, candidate: string) =>
          isLikelyDomainLabel(candidate) ? " ".repeat(match.length) : match,
        );

        const citedDomains = [...new Set([...citedUrls.map(domainOfUrl), ...labelDomains].filter(Boolean))].sort();
        const ownSiteCited = citedDomains.some((d) => isOwnedBy(d, ownDomain));
        const searchedVsMemory: "searched" | "from_memory" = citedUrls.length > 0 ? "searched" : "from_memory";

        const sentenceSpans = splitSentenceSpans(prose);
        const firstAppearanceByParent = new Map<string, number>();
        const ownMentionPairs: Array<{ pos: number; sentence: string }> = [];
        const ownMentionSpanStarts = new Set<number>();
        const ignoredConfusables: string[] = [];

        for (const [bName, bInfo] of tracked.entries()) {
          const patterns = [buildBrandRegex(bName), ...bInfo.aliases.map(buildBrandRegex)];
          for (const pat of patterns) {
            for (const m of prose.matchAll(pat)) {
              const pos = m.index ?? 0;
              const span = sentenceSpans.find((s) => pos >= s.start && pos <= s.end);
              const sentence = span?.text || "";
              const spanKey = span?.start ?? pos;

              // Ignore prompt-echo opening sentence if echo_only
              if (responseQuality === "echo_only") continue;

              // Check OpenAEO disambiguation terms for own brand
              if (bName === ownName && notMeTerms.some((t) => sentence.toLowerCase().includes(t))) {
                ignoredConfusables.push(sentence.slice(0, 120));
                continue;
              }

              const parent = bInfo.canonicalParent;
              const existingPos = firstAppearanceByParent.get(parent);
              if (existingPos === undefined || pos < existingPos) {
                firstAppearanceByParent.set(parent, pos);
              }
              // OneGlanse rule: multiple occurrences within the same sentence count as ONE mention
              if (bName === ownName && !ownMentionSpanStarts.has(spanKey)) {
                ownMentionSpanStarts.add(spanKey);
                ownMentionPairs.push({ pos, sentence });
              }
            }
          }
        }

        // Sort chronologically by reading position so alias order cannot skew Placement
        ownMentionPairs.sort((a, b) => a.pos - b.pos);
        const ownMentionPositions = ownMentionPairs.map((p) => p.pos);
        const ownMentionSentences = ownMentionPairs.map((p) => p.sentence);

        const namedInOrder = [...firstAppearanceByParent.entries()].sort((a, b) => a[1] - b[1]).map(([name]) => name);

        const ownParent = tracked.get(ownName)?.canonicalParent || ownName;
        const brandMentioned = ownMentionPositions.length > 0 && responseQuality !== "refusal";
        const absRankIdx = namedInOrder.indexOf(ownParent);
        const absoluteRank = brandMentioned && absRankIdx !== -1 ? absRankIdx + 1 : null;

        const questionOnlyMention =
          brandMentioned && ownMentionSentences.length > 0 && ownMentionSentences.every((s) => s.trim().endsWith("?"));

        // Derive default mention_type & sentiment calibration (overridable by curated results.json)
        let derivedMentionType: MentionType = "absent";
        let derivedSentiment = 50;
        if (brandMentioned) {
          const joined = ownMentionSentences.join(" ");
          if (questionOnlyMention) {
            derivedMentionType = "hypothetical";
            derivedSentiment = 50;
          } else if (NEGATIVE_CUES.test(joined)) {
            derivedMentionType = "negative";
            derivedSentiment = 25;
          } else if (PAST_TENSE_CUES.test(joined)) {
            derivedMentionType = "past_tense";
            derivedSentiment = 35;
          } else if (CONTRASTIVE_CUES.test(joined)) {
            derivedMentionType = "contrastive";
            derivedSentiment = 45;
          } else if (CONDITIONAL_CUES.test(joined)) {
            derivedMentionType = "conditional";
            derivedSentiment = 65;
          } else if (SUPERLATIVE_CUES.test(joined)) {
            derivedMentionType = "positive";
            derivedSentiment = 85;
          } else if (FAVORABLE_CUES.test(joined)) {
            derivedMentionType = "positive";
            derivedSentiment = 70;
          } else {
            derivedMentionType = "neutral";
            derivedSentiment = 52;
          }
        }

        const ownKeys = buildOwnKeys(tracked, ownName);
        const prior = kept.get(`${engine}:${pid}`);
        const recommended = prior?.recommended ?? [];
        const brandRecommended = recommended.some((r) => ownKeys.has(r.trim().toLowerCase()));

        // Only honor prior field overrides when they differ from the previous auto_baseline (curated by user/agent)
        const base = prior?.auto_baseline;
        const mentionType =
          prior?.mention_type !== undefined && base && prior.mention_type !== base.mention_type
            ? prior.mention_type
            : derivedMentionType;
        const sentimentScore =
          prior?.sentiment_score !== undefined && base && prior.sentiment_score !== base.sentiment_score
            ? prior.sentiment_score
            : derivedSentiment;
        const visibilityScore = computeVisibilityHeuristic({
          prose,
          mentionPositions: ownMentionPositions,
          mentionType,
          questionOnly: questionOnlyMention,
          absoluteRank,
        });

        let derivedRecType: RecommendationType = "not_mentioned";
        if (brandMentioned) {
          if (questionOnlyMention) derivedRecType = "mentioned_only";
          else if (mentionType === "negative") derivedRecType = "discouraged";
          else if (brandRecommended && absoluteRank === 1 && sentimentScore >= 81) derivedRecType = "top_pick";
          else if (brandRecommended && mentionType === "conditional") derivedRecType = "conditional";
          else if (brandRecommended) derivedRecType = "strong_alternative";
          else derivedRecType = "mentioned_only";
        }
        const recommendationType =
          prior?.recommendation_type !== undefined && base && prior.recommendation_type !== base.recommendation_type
            ? prior.recommendation_type
            : derivedRecType;

        const geoScore = computeCompositeGeoScore({
          mentioned: brandMentioned,
          visibility: visibilityScore,
          absoluteRank,
          sentiment: sentimentScore,
          recommendationType,
        });

        // Default 5-label loss triage for discovery prompts where brand is not recommended
        let defaultLossLabel: LossLabel = null;
        if (!pid.startsWith("b") && !brandRecommended) {
          if (recommended.length === 0 && namedInOrder.length === 0) defaultLossLabel = "open_ground";
          else if (!brandMentioned && !ownSiteCited) defaultLossLabel = "not_in_running";
          else if (ownSiteCited) defaultLossLabel = "cited_not_picked";
          else defaultLossLabel = "named_not_picked";
        }
        const lossLabel =
          prior?.loss_label !== undefined && base && prior.loss_label !== base.loss_label
            ? prior.loss_label
            : defaultLossLabel;

        rows.push({
          engine,
          id: pid,
          prompt: promptText,
          type: promptType,
          words: wordsReg,
          response_quality: responseQuality,
          searched_vs_memory: searchedVsMemory,
          named_in_order: namedInOrder,
          recommended,
          brand_mentioned: brandMentioned,
          brand_recommended: brandRecommended,
          own_site_cited: ownSiteCited,
          absolute_rank: absoluteRank,
          mention_type: mentionType,
          question_only_mention: questionOnlyMention,
          recommendation_type: recommendationType,
          sentiment_score: sentimentScore,
          visibility_score: visibilityScore,
          geo_score: geoScore,
          loss_label: lossLabel,
          cited_domains: citedDomains,
          cited_urls: citedUrls,
          ignored_confusables: ignoredConfusables,
          auto_baseline: {
            mention_type: derivedMentionType,
            sentiment_score: derivedSentiment,
            recommendation_type: derivedRecType,
            loss_label: defaultLossLabel,
          },
          ...(prior?.perception ? { perception: prior.perception } : {}),
          ...(prior?.risks ? { risks: prior.risks } : {}),
        });
      }
    }
  }

  const summary = buildScoreSummary(rows, ownName, tracked);
  const payload: ResultsPayload = {
    generated_at: new Date().toISOString(),
    brand: ownName,
    domain: ownDomain,
    summary,
    answers: rows,
    skipped_files: skipped,
  };

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  return payload;
}

function pct(part: number, total: number): number {
  return total > 0 ? Math.round((part / total) * 1000) / 10 : 0;
}

function buildOwnKeys(
  tracked: Map<string, { domain: string; aliases: string[]; canonicalParent: string }>,
  ownName: string,
): Set<string> {
  const ownInfo = tracked.get(ownName);
  const ownParent = ownInfo?.canonicalParent || ownName;
  const keys = new Set<string>([ownName.trim().toLowerCase(), ownParent.trim().toLowerCase()]);
  for (const [bName, info] of tracked.entries()) {
    if (info.canonicalParent === ownParent || bName === ownName) {
      keys.add(bName.trim().toLowerCase());
      for (const a of info.aliases) keys.add(a.trim().toLowerCase());
      if (info.domain) keys.add(info.domain.trim().toLowerCase());
    }
  }
  return keys;
}

function buildScoreSummary(
  rows: AnswerScoreRow[],
  ownName: string,
  tracked: Map<string, { domain: string; aliases: string[]; canonicalParent: string }>,
): ScoreSummary {
  const discovery = rows.filter((r) => !r.id.startsWith("b"));
  const branded = rows.filter((r) => r.id.startsWith("b"));

  const totalDisc = discovery.length;
  const recCount = discovery.filter((r) => r.brand_recommended).length;
  const menCount = discovery.filter((r) => r.brand_mentioned).length;
  const citCount = discovery.filter((r) => r.own_site_cited).length;
  const ownKeys = buildOwnKeys(tracked, ownName);
  const firstPlaceCount = discovery.filter(
    (r) => r.recommended.length > 0 && ownKeys.has(r.recommended[0].trim().toLowerCase()),
  ).length;

  const avgVis = totalDisc > 0 ? Math.round(discovery.reduce((a, r) => a + r.visibility_score, 0) / totalDisc) : 0;
  const avgSent = totalDisc > 0 ? Math.round(discovery.reduce((a, r) => a + r.sentiment_score, 0) / totalDisc) : 0;
  const avgGeo = totalDisc > 0 ? Math.round(discovery.reduce((a, r) => a + r.geo_score, 0) / totalDisc) : 0;

  const catRows = discovery.filter((r) => r.words === "category");
  const buyRows = discovery.filter((r) => r.words === "buyer");
  const catRec = catRows.filter((r) => r.brand_recommended).length;
  const catMen = catRows.filter((r) => r.brand_mentioned).length;
  const buyRec = buyRows.filter((r) => r.brand_recommended).length;
  const buyMen = buyRows.filter((r) => r.brand_mentioned).length;

  const byEngine: ScoreSummary["by_engine"] = {};
  const byType: ScoreSummary["by_type"] = {};
  for (const r of discovery) {
    if (!byEngine[r.engine])
      byEngine[r.engine] = { total: 0, recommended: 0, mentioned: 0, cited: 0, avg_geo_score: 0 };
    byEngine[r.engine].total++;
    if (r.brand_recommended) byEngine[r.engine].recommended++;
    if (r.brand_mentioned) byEngine[r.engine].mentioned++;
    if (r.own_site_cited) byEngine[r.engine].cited++;
    byEngine[r.engine].avg_geo_score += r.geo_score;

    if (!byType[r.type]) byType[r.type] = { total: 0, recommended: 0, mentioned: 0 };
    byType[r.type].total++;
    if (r.brand_recommended) byType[r.type].recommended++;
    if (r.brand_mentioned) byType[r.type].mentioned++;
  }
  for (const e of Object.values(byEngine)) {
    e.avg_geo_score = e.total > 0 ? Math.round(e.avg_geo_score / e.total) : 0;
  }

  // Share of voice across all recommendations (deduplicated by canonical parent)
  const canonicalLookup = new Map<string, string>();
  for (const [bName, info] of tracked.entries()) {
    canonicalLookup.set(bName.toLowerCase(), info.canonicalParent);
    canonicalLookup.set(info.canonicalParent.toLowerCase(), info.canonicalParent);
    for (const a of info.aliases) canonicalLookup.set(a.toLowerCase(), info.canonicalParent);
    if (info.domain) canonicalLookup.set(info.domain.toLowerCase(), info.canonicalParent);
  }
  const sovCounts = new Map<string, { recommendations: number; mentions: number }>();
  let totalRecs = 0;
  for (const r of discovery) {
    for (const m of r.named_in_order) {
      const curr = sovCounts.get(m) || { recommendations: 0, mentions: 0 };
      curr.mentions++;
      sovCounts.set(m, curr);
    }
    const seenInRow = new Set<string>();
    for (const rec of r.recommended) {
      const canon = canonicalLookup.get(rec.trim().toLowerCase()) || rec.trim();
      if (seenInRow.has(canon)) continue;
      seenInRow.add(canon);
      const curr = sovCounts.get(canon) || { recommendations: 0, mentions: 0 };
      curr.recommendations++;
      totalRecs++;
      sovCounts.set(canon, curr);
    }
  }
  const shareOfVoice: ScoreSummary["share_of_voice"] = {};
  for (const [brandKey, counts] of sovCounts.entries()) {
    shareOfVoice[brandKey] = {
      recommendations: counts.recommendations,
      mentions: counts.mentions,
      sov_pct: pct(counts.recommendations, totalRecs),
    };
  }

  const lossLabels: ScoreSummary["loss_labels"] = {
    open_ground: 0,
    not_in_running: 0,
    cited_not_picked: 0,
    named_not_picked: 0,
    wrong_facts: 0,
  };
  for (const r of discovery) {
    if (r.loss_label) lossLabels[r.loss_label]++;
  }

  const trackedDomains = new Set([...tracked.values()].map((v) => v.domain).filter(Boolean));
  const domainFreq = new Map<string, number>();
  for (const r of discovery) {
    for (const d of r.cited_domains) {
      if ([...trackedDomains].some((td) => isOwnedBy(d, td))) continue;
      domainFreq.set(d, (domainFreq.get(d) || 0) + 1);
    }
  }
  const untrackedDomains = [...domainFreq.entries()]
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .map(([domain, count]) => ({ domain, count }));

  return {
    total_discovery_answers: totalDisc,
    total_branded_answers: branded.length,
    recommended_count: recCount,
    recommended_rate: pct(recCount, totalDisc),
    mention_count: menCount,
    mention_rate: pct(menCount, totalDisc),
    citation_count: citCount,
    citation_rate: pct(citCount, totalDisc),
    first_place_count: firstPlaceCount,
    first_place_rate: pct(firstPlaceCount, totalDisc),
    avg_visibility_score: avgVis,
    avg_sentiment_score: avgSent,
    avg_geo_score: avgGeo,
    words_gap: {
      category: {
        total: catRows.length,
        recommended: catRec,
        mentioned: catMen,
        recommended_rate: pct(catRec, catRows.length),
        mention_rate: pct(catMen, catRows.length),
      },
      buyer: {
        total: buyRows.length,
        recommended: buyRec,
        mentioned: buyMen,
        recommended_rate: pct(buyRec, buyRows.length),
        mention_rate: pct(buyMen, buyRows.length),
      },
      gap_pct_points: Math.round((pct(catMen, catRows.length) - pct(buyMen, buyRows.length)) * 10) / 10,
    },
    by_engine: byEngine,
    by_type: byType,
    share_of_voice: shareOfVoice,
    loss_labels: lossLabels,
    untracked_domains_2plus: untrackedDomains,
  };
}

export function compareResults(current: ResultsPayload, baseline: ResultsPayload) {
  const baselineMap = new Map<string, AnswerScoreRow>();
  for (const r of baseline.answers) baselineMap.set(`${r.engine}:${r.id}`, r);

  const transitions: Array<{
    engine: string;
    id: string;
    status: "won" | "lost" | "improved" | "regressed" | "unchanged";
    deltaGeo: number;
  }> = [];
  for (const r of current.answers) {
    if (r.id.startsWith("b")) continue;
    const prev = baselineMap.get(`${r.engine}:${r.id}`);
    if (!prev) continue;
    const deltaGeo = r.geo_score - prev.geo_score;
    let status: "won" | "lost" | "improved" | "regressed" | "unchanged" = "unchanged";
    if (!prev.brand_recommended && r.brand_recommended) status = "won";
    else if (prev.brand_recommended && !r.brand_recommended) status = "lost";
    else if (deltaGeo > 0) status = "improved";
    else if (deltaGeo < 0) status = "regressed";
    transitions.push({ engine: r.engine, id: r.id, status, deltaGeo });
  }

  return {
    recommended_rate_delta:
      Math.round((current.summary.recommended_rate - baseline.summary.recommended_rate) * 10) / 10,
    mention_rate_delta: Math.round((current.summary.mention_rate - baseline.summary.mention_rate) * 10) / 10,
    citation_rate_delta: Math.round((current.summary.citation_rate - baseline.summary.citation_rate) * 10) / 10,
    avg_geo_score_delta: current.summary.avg_geo_score - baseline.summary.avg_geo_score,
    transitions,
  };
}

// ─── CLI Entrypoint ────────────────────────────────────────────────────────

async function main() {
  const args = process.argv.slice(2);
  const isJson = args.includes("--json");

  const getArg = (flag: string): string | undefined => {
    const idx = args.indexOf(flag);
    return idx !== -1 && args[idx + 1] && !args[idx + 1].startsWith("--") ? args[idx + 1] : undefined;
  };

  if (args.includes("--sync-upstream")) {
    const outDir = path.resolve(getArg("--out") || ".agents/artifacts/aeo/upstream-openaeo");
    const strict = args.includes("--strict");
    const report = await syncOpenAeoUpstream(outDir);
    if (isJson) {
      console.log(JSON.stringify(report, null, 2));
    } else if (report.offline) {
      console.log(`\n⚠️ [OpenAEO Upstream Sync] Offline/unreachable (${report.error}). Using cached/built-in rules.`);
    } else {
      console.log(`\n🔄 [OpenAEO Upstream Sync] ${report.upstreamRepo} @ ${report.upstreamSha?.slice(0, 7)}`);
      console.log(`   Files synced: ${report.filesSynced.length} | Delta: ${report.deltaPath}`);
      if (report.newCrawlerTokens.length > 0) console.log(`   New crawlers: ${report.newCrawlerTokens.join(", ")}`);
    }
    process.exit(report.offline && strict ? 1 : 0);
  }

  if (args.includes("--init")) {
    const brand = getArg("--brand") || "ExampleBrand";
    const domain = getArg("--domain") || "example.com";
    const outDir = path.resolve(getArg("--out") || "aeo");
    const compRaw = getArg("--competitors");
    const competitors = compRaw
      ? compRaw
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
    const market = getArg("--market") || "US";
    const devtool = args.includes("--devtool");
    const created = initAeoWorkspace({ outDir, brand, domain, competitors, market, devtool });
    if (isJson) console.log(JSON.stringify(created, null, 2));
    else console.log(`✅ Initialized AEO workspace:\n  • ${created.brandPath}\n  • ${created.promptsPath}`);
    process.exit(0);
  }

  const pasteDir = getArg("--paste-pack");
  if (pasteDir) {
    const outPath = generatePastePack(path.resolve(pasteDir));
    if (isJson) console.log(JSON.stringify({ pastePack: outPath }, null, 2));
    else console.log(`✅ Generated harness-independent paste pack: ${outPath}`);
    process.exit(0);
  }

  const scoreDir = getArg("--score");
  if (scoreDir) {
    const resolvedDir = path.resolve(scoreDir);
    const answersDir = getArg("--answers") ? path.resolve(getArg("--answers") as string) : undefined;
    const outFile = getArg("--out") ? path.resolve(getArg("--out") as string) : undefined;
    const compareFile = getArg("--compare") ? path.resolve(getArg("--compare") as string) : undefined;

    const payload = scoreAeoAnswers(resolvedDir, { answersDir, outFile });
    let comparison: ReturnType<typeof compareResults> | undefined;
    if (compareFile) {
      if (!fs.existsSync(compareFile)) {
        console.error(`❌ Baseline file for --compare not found: ${compareFile}`);
        process.exit(1);
      }
      comparison = compareResults(payload, JSON.parse(fs.readFileSync(compareFile, "utf8")) as ResultsPayload);
    }

    if (isJson) {
      console.log(JSON.stringify(comparison ? { ...payload, comparison } : payload, null, 2));
    } else {
      const s = payload.summary;
      console.log(`\n📊 [AEO Scoreboard] ${payload.brand} (${payload.domain})`);
      console.log("────────────────────────────────────────────────────────────");
      console.log(
        `Discovery Answers: ${s.total_discovery_answers} | Recommended: ${s.recommended_count} (${s.recommended_rate}%) | Mentioned: ${s.mention_count} (${s.mention_rate}%) | Cited: ${s.citation_count} (${s.citation_rate}%)`,
      );
      console.log(
        `Avg Visibility: ${s.avg_visibility_score}/100 | Avg Sentiment: ${s.avg_sentiment_score}/100 | Avg Composite GEO Score: ${s.avg_geo_score}/100`,
      );
      console.log(
        `Words Gap: Category ${s.words_gap.category.mention_rate}% vs Buyer ${s.words_gap.buyer.mention_rate}% (gap: ${s.words_gap.gap_pct_points} pts)`,
      );
      if (comparison) {
        console.log(
          `\n📈 Delta vs Baseline: Rec ${comparison.recommended_rate_delta >= 0 ? "+" : ""}${comparison.recommended_rate_delta}% | Mention ${comparison.mention_rate_delta >= 0 ? "+" : ""}${comparison.mention_rate_delta}% | GEO ${comparison.avg_geo_score_delta >= 0 ? "+" : ""}${comparison.avg_geo_score_delta}`,
        );
      }
      console.log("────────────────────────────────────────────────────────────\n");
    }
    process.exit(0);
  }

  console.error("Usage: bun aeo-workflow.ts [--sync-upstream | --init | --paste-pack <dir> | --score <dir>]");
  process.exit(2);
}

if (import.meta.main) {
  await main();
}
