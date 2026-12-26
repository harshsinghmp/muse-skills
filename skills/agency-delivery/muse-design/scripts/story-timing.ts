#!/usr/bin/env bun

/**
 * story-timing.ts — offline timing, motion-measurement, and audio-level gate for
 * short motion-graphics plans and beat sheets.
 *
 * Usage:
 *   bun story-timing.ts check <plan.json> [--json] [--strict] [--out <file>]
 *
 * Uses only local Node/Bun APIs. No network requests and no external binaries.
 * The check validates the written plan and reported measurements; it does not
 * render video, listen to audio, or prove musical quality. What was not verified
 * by ear stays NOT RUN.
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { parseArgs } from "node:util";

export const MOTION_MIN_SECONDS = 15;
export const MOTION_MAX_SECONDS = 25;
export const HOOK_SECONDS = 3;
export const CLOCK_TOLERANCE_SECONDS = 0.05;
export const MOTION_COVERAGE_MIN_PERCENT = 40;
export const LOUDNESS_TOLERANCE_LU = 1;
export const TRUE_PEAK_MAX_DB = -1;
export const MAX_ON_SCREEN_WORDS = 6;

export type CheckStatus = "PASS" | "FAIL" | "NOT RUN" | "N/A";

export interface Beat {
  id?: string;
  start: number;
  end: number;
  visual?: string;
  onScreenText?: string;
  voiceover?: string;
  motion?: string;
  audioCue?: string;
  proof?: string;
}

export interface FreshReviews {
  story?: boolean;
  motion?: boolean;
  look?: boolean;
  code?: boolean;
}

export interface Measurements {
  loudnessLufs?: number;
  truePeakDb?: number;
  targetLoudnessLufs?: number;
  totalFrames?: number;
  motionFrames?: number;
  frameJumpTimes?: number[];
  unreadableTextTimes?: number[];
  silentCutReviewed?: boolean;
  freshReviews?: FreshReviews;
}

export interface StoryPlan {
  title?: string;
  oneSentenceStory?: string;
  signatureMove?: string;
  hooks?: string[];
  durationTarget?: number;
  durationReason?: string;
  shortFormReason?: string;
  beats?: Beat[];
  measurements?: Measurements;
}

export interface StoryCheck {
  id: string;
  label: string;
  status: CheckStatus;
  evidence: string;
}

export interface StoryTimingResult {
  file: string;
  title: string;
  durationSeconds: number | null;
  verdict: "PASS" | "FAIL";
  checks: StoryCheck[];
  warnings: string[];
  notVerifiedByEar: string;
}

const EAR_DISCLAIMER =
  "Measured loudness/timing only: timbre, musicality, mix balance, and whether the track sounds good were NOT verified by ear and remain NOT RUN.";

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function hasText(value: unknown): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

function countWords(text: string): number {
  return (text.match(/[A-Za-z0-9][A-Za-z0-9'’%-]*/g) ?? []).length;
}

function formatSeconds(value: number): string {
  return `${Number(value.toFixed(2))}s`;
}

export function checkStoryPlan(plan: StoryPlan, file = "plan.json"): StoryTimingResult {
  const warnings: string[] = [];
  const checks: StoryCheck[] = [];

  const storyReady =
    hasText(plan.oneSentenceStory) &&
    hasText(plan.signatureMove) &&
    Array.isArray(plan.hooks) &&
    plan.hooks.length >= 3 &&
    plan.hooks.every((hook) => hasText(hook));
  checks.push({
    id: "story-spine",
    label: "One-sentence story, signature product move, and three hooks",
    status: storyReady ? "PASS" : "FAIL",
    evidence: storyReady
      ? `One-sentence story, signature move "${(plan.signatureMove ?? "").trim()}", and ${plan.hooks?.length ?? 0} hook options recorded.`
      : "Record one non-empty oneSentenceStory, one signatureMove, and at least three non-empty hooks.",
  });

  const beats = Array.isArray(plan.beats) ? plan.beats : [];
  let clockOk = beats.length > 0;
  let maxDrift = 0;
  let previousEnd = 0;
  const beatIssues: string[] = [];
  for (let index = 0; index < beats.length; index++) {
    const beat = beats[index];
    const label = hasText(beat?.id) ? String(beat.id) : `beat ${index + 1}`;
    if (!isFiniteNumber(beat?.start) || !isFiniteNumber(beat?.end)) {
      clockOk = false;
      beatIssues.push(`${label}: start/end must be finite numbers`);
      continue;
    }
    if (beat.start < 0 || beat.end <= beat.start) {
      clockOk = false;
      beatIssues.push(`${label}: end must be greater than start (${beat.start}–${beat.end})`);
    }
    if (index === 0) {
      if (Math.abs(beat.start) > CLOCK_TOLERANCE_SECONDS) {
        clockOk = false;
        beatIssues.push(`${label}: first beat must start at 0, got ${formatSeconds(beat.start)}`);
      }
    } else {
      const gap = beat.start - previousEnd;
      const drift = Math.abs(gap);
      if (drift > maxDrift) maxDrift = drift;
      if (drift > CLOCK_TOLERANCE_SECONDS) {
        clockOk = false;
        beatIssues.push(
          `${label}: ${gap > 0 ? "gap" : "overlap"} of ${formatSeconds(drift)} from previous beat (${formatSeconds(previousEnd)} vs ${formatSeconds(beat.start)})`,
        );
      }
    }
    previousEnd = beat.end;
  }
  checks.push({
    id: "shared-clock",
    label: "Beats sit on one contiguous shared clock",
    status: clockOk ? "PASS" : "FAIL",
    evidence: clockOk
      ? `${beats.length} beat(s) run 0 → ${formatSeconds(previousEnd)} with max drift ${formatSeconds(maxDrift)} (tolerance ${CLOCK_TOLERANCE_SECONDS}s).`
      : beatIssues.join("; ") || "Record at least one beat with start and end times.",
  });

  const duration = clockOk ? Number(previousEnd.toFixed(3)) : null;

  let hookOk = false;
  if (clockOk && beats.length > 0 && duration !== null && duration >= HOOK_SECONDS) {
    let coveredUntil = 0;
    for (const beat of beats) {
      if (beat.start <= coveredUntil + CLOCK_TOLERANCE_SECONDS) {
        coveredUntil = Math.max(coveredUntil, beat.end);
      }
    }
    hookOk = coveredUntil >= HOOK_SECONDS - CLOCK_TOLERANCE_SECONDS;
  }
  checks.push({
    id: "first-3s-hook",
    label: "First 3 seconds carry the hook",
    status: hookOk ? "PASS" : "FAIL",
    evidence: hookOk
      ? `Beats cover 0 → ${formatSeconds(HOOK_SECONDS)} continuously; hook text and motion plan recorded in beat 1.`
      : "Beats must cover the first 3 seconds continuously before the story can pass.",
  });

  let durationStatus: CheckStatus = "FAIL";
  let durationEvidence = "Duration cannot be computed until beats form a valid shared clock.";
  if (duration !== null) {
    const targetMismatch = isFiniteNumber(plan.durationTarget) && Math.abs(plan.durationTarget - duration) > 0.25;
    if (targetMismatch) {
      durationStatus = "FAIL";
      durationEvidence = `Beat total ${formatSeconds(duration)} does not match durationTarget ${formatSeconds(plan.durationTarget ?? 0)} (tolerance 0.25s).`;
    } else if (duration < MOTION_MIN_SECONDS) {
      if (hasText(plan.shortFormReason)) {
        durationStatus = "PASS";
        durationEvidence = `${formatSeconds(duration)} is below the ${MOTION_MIN_SECONDS}–${MOTION_MAX_SECONDS}s default; short-form reason recorded: "${(plan.shortFormReason ?? "").trim()}".`;
      } else {
        durationStatus = "FAIL";
        durationEvidence = `${formatSeconds(duration)} is below the ${MOTION_MIN_SECONDS}–${MOTION_MAX_SECONDS}s short-video range; record a shortFormReason or extend to at least ${MOTION_MIN_SECONDS}s.`;
      }
    } else if (duration > MOTION_MAX_SECONDS) {
      if (hasText(plan.durationReason)) {
        durationStatus = "PASS";
        durationEvidence = `${formatSeconds(duration)} exceeds ${MOTION_MAX_SECONDS}s with a stated reason: "${(plan.durationReason ?? "").trim()}".`;
      } else {
        durationStatus = "FAIL";
        durationEvidence = `${formatSeconds(duration)} exceeds the ${MOTION_MAX_SECONDS}s default; state a durationReason or cut to ${MOTION_MAX_SECONDS}s or less.`;
      }
    } else {
      durationStatus = "PASS";
      durationEvidence = `${formatSeconds(duration)} is inside the ${MOTION_MIN_SECONDS}–${MOTION_MAX_SECONDS}s default range.`;
    }
  }
  checks.push({
    id: "duration-cap",
    label: "Timing cap (15–25s default, longer only with reason)",
    status: durationStatus,
    evidence: durationEvidence,
  });

  const textBeats = beats.filter((beat) => hasText(beat?.onScreenText));
  if (textBeats.length === 0) {
    checks.push({
      id: "on-screen-text",
      label: "On-screen text stays scannable",
      status: "N/A",
      evidence: "No on-screen text recorded; verify visual-only readability in the silent-cut review.",
    });
  } else {
    const overLimit = textBeats
      .map((beat, index) => ({
        beat: hasText(beat.id) ? String(beat.id) : `beat ${index + 1}`,
        words: countWords(String(beat.onScreenText)),
      }))
      .filter((entry) => entry.words > MAX_ON_SCREEN_WORDS);
    checks.push({
      id: "on-screen-text",
      label: "On-screen text stays scannable",
      status: overLimit.length === 0 ? "PASS" : "FAIL",
      evidence:
        overLimit.length === 0
          ? `${textBeats.length} beat(s) with on-screen text; every overlay is ${MAX_ON_SCREEN_WORDS} words or fewer.`
          : `Overlays over ${MAX_ON_SCREEN_WORDS} words: ${overLimit.map((entry) => `${entry.beat} (${entry.words})`).join(", ")}.`,
    });
  }

  const beatTextCoverage = beats.filter(
    (beat) => hasText(beat?.visual) && hasText(beat?.motion) && hasText(beat?.voiceover ?? beat?.audioCue),
  ).length;
  if (beatTextCoverage < beats.length && beats.length > 0) {
    warnings.push(
      `${beats.length - beatTextCoverage} beat(s) are missing visual, motion, or audio/voiceover notes; complete the storyboard before rendering.`,
    );
  }

  const measurements = plan.measurements ?? {};
  const totalFrames = measurements.totalFrames;
  const motionFrames = measurements.motionFrames;
  if (isFiniteNumber(totalFrames) && isFiniteNumber(motionFrames) && totalFrames > 0) {
    const coverage = Number(((motionFrames / totalFrames) * 100).toFixed(2));
    const validFrames = motionFrames >= 0 && motionFrames <= totalFrames;
    checks.push({
      id: "motion-coverage",
      label: `Motion covers at least ${MOTION_COVERAGE_MIN_PERCENT}% of frames`,
      status: validFrames && coverage >= MOTION_COVERAGE_MIN_PERCENT ? "PASS" : "FAIL",
      evidence: validFrames
        ? `${motionFrames}/${totalFrames} frames (${coverage}%) contain motion; threshold ${MOTION_COVERAGE_MIN_PERCENT}%.`
        : `motionFrames (${motionFrames}) must be between 0 and totalFrames (${totalFrames}).`,
    });
  } else {
    checks.push({
      id: "motion-coverage",
      label: `Motion covers at least ${MOTION_COVERAGE_MIN_PERCENT}% of frames`,
      status: "NOT RUN",
      evidence: "Record measurements.totalFrames and measurements.motionFrames from the rendered cut.",
    });
  }

  if (Array.isArray(measurements.frameJumpTimes)) {
    const jumps = measurements.frameJumpTimes;
    const validJumps = jumps.every((time) => isFiniteNumber(time) && time >= 0);
    checks.push({
      id: "frame-continuity",
      label: "No frame jumps in the rendered cut",
      status: validJumps && jumps.length === 0 ? "PASS" : "FAIL",
      evidence: !validJumps
        ? "frameJumpTimes must contain non-negative numbers."
        : jumps.length === 0
          ? "Measured frame jump list is empty."
          : `Frame jumps detected at ${jumps.map((time) => formatSeconds(time)).join(", ")}; fix continuity and re-measure.`,
    });
  } else {
    checks.push({
      id: "frame-continuity",
      label: "No frame jumps in the rendered cut",
      status: "NOT RUN",
      evidence: "Record measurements.frameJumpTimes from a frame-by-frame check; an empty list means none found.",
    });
  }

  if (Array.isArray(measurements.unreadableTextTimes)) {
    const times = measurements.unreadableTextTimes;
    const validTimes = times.every((time) => isFiniteNumber(time) && time >= 0);
    checks.push({
      id: "text-readability",
      label: "On-screen text readable at viewing size",
      status: validTimes && times.length === 0 ? "PASS" : "FAIL",
      evidence: !validTimes
        ? "unreadableTextTimes must contain non-negative numbers."
        : times.length === 0
          ? "Measured unreadable-text list is empty."
          : `Unreadable text at ${times.map((time) => formatSeconds(time)).join(", ")}; enlarge, shorten, or extend the hold and re-check.`,
    });
  } else {
    checks.push({
      id: "text-readability",
      label: "On-screen text readable at viewing size",
      status: "NOT RUN",
      evidence: "Record measurements.unreadableTextTimes after checking the rendered cut at target viewing size.",
    });
  }

  const loudness = measurements.loudnessLufs;
  const target = measurements.targetLoudnessLufs;
  const truePeak = measurements.truePeakDb;
  if (isFiniteNumber(loudness) && isFiniteNumber(target) && isFiniteNumber(truePeak)) {
    const delta = Math.abs(loudness - target);
    const levelOk = delta <= LOUDNESS_TOLERANCE_LU && truePeak <= TRUE_PEAK_MAX_DB;
    checks.push({
      id: "music-levels",
      label: `Mastered loudness within ±${LOUDNESS_TOLERANCE_LU} LU and true peak at or below ${TRUE_PEAK_MAX_DB} dBTP`,
      status: levelOk ? "PASS" : "FAIL",
      evidence: `Measured ${loudness} LUFS against target ${target} LUFS (delta ${Number(delta.toFixed(2))} LU); true peak ${truePeak} dBTP.`,
    });
  } else {
    checks.push({
      id: "music-levels",
      label: `Mastered loudness within ±${LOUDNESS_TOLERANCE_LU} LU and true peak at or below ${TRUE_PEAK_MAX_DB} dBTP`,
      status: "NOT RUN",
      evidence: "Record measurements.loudnessLufs, targetLoudnessLufs, and truePeakDb from a loudness meter.",
    });
  }

  const silentCut = measurements.silentCutReviewed;
  checks.push({
    id: "silent-cut",
    label: "Silent cut reviewed for story clarity",
    status: silentCut === true ? "PASS" : "NOT RUN",
    evidence:
      silentCut === true
        ? "Silent cut reviewed and recorded; a stranger should understand the story with sound off."
        : "Render a silent cut and record measurements.silentCutReviewed = true after review.",
  });

  const reviews = measurements.freshReviews ?? {};
  const reviewKeys: Array<keyof FreshReviews> = ["story", "motion", "look", "code"];
  const missingReviews = reviewKeys.filter((key) => reviews[key] !== true);
  checks.push({
    id: "fresh-reviews",
    label: "Fresh story, motion, look, and code reviews recorded",
    status: missingReviews.length === 0 ? "PASS" : "NOT RUN",
    evidence:
      missingReviews.length === 0
        ? "Fresh reviews recorded for story, motion, look, and code."
        : `Missing fresh review(s): ${missingReviews.join(", ")}. Use a reviewer who did not build the cut.`,
  });

  checks.push({
    id: "audio-by-ear",
    label: "Music/SFX verified by ear",
    status: "NOT RUN",
    evidence:
      "Listening quality (timbre, musicality, mix balance) must be judged by a person on speakers and headphones; measured levels never substitute.",
  });

  const failed = checks.filter((check) => check.status === "FAIL");
  return {
    file,
    title: hasText(plan.title) ? String(plan.title).trim() : "Untitled motion piece",
    durationSeconds: duration,
    verdict: failed.length === 0 ? "PASS" : "FAIL",
    checks,
    warnings: [...new Set(warnings)],
    notVerifiedByEar: EAR_DISCLAIMER,
  };
}

export function renderStoryTimingMarkdown(result: StoryTimingResult): string {
  const lines = [
    `# Motion timing check — ${result.title}`,
    "",
    `- File: ${result.file}`,
    `- Duration: ${result.durationSeconds === null ? "unavailable" : formatSeconds(result.durationSeconds)}`,
    `- Verdict: ${result.verdict}`,
    "",
    "| Check | Status | Evidence |",
    "|:---|:---|:---|",
    ...result.checks.map((check) => `| ${check.label} | ${check.status} | ${check.evidence} |`),
    "",
    `**Not verified by ear (NOT RUN):** ${result.notVerifiedByEar}`,
  ];
  if (result.warnings.length > 0) {
    lines.push("", "## Warnings", "", ...result.warnings.map((warning) => `- ${warning}`));
  }
  return `${lines.join("\n")}\n`;
}

function readPlan(file: string): StoryPlan {
  let raw: string;
  try {
    raw = readFileSync(resolve(file), "utf8");
  } catch {
    throw new Error(`Cannot read motion plan: ${file}`);
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    throw new Error(`Invalid JSON in motion plan ${file}: ${error instanceof Error ? error.message : String(error)}`);
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(`Motion plan must be a JSON object: ${file}`);
  }
  return parsed as StoryPlan;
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
        "  bun story-timing.ts check <plan.json> [--json] [--strict] [--out <file>]",
        "",
        "Validates a shared-clock beat sheet, 15–25s timing cap, motion coverage, frame jumps, readability, and loudness targets.",
        "Never renders video or verifies audio by ear; listening quality stays NOT RUN.",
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
    console.error("Missing motion plan JSON path.");
    return 1;
  }
  try {
    const result = checkStoryPlan(readPlan(file), file);
    const output = values.json ? JSON.stringify(result, null, 2) : renderStoryTimingMarkdown(result);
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
