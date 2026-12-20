#!/usr/bin/env bun
/**
 * aeo-audit.ts: Answer-Engine Optimization (AEO/GEO) Citability & AI Crawler Auditor.
 *
 * Checks local content against the 18-token standalone quotability rule, answer-first density,
 * definition within the first 100 words, structured entity schemas, robots.txt crawler segregation,
 * and live-domain AEO readiness (CDN blocks, JS-empty HTML, plain-text pricing, canonicals, llms.txt, sitemaps).
 *
 * Usage:
 *   bun aeo-audit.ts --audit <file|dir> [--extract-quotables] [--json]
 *   bun aeo-audit.ts --robots-check <robots.txt> [--json]
 *   bun aeo-audit.ts --live <domain|url> [--pricing /pricing] [--crawl 20] [--out site-check.json] [--json]
 */

import dns from "node:dns/promises";
import fs from "node:fs";
import http from "node:http";
import https from "node:https";
import net from "node:net";
import path from "node:path";

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled Rejection:", reason);
  process.exit(1);
});

// ─── Interfaces ─────────────────────────────────────────────────────────────

export interface QuotableCandidate {
  sentence: string;
  tokens: number;
  line: number;
  isStandalone: boolean;
  score: number;
}

export interface AeoViolation {
  line: number;
  type:
    | "missing-definition-lead"
    | "dangling-pronoun"
    | "heading-answer-delay"
    | "missing-schema"
    | "missing-author"
    | "low-quotability-density";
  detail: string;
  fix: string;
}

export interface AeoFileReport {
  file: string;
  score: number;
  grade: "A" | "B" | "C" | "F";
  metrics: {
    wordCount: number;
    first100WordsHasDefinition: boolean;
    headingsCount: number;
    headingsWithDirectAnswer: number;
    quotableSentencesCount: number;
    hasStructuredSchema: boolean;
    hasAuthorAttribution: boolean;
  };
  quotables: QuotableCandidate[];
  violations: AeoViolation[];
}

export interface RobotsAeoReport {
  file: string;
  allowedSearchBots: string[];
  blockedSearchBots: string[];
  blockedTrainingBots: string[];
  allowedExtendedSearchBots: string[];
  blockedExtendedSearchBots: string[];
  blockedExtendedTrainingBots: string[];
  blockedPathsByBot: Record<string, string[]>;
  contentSignals: Record<string, string>;
  warnings: string[];
  isSafeForAiSearch: boolean;
}

export interface LiveAuditIssue {
  id:
    | "blocked-page"
    | "rate-limited-page"
    | "crawl-rate-limited"
    | "server-error"
    | "broken-page"
    | "javascript-rendering-suspected"
    | "missing-title"
    | "duplicate-title"
    | "duplicate-meta-description"
    | "missing-h1"
    | "missing-canonical"
    | "canonical-mismatch"
    | "noindex-page"
    | "missing-schema"
    | "robots-blocked"
    | "pricing-missing";
  severity: "critical" | "warning" | "info";
  url: string;
  detail: string;
  hint?: string;
}

export interface AgenticDiscoveryReport {
  llmsTxt: boolean;
  ucpWellKnown: boolean;
  agenticSitemap: boolean;
  markdownNegotiation: boolean;
}

export interface LivePageCrawlRow {
  url: string;
  status: number | null;
  textChars: number;
  title?: string | null;
  metaDescription?: string | null;
  h1Count?: number;
  canonical: string | null;
  noindex: boolean;
  error?: string;
}

export interface LiveSiteAeoReport {
  domain: string;
  baseUrl: string;
  stackDetected: string[];
  stackHints: string[];
  homepage: {
    status: number | null;
    finalUrl: string;
    rawHtmlTextChars: number;
    title?: string | null;
    metaDescription?: string | null;
    h1Count?: number;
    hreflangs?: string[];
    c2paDetected?: boolean;
    jsonLdTypes: string[];
    canonical: string | null;
    noindex: boolean;
  };
  robotsTxt: RobotsAeoReport & { status: number | null };
  subdomainRobotsTxt: Record<
    string,
    { status: number | null; blockedSearchBots: string[]; blockedPathsByBot: Record<string, string[]> }
  >;
  crawlerFetch: Record<string, { status: number | null; challenged: boolean; error?: string }>;
  crawlerFetchCaveat: string;
  llmsTxt: { status: number | null; present: boolean; lines: number };
  agenticDiscovery: AgenticDiscoveryReport;
  pricingPage: { url: string; status: number | null; rawHtmlTextChars: number; pricesInRawHtml: string[] };
  sitemap: {
    sitemapsFound: string[];
    urlsCounted: number;
    urlsWithLastmod: number;
    distinctLastmodDates: number;
    newestLastmod: string | null;
  };
  crawl: LivePageCrawlRow[];
  crawlStoppedEarly?: boolean;
  issues: LiveAuditIssue[];
  problems: string[];
  advisories: string[];
  couldNotFetch: string[];
}

export interface AeoSuiteReport {
  totalFiles: number;
  averageScore: number;
  passedCount: number;
  failedCount: number;
  files: AeoFileReport[];
}

// ─── Crawler Definitions ───────────────────────────────────────────────────

export const SEARCH_RETRIEVAL_BOTS = ["OAI-SearchBot", "PerplexityBot", "Claude-SearchBot", "Googlebot"];

export const LEGACY_SEARCH_BOTS: Record<string, string> = {
  "Claude-Web": "Claude-SearchBot",
};

export const GROUNDING_OPT_OUT_BOTS = ["Google-Extended"];

export const MODEL_TRAINING_BOTS = ["GPTBot", "CCBot", "anthropic-ai", "Bytespider"];

export const EXTENDED_SEARCH_RETRIEVAL_BOTS = [
  "ChatGPT-User",
  "Perplexity-User",
  "Claude-User",
  "Claude-Web",
  "Bingbot",
  "DuckAssistBot",
  "MistralAI-User",
];

export const EXTENDED_MODEL_TRAINING_BOTS = ["ClaudeBot", "Meta-ExternalAgent", "Amazonbot", "Applebot-Extended"];

export const BROWSER_USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

export const CRAWLER_USER_AGENTS: Record<string, string> = {
  "OAI-SearchBot":
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot",
  "ChatGPT-User":
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot",
  GPTBot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.1; +https://openai.com/gptbot",
  PerplexityBot:
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)",
  "Perplexity-User":
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Perplexity-User/1.0; +https://perplexity.ai/perplexity-user)",
  "Claude-SearchBot":
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Claude-SearchBot/1.0; +https://support.anthropic.com)",
  "Claude-User":
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Claude-User/1.0; +Claude-User@anthropic.com)",
  ClaudeBot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)",
  Googlebot: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  Bingbot:
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm) Chrome/116.0.1938.76 Safari/537.36",
  DuckAssistBot: "DuckAssistBot/1.2; (+http://duckduckgo.com/duckassistbot.html)",
  "MistralAI-User":
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; MistralAI-User/1.0; +https://docs.mistral.ai/robots)",
};

export const CDN_CAVEAT =
  "The CDN test sends each crawler's user agent from your own IP address. Cloudflare and other CDNs verify real bots by IP, so this can be wrong both ways: a CDN may block a spoofed Googlebot/Bingbot while letting the real one through, or allow a spoofed UA while blocking the real one. Confirm any block in CDN bot logs or server logs before changing rules.";

// ─── 18-Token Quotability Extraction & Analysis ─────────────────────────────

const DANGLING_PRONOUN_PATTERN =
  /^(?:This|These|It|They|Their|Those|He|She|We)\s+(?:is|are|was|were|means|allows|provides|works|does|can|will|should)\b/i;

const DEFINITION_MARKERS = [
  /\b(?:is defined as|refers to|is a|is an|is the|means|describes|represents)\b/i,
  /\b(?:provides a|serves as|acts as|functions as)\b/i,
];

export function tokenizeWords(text: string): string[] {
  return text.trim().split(/\s+/).filter(Boolean);
}

export function extractQuotableCandidates(content: string): QuotableCandidate[] {
  const candidates: QuotableCandidate[] = [];
  const lines = content.split("\n");
  let inCodeFence = false;

  lines.forEach((lineText, lineIdx) => {
    const trimmed = lineText.trim();
    if (trimmed.startsWith("```")) {
      inCodeFence = !inCodeFence;
      return;
    }
    if (inCodeFence || !trimmed || trimmed.startsWith("#") || trimmed.startsWith("---")) {
      return;
    }

    // Split line into sentences
    const rawSentences = trimmed.split(/(?<=[.?!])\s+/);
    for (const raw of rawSentences) {
      const sentence = raw.replace(/^[-*•\d.]+\s+/, "").trim();
      const tokens = tokenizeWords(sentence);
      if (tokens.length >= 12 && tokens.length <= 26) {
        const hasDanglingPronoun = DANGLING_PRONOUN_PATTERN.test(sentence);
        const containsSpecificMetricOrEntity =
          /\b(?:\d+%|\$\d+|\d+\s*(?:ms|kb|mb|gb|sec|min|tokens?|users?|clients?)|[A-Z][a-z0-9]+|[A-Z]{2,})\b/.test(
            sentence,
          );

        const isStandalone = !hasDanglingPronoun && containsSpecificMetricOrEntity;
        let score = 50;
        if (tokens.length >= 15 && tokens.length <= 21) score += 25; // 18-token sweet spot
        if (isStandalone) score += 25;

        candidates.push({
          sentence,
          tokens: tokens.length,
          line: lineIdx + 1,
          isStandalone,
          score,
        });
      }
    }
  });

  return candidates;
}

// ─── File AEO Auditor ───────────────────────────────────────────────────────

export function auditAeoFile(filePath: string): AeoFileReport {
  if (!fs.existsSync(filePath)) {
    return {
      file: filePath,
      score: 0,
      grade: "F",
      metrics: {
        wordCount: 0,
        first100WordsHasDefinition: false,
        headingsCount: 0,
        headingsWithDirectAnswer: 0,
        quotableSentencesCount: 0,
        hasStructuredSchema: false,
        hasAuthorAttribution: false,
      },
      quotables: [],
      violations: [
        {
          line: 0,
          type: "missing-definition-lead",
          detail: `File not found: ${filePath}`,
          fix: "Ensure valid file path.",
        },
      ],
    };
  }

  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split("\n");
  const words = tokenizeWords(content);
  const violations: AeoViolation[] = [];

  // 1. Definition in first 100 words
  const first100Words = words.slice(0, 100).join(" ");
  const first100WordsHasDefinition = DEFINITION_MARKERS.some((re) => re.test(first100Words));
  if (!first100WordsHasDefinition && words.length > 0) {
    violations.push({
      line: 1,
      type: "missing-definition-lead",
      detail: "No core definition or entity declaration found in the first 100 words.",
      fix: "Define the core subject explicitly within the opening 100 words (e.g., '<Subject> is a <category> that <benefit>').",
    });
  }

  // 2. Headings and direct answer density
  let headingsCount = 0;
  let headingsWithDirectAnswer = 0;
  let activeHeadingLevel = 1;
  let activeHeadingLine = 0;
  let inHeadingBlock = false;
  let inAuditFence = false;

  lines.forEach((lineText, idx) => {
    const trimmed = lineText.trim();
    if (trimmed.startsWith("```")) {
      inAuditFence = !inAuditFence;
      return;
    }
    if (inAuditFence) return;

    const headingMatch = trimmed.match(/^(#{1,3})\s+/);
    if (headingMatch) {
      headingsCount++;
      activeHeadingLevel = headingMatch[1].length;
      activeHeadingLine = idx + 1;
      inHeadingBlock = true;
      return;
    }

    if (inHeadingBlock && trimmed.length > 0) {
      inHeadingBlock = false;
      const leadSentence = trimmed.split(/(?<=[.?!])\s+/)[0] || "";
      const sentenceTokens = tokenizeWords(leadSentence);

      if (DANGLING_PRONOUN_PATTERN.test(leadSentence)) {
        violations.push({
          line: idx + 1,
          type: "dangling-pronoun",
          detail: `Dangling pronoun under H${activeHeadingLevel} (L${activeHeadingLine}): "${leadSentence.slice(0, 60)}..."`,
          fix: "Replace ambiguous pronouns (It, This, They) with the explicit noun subject for standalone citation.",
        });
      } else if (sentenceTokens.length >= 10 && sentenceTokens.length <= 40) {
        headingsWithDirectAnswer++;
      } else if (sentenceTokens.length > 40) {
        violations.push({
          line: idx + 1,
          type: "heading-answer-delay",
          detail: `Lead answer under H${activeHeadingLevel} (L${activeHeadingLine}) is too long (${sentenceTokens.length} words) before reaching conclusion.`,
          fix: "Provide a direct, answer-first sentence of 15–25 words immediately following the heading.",
        });
      }
    }
  });

  // 3. Structured schema check
  const hasStructuredSchema =
    content.includes("application/ld+json") ||
    content.includes("schema.org") ||
    content.includes('"@context": "https://schema.org"');

  if (!hasStructuredSchema) {
    violations.push({
      line: 1,
      type: "missing-schema",
      detail: "No structured JSON-LD entity or FAQPage schema found.",
      fix: "Embed schema.org JSON-LD (Article, FAQPage, or Organization) with sameAs authority links.",
    });
  }

  // 4. Author / Source Attribution
  const hasAuthorAttribution =
    /\b(?:author|written by|byline|published by|sources?|references?|methodology)\b/i.test(content) ||
    /author:\s*["']?[A-Za-z\s]+["']?/.test(content);

  if (!hasAuthorAttribution && words.length > 0) {
    violations.push({
      line: 1,
      type: "missing-author",
      detail: "Missing explicit author credentials or primary source attribution (E-E-A-T signal).",
      fix: "Add named author byline, publication timestamp, and verifiable primary source references.",
    });
  }

  // 5. Quotable Candidate Extraction
  const quotables = extractQuotableCandidates(content);
  const standaloneQuotables = quotables.filter((q) => q.isStandalone);

  if (standaloneQuotables.length === 0 && words.length > 0) {
    violations.push({
      line: 1,
      type: "low-quotability-density",
      detail: "Zero 18-token standalone quotable sentences detected in body text.",
      fix: "Include 2–5 self-contained sentences (15–20 words) containing specific metrics, facts, and no dangling pronouns.",
    });
  }

  // 6. Score Calculation (deduct only for violations actually emitted)
  let score = 100;
  if (violations.some((v) => v.type === "missing-definition-lead")) score -= 20;
  if (!hasStructuredSchema) score -= 20;
  if (violations.some((v) => v.type === "missing-author")) score -= 15;
  score -= violations.filter((v) => v.type === "dangling-pronoun").length * 10;
  score -= violations.filter((v) => v.type === "heading-answer-delay").length * 5;
  if (violations.some((v) => v.type === "low-quotability-density")) score -= 15;

  score = Math.max(0, Math.min(100, score));

  let grade: "A" | "B" | "C" | "F" = "F";
  if (score >= 85) grade = "A";
  else if (score >= 70) grade = "B";
  else if (score >= 50) grade = "C";

  return {
    file: filePath,
    score,
    grade,
    metrics: {
      wordCount: words.length,
      first100WordsHasDefinition,
      headingsCount,
      headingsWithDirectAnswer,
      quotableSentencesCount: standaloneQuotables.length,
      hasStructuredSchema,
      hasAuthorAttribution,
    },
    quotables: standaloneQuotables,
    violations,
  };
}

// ─── Robots.txt AI Retrieval Crawler Auditor ───────────────────────────────

const KEY_ROBOTS_PATHS = ["/", "/blog/", "/docs/", "/pricing"];
const MAX_RESPONSE_BYTES = 2_000_000;
const MAX_REDIRECT_HOPS = 5;

export function parseRobotsRules(content: string): Map<string, Array<{ allow: boolean; path: string }>> {
  return parseRobotsDocument(content).rules;
}

export function parseRobotsDocument(content: string): {
  rules: Map<string, Array<{ allow: boolean; path: string }>>;
  contentSignals: Record<string, string>;
} {
  const groups = new Map<string, Array<{ allow: boolean; path: string }>>();
  const contentSignals: Record<string, string> = {};
  let currentAgents: string[] = [];
  let lastWasDirective = false;

  for (const rawLine of content.split("\n")) {
    const line = rawLine.split("#")[0].trim();
    if (!line?.includes(":")) continue;

    const colonIdx = line.indexOf(":");
    const key = line.slice(0, colonIdx).trim().toLowerCase();
    const val = line.slice(colonIdx + 1).trim();

    if (key === "user-agent") {
      if (lastWasDirective) {
        currentAgents = [];
        lastWasDirective = false;
      }
      const agent = val.toLowerCase();
      currentAgents.push(agent);
      if (!groups.has(agent)) groups.set(agent, []);
    } else if (key === "allow" || key === "disallow") {
      lastWasDirective = true;
      for (const agent of currentAgents) {
        if (!groups.has(agent)) groups.set(agent, []);
        groups.get(agent)?.push({ allow: key === "allow", path: val });
      }
    } else if (key === "content-signal") {
      lastWasDirective = true;
      const targets = currentAgents.length > 0 ? currentAgents : ["*"];
      for (const agent of targets) {
        contentSignals[agent] = contentSignals[agent] ? `${contentSignals[agent]}; ${val}` : val;
      }
    } else {
      // Per RFC 9309, any non-User-agent directive (e.g. Sitemap, Crawl-delay) ends the User-agent run.
      lastWasDirective = true;
    }
  }
  return { rules: groups, contentSignals };
}

/**
 * Linear-time robots.txt wildcard prefix matcher (RFC 9309 subset supporting `*` and trailing `$`).
 * Avoids dynamic RegExp construction so adversarial `robots.txt` rules cannot trigger ReDoS.
 */
function matchesRobotsPattern(pattern: string, targetPath: string): boolean {
  const capped = pattern.slice(0, 512);
  const endAnchored = capped.endsWith("$");
  const core = endAnchored ? capped.slice(0, -1) : capped;
  const parts = core.split("*");

  if (!targetPath.startsWith(parts[0])) return false;
  let pos = parts[0].length;

  for (let i = 1; i < parts.length; i++) {
    const part = parts[i];
    if (!part) continue;
    if (i === parts.length - 1 && endAnchored) {
      return targetPath.length - part.length >= pos && targetPath.endsWith(part);
    }
    const found = targetPath.indexOf(part, pos);
    if (found === -1) return false;
    pos = found + part.length;
  }

  return endAnchored ? pos === targetPath.length || core.endsWith("*") : true;
}

export function isRobotsPathBlocked(
  groups: Map<string, Array<{ allow: boolean; path: string }>>,
  bot: string,
  targetPath = "/",
): boolean {
  const rules = groups.get(bot.toLowerCase()) ?? groups.get("*") ?? [];
  let best: { allow: boolean; len: number } | null = null;

  for (const rule of rules) {
    if (!rule.path) continue;
    if (matchesRobotsPattern(rule.path, targetPath)) {
      const len = rule.path.length;
      if (!best || len > best.len || (len === best.len && rule.allow)) {
        best = { allow: rule.allow, len };
      }
    }
  }
  return Boolean(best && !best.allow);
}

export function auditRobotsTxt(content: string, sourceLabel = "raw-string"): RobotsAeoReport {
  const { rules: groups, contentSignals } = parseRobotsDocument(content);
  const warnings: string[] = [];
  const allowedSearchBots: string[] = [];
  const blockedSearchBots: string[] = [];
  const blockedTrainingBots: string[] = [];
  const allowedExtendedSearchBots: string[] = [];
  const blockedExtendedSearchBots: string[] = [];
  const blockedExtendedTrainingBots: string[] = [];
  const blockedPathsByBot: Record<string, string[]> = {};

  const hasWildcardBlock = isRobotsPathBlocked(groups, "*", "/");

  for (const bot of SEARCH_RETRIEVAL_BOTS) {
    const hasExplicitRule = groups.has(bot.toLowerCase());
    const blockedRoot = isRobotsPathBlocked(groups, bot, "/");
    const blockedPaths = KEY_ROBOTS_PATHS.filter((p) => isRobotsPathBlocked(groups, bot, p));
    if (blockedPaths.length > 0) blockedPathsByBot[bot] = blockedPaths;

    // Backward-compatible transition rule for Anthropic's legacy Claude-Web token when Claude-SearchBot is omitted
    const legacyFallbackAllowed =
      bot === "Claude-SearchBot" &&
      !hasExplicitRule &&
      groups.has("claude-web") &&
      !isRobotsPathBlocked(groups, "Claude-Web", "/");

    if (blockedRoot && legacyFallbackAllowed) {
      allowedSearchBots.push(bot);
      warnings.push(
        "WARNING: Legacy 'Claude-Web' is allowed, but Anthropic superseded it with 'Claude-SearchBot'. Add an explicit 'User-agent: Claude-SearchBot Allow: /' rule.",
      );
    } else if (blockedRoot) {
      blockedSearchBots.push(bot);
      const hasExplicitBlock = (groups.get(bot.toLowerCase()) || []).some(
        (r) => !r.allow && (r.path === "/" || r.path === "/*"),
      );
      if (!hasExplicitBlock && hasWildcardBlock) {
        warnings.push(`WARNING: AI Search Bot '${bot}' is blocked by blanket 'User-agent: * Disallow: /'`);
      } else {
        warnings.push(`CRITICAL: AI Search Bot '${bot}' is explicitly blocked via Disallow: /`);
      }
    } else {
      allowedSearchBots.push(bot);
      if (blockedPaths.length > 0) {
        warnings.push(`WARNING: AI Search Bot '${bot}' is blocked on key paths: ${blockedPaths.join(", ")}`);
      }
    }
  }

  for (const bot of GROUNDING_OPT_OUT_BOTS) {
    if (isRobotsPathBlocked(groups, bot, "/")) {
      const blockedPaths = KEY_ROBOTS_PATHS.filter((p) => isRobotsPathBlocked(groups, bot, p));
      if (blockedPaths.length > 0) blockedPathsByBot[bot] = blockedPaths;
      warnings.push(
        `INFO: '${bot}' is blocked — opts out of Gemini app & Vertex AI grounding/training only (Google Search AI Overviews and AI Mode remain governed by Googlebot).`,
      );
    }
  }

  for (const bot of EXTENDED_SEARCH_RETRIEVAL_BOTS) {
    const blockedPaths = KEY_ROBOTS_PATHS.filter((p) => isRobotsPathBlocked(groups, bot, p));
    if (blockedPaths.length > 0) blockedPathsByBot[bot] = blockedPaths;
    if (isRobotsPathBlocked(groups, bot, "/")) {
      blockedExtendedSearchBots.push(bot);
    } else {
      allowedExtendedSearchBots.push(bot);
    }
  }

  for (const bot of MODEL_TRAINING_BOTS) {
    if (isRobotsPathBlocked(groups, bot, "/")) {
      blockedTrainingBots.push(bot);
    }
  }

  for (const bot of EXTENDED_MODEL_TRAINING_BOTS) {
    if (isRobotsPathBlocked(groups, bot, "/")) {
      blockedExtendedTrainingBots.push(bot);
    }
  }

  return {
    file: sourceLabel,
    allowedSearchBots,
    blockedSearchBots,
    blockedTrainingBots,
    allowedExtendedSearchBots,
    blockedExtendedSearchBots,
    blockedExtendedTrainingBots,
    blockedPathsByBot,
    contentSignals,
    warnings,
    isSafeForAiSearch: blockedSearchBots.length === 0,
  };
}

// ─── SSRF Guard & Live-Domain Technical AEO Auditor ──────────────────────────

function parseIpv6Hextets(ip: string): number[] | null {
  let raw = ip.trim().toLowerCase().split("%")[0];
  // Convert trailing dotted-quad IPv4 segment (e.g. ::ffff:127.0.0.1) to two hex hextets
  const lastColon = raw.lastIndexOf(":");
  if (lastColon !== -1 && raw.includes(".")) {
    const tail = raw.slice(lastColon + 1);
    if (!net.isIPv4(tail)) return null;
    const octets = tail.split(".").map((n) => Number.parseInt(n, 10));
    const h1 = ((octets[0] << 8) | octets[1]).toString(16);
    const h2 = ((octets[2] << 8) | octets[3]).toString(16);
    raw = `${raw.slice(0, lastColon + 1)}${h1}:${h2}`;
  }

  const dbl = raw.split("::");
  if (dbl.length > 2) return null;
  const left = dbl[0] ? dbl[0].split(":").filter(Boolean) : [];
  const right = dbl.length === 2 && dbl[1] ? dbl[1].split(":").filter(Boolean) : [];
  const missing = 8 - left.length - right.length;
  if ((dbl.length === 1 && missing !== 0) || missing < 0) return null;
  const full = [...left, ...Array<string>(missing).fill("0"), ...right];
  if (full.length !== 8) return null;
  const nums = full.map((h) => Number.parseInt(h, 16));
  if (nums.some((n) => Number.isNaN(n) || n < 0 || n > 0xffff)) return null;
  return nums;
}

function ipv4FromHextets(hi: number, lo: number): string {
  return `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
}

export function isPrivateOrReservedIp(ip: string): boolean {
  const normalized = ip.trim().toLowerCase().split("%")[0];
  const version = net.isIP(normalized);

  if (version === 4) {
    const parts = normalized.split(".").map((n) => Number.parseInt(n, 10));
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return true;
    const [a, b, c] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // RFC 6598 CGNAT
    if (a === 169 && b === 254) return true; // Link-local / cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true; // RFC 1918
    if (a === 192 && b === 0 && c === 2) return true; // TEST-NET-1 RFC 5737
    if (a === 192 && b === 168) return true; // RFC 1918
    if (a === 198 && (b === 18 || b === 19)) return true; // Benchmarking RFC 2544
    if (a === 198 && b === 51 && c === 100) return true; // TEST-NET-2 RFC 5737
    if (a === 203 && b === 0 && c === 113) return true; // TEST-NET-3 RFC 5737
    if (a >= 224) return true; // Multicast & reserved
    return false;
  }

  if (version === 6) {
    const h = parseIpv6Hextets(normalized);
    if (!h) return true; // Fail closed on unparseable IPv6
    const allZeroPrefix = h[0] === 0 && h[1] === 0 && h[2] === 0 && h[3] === 0 && h[4] === 0;
    if (allZeroPrefix && h[5] === 0 && h[6] === 0 && (h[7] === 0 || h[7] === 1)) return true; // :: / ::1
    if (allZeroPrefix && h[5] === 0xffff) return isPrivateOrReservedIp(ipv4FromHextets(h[6], h[7])); // ::ffff:0:0/96
    if (allZeroPrefix && h[5] === 0) return isPrivateOrReservedIp(ipv4FromHextets(h[6], h[7])); // ::/96 IPv4-compatible
    if (h[0] === 0 && h[1] === 0 && h[2] === 0 && h[3] === 0 && h[4] === 0xffff && h[5] === 0) {
      return isPrivateOrReservedIp(ipv4FromHextets(h[6], h[7])); // RFC 2765 ::ffff:0:0:0/96
    }
    if (h[0] === 0x0064 && h[1] === 0xff9b && h[2] === 0 && h[3] === 0 && h[4] === 0 && h[5] === 0) {
      return isPrivateOrReservedIp(ipv4FromHextets(h[6], h[7])); // NAT64 64:ff9b::/96
    }
    if (h[0] === 0x0064 && h[1] === 0xff9b && h[2] === 0x0001) return true; // Local-use NAT64 64:ff9b:1::/48
    if (h[0] === 0x2001 && h[1] === 0x0000) return true; // Teredo 2001::/32
    if (h[0] === 0x0100 && h[1] === 0 && h[2] === 0 && h[3] === 0) return true; // Discard 100::/64
    if (h[0] === 0x2002) return isPrivateOrReservedIp(ipv4FromHextets(h[1], h[2])); // 6to4 2002::/16
    if (h[0] === 0x2001 && h[1] === 0x0db8) return true; // Documentation 2001:db8::/32
    if ((h[0] & 0xfe00) === 0xfc00) return true; // ULA fc00::/7
    if ((h[0] & 0xffc0) === 0xfe80) return true; // Link-local fe80::/10
    if ((h[0] & 0xffc0) === 0xfec0) return true; // Deprecated site-local fec0::/10
    if ((h[0] & 0xff00) === 0xff00) return true; // Multicast ff00::/8
    return false;
  }

  return true; // Fail closed when input is not a valid IP literal
}

export async function validatePublicHttpUrl(
  rawUrl: string,
  options: { resolveDns?: boolean } = {},
): Promise<{ ok: true; url: URL; pinnedAddress?: string; pinnedFamily?: 4 | 6 } | { ok: false; reason: string }> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { ok: false, reason: `Invalid URL: ${rawUrl}` };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { ok: false, reason: `Disallowed URL protocol '${parsed.protocol}' (only http/https permitted)` };
  }

  if (parsed.username || parsed.password) {
    return { ok: false, reason: "Credentials embedded in target URL are not permitted" };
  }

  const host = parsed.hostname
    .replace(/^\[|\]$/g, "")
    .replace(/\.+$/, "")
    .toLowerCase();
  if (
    !host ||
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host === "metadata.google.internal"
  ) {
    return { ok: false, reason: `Blocked internal/local hostname '${host}' (SSRF defense)` };
  }

  const literalVersion = net.isIP(host);
  if (literalVersion) {
    if (isPrivateOrReservedIp(host)) {
      return { ok: false, reason: `Blocked private/reserved IP '${host}' (SSRF defense)` };
    }
    return { ok: true, url: parsed, pinnedAddress: host, pinnedFamily: literalVersion as 4 | 6 };
  }

  if (options.resolveDns) {
    try {
      const addresses = await dns.lookup(host, { all: true, verbatim: true });
      if (addresses.length === 0) {
        return { ok: false, reason: `DNS lookup returned no addresses for '${host}'` };
      }
      for (const addr of addresses) {
        if (isPrivateOrReservedIp(addr.address)) {
          return {
            ok: false,
            reason: `Hostname '${host}' resolves to blocked private/reserved IP '${addr.address}' (SSRF defense)`,
          };
        }
      }
      return {
        ok: true,
        url: parsed,
        pinnedAddress: addresses[0].address,
        pinnedFamily: addresses[0].family === 6 ? 6 : 4,
      };
    } catch (err) {
      return {
        ok: false,
        reason: `DNS lookup failed for '${host}': ${err instanceof Error ? err.message : String(err)}`,
      };
    }
  }

  return { ok: true, url: parsed };
}

export function requestWithPinnedIp(
  target: URL,
  userAgent: string,
  pinnedAddress: string,
  pinnedFamily: 4 | 6,
  options: { maxBytes?: number; accept?: string; timeoutMs?: number } = {},
): Promise<{ status: number; headers: Record<string, string>; body: string }> {
  const rawHost = target.hostname.replace(/^\[|\]$/g, "");
  const serverName = rawHost.replace(/\.+$/, "");
  const isIpLiteral = net.isIP(serverName) !== 0;
  const maxBytes = options.maxBytes ?? MAX_RESPONSE_BYTES;
  const timeoutMs = options.timeoutMs ?? 15_000;
  return new Promise((resolvePromise, rejectPromise) => {
    const mod = target.protocol === "https:" ? https : http;
    const req = mod.request(
      {
        protocol: target.protocol,
        hostname: rawHost,
        port: target.port ? Number.parseInt(target.port, 10) : target.protocol === "https:" ? 443 : 80,
        path: `${target.pathname}${target.search}`,
        method: "GET",
        headers: { "User-Agent": userAgent, Accept: options.accept || "*/*", Host: target.host },
        ...(isIpLiteral ? {} : { servername: serverName }),
        lookup: (_hostname, opts, cb) => {
          if (opts?.all) {
            (cb as (err: NodeJS.ErrnoException | null, addresses: Array<{ address: string; family: number }>) => void)(
              null,
              [{ address: pinnedAddress, family: pinnedFamily }],
            );
          } else {
            cb(null, pinnedAddress, pinnedFamily);
          }
        },
        timeout: timeoutMs,
      },
      (res) => {
        const headers: Record<string, string> = {};
        for (const [k, v] of Object.entries(res.headers)) {
          if (v !== undefined) headers[k.toLowerCase()] = Array.isArray(v) ? v.join(", ") : v;
        }
        const status = res.statusCode ?? 0;
        if (status >= 300 && status < 400 && headers.location) {
          res.resume(); // Drain/discard redirect body without buffering
          resolvePromise({ status, headers, body: "" });
          return;
        }
        const chunks: Buffer[] = [];
        let total = 0;
        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          resolvePromise({ status, headers, body: Buffer.concat(chunks).toString("utf8") });
        };
        res.on("data", (chunk: Buffer) => {
          const remaining = maxBytes - total;
          if (remaining <= 0) {
            res.destroy();
            finish();
            return;
          }
          if (chunk.length >= remaining) {
            chunks.push(chunk.subarray(0, remaining));
            total += remaining;
            res.destroy();
            finish();
            return;
          }
          chunks.push(chunk);
          total += chunk.length;
        });
        res.on("end", finish);
        res.on("close", () => {
          if (finished) return;
          if (res.complete) {
            finish();
          } else {
            finished = true;
            rejectPromise(new Error("Premature response close before message completed"));
          }
        });
        res.on("error", (err) => {
          if (!finished) {
            finished = true;
            rejectPromise(err);
          }
        });
      },
    );
    req.on("timeout", () => req.destroy(new Error(`Request timed out after ${Math.round(timeoutMs / 1000)}s`)));
    req.on("error", rejectPromise);
    req.end();
  });
}

export type LiveFetchResult = {
  status: number | null;
  headers: Record<string, string>;
  body: string;
  finalUrl: string;
  error?: string;
};

export type LiveFetcher = (url: string, userAgent?: string) => Promise<LiveFetchResult>;

export async function defaultLiveFetcher(url: string, userAgent = BROWSER_USER_AGENT): Promise<LiveFetchResult> {
  let currentUrl = url;

  for (let hop = 0; hop <= MAX_REDIRECT_HOPS; hop++) {
    const check = await validatePublicHttpUrl(currentUrl, { resolveDns: true });
    if (!check.ok || !check.pinnedAddress || !check.pinnedFamily) {
      return {
        status: null,
        headers: {},
        body: "",
        finalUrl: currentUrl,
        error: check.ok ? "Missing validated IP address" : check.reason,
      };
    }

    try {
      const res = await requestWithPinnedIp(check.url, userAgent, check.pinnedAddress, check.pinnedFamily);
      if (res.status >= 300 && res.status < 400 && res.headers.location) {
        if (hop === MAX_REDIRECT_HOPS) {
          return {
            status: null,
            headers: res.headers,
            body: "",
            finalUrl: currentUrl,
            error: `Exceeded max redirect hops (${MAX_REDIRECT_HOPS})`,
          };
        }
        currentUrl = new URL(res.headers.location, check.url).toString();
        continue;
      }
      return { status: res.status, headers: res.headers, body: res.body, finalUrl: check.url.toString() };
    } catch (err) {
      return {
        status: null,
        headers: {},
        body: "",
        finalUrl: currentUrl,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }

  return { status: null, headers: {}, body: "", finalUrl: currentUrl, error: "Redirect loop aborted" };
}

/**
 * Quote-aware linear scan to find the closing `>` of an HTML/XML start tag.
 * Returns -1 when no closing `>` exists in the remainder of the document.
 */
function findTagEnd(source: string, startAfterOpen: number): number {
  let quote = 0;
  for (let i = startAfterOpen; i < source.length; i++) {
    const ch = source.charCodeAt(i);
    if (quote !== 0) {
      if (ch === quote) quote = 0;
    } else if (ch === 34 || ch === 39) {
      quote = ch;
    } else if (ch === 62) {
      return i;
    }
  }
  return -1;
}

function isTagNameBoundary(ch: string | undefined): boolean {
  return ch === ">" || ch === " " || ch === "\t" || ch === "\n" || ch === "\r" || ch === "/";
}

function findCloseTag(lower: string, tagName: string, fromIndex: number): { start: number; end: number } | null {
  const token = `</${tagName}`;
  let cursor = fromIndex;
  while (cursor < lower.length) {
    const start = lower.indexOf(token, cursor);
    if (start === -1) return null;
    let j = start + token.length;
    while (j < lower.length && (lower[j] === " " || lower[j] === "\t" || lower[j] === "\n" || lower[j] === "\r")) {
      j++;
    }
    if (lower[j] === ">") {
      return { start, end: j + 1 };
    }
    cursor = start + token.length;
  }
  return null;
}

function isTagNameCharCode(code: number): boolean {
  return (
    (code >= 65 && code <= 90) ||
    (code >= 97 && code <= 122) ||
    (code >= 48 && code <= 57) ||
    code === 45 || // -
    code === 58 || // :
    code === 95 // _
  );
}

function tagEqualsLower(source: string, start: number, end: number, lowerName: string): boolean {
  if (end - start !== lowerName.length) return false;
  for (let i = 0; i < lowerName.length; i++) {
    let code = source.charCodeAt(start + i);
    if (code >= 65 && code <= 90) code |= 32;
    if (code !== lowerName.charCodeAt(i)) return false;
  }
  return true;
}

/**
 * Quote-aware linear-time HTML/XML open-tag extractor.
 * Walks `<` tokens once so `"<!--"` inside quoted attributes or raw-text tags
 * (`<script>`/`<style>`) never hides subsequent elements.
 */
function extractOpenTags(source: string, tagName: string): string[] {
  const out: string[] = [];
  const lowerName = tagName.toLowerCase();
  const lower = source.toLowerCase();
  if (lower.indexOf(`<${lowerName}`) === -1) return out;
  let cursor = 0;
  const len = source.length;

  while (cursor < len) {
    const lt = source.indexOf("<", cursor);
    if (lt === -1) break;

    const c1 = source.charCodeAt(lt + 1);
    if (c1 === 33 && source.startsWith("<!--", lt)) {
      const commentEnd = source.indexOf("-->", lt + 4);
      if (commentEnd === -1) break;
      cursor = commentEnd + 3;
      continue;
    }
    if (c1 === 47) {
      const closeEnd = findTagEnd(source, lt + 2);
      if (closeEnd === -1) break;
      cursor = closeEnd + 1;
      continue;
    }
    if (!((c1 >= 65 && c1 <= 90) || (c1 >= 97 && c1 <= 122))) {
      if (c1 === 33 || c1 === 63) {
        const declEnd = findTagEnd(source, lt + 1);
        if (declEnd === -1) break;
        cursor = declEnd + 1;
      } else {
        cursor = lt + 1;
      }
      continue;
    }
    let nameEnd = lt + 2;
    while (nameEnd < len && isTagNameCharCode(source.charCodeAt(nameEnd))) {
      nameEnd++;
    }
    if (!isTagNameBoundary(source[nameEnd])) {
      cursor = nameEnd;
      continue;
    }
    const end = findTagEnd(source, nameEnd);
    if (end === -1) break;
    if (tagEqualsLower(source, lt + 1, nameEnd, lowerName)) {
      out.push(source.slice(lt, end + 1));
      cursor = end + 1;
      continue;
    }
    if (
      source.charCodeAt(end - 1) !== 47 &&
      (tagEqualsLower(source, lt + 1, nameEnd, "script") || tagEqualsLower(source, lt + 1, nameEnd, "style"))
    ) {
      const rawName = tagEqualsLower(source, lt + 1, nameEnd, "script") ? "script" : "style";
      const close = findCloseTag(lower, rawName, end + 1);
      if (!close) break;
      cursor = close.end;
      continue;
    }
    cursor = end + 1;
  }
  return out;
}

/**
 * Quote-aware linear-time tag block extractor.
 * Walks `<` tokens once so `"<!--"` inside quoted attributes or unrelated raw-text tags
 * never hides subsequent blocks; supports whitespace inside `</tag >` and unclosed tags in O(n).
 */
function extractTagBlocks(source: string, tagName: string): Array<{ attrs: string; inner: string }> {
  const blocks: Array<{ attrs: string; inner: string }> = [];
  const lowerName = tagName.toLowerCase();
  const lower = source.toLowerCase();
  if (lower.indexOf(`<${lowerName}`) === -1) return blocks;
  let cursor = 0;
  const len = source.length;

  while (cursor < len) {
    const lt = source.indexOf("<", cursor);
    if (lt === -1) break;

    const c1 = source.charCodeAt(lt + 1);
    if (c1 === 33 && source.startsWith("<!--", lt)) {
      const commentEnd = source.indexOf("-->", lt + 4);
      if (commentEnd === -1) break;
      cursor = commentEnd + 3;
      continue;
    }
    if (c1 === 47) {
      const closeEnd = findTagEnd(source, lt + 2);
      if (closeEnd === -1) break;
      cursor = closeEnd + 1;
      continue;
    }
    if (!((c1 >= 65 && c1 <= 90) || (c1 >= 97 && c1 <= 122))) {
      if (c1 === 33 || c1 === 63) {
        const declEnd = findTagEnd(source, lt + 1);
        if (declEnd === -1) break;
        cursor = declEnd + 1;
      } else {
        cursor = lt + 1;
      }
      continue;
    }
    let nameEnd = lt + 2;
    while (nameEnd < len && isTagNameCharCode(source.charCodeAt(nameEnd))) {
      nameEnd++;
    }
    if (!isTagNameBoundary(source[nameEnd])) {
      cursor = nameEnd;
      continue;
    }
    const openEnd = findTagEnd(source, nameEnd);
    if (openEnd === -1) break;
    if (tagEqualsLower(source, lt + 1, nameEnd, lowerName)) {
      const attrs = source.slice(nameEnd, openEnd);
      const close = findCloseTag(lower, lowerName, openEnd + 1);
      if (!close) break; // No closing tag left in document — stop scanning immediately (O(n))
      blocks.push({ attrs, inner: source.slice(openEnd + 1, close.start) });
      cursor = close.end;
      continue;
    }
    if (
      source.charCodeAt(openEnd - 1) !== 47 &&
      (tagEqualsLower(source, lt + 1, nameEnd, "script") || tagEqualsLower(source, lt + 1, nameEnd, "style"))
    ) {
      const rawName = tagEqualsLower(source, lt + 1, nameEnd, "script") ? "script" : "style";
      const close = findCloseTag(lower, rawName, openEnd + 1);
      if (!close) break;
      cursor = close.end;
      continue;
    }
    cursor = openEnd + 1;
  }
  return blocks;
}

function stripRawTagsLinear(html: string, tags: string[]): string {
  const tagSet = new Set(tags.map((t) => t.toLowerCase()));
  const lower = html.toLowerCase();
  let out = "";
  let cursor = 0;

  while (cursor < html.length) {
    const lt = html.indexOf("<", cursor);
    if (lt === -1) {
      out += html.slice(cursor);
      break;
    }
    out += html.slice(cursor, lt);

    // Skip HTML comments <!-- ... -->
    if (html.startsWith("<!--", lt)) {
      const commentEnd = html.indexOf("-->", lt + 4);
      out += " ";
      if (commentEnd === -1) break;
      cursor = commentEnd + 3;
      continue;
    }

    // Preserve literal `<` characters (e.g. "Price < $50") not starting a tag
    const nextCh = html[lt + 1];
    if (!nextCh || !/[a-zA-Z/!?]/.test(nextCh)) {
      out += "<";
      cursor = lt + 1;
      continue;
    }

    const gt = findTagEnd(html, lt + 1);
    if (gt === -1) {
      out += html.slice(lt);
      break;
    }

    const tagHead = lower.slice(lt + 1, gt).trim();
    const isClosing = tagHead.startsWith("/");
    const nameEnd = tagHead.search(/[\s/]/);
    const name = nameEnd === -1 ? tagHead : tagHead.slice(0, nameEnd);

    if (!isClosing && tagSet.has(name) && !tagHead.endsWith("/")) {
      const close = findCloseTag(lower, name, gt + 1);
      out += " ";
      if (!close) break;
      cursor = close.end;
    } else {
      out += " ";
      cursor = gt + 1;
    }
  }
  return out
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export interface ParsedHtmlMeta {
  text: string;
  jsonLdTypes: string[];
  canonical: string | null;
  noindex: boolean;
  title: string | null;
  metaDescription: string | null;
  h1Count: number;
  hasSpaMountNode: boolean;
  hreflangs: string[];
  c2paDetected: boolean;
  hasJsonLdError: boolean;
}

function collectJsonLdTypes(rawBlocks: string[]): { types: string[]; hasError: boolean } {
  const jsonLdTypes = new Set<string>();
  let hasError = false;
  for (const raw of rawBlocks) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    try {
      const parsed = JSON.parse(trimmed);
      const stack = Array.isArray(parsed) ? [...parsed] : [parsed];
      while (stack.length > 0) {
        const item = stack.pop();
        if (!item || typeof item !== "object") continue;
        if (Array.isArray(item)) {
          stack.push(...item);
          continue;
        }
        const rec = item as Record<string, unknown>;
        const t = rec["@type"];
        if (typeof t === "string") jsonLdTypes.add(t);
        else if (Array.isArray(t)) {
          for (const entry of t) {
            if (typeof entry === "string") jsonLdTypes.add(entry);
          }
        }
        for (const v of Object.values(rec)) {
          if (v && typeof v === "object") stack.push(v);
        }
      }
    } catch {
      hasError = true;
    }
  }
  return { types: [...jsonLdTypes].sort(), hasError };
}

function parseHtmlMetaWithRewriter(html: string): ParsedHtmlMeta {
  const jsonLdBlocks: string[] = [];
  let currentJsonLd: string | null = null;
  let titleBuf = "";
  let inTitle = false;
  let metaDescription: string | null = null;
  let canonical: string | null = null;
  let noindex = false;
  let h1Count = 0;
  let hasSpaMountNode = false;
  const hreflangs = new Set<string>();
  let c2paDetected = false;
  let excludedDepth = 0;
  const textChunks: string[] = [];

  new HTMLRewriter()
    .on("script, style, noscript, svg, template", {
      element(el) {
        excludedDepth++;
        const isJsonLd =
          el.tagName.toLowerCase() === "script" &&
          (el.getAttribute("type") || "").toLowerCase().trim() === "application/ld+json";
        if (isJsonLd) currentJsonLd = "";
        el.onEndTag(() => {
          excludedDepth = Math.max(0, excludedDepth - 1);
          if (isJsonLd && currentJsonLd !== null) {
            jsonLdBlocks.push(currentJsonLd);
            currentJsonLd = null;
          }
        });
      },
      text(chunk) {
        if (currentJsonLd !== null) currentJsonLd += chunk.text;
      },
    })
    .on("title", {
      element(el) {
        inTitle = true;
        el.onEndTag(() => {
          inTitle = false;
        });
      },
      text(chunk) {
        if (inTitle && excludedDepth === 0) titleBuf += chunk.text;
      },
    })
    .on("link", {
      element(el) {
        if (excludedDepth > 0) return;
        const rel = (el.getAttribute("rel") || "").toLowerCase();
        const href = el.getAttribute("href");
        if (!canonical && /\bcanonical\b/.test(rel) && href) canonical = href;
        const hreflang = el.getAttribute("hreflang");
        if (/\balternate\b/.test(rel) && hreflang) hreflangs.add(hreflang.trim());
        if (rel.includes("c2pa") || href?.toLowerCase().includes("c2pa")) c2paDetected = true;
      },
    })
    .on("meta", {
      element(el) {
        if (excludedDepth > 0) return;
        const name = (el.getAttribute("name") || "").toLowerCase();
        const content = el.getAttribute("content") || "";
        if ((name === "robots" || name === "googlebot") && /\bnoindex\b/i.test(content)) {
          noindex = true;
        }
        if (!metaDescription && name === "description" && content.trim()) {
          metaDescription = decodeXmlEntities(content.trim());
        }
        if (name.includes("c2pa") || content.toLowerCase().includes("c2pa")) c2paDetected = true;
      },
    })
    .on("h1", {
      element() {
        if (excludedDepth === 0) h1Count++;
      },
    })
    .on("#__next, #__nuxt, #root, #app, #___gatsby, [data-reactroot]", {
      element() {
        hasSpaMountNode = true;
      },
    })
    .onDocument({
      text(chunk) {
        if (excludedDepth === 0 && chunk.text) {
          textChunks.push(chunk.text);
        }
      },
    })
    .transform(html);

  const { types: jsonLdTypes, hasError: hasJsonLdError } = collectJsonLdTypes(jsonLdBlocks);
  const title = titleBuf.trim() ? decodeXmlEntities(titleBuf.replace(/\s+/g, " ").trim()) : null;
  const text = textChunks
    .join(" ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  return {
    text,
    jsonLdTypes,
    canonical,
    noindex,
    title,
    metaDescription,
    h1Count,
    hasSpaMountNode,
    hreflangs: [...hreflangs].sort(),
    c2paDetected,
    hasJsonLdError,
  };
}

export function parseHtmlMeta(html: string): ParsedHtmlMeta {
  if (typeof HTMLRewriter === "function") {
    return parseHtmlMetaWithRewriter(html);
  }
  const rawJsonLd = extractTagBlocks(html, "script")
    .filter((block) => /\btype=["']application\/ld\+json["']/i.test(block.attrs))
    .map((block) => block.inner);
  const { types: jsonLdTypes, hasError: hasJsonLdError } = collectJsonLdTypes(rawJsonLd);

  let canonical: string | null = null;
  const hreflangs = new Set<string>();
  let c2paDetected = false;
  for (const tag of extractOpenTags(html, "link")) {
    if (!canonical && /\brel=["'][^"']*\bcanonical\b[^"']*["']/i.test(tag)) {
      const hrefMatch = tag.match(/\bhref=["']([^"']+)["']/i);
      if (hrefMatch) canonical = hrefMatch[1];
    }
    if (/\brel=["'][^"']*\balternate\b[^"']*["']/i.test(tag)) {
      const hl = tag.match(/\bhreflang=["']([^"']+)["']/i);
      if (hl?.[1]) hreflangs.add(hl[1].trim());
    }
    if (/c2pa/i.test(tag)) c2paDetected = true;
  }

  let noindex = false;
  let metaDescription: string | null = null;
  for (const tag of extractOpenTags(html, "meta")) {
    if (/\bname=["'](?:robots|googlebot)["']/i.test(tag) && /\bcontent=["'][^"']*\bnoindex\b/i.test(tag)) {
      noindex = true;
    }
    if (!metaDescription && /\bname=["']description["']/i.test(tag)) {
      const m = tag.match(/\bcontent=["']([^"']*)["']/i);
      if (m?.[1]?.trim()) metaDescription = decodeXmlEntities(m[1].trim());
    }
    if (/c2pa/i.test(tag)) c2paDetected = true;
  }

  const titleBlock = extractTagBlocks(html, "title")[0];
  const title = titleBlock?.inner.trim() ? decodeXmlEntities(titleBlock.inner.replace(/\s+/g, " ").trim()) : null;
  const h1Count = extractOpenTags(html, "h1").length;
  const hasSpaMountNode = /\bid=["'](?:__next|__nuxt|root|app|___gatsby)["']|\bdata-reactroot\b/i.test(html);
  const stripped = stripRawTagsLinear(html, ["script", "style", "noscript", "svg", "template"]);

  return {
    text: stripped,
    jsonLdTypes,
    canonical,
    noindex,
    title,
    metaDescription,
    h1Count,
    hasSpaMountNode,
    hreflangs: [...hreflangs].sort(),
    c2paDetected,
    hasJsonLdError,
  };
}

/**
 * Passive, stack-agnostic technology detection used solely for tailored advisory hints.
 * Never changes universal pass/fail rules.
 */
export function detectStackSignals(
  headers: Record<string, string>,
  html: string,
  sitemapsFound: string[] = [],
  _baseUrl = "",
): { stackDetected: string[]; stackHints: string[] } {
  const stack = new Set<string>();
  const hints: string[] = [];
  const sample = html.slice(0, 60_000).toLowerCase();
  const poweredBy = (headers["x-powered-by"] || headers["powered-by"] || "").toLowerCase();
  const server = (headers.server || "").toLowerCase();
  const linkHdr = (headers.link || "").toLowerCase();

  // Edge / CDN
  if (server.includes("cloudflare") || headers["cf-ray"]) stack.add("cloudflare");
  if (headers["x-vercel-id"] || server.includes("vercel")) stack.add("vercel");
  if (headers["x-nf-request-id"] || server.includes("netlify")) stack.add("netlify");
  if (headers["x-fastly-request-id"] || server.includes("fastly")) stack.add("fastly");

  // Ecommerce / CMS / Builders
  if (
    poweredBy.includes("shopify") ||
    sample.includes("/cdn/shop/") ||
    sample.includes("cdn.shopify.com") ||
    headers["x-shopid"] ||
    sitemapsFound.some((s) => s.includes("sitemap_products_"))
  ) {
    stack.add("shopify");
  }
  if (sample.includes("woocommerce") || sample.includes("wc-block")) stack.add("woocommerce");
  if (sample.includes("/wp-content/") || sample.includes("/wp-includes/") || headers["x-pingback"]) {
    stack.add("wordpress");
  }
  if (
    headers["x-magento-vary"] ||
    headers["x-magento-cache-debug"] ||
    sample.includes("/static/frontend/magento") ||
    sample.includes("mage/cookies") ||
    sample.includes("text/x-magento-init")
  ) {
    stack.add("magento");
  }
  if (
    headers["x-medusa-cache"] ||
    sample.includes("medusa-publishable-key") ||
    sample.includes("/_medusa/") ||
    sample.includes("x-publishable-api-key")
  ) {
    stack.add("medusa");
  }
  if (sample.includes("data-wf-site") || sample.includes("website-files.com") || sample.includes('content="webflow"')) {
    stack.add("webflow");
  }
  if (sample.includes("framerusercontent.com") || sample.includes("framer-site")) stack.add("framer");
  if (sample.includes("wixstatic.com") || headers["x-wix-request-id"] || sample.includes("wix-warmup-data")) {
    stack.add("wix");
  }
  if (
    sample.includes("static.squarespace.com") ||
    sample.includes("squarespace-cdn.com") ||
    sample.includes('content="squarespace"')
  ) {
    stack.add("squarespace");
  }
  if (sample.includes("ghost-sdk") || poweredBy.includes("ghost")) stack.add("ghost");

  // JS Frameworks / SPAs
  if (poweredBy.includes("next.js") || sample.includes("__next_data__") || sample.includes("/_next/")) {
    stack.add("nextjs");
  }
  if (sample.includes("__nuxt__") || sample.includes("/_nuxt/")) stack.add("nuxt");
  if (sample.includes("data-astro-") || sample.includes("/_astro/")) stack.add("astro");
  if (sample.includes("__sveltekit") || sample.includes("/_app/immutable/")) stack.add("sveltekit");
  if (sample.includes("__remixcontext")) stack.add("remix");
  if (sample.includes("___gatsby")) stack.add("gatsby");

  // Backend MVC
  if (headers["x-runtime"] && headers["x-request-id"] && sample.includes("csrf-token")) stack.add("rails");
  if (headers["x-csrftoken"] || sample.includes("csrfmiddlewaretoken")) stack.add("django");
  if (headers["set-cookie"]?.toLowerCase().includes("laravel_session")) stack.add("laravel");

  // Only label generic #root / #app mounts as client SPAs when no app/CMS/MVC framework was already identified.
  // Edge/CDN tags (cloudflare, vercel, netlify, fastly) do not preclude a client-rendered SPA.
  const hasAppStack = [...stack].some((s) => s !== "cloudflare" && s !== "vercel" && s !== "netlify" && s !== "fastly");
  if (!hasAppStack && sample.includes('id="root"')) stack.add("react-spa");
  if (!hasAppStack && !stack.has("react-spa") && sample.includes('id="app"')) stack.add("vue-spa");

  // Agentic commerce / discovery hints
  if (/\brel=["']?ucp\b/.test(linkHdr) || sample.includes("/.well-known/ucp")) {
    hints.push("Agentic commerce signal detected (Universal Commerce Protocol /.well-known/ucp).");
  }

  // Stack-specific advisory fix hints
  if (stack.has("shopify")) {
    hints.push(
      "Shopify detected: if crawlers hit 403/429, configure Online Store → Preferences → Crawler access (signature valid up to 3 months) or use browser rendering for 429 verification.",
    );
  }
  if (stack.has("cloudflare")) {
    hints.push(
      "Cloudflare detected: verify bot rules in Security → Events before blocking; allowlist verified AI search bots via WAF custom rules rather than UA-only checks.",
    );
  }
  if (stack.has("nextjs") || stack.has("nuxt") || stack.has("sveltekit") || stack.has("remix")) {
    hints.push(
      "SSR/hybrid JS framework detected: ensure primary content, prices, canonical, and JSON-LD render in server HTML (SSR/SSG) rather than client-only effects.",
    );
  }
  if (stack.has("react-spa") || stack.has("vue-spa")) {
    hints.push(
      "Client-rendered SPA detected: migrate high-intent landing, docs, and pricing routes to SSR/prerendering so non-JS AI crawlers receive complete HTML.",
    );
  }
  if (stack.has("wordpress") || stack.has("woocommerce")) {
    hints.push(
      "WordPress detected: manage canonicals, robots, and Product/Article JSON-LD via one SEO plugin (avoid duplicate schema graphs from overlapping plugins).",
    );
  }
  const mvcFrameworks = (["rails", "django", "laravel"] as const).filter((fw) => stack.has(fw));
  if (mvcFrameworks.length > 0) {
    hints.push(
      `Backend MVC (${mvcFrameworks.join(", ")}) detected: emit canonical, meta description, hreflang, and JSON-LD (@graph with \\u003c escaping) directly in base layout templates.`,
    );
  }

  return { stackDetected: [...stack].sort(), stackHints: hints };
}

const KEY_PAGE_PATTERN =
  /\/(pricing|plans?|blogs?|articles|resources|learn|docs?|documentation|guides?|compare|comparisons?|vs|alternatives?|products?|features?|solutions?|platform|integrations?|use-cases?|customers?)(\/|$|-)|-vs-|-alternatives?(\/|$)/i;
const BOILERPLATE_PATTERN =
  /\/(terms|tos|privacy|legal|cookies?|careers|jobs|security|trust|our-team|team|about|about-us|company|imprint|impressum|gdpr|dpa|accessibility|press|brand|contact)(\/|$|[-.])/i;

function safeParseUrl(raw: string): URL | null {
  try {
    return new URL(raw);
  } catch {
    return null;
  }
}

export function orderCrawlUrls(urls: string[]): string[] {
  const unique = [...new Set(urls)].filter((u) => safeParseUrl(u) !== null);
  const sorted = unique.sort((a, b) => {
    const pa = (safeParseUrl(a)?.pathname || "/").replace(/\/$/, "");
    const pb = (safeParseUrl(b)?.pathname || "/").replace(/\/$/, "");
    const depthDiff = pa.split("/").length - pb.split("/").length;
    return depthDiff !== 0 ? depthDiff : a.length - b.length;
  });

  const tiers: [string[], string[], string[]] = [[], [], []];
  for (const u of sorted) {
    const pathname = (safeParseUrl(u)?.pathname || "/").toLowerCase();
    if (BOILERPLATE_PATTERN.test(pathname)) tiers[2].push(u);
    else if (KEY_PAGE_PATTERN.test(pathname)) tiers[0].push(u);
    else tiers[1].push(u);
  }

  const ordered: string[] = [];
  for (const tier of tiers) {
    const bySection = new Map<string, string[]>();
    for (const u of tier) {
      const seg = (safeParseUrl(u)?.pathname || "/").replace(/^\/+/, "").split("/")[0] || "";
      if (!bySection.has(seg)) bySection.set(seg, []);
      bySection.get(seg)?.push(u);
    }
    const queues = [...bySection.values()];
    while (queues.length > 0) {
      for (let i = queues.length - 1; i >= 0; i--) {
        const next = queues[i].shift();
        if (next) ordered.push(next);
        if (queues[i].length === 0) queues.splice(i, 1);
      }
    }
  }
  return ordered;
}

function normalizeUrlForCompare(rawUrl: string): string {
  try {
    const u = new URL(rawUrl);
    const host = u.hostname.replace(/^www\./, "").toLowerCase();
    const p = u.pathname.replace(/\/+$/, "") || "/";
    return `${host}${p}`;
  } catch {
    return rawUrl.split("#")[0].split("?")[0].replace(/\/+$/, "").toLowerCase();
  }
}

function looksChallenged(status: number | null, headers: Record<string, string>, body: string): boolean {
  if (status === 403 || status === 429 || status === 503) return true;
  if (headers["cf-mitigated"]?.toLowerCase() === "challenge") return true;
  const head = body.slice(0, 4000).toLowerCase();
  return (
    head.includes("just a moment...") ||
    head.includes("cf-browser-verification") ||
    head.includes("attention required! | cloudflare")
  );
}

export function decodeXmlEntities(raw: string): string {
  return raw.replace(/&(#x[0-9a-f]+|#[0-9]+|lt|gt|quot|apos|amp);/gi, (match, entity: string) => {
    const lower = entity.toLowerCase();
    if (lower === "amp") return "&";
    if (lower === "lt") return "<";
    if (lower === "gt") return ">";
    if (lower === "quot") return '"';
    if (lower === "apos") return "'";
    if (lower.startsWith("#x")) {
      const cp = Number.parseInt(lower.slice(2), 16);
      return Number.isFinite(cp) && cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : match;
    }
    if (lower.startsWith("#")) {
      const cp = Number.parseInt(lower.slice(1), 10);
      return Number.isFinite(cp) && cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : match;
    }
    return match;
  });
}

function extractXmlTagValues(xml: string, tag: string): string[] {
  return extractTagBlocks(xml, tag)
    .map((b) => {
      const trimmed = b.inner.trim();
      const cdata = trimmed.match(/^<!\[CDATA\[([\s\S]*)\]\]>$/);
      return cdata ? cdata[1].trim() : decodeXmlEntities(trimmed);
    })
    .filter(Boolean);
}

const MAX_RETRY_AFTER_MS = 5_000;

function parseRetryAfterMs(headers: Record<string, string>, fallbackMs: number): number {
  const raw = headers["retry-after"]?.trim();
  if (!raw) return fallbackMs;
  if (/^\d+$/.test(raw)) {
    return Math.min(Number.parseInt(raw, 10) * 1000, MAX_RETRY_AFTER_MS);
  }
  return fallbackMs;
}

export async function auditLiveSite(
  domainOrUrl: string,
  options: {
    pricingPath?: string;
    crawlLimit?: number;
    fetcher?: LiveFetcher;
    crawlDelayMs?: number;
    retryDelayMs?: number;
    max429Retries?: number;
    concurrency?: number;
    fast?: boolean;
  } = {},
): Promise<LiveSiteAeoReport> {
  const rawFetcher = options.fetcher || defaultLiveFetcher;
  const isDefaultFetcher = !options.fetcher;
  const crawlDelayMs = options.crawlDelayMs ?? (isDefaultFetcher ? 350 : 0);
  const retryDelayMs = options.retryDelayMs ?? (isDefaultFetcher ? 1_500 : 0);
  const max429Retries = options.max429Retries ?? 2;
  const lastHostFetchAt = new Map<string, number>();

  const fetcher: LiveFetcher = async (targetUrl, ua) => {
    const host = safeParseUrl(targetUrl)?.hostname.toLowerCase() ?? "";
    for (let attempt = 0; ; attempt++) {
      if (crawlDelayMs > 0 && host) {
        const last = lastHostFetchAt.get(host) ?? 0;
        const waitMs = last + crawlDelayMs - Date.now();
        if (waitMs > 0) await new Promise((resolve) => setTimeout(resolve, waitMs));
      }
      if (host) lastHostFetchAt.set(host, Date.now());
      const res = await rawFetcher(targetUrl, ua);
      if (res.status !== 429 || attempt >= max429Retries) return res;
      const delay = parseRetryAfterMs(res.headers, retryDelayMs * 2 ** attempt);
      if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay));
    }
  };
  const pricingPath = options.pricingPath?.startsWith("/")
    ? options.pricingPath
    : `/${options.pricingPath || "pricing"}`;
  const crawlLimit = options.crawlLimit ?? 0;

  const rawBaseUrl = /^https?:\/\//i.test(domainOrUrl)
    ? domainOrUrl.replace(/\/+$/, "")
    : `https://${domainOrUrl.replace(/\/+$/, "")}`;
  const baseCheck = await validatePublicHttpUrl(rawBaseUrl, { resolveDns: !options.fetcher });
  if (!baseCheck.ok) {
    throw new Error(baseCheck.reason);
  }
  const baseUrl = `${baseCheck.url.protocol}//${baseCheck.url.host}`;
  const domain = baseCheck.url.hostname
    .replace(/^www\./, "")
    .replace(/\.+$/, "")
    .toLowerCase();
  const isSameSiteOrSubdomain = (candidateUrl: string): boolean => {
    const parsed = safeParseUrl(candidateUrl);
    if (!parsed || (parsed.protocol !== "http:" && parsed.protocol !== "https:")) return false;
    const h = parsed.hostname
      .replace(/^www\./, "")
      .replace(/\.+$/, "")
      .toLowerCase();
    return h === domain || h.endsWith(`.${domain}`);
  };
  const problems: string[] = [];
  const advisories: string[] = [];
  const couldNotFetch: string[] = [];
  const issues: LiveAuditIssue[] = [];
  const concurrency = Math.max(1, Math.min(8, options.concurrency ?? (crawlDelayMs > 0 ? 1 : 4)));

  const emptyMeta: ParsedHtmlMeta = {
    text: "",
    jsonLdTypes: [],
    canonical: null,
    noindex: false,
    title: null,
    metaDescription: null,
    h1Count: 0,
    hasSpaMountNode: false,
    hreflangs: [],
    c2paDetected: false,
    hasJsonLdError: false,
  };

  // 1. Homepage
  const home = await fetcher(`${baseUrl}/`, BROWSER_USER_AGENT);
  const homeMeta = home.status === 200 ? parseHtmlMeta(home.body) : emptyMeta;
  const homeNoindex = homeMeta.noindex || (home.headers["x-robots-tag"] || "").toLowerCase().includes("noindex");
  if (home.status === null) {
    couldNotFetch.push(`${baseUrl}/: ${home.error || "unreachable"}`);
  } else if (home.status !== 200) {
    problems.push(`Homepage returned HTTP ${home.status}.`);
    issues.push({
      id:
        home.status === 429
          ? "rate-limited-page"
          : home.status === 403
            ? "blocked-page"
            : home.status >= 500
              ? "server-error"
              : "broken-page",
      severity: home.status === 429 ? "warning" : "critical",
      url: `${baseUrl}/`,
      detail: `Homepage returned HTTP ${home.status}.`,
    });
  } else {
    if (homeMeta.text.length < 200) {
      problems.push(
        `Homepage has only ${homeMeta.text.length} chars in raw HTML (requires JS rendering; most AI crawlers see an empty shell).`,
      );
      issues.push({
        id: "javascript-rendering-suspected",
        severity: "warning",
        url: `${baseUrl}/`,
        detail: homeMeta.hasSpaMountNode
          ? `SPA mount node found with only ${homeMeta.text.length} chars in raw HTML.`
          : `Only ${homeMeta.text.length} chars in raw HTML.`,
        hint: "Serve primary content and metadata in initial HTML (SSR/SSG/prerendering).",
      });
    }
    if (!homeMeta.title) {
      issues.push({
        id: "missing-title",
        severity: "critical",
        url: `${baseUrl}/`,
        detail: "Homepage has no <title>.",
      });
    }
    if (homeMeta.h1Count === 0) {
      issues.push({
        id: "missing-h1",
        severity: "info",
        url: `${baseUrl}/`,
        detail: "Homepage has no <h1> element in raw HTML.",
      });
    }
    if (homeNoindex) {
      problems.push("Homepage carries a noindex directive.");
      issues.push({
        id: "noindex-page",
        severity: "critical",
        url: `${baseUrl}/`,
        detail: "Homepage carries a noindex directive.",
      });
    }
    if (!homeMeta.canonical) {
      problems.push('Homepage is missing a <link rel="canonical"> tag.');
      issues.push({
        id: "missing-canonical",
        severity: "warning",
        url: `${baseUrl}/`,
        detail: "Homepage is missing a canonical tag.",
      });
    }
    if (homeMeta.jsonLdTypes.length === 0) {
      problems.push("Homepage has no JSON-LD schema (Organization/Product/SoftwareApplication recommended).");
      issues.push({
        id: "missing-schema",
        severity: "info",
        url: `${baseUrl}/`,
        detail: "No JSON-LD schema found on homepage.",
      });
    }
  }

  // 2. robots.txt
  const robotsRes = await fetcher(`${baseUrl}/robots.txt`, BROWSER_USER_AGENT);
  let robotsTxtReport = auditRobotsTxt("");
  if (robotsRes.status === null) {
    couldNotFetch.push(`${baseUrl}/robots.txt: ${robotsRes.error || "unreachable"}`);
  } else if (robotsRes.status === 200) {
    robotsTxtReport = auditRobotsTxt(robotsRes.body, `${baseUrl}/robots.txt`);
    for (const w of robotsTxtReport.warnings) {
      if (w.startsWith("INFO:")) advisories.push(w);
      else problems.push(w);
    }
    for (const extBot of robotsTxtReport.blockedExtendedSearchBots) {
      problems.push(`WARNING: Extended AI/Search bot '${extBot}' is blocked at '/' in ${baseUrl}/robots.txt.`);
    }
  }

  // 3. CDN / WAF differential check (skipped with --fast; bounded concurrency otherwise)
  const crawlerFetch: LiveSiteAeoReport["crawlerFetch"] = {};
  if (!options.fast) {
    const entries = Object.entries(CRAWLER_USER_AGENTS);
    for (let i = 0; i < entries.length; i += concurrency) {
      const batch = entries.slice(i, i + concurrency);
      const results = await Promise.all(
        batch.map(async ([name, ua]) => ({ name, res: await fetcher(`${baseUrl}/`, ua) })),
      );
      for (const { name, res } of results) {
        if (res.status === null) {
          crawlerFetch[name] = { status: null, challenged: false, error: res.error };
          couldNotFetch.push(`homepage as ${name}: ${res.error || "unreachable"}`);
          continue;
        }
        const challenged = looksChallenged(res.status, res.headers, res.body);
        crawlerFetch[name] = { status: res.status, challenged };
        if (home.status === 200 && challenged) {
          problems.push(
            `Homepage loads for a browser (200) but ${name} received ${res.status} / challenge page (CDN/WAF may be blocking AI retrieval).`,
          );
          issues.push({
            id: res.status === 429 ? "rate-limited-page" : "blocked-page",
            severity: res.status === 429 ? "warning" : "critical",
            url: `${baseUrl}/`,
            detail: `Crawler UA ${name} received HTTP ${res.status} / challenge page.`,
          });
        }
      }
    }
  }

  // 4. llms.txt (advisory in 2026: helpful for coding agents & Lighthouse Agentic Browsing, not used by Google Search)
  const llmsRes = await fetcher(`${baseUrl}/llms.txt`, BROWSER_USER_AGENT);
  const hasLlms =
    llmsRes.status === 200 && !/^\s*(?:<!doctype|<html)/i.test(llmsRes.body) && llmsRes.body.trim().length > 0;
  if (llmsRes.status === null) {
    couldNotFetch.push(`${baseUrl}/llms.txt: ${llmsRes.error || "unreachable"}`);
  } else if (!hasLlms) {
    advisories.push(
      "Missing /llms.txt (optional for Google Search/AI Overviews; recommended for developer docs and coding agents).",
    );
  }

  // 5. Pricing in plain raw HTML
  const pricingRes = await fetcher(`${baseUrl}${pricingPath}`, BROWSER_USER_AGENT);
  const pricingText = pricingRes.status === 200 ? parseHtmlMeta(pricingRes.body).text : "";
  const pricesInRawHtml =
    pricingText
      .match(
        /(?:[$€£₹]\s?\d[\d,]*(?:\.\d{1,2})?|Rs\.?\s?\d[\d,]*(?:\.\d{1,2})?|\d[\d,]*(?:\.\d{1,2})?\s?(?:USD|EUR|GBP|INR))/g,
      )
      ?.slice(0, 12) || [];
  if (pricingRes.status === null) {
    couldNotFetch.push(`${baseUrl}${pricingPath}: ${pricingRes.error || "unreachable"}`);
  } else if (pricingRes.status === 200 && pricesInRawHtml.length === 0) {
    problems.push(
      `No plain-text prices found in raw HTML of ${pricingPath} (prices in JS widgets or images cannot be reliably quoted by AI).`,
    );
  } else if (pricingRes.status !== 200) {
    problems.push(
      `Pricing page ${pricingPath} returned HTTP ${pricingRes.status}. Pass --pricing <path> if hosted elsewhere.`,
    );
  }

  // 6. Sitemap & lastmod freshness (only follow same-domain / subdomain sitemaps to prevent SSRF chaining)
  const declaredSitemaps =
    robotsRes.status === 200
      ? [...robotsRes.body.matchAll(/^Sitemap:\s*(\S+)/gim)]
          .map((m) => decodeXmlEntities(m[1].trim()))
          .filter((sm) => isSameSiteOrSubdomain(sm))
      : [];
  const sitemapQueue = declaredSitemaps.length > 0 ? declaredSitemaps : [`${baseUrl}/sitemap.xml`];
  const sitemapUrls: string[] = [];
  const lastmods: string[] = [];
  const seenSitemaps = new Set<string>();
  const sitemapsFound: string[] = [];

  for (const smUrl of sitemapQueue) {
    if (seenSitemaps.has(smUrl) || seenSitemaps.size >= 8) continue;
    if (!isSameSiteOrSubdomain(smUrl)) continue;
    seenSitemaps.add(smUrl);
    const smRes = await fetcher(smUrl, BROWSER_USER_AGENT);
    if (smRes.status === null) {
      couldNotFetch.push(`${smUrl}: ${smRes.error || "unreachable"}`);
      continue;
    }
    if (smRes.status !== 200 || !smRes.body.includes("<")) continue;
    sitemapsFound.push(smUrl);
    if (smRes.body.includes("<sitemapindex")) {
      for (const child of extractXmlTagValues(smRes.body, "loc").slice(0, 6)) {
        if (isSameSiteOrSubdomain(child)) sitemapQueue.push(child);
      }
    } else {
      for (const block of extractTagBlocks(smRes.body, "url")) {
        const locs = extractXmlTagValues(block.inner, "loc");
        if (locs[0] && isSameSiteOrSubdomain(locs[0])) sitemapUrls.push(locs[0]);
        const mods = extractXmlTagValues(block.inner, "lastmod");
        if (mods[0]) lastmods.push(mods[0].slice(0, 10));
      }
    }
  }

  const distinctDates = new Set(lastmods);
  const newestLastmod = lastmods.length > 0 ? [...lastmods].sort().at(-1) || null : null;
  if (sitemapUrls.length === 0 && sitemapsFound.length === 0) {
    problems.push("No sitemap found (checked robots.txt Sitemap directives and /sitemap.xml).");
  } else if (sitemapUrls.length > 0 && lastmods.length === 0) {
    problems.push("Sitemap has no <lastmod> dates, stripping freshness signals.");
  } else if (distinctDates.size === 1 && lastmods.length > 20) {
    problems.push("Every sitemap <lastmod> date is identical, making freshness signals non-informative.");
  }

  // 7. docs.* / blog.* subdomain robots.txt (bounded to max 8 subdomains to prevent fetch amplification)
  const hrefs = home.status === 200 ? [...home.body.matchAll(/\bhref=["']([^"']+)["']/gi)].map((m) => m[1]) : [];
  const relatedSubdomains = new Set<string>();
  for (const candidate of [...sitemapUrls, ...hrefs]) {
    try {
      const resolved = new URL(candidate, baseUrl);
      const h = resolved.hostname.replace(/\.+$/, "").toLowerCase();
      if ((h.startsWith("docs.") || h.startsWith("blog.")) && h.endsWith(`.${domain}`)) {
        relatedSubdomains.add(h);
      }
    } catch {
      // Ignore invalid hrefs
    }
  }

  const subdomainRobotsTxt: LiveSiteAeoReport["subdomainRobotsTxt"] = {};
  for (const sub of [...relatedSubdomains].sort().slice(0, 8)) {
    const subRes = await fetcher(`https://${sub}/robots.txt`, BROWSER_USER_AGENT);
    if (subRes.status === null) {
      couldNotFetch.push(`https://${sub}/robots.txt: ${subRes.error || "unreachable"}`);
      continue;
    }
    const subReport = auditRobotsTxt(subRes.status === 200 ? subRes.body : "", `https://${sub}/robots.txt`);
    subdomainRobotsTxt[sub] = {
      status: subRes.status,
      blockedSearchBots: subReport.blockedSearchBots,
      blockedPathsByBot: subReport.blockedPathsByBot,
    };
    for (const w of subReport.warnings) {
      if (w.startsWith("INFO:")) advisories.push(`[${sub}] ${w}`);
      else problems.push(`[${sub}] ${w}`);
    }
    for (const extBot of subReport.blockedExtendedSearchBots) {
      problems.push(`[${sub}] WARNING: Extended AI/Search bot '${extBot}' is blocked at '/'.`);
    }
  }

  // 8. Priority-ordered sample crawl (--crawl N) with early-stop 429 guard & duplicate title/meta detection
  const crawl: LivePageCrawlRow[] = [];
  let crawlStoppedEarly = false;
  const titleOwners = new Map<string, string>();
  const descOwners = new Map<string, string>();

  if (crawlLimit > 0) {
    const sameSite = sitemapUrls.filter((u) => isSameSiteOrSubdomain(u));
    const mustInclude = [`${baseUrl}/`, `${baseUrl}${pricingPath}`];
    const mustSet = new Set(mustInclude.map(normalizeUrlForCompare));
    const orderedRest = orderCrawlUrls(sameSite.filter((u) => !mustSet.has(normalizeUrlForCompare(u))));
    const targets = [...mustInclude, ...orderedRest].slice(0, crawlLimit);

    const cachedResponses = new Map<string, LiveFetchResult>([
      [normalizeUrlForCompare(`${baseUrl}/`), home],
      [normalizeUrlForCompare(`${baseUrl}${pricingPath}`), pricingRes],
    ]);

    let consecutive429 = 0;
    for (const targetUrl of targets) {
      const res =
        cachedResponses.get(normalizeUrlForCompare(targetUrl)) ?? (await fetcher(targetUrl, BROWSER_USER_AGENT));
      if (res.status === null) {
        consecutive429 = 0;
        couldNotFetch.push(`${targetUrl}: ${res.error || "unreachable"}`);
        crawl.push({ url: targetUrl, status: null, textChars: 0, canonical: null, noindex: false, error: res.error });
        continue;
      }
      if (res.status === 429) consecutive429++;
      else consecutive429 = 0;

      const meta = res.status === 200 ? parseHtmlMeta(res.body) : emptyMeta;
      const noindex = meta.noindex || (res.headers["x-robots-tag"] || "").toLowerCase().includes("noindex");
      crawl.push({
        url: targetUrl,
        status: res.status,
        textChars: meta.text.length,
        title: meta.title,
        metaDescription: meta.metaDescription,
        h1Count: meta.h1Count,
        canonical: meta.canonical,
        noindex,
      });
      if (res.status !== 200) {
        problems.push(`${targetUrl} returned HTTP ${res.status}.`);
        issues.push({
          id:
            res.status === 429
              ? "rate-limited-page"
              : res.status === 403
                ? "blocked-page"
                : res.status >= 500
                  ? "server-error"
                  : "broken-page",
          severity: res.status === 429 ? "warning" : res.status >= 500 ? "critical" : "warning",
          url: targetUrl,
          detail: `Returned HTTP ${res.status}.`,
        });
      } else {
        if (noindex) {
          problems.push(`${targetUrl} has a noindex directive.`);
          issues.push({ id: "noindex-page", severity: "warning", url: targetUrl, detail: "Page carries noindex." });
        }
        if (!meta.canonical) {
          problems.push(`${targetUrl} is missing a canonical tag.`);
          issues.push({
            id: "missing-canonical",
            severity: "warning",
            url: targetUrl,
            detail: "Missing canonical tag.",
          });
        } else {
          try {
            const resolvedCanonical = new URL(meta.canonical, res.finalUrl).toString();
            if (normalizeUrlForCompare(resolvedCanonical) !== normalizeUrlForCompare(res.finalUrl)) {
              problems.push(`${targetUrl} canonical points elsewhere (${meta.canonical}).`);
              issues.push({
                id: "canonical-mismatch",
                severity: "warning",
                url: targetUrl,
                detail: `Canonical points to ${meta.canonical}.`,
              });
            }
          } catch {
            problems.push(`${targetUrl} has an invalid canonical URL (${meta.canonical}).`);
            issues.push({
              id: "canonical-mismatch",
              severity: "warning",
              url: targetUrl,
              detail: `Invalid canonical URL (${meta.canonical}).`,
            });
          }
        }
        if (meta.text.length < 200) {
          problems.push(`${targetUrl} has only ${meta.text.length} chars in raw HTML (needs JS to render).`);
          issues.push({
            id: "javascript-rendering-suspected",
            severity: "warning",
            url: targetUrl,
            detail: meta.hasSpaMountNode
              ? `SPA mount node with only ${meta.text.length} chars in raw HTML.`
              : `Only ${meta.text.length} chars in raw HTML.`,
          });
        }
        if (meta.title) {
          const key = meta.title.toLowerCase();
          const prev = titleOwners.get(key);
          if (prev && prev !== targetUrl) {
            issues.push({
              id: "duplicate-title",
              severity: "warning",
              url: targetUrl,
              detail: `Shares <title> with ${prev}: "${meta.title.slice(0, 60)}"`,
            });
          } else {
            titleOwners.set(key, targetUrl);
          }
        }
        if (meta.metaDescription) {
          const key = meta.metaDescription.toLowerCase();
          const prev = descOwners.get(key);
          if (prev && prev !== targetUrl) {
            issues.push({
              id: "duplicate-meta-description",
              severity: "warning",
              url: targetUrl,
              detail: `Shares meta description with ${prev}.`,
            });
          } else {
            descOwners.set(key, targetUrl);
          }
        }
        if (meta.h1Count === 0) {
          issues.push({ id: "missing-h1", severity: "info", url: targetUrl, detail: "No <h1> element in raw HTML." });
        }
      }

      if (consecutive429 >= 3) {
        crawlStoppedEarly = true;
        issues.push({
          id: "crawl-rate-limited",
          severity: "warning",
          url: targetUrl,
          detail: "Stopped crawl early after 3 consecutive HTTP 429 responses; remaining URLs were not fetched.",
        });
        advisories.push(
          "Crawl stopped early after 3 consecutive HTTP 429 responses. Remaining URLs are unchecked (not broken).",
        );
        break;
      }
    }
  }

  // Stack detection (passive, advisory hints only) + universal agentic-discovery signals
  const { stackDetected, stackHints } = detectStackSignals(home.headers, home.body, sitemapsFound, baseUrl);
  const homeLinkHdr = (home.headers.link || "").toLowerCase();
  const homeVaryHdr = (home.headers.vary || "").toLowerCase();
  const homeCtHdr = (home.headers["content-type"] || "").toLowerCase();
  const agenticDiscovery: AgenticDiscoveryReport = {
    llmsTxt: hasLlms,
    ucpWellKnown: homeLinkHdr.includes('rel="ucp"') || home.body.toLowerCase().includes("/.well-known/ucp"),
    agenticSitemap: sitemapsFound.some((s) => s.toLowerCase().includes("agentic_discovery")),
    markdownNegotiation: homeVaryHdr.includes("accept") && homeCtHdr.includes("markdown"),
  };

  return {
    domain,
    baseUrl,
    stackDetected,
    stackHints,
    homepage: {
      status: home.status,
      finalUrl: home.finalUrl,
      rawHtmlTextChars: homeMeta.text.length,
      title: homeMeta.title,
      metaDescription: homeMeta.metaDescription,
      h1Count: homeMeta.h1Count,
      hreflangs: homeMeta.hreflangs,
      c2paDetected: homeMeta.c2paDetected,
      jsonLdTypes: homeMeta.jsonLdTypes,
      canonical: homeMeta.canonical,
      noindex: homeNoindex,
    },
    robotsTxt: { ...robotsTxtReport, status: robotsRes.status },
    subdomainRobotsTxt,
    crawlerFetch,
    crawlerFetchCaveat: CDN_CAVEAT,
    llmsTxt: {
      status: llmsRes.status,
      present: hasLlms,
      lines: hasLlms ? llmsRes.body.split("\n").length : 0,
    },
    agenticDiscovery,
    pricingPage: {
      url: pricingRes.finalUrl,
      status: pricingRes.status,
      rawHtmlTextChars: pricingText.length,
      pricesInRawHtml,
    },
    sitemap: {
      sitemapsFound,
      urlsCounted: sitemapUrls.length,
      urlsWithLastmod: lastmods.length,
      distinctLastmodDates: distinctDates.size,
      newestLastmod,
    },
    crawl,
    ...(crawlStoppedEarly ? { crawlStoppedEarly: true } : {}),
    issues,
    problems,
    advisories,
    couldNotFetch,
  };
}

// ─── Directory Auditor ─────────────────────────────────────────────────────

export function auditAeoDirectory(dirPath: string): AeoSuiteReport {
  const reports: AeoFileReport[] = [];
  const validExts = [".md", ".html", ".tsx", ".jsx", ".astro"];

  function scan(current: string) {
    if (!fs.existsSync(current)) return;
    const entries = fs.readdirSync(current, { withFileTypes: true });

    for (const ent of entries) {
      const full = path.join(current, ent.name);
      if (ent.isDirectory()) {
        if (!ent.name.startsWith(".") && ent.name !== "node_modules" && ent.name !== "dist") {
          scan(full);
        }
      } else if (validExts.includes(path.extname(ent.name))) {
        reports.push(auditAeoFile(full));
      }
    }
  }

  scan(dirPath);

  const totalFiles = reports.length;
  const sumScore = reports.reduce((acc, r) => acc + r.score, 0);
  const averageScore = totalFiles > 0 ? Math.round(sumScore / totalFiles) : 0;
  const passedCount = reports.filter((r) => r.score >= 70).length;
  const failedCount = totalFiles - passedCount;

  return {
    totalFiles,
    averageScore,
    passedCount,
    failedCount,
    files: reports,
  };
}

// ─── CLI Entrypoint ────────────────────────────────────────────────────────

async function runCli() {
  const args = process.argv.slice(2);
  const isJson = args.includes("--json");
  const extractQuotablesFlag = args.includes("--extract-quotables");

  const liveIdx = args.indexOf("--live");
  if (liveIdx !== -1 && args[liveIdx + 1]) {
    const targetDomain = args[liveIdx + 1];
    const pricingIdx = args.indexOf("--pricing");
    const pricingPath = pricingIdx !== -1 && args[pricingIdx + 1] ? args[pricingIdx + 1] : "/pricing";
    const crawlIdx = args.indexOf("--crawl");
    const crawlLimit = crawlIdx !== -1 && args[crawlIdx + 1] ? Number.parseInt(args[crawlIdx + 1], 10) || 0 : 0;
    const outIdx = args.indexOf("--out");
    const outPath = outIdx !== -1 && args[outIdx + 1] ? path.resolve(args[outIdx + 1]) : null;
    const isFast = args.includes("--fast");

    let report: LiveSiteAeoReport;
    try {
      report = await auditLiveSite(targetDomain, { pricingPath, crawlLimit, fast: isFast });
    } catch (err) {
      console.error(
        `❌ Live AEO audit rejected target '${targetDomain}': ${err instanceof Error ? err.message : String(err)}`,
      );
      process.exit(2);
    }
    if (outPath) {
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");
    }

    if (isJson) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(`\n🌐 [Live AEO Site Audit] ${report.baseUrl}`);
      console.log("────────────────────────────────────────────────────────────");
      console.log(
        `Homepage: HTTP ${report.homepage.status ?? "ERR"} | Raw Text: ${report.homepage.rawHtmlTextChars} chars | JSON-LD: ${report.homepage.jsonLdTypes.join(", ") || "None"}`,
      );
      const signalSummary = Object.entries(report.robotsTxt.contentSignals)
        .map(([agent, val]) => `${agent}: ${val}`)
        .join("; ");
      if (signalSummary) {
        console.log(`Content-Signal: ${signalSummary}`);
      }
      console.log(
        `llms.txt: ${report.llmsTxt.present ? `✅ (${report.llmsTxt.lines} lines)` : `ℹ️ Absent (HTTP ${report.llmsTxt.status ?? "ERR"}; optional for Google Search)`}`,
      );
      console.log(
        `Pricing (${pricingPath}): HTTP ${report.pricingPage.status ?? "ERR"} | Prices in HTML: ${report.pricingPage.pricesInRawHtml.slice(0, 4).join(", ") || "None detected"}`,
      );
      console.log(
        `Sitemap: ${report.sitemap.urlsCounted} URLs (${report.sitemap.urlsWithLastmod} with lastmod, newest: ${report.sitemap.newestLastmod || "none"})`,
      );
      if (report.problems.length > 0) {
        console.log("\n⚠️ Problems Found:");
        for (const p of report.problems) console.log(`  • ${p}`);
      } else {
        console.log("\n✅ No live technical AEO blockers detected.");
      }
      if (report.advisories.length > 0) {
        console.log("\nℹ️ Advisories:");
        for (const a of report.advisories) console.log(`  • ${a}`);
      }
      if (report.couldNotFetch.length > 0) {
        console.log("\n⚠️ Could Not Fetch:");
        for (const u of report.couldNotFetch) console.log(`  • ${u}`);
      }
      console.log(`\nℹ️ Caveat: ${report.crawlerFetchCaveat}`);
      console.log("────────────────────────────────────────────────────────────\n");
    }
    process.exit(report.problems.length === 0 ? 0 : 1);
  }

  const robotsIdx = args.indexOf("--robots-check");
  if (robotsIdx !== -1 && args[robotsIdx + 1]) {
    const target = args[robotsIdx + 1];
    const resolvedTarget = path.resolve(target);
    if (!fs.existsSync(resolvedTarget) || !fs.statSync(resolvedTarget).isFile()) {
      console.error(`❌ robots.txt file not found: ${target}`);
      process.exit(1);
    }
    const content = fs.readFileSync(resolvedTarget, "utf8").slice(0, MAX_RESPONSE_BYTES);
    const report = auditRobotsTxt(content, target);

    if (isJson) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(`\n🤖 [AEO Robots.txt Auditor] Report for: ${target}`);
      console.log("────────────────────────────────────────────────────────────");
      console.log(`AI Search Citability Safe: ${report.isSafeForAiSearch ? "✅ YES" : "❌ NO"}`);
      console.log(`Allowed Search Bots: ${report.allowedSearchBots.join(", ") || "None"}`);
      console.log(`Blocked Search Bots: ${report.blockedSearchBots.join(", ") || "None"}`);
      console.log(`Blocked Training Bots: ${report.blockedTrainingBots.join(", ") || "None"}`);
      console.log(`Extended Search Bots Allowed: ${report.allowedExtendedSearchBots.join(", ") || "None"}`);
      console.log(`Extended Search Bots Blocked: ${report.blockedExtendedSearchBots.join(", ") || "None"}`);
      const signals = Object.entries(report.contentSignals)
        .map(([agent, val]) => `${agent}: ${val}`)
        .join("; ");
      if (signals) console.log(`Content-Signal Directives: ${signals}`);
      if (report.warnings.length > 0) {
        console.log("\n⚠️ Warnings:");
        for (const w of report.warnings) console.log(`  • ${w}`);
      }
      console.log("────────────────────────────────────────────────────────────\n");
    }
    process.exit(report.isSafeForAiSearch ? 0 : 1);
  }

  const auditIdx = args.indexOf("--audit");
  const targetPath = auditIdx !== -1 && args[auditIdx + 1] ? path.resolve(args[auditIdx + 1]) : process.cwd();

  const isDir = fs.existsSync(targetPath) && fs.statSync(targetPath).isDirectory();

  if (isDir) {
    const suite = auditAeoDirectory(targetPath);
    if (isJson) {
      console.log(JSON.stringify(suite, null, 2));
    } else {
      console.log(`\n🔎 [AEO Citability Suite] Directory: ${targetPath}`);
      console.log("────────────────────────────────────────────────────────────");
      console.log(`Total Files: ${suite.totalFiles} | Average Score: ${suite.averageScore}%`);
      console.log(`Passed (≥70%): ${suite.passedCount} | Failed (<70%): ${suite.failedCount}\n`);

      for (const f of suite.files) {
        const marker = f.score >= 70 ? "✅" : "⚠️";
        console.log(`${marker} [Grade: ${f.grade} | Score: ${f.score}%] ${path.relative(targetPath, f.file)}`);
        if (f.violations.length > 0) {
          for (const v of f.violations.slice(0, 2)) {
            console.log(`   └─ L${v.line} [${v.type}]: ${v.detail}`);
          }
        }
      }
      console.log("────────────────────────────────────────────────────────────\n");
    }
    process.exit(suite.failedCount === 0 ? 0 : 1);
  } else {
    const report = auditAeoFile(targetPath);
    if (isJson) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(`\n🔎 [AEO Citability Report] File: ${targetPath}`);
      console.log("────────────────────────────────────────────────────────────");
      console.log(`Score: ${report.score}% | Grade: ${report.grade}`);
      console.log(`Word Count: ${report.metrics.wordCount}`);
      console.log(`Definition in Lead 100 Words: ${report.metrics.first100WordsHasDefinition ? "✅" : "❌"}`);
      console.log(`Structured Schema Detected: ${report.metrics.hasStructuredSchema ? "✅" : "❌"}`);
      console.log(`Author / Attribution: ${report.metrics.hasAuthorAttribution ? "✅" : "❌"}`);
      console.log(`Standalone Quotable Statements: ${report.metrics.quotableSentencesCount}`);

      if (report.violations.length > 0) {
        console.log("\n⚠️ Violations & Remediations:");
        for (const v of report.violations) {
          console.log(`  • [L${v.line}] ${v.type}: ${v.detail}`);
          console.log(`    Fix: ${v.fix}`);
        }
      }

      if (extractQuotablesFlag && report.quotables.length > 0) {
        console.log("\n💡 Extracted 18-Token Quotable Statements:");
        for (const q of report.quotables) {
          console.log(`  • [L${q.line}, ${q.tokens} tokens, Score: ${q.score}] "${q.sentence}"`);
        }
      }
      console.log("────────────────────────────────────────────────────────────\n");
    }
    process.exit(report.score >= 70 ? 0 : 1);
  }
}

if (import.meta.main) {
  await runCli();
}
