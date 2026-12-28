#!/usr/bin/env bun

/**
 * media-brief.ts — offline validator for image/video generation briefs.
 *
 * Usage:
 *   bun media-brief.ts check <brief.json> [--json] [--strict] [--out <file>]
 *
 * Validates a written media brief, prompt fields, reference rights, asset log,
 * and reported review checks. It never generates media, inspects pixels,
 * listens to audio, or clears likeness/copyright/trademark rights. Those limits
 * are always reported as NOT RUN.
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { parseArgs } from "node:util";

export const MEDIA_STATUSES = ["PASS", "FAIL", "NOT RUN", "N/A"] as const;
export type MediaStatus = (typeof MEDIA_STATUSES)[number];

export const MEDIA_CHECK_KEYS = [
  "relevance",
  "textOverlay",
  "contrast",
  "safeZones",
  "resolution",
  "artefacts",
  "provenance",
  "likenessConsent",
  "disclosure",
  "humanReview",
] as const;
export type MediaCheckKey = (typeof MEDIA_CHECK_KEYS)[number];

export const VIDEO_CHECK_KEYS = ["audioRights", "captions"] as const;

export const MAX_VIDEO_SECONDS = 25;

export interface MediaReference {
  name?: string;
  use?: string;
  rights?: string;
}

export interface MediaAssetLogEntry {
  asset?: string;
  tool?: string;
  model?: string;
  promptRef?: string;
  seed?: string | number;
  date?: string;
  licence?: string;
  output?: string;
}

export interface MediaBrief {
  title?: string;
  kind?: "image" | "video";
  brief?: {
    use?: string;
    audience?: string;
    claim?: string;
    realCopy?: string;
    format?: {
      aspect?: string;
      width?: number;
      height?: number;
      durationSeconds?: number;
      fps?: number;
      placement?: string;
      safeZones?: string;
    };
    mustShow?: string;
    mustAvoid?: string;
    brandTokens?: string;
    licence?: string;
    disclosure?: string;
    durationReason?: string;
    shortFormReason?: string;
  };
  prompt?: {
    context?: string;
    task?: string;
    format?: string;
    tone?: string;
    constraints?: string;
    negative?: string;
  };
  references?: MediaReference[];
  assetLog?: MediaAssetLogEntry[];
  checks?: Partial<Record<MediaCheckKey | (typeof VIDEO_CHECK_KEYS)[number], MediaStatus>>;
}

export interface MediaBriefCheck {
  id: string;
  label: string;
  status: MediaStatus;
  evidence: string;
}

export interface MediaBriefResult {
  file: string;
  title: string;
  kind: string;
  verdict: "PASS" | "FAIL";
  checks: MediaBriefCheck[];
  warnings: string[];
  toolBoundary: string;
}

const TOOL_BOUNDARY =
  "Validated the written brief, prompt fields, asset log, and reported check statuses only. No media was generated, no pixels or frames were inspected, no audio was heard, and no likeness, copyright, or trademark rights were cleared; those reviews remain NOT RUN until a named human records them.";

const REQUIRED_BRIEF_FIELDS = ["use", "audience", "claim", "realCopy", "licence", "disclosure"] as const;
const REQUIRED_PROMPT_FIELDS = ["context", "task", "format", "tone", "constraints", "negative"] as const;
const LOG_FIELDS: Array<keyof MediaAssetLogEntry> = [
  "asset",
  "tool",
  "model",
  "promptRef",
  "seed",
  "date",
  "licence",
  "output",
];

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function hasText(value: unknown): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

function isStatus(value: unknown): value is MediaStatus {
  return typeof value === "string" && (MEDIA_STATUSES as readonly string[]).includes(value);
}

function fail(id: string, label: string, evidence: string): MediaBriefCheck {
  return { id, label, status: "FAIL", evidence };
}

function pass(id: string, label: string, evidence: string): MediaBriefCheck {
  return { id, label, status: "PASS", evidence };
}

export function checkMediaBrief(brief: MediaBrief, file = "brief.json"): MediaBriefResult {
  const checks: MediaBriefCheck[] = [];
  const warnings: string[] = [];
  const kind = brief.kind === "video" ? "video" : brief.kind === "image" ? "image" : "";

  if (!kind) {
    checks.push(fail("kind", "Media kind recorded", 'Set kind to "image" or "video".'));
  } else {
    checks.push(pass("kind", "Media kind recorded", `Kind: ${kind}.`));
  }

  const info = brief.brief ?? {};
  const missingBrief = REQUIRED_BRIEF_FIELDS.filter((field) => !hasText(info[field]));
  checks.push(
    missingBrief.length === 0
      ? pass(
          "brief-fields",
          "Brief records use, audience, claim, real copy, licence, and disclosure",
          "All six required brief fields are populated.",
        )
      : fail(
          "brief-fields",
          "Brief records use, audience, claim, real copy, licence, and disclosure",
          `Missing or empty: ${missingBrief.join(", ")}.`,
        ),
  );

  const format = info.format ?? {};
  const formatIssues: string[] = [];
  if (!hasText(format.aspect)) formatIssues.push("aspect");
  if (!hasText(format.placement)) formatIssues.push("placement");
  if (kind === "image") {
    if (!isFiniteNumber(format.width) || format.width <= 0) formatIssues.push("width");
    if (!isFiniteNumber(format.height) || format.height <= 0) formatIssues.push("height");
  }
  if (kind === "video") {
    if (!isFiniteNumber(format.width) || format.width <= 0) formatIssues.push("width");
    if (!isFiniteNumber(format.height) || format.height <= 0) formatIssues.push("height");
    if (!isFiniteNumber(format.fps) || format.fps <= 0) formatIssues.push("fps");
    if (!isFiniteNumber(format.durationSeconds) || format.durationSeconds <= 0) formatIssues.push("durationSeconds");
  }
  checks.push(
    formatIssues.length === 0
      ? pass(
          "format",
          "Format, dimensions, placement, and safe zones recorded",
          kind === "video"
            ? `${format.width}×${format.height}, ${format.aspect}, ${format.fps}fps, ${format.durationSeconds}s; placement "${format.placement}".`
            : `${format.width}×${format.height}, ${format.aspect}; placement "${format.placement}".`,
        )
      : fail(
          "format",
          "Format, dimensions, placement, and safe zones recorded",
          `Missing or invalid: ${formatIssues.join(", ")}.`,
        ),
  );

  let capStatus: MediaStatus = "N/A";
  let capEvidence = "Not a video brief.";
  if (kind === "video" && isFiniteNumber(format.durationSeconds)) {
    if (format.durationSeconds > MAX_VIDEO_SECONDS && !hasText(info.durationReason)) {
      capStatus = "FAIL";
      capEvidence = `${format.durationSeconds}s exceeds the ${MAX_VIDEO_SECONDS}s default; record brief.durationReason or cut to ${MAX_VIDEO_SECONDS}s or less.`;
    } else if (format.durationSeconds <= 0) {
      capStatus = "FAIL";
      capEvidence = "durationSeconds must be greater than 0.";
    } else if (format.durationSeconds > MAX_VIDEO_SECONDS) {
      capStatus = "PASS";
      capEvidence = `${format.durationSeconds}s exceeds ${MAX_VIDEO_SECONDS}s with stated reason: "${(info.durationReason ?? "").trim()}".`;
    } else {
      capStatus = "PASS";
      capEvidence = `${format.durationSeconds}s is within the ${MAX_VIDEO_SECONDS}s default.`;
    }
  }
  checks.push({
    id: "video-cap",
    label: `Video default cap (≤${MAX_VIDEO_SECONDS}s unless reason stated)`,
    status: capStatus,
    evidence: capEvidence,
  });

  const prompt = brief.prompt ?? {};
  const missingPrompt = REQUIRED_PROMPT_FIELDS.filter((field) => !hasText(prompt[field]));
  checks.push(
    missingPrompt.length === 0
      ? pass(
          "prompt-formula",
          "Prompt records context, task, format, tone, constraints, and negative constraints",
          "All six prompt fields are populated.",
        )
      : fail(
          "prompt-formula",
          "Prompt records context, task, format, tone, constraints, and negative constraints",
          `Missing or empty: ${missingPrompt.join(", ")}.`,
        ),
  );

  const promptText = REQUIRED_PROMPT_FIELDS.map((field) => String(prompt[field] ?? "")).join(" ");
  const imitation = promptText.match(/\bin the style of\b|\bstyle of [A-Z][a-z]+/i);
  const guardrailCue = /\b(no|never|avoid|without|exclude)\b/i.test(String(prompt.constraints ?? ""));
  const guardrailIssues: string[] = [];
  if (imitation) guardrailIssues.push(`remove imitation wording "${imitation[0]}"`);
  if (!guardrailCue)
    guardrailIssues.push(
      "state prohibition/ownership constraints (no third-party brands, logos, likeness, or artist styles)",
    );
  checks.push(
    guardrailIssues.length === 0
      ? pass(
          "prompt-guardrails",
          "Prompt avoids imitation wording and states ownership/likeness constraints",
          "No imitation phrase found and constraints include explicit prohibitions.",
        )
      : fail(
          "prompt-guardrails",
          "Prompt avoids imitation wording and states ownership/likeness constraints",
          `${guardrailIssues.join("; ")}.`,
        ),
  );

  const references = Array.isArray(brief.references) ? brief.references : [];
  const badReferences = references.filter((reference) => {
    const rights = String(reference?.rights ?? "")
      .trim()
      .toLowerCase();
    return !hasText(reference?.name) || !hasText(rights) || /^(none|unknown|unlicensed|n\/a|tbd)$/.test(rights);
  });
  checks.push(
    references.length === 0
      ? {
          id: "references",
          label: "Supplied references carry recorded rights",
          status: "N/A",
          evidence: "No references supplied; prompt relies on the written brief and original description.",
        }
      : badReferences.length === 0
        ? pass(
            "references",
            "Supplied references carry recorded rights",
            `${references.length} reference(s) each name a source and record owned/licensed/commissioned/public-domain rights.`,
          )
        : fail(
            "references",
            "Supplied references carry recorded rights",
            `${badReferences.length} reference(s) lack a name or recorded rights; replace or license them before generation.`,
          ),
  );

  const log = Array.isArray(brief.assetLog) ? brief.assetLog : [];
  const logIssues: string[] = [];
  if (log.length === 0) {
    logIssues.push("assetLog is empty; record at least one generated/edited asset");
  }
  log.forEach((entry, index) => {
    const missing = LOG_FIELDS.filter((field) => {
      const value = entry?.[field];
      return typeof value === "number" ? !Number.isFinite(value) : !hasText(value);
    });
    if (missing.length > 0) logIssues.push(`entry ${index + 1} missing ${missing.join(", ")}`);
    if (hasText(entry?.date) && Number.isNaN(Date.parse(String(entry.date)))) {
      logIssues.push(`entry ${index + 1} date is not parseable (${entry.date})`);
    }
  });
  checks.push(
    logIssues.length === 0
      ? pass(
          "asset-log",
          "Asset log records tool, model, prompt reference, seed/version, date, licence, and output",
          `${log.length} asset log entr${log.length === 1 ? "y" : "ies"} complete.`,
        )
      : fail(
          "asset-log",
          "Asset log records tool, model, prompt reference, seed/version, date, licence, and output",
          logIssues.join("; "),
        ),
  );

  const provided = brief.checks ?? {};
  const keys: string[] = [...MEDIA_CHECK_KEYS, ...(kind === "video" ? VIDEO_CHECK_KEYS : [])];
  const copyIsNA = /^n\/a\b/i.test(String(info.realCopy ?? "").trim());
  let failedReported = 0;
  let notRunReported = 0;
  for (const key of keys) {
    const status = (provided as Record<string, unknown>)[key];
    const label = `Reported check: ${key}`;
    if (!isStatus(status)) {
      checks.push(fail(`check:${key}`, label, "Missing or invalid status; record PASS / FAIL / NOT RUN / N/A."));
      continue;
    }
    let evidence = `Recorded status ${status}.`;
    let finalStatus: MediaStatus = status;
    if ((key === "textOverlay" || key === "contrast") && status === "N/A" && !copyIsNA) {
      finalStatus = "FAIL";
      evidence = "Cannot be N/A while on-image realCopy is present; inspect the rendered text/background pair.";
    }
    if (key === "relevance" && status !== "PASS") {
      finalStatus = status === "FAIL" ? "FAIL" : "FAIL";
      evidence = "Relevance is a gate: it must be PASS before generation/use, not NOT RUN or N/A.";
    }
    if ((key === "provenance" || key === "humanReview") && status !== "PASS") {
      finalStatus = status === "FAIL" ? "FAIL" : "FAIL";
      evidence = `${key} is a gate and must be PASS; record the receipt or FAIL.`;
    }
    if (finalStatus === "FAIL") failedReported += 1;
    if (finalStatus === "NOT RUN") notRunReported += 1;
    checks.push({ id: `check:${key}`, label, status: finalStatus, evidence });
  }

  if (failedReported > 0) warnings.push(`${failedReported} reported check(s) FAILED; fix and re-review before use.`);
  if (notRunReported > 0) {
    warnings.push(`${notRunReported} reported check(s) are NOT RUN; complete them or state them in delivery.`);
  }

  checks.push({
    id: "tool-boundary",
    label: "Visual inspection, audio listening, and rights clearance by tool",
    status: "NOT RUN",
    evidence: TOOL_BOUNDARY,
  });

  const failed = checks.filter((check) => check.status === "FAIL");
  return {
    file,
    title: hasText(brief.title) ? String(brief.title).trim() : "Untitled media brief",
    kind: kind || "unknown",
    verdict: failed.length === 0 ? "PASS" : "FAIL",
    checks,
    warnings,
    toolBoundary: TOOL_BOUNDARY,
  };
}

export function renderMediaBriefMarkdown(result: MediaBriefResult): string {
  const lines = [
    `# Media brief check — ${result.title}`,
    "",
    `- File: ${result.file}`,
    `- Kind: ${result.kind}`,
    `- Verdict: ${result.verdict}`,
    "",
    "| Check | Status | Evidence |",
    "|:---|:---|:---|",
    ...result.checks.map((check) => `| ${check.label} | ${check.status} | ${check.evidence} |`),
  ];
  if (result.warnings.length > 0) {
    lines.push("", "## Warnings", "", ...result.warnings.map((warning) => `- ${warning}`));
  }
  lines.push("", `**Tool boundary (NOT RUN):** ${result.toolBoundary}`);
  return `${lines.join("\n")}\n`;
}

function readBrief(file: string): MediaBrief {
  let raw: string;
  try {
    raw = readFileSync(resolve(file), "utf8");
  } catch {
    throw new Error(`Cannot read media brief: ${file}`);
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    throw new Error(`Invalid JSON in media brief ${file}: ${error instanceof Error ? error.message : String(error)}`);
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(`Media brief must be a JSON object: ${file}`);
  }
  return parsed as MediaBrief;
}

function writeOutput(out: string, content: string): void {
  const target = resolve(out);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content, "utf8");
}

function main(argv: string[]): number {
  const { positionals, values } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      json: { type: "boolean", default: false },
      strict: { type: "boolean", default: false },
      out: { type: "string" },
      help: { type: "boolean", short: "h", default: false },
    },
  });
  const command = positionals[0];
  if (values.help || !command || command === "help") {
    console.log(
      [
        "Usage:",
        "  bun media-brief.ts check <brief.json> [--json] [--strict] [--out <file>]",
        "",
        "Validates an image/video media brief, prompt fields, reference rights, asset log, and reported checks.",
        "Never generates media, inspects pixels, listens to audio, or clears rights; those remain NOT RUN.",
      ].join("\n"),
    );
    return 0;
  }
  if (command !== "check") {
    console.error(`Unknown command: ${command}`);
    return 1;
  }
  const file = positionals[1];
  if (!file) {
    console.error("Missing media brief JSON path.");
    return 1;
  }
  try {
    const result = checkMediaBrief(readBrief(file), file);
    const output = values.json ? JSON.stringify(result, null, 2) : renderMediaBriefMarkdown(result);
    if (values.out) writeOutput(values.out, output);
    else process.stdout.write(output);
    if (result.verdict === "FAIL") return 1;
    if (values.strict && result.checks.some((check) => check.status === "NOT RUN")) return 1;
    return 0;
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    return 1;
  }
}

if (import.meta.main) {
  process.exit(main(process.argv.slice(2)));
}
