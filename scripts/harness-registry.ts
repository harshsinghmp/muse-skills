#!/usr/bin/env bun
/**
 * harness-registry — the single source of truth for where muse-skills installs.
 *
 * `harness.json` is read by the exporter, the install matrix, `muse doctor`,
 * and the README generator (via `sync-harness-docs.ts`). Keeping the map in one
 * place is what stops a retired harness (Gemini CLI, Codex prompts) from being
 * advertised, tested, and written long after the vendor removed the surface.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const REGISTRY_PATH = path.join(REPO_ROOT, "harness.json");

/** active: vendor reads our files today. legacy: retired upstream, kept for migration. skills-only: no command files, reads SKILL.md. */
export type HarnessStatus = "active" | "legacy" | "skills-only";

export type HarnessFormat = "markdown" | "toml" | "copilot" | "continue" | "workflow";

export interface HarnessCommands {
  format: HarnessFormat;
  extension: string;
  global?: string;
  project?: string;
}

export interface Harness {
  id: string;
  label: string;
  status: HarnessStatus;
  invocation: string;
  commands: HarnessCommands | null;
  skills: string[];
  docs: string;
  note?: string;
  /** Paths we used to write that the vendor no longer reads. */
  retiredPaths?: string[];
  /** Literal strings the docs page must still contain for the surface to exist. */
  docsSignals?: string[];
  /** ISO date of the last human verdict on this harness's status. */
  reviewedAt?: string;
}

export interface HarnessRegistry {
  version: number;
  updated: string;
  skillRoots: { canonical: string; project: string; mirrors: string[]; note?: string };
  harnesses: Harness[];
}

const FORMAT_EXTENSIONS: Record<HarnessFormat, string> = {
  markdown: ".md",
  toml: ".toml",
  copilot: ".prompt.md",
  continue: ".prompt",
  workflow: ".md",
};

/**
 * Vendor-owned documentation hosts per harness. A harness's `docs` URL must stay
 * on one of these hosts: third-party blogs and SEO guides are not authoritative
 * sources even when they rank first or an old official URL redirects to them.
 * Updating a docs host is a deliberate code change here, reviewed with the URL.
 */
export const OFFICIAL_DOCS_HOSTS: Record<string, readonly string[]> = {
  opencode: ["opencode.ai"],
  "claude-code": ["code.claude.com", "docs.anthropic.com"],
  codex: ["learn.chatgpt.com", "developers.openai.com"],
  cursor: ["docs.grok.com", "cursor.com"],
  roo: ["roocodeinc.github.io", "docs.roocode.com"],
  qwen: ["qwenlm.github.io"],
  kilo: ["kilo.ai"],
  factory: ["docs.factory.com", "factory.ai"],
  copilot: ["docs.github.com", "github.com"],
  continue: ["docs.continue.dev", "continue.dev"],
  windsurf: ["docs.devin.ai", "docs.windsurf.com"],
  gemini: ["developers.googleblog.com", "blog.google"],
  antigravity: ["antigravity.google"],
  amp: ["ampcode.com"],
  hermes: ["hermesagent.com", "hermes-agent.nousresearch.com"],
  openclaw: ["docs.openclaw.ai", "openclaw.ai"],
};

/** True when `docs` is an https URL on an allowlisted vendor-owned host for this harness. */
export function isOfficialDocsUrl(harnessId: string, docs: string): boolean {
  let url: URL;
  try {
    url = new URL(docs);
  } catch {
    return false;
  }
  if (url.protocol !== "https:") return false;
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  return (OFFICIAL_DOCS_HOSTS[harnessId] ?? []).includes(host);
}

export function loadHarnessRegistry(file = REGISTRY_PATH): HarnessRegistry {
  return JSON.parse(fs.readFileSync(file, "utf8")) as HarnessRegistry;
}

export function validateHarnessRegistry(registry: HarnessRegistry): string[] {
  const problems: string[] = [];
  if (!Number.isInteger(registry.version) || registry.version < 1) problems.push("version must be a positive integer");
  const ids = new Set<string>();
  for (const harness of registry.harnesses ?? []) {
    if (!/^[a-z0-9-]+$/.test(harness.id ?? "")) problems.push(`harness id "${harness.id}" must be kebab-case`);
    if (ids.has(harness.id)) problems.push(`duplicate harness id "${harness.id}"`);
    ids.add(harness.id);
    if (!["active", "legacy", "skills-only"].includes(harness.status)) {
      problems.push(`${harness.id}: status must be active, legacy, or skills-only`);
    }
    if (!harness.docs?.startsWith("https://")) {
      problems.push(`${harness.id}: docs must be an https URL`);
    } else if (!isOfficialDocsUrl(harness.id, harness.docs)) {
      let host = "invalid URL";
      try {
        host = new URL(harness.docs).hostname;
      } catch {
        // keep the generic label
      }
      const allowed = OFFICIAL_DOCS_HOSTS[harness.id];
      problems.push(
        allowed
          ? `${harness.id}: docs host "${host}" is not an official vendor domain (allowed: ${allowed.join(", ")})`
          : `${harness.id}: no official docs host allowlist entry exists for this harness`,
      );
    }
    if (harness.reviewedAt && !/^\d{4}-\d{2}-\d{2}$/.test(harness.reviewedAt)) {
      problems.push(`${harness.id}: reviewedAt must be YYYY-MM-DD`);
    }
    if (harness.reviewedAt && (harness.note ?? "").length < 20) {
      problems.push(`${harness.id}: a reviewed harness must record the verdict in note`);
    }
    if (harness.skills.length === 0) problems.push(`${harness.id}: must declare at least one skill root`);
    if (harness.status === "skills-only" && harness.commands !== null) {
      problems.push(`${harness.id}: skills-only harnesses must not declare command destinations`);
    }
    if (harness.status !== "skills-only") {
      if (!harness.commands) {
        problems.push(`${harness.id}: ${harness.status} harnesses must declare command destinations`);
        continue;
      }
      const expected = FORMAT_EXTENSIONS[harness.commands.format];
      if (!expected) problems.push(`${harness.id}: unknown format "${harness.commands.format}"`);
      else if (harness.commands.extension !== expected) {
        problems.push(`${harness.id}: format "${harness.commands.format}" requires extension "${expected}"`);
      }
      if (!harness.commands.global && !harness.commands.project) {
        problems.push(`${harness.id}: needs at least one of commands.global / commands.project`);
      }
    }
  }
  if (registry.harnesses.some((harness) => harness.id === "gemini") === false) {
    // Not required, but the legacy path is documented; keep the registry honest.
    problems.push("gemini (legacy) entry is missing — remove this check if support was dropped");
  }
  return problems;
}

export interface PathContext {
  home: string;
  workspace: string;
}

/** Install target. `all` keeps the historical setup behaviour (both roots). */
export type InstallScope = "all" | "global" | "project";

/** Expands `~` and the `<project>` placeholder used in harness.json. */
export function expandHarnessPath(template: string, context: PathContext): string {
  const expanded = template.replace(/^~/, context.home).replace(/^<project>/, context.workspace);
  return path.isAbsolute(expanded) ? expanded : path.join(context.workspace, expanded);
}

export interface CommandDestination {
  harness: Harness;
  scope: "global" | "project";
  format: HarnessFormat;
  extension: string;
  /** Directory the command files are written to. */
  dir: string;
  /** Directory that must already exist for this harness to be considered installed. */
  gate: string;
}

/**
 * Every command destination the exporter, matrix, and doctor must agree on.
 * Passing a scope keeps global installs out of the user's project and project
 * installs out of the user's home — the root cause of exports that landed in
 * an ephemeral clone.
 */
export function commandDestinations(
  registry: HarnessRegistry,
  context: PathContext,
  scope: InstallScope = "all",
): CommandDestination[] {
  const destinations: CommandDestination[] = [];
  for (const harness of registry.harnesses) {
    const commands = harness.commands;
    if (!commands) continue;
    for (const destinationScope of ["global", "project"] as const) {
      if (scope !== "all" && scope !== destinationScope) continue;
      const template = destinationScope === "global" ? commands.global : commands.project;
      if (!template) continue;
      const dir = expandHarnessPath(template, context);
      destinations.push({
        harness,
        scope: destinationScope,
        format: commands.format,
        extension: commands.extension,
        dir,
        // The harness's own directory is the gate: `~/.claude/commands` is
        // gated on `~/.claude`, `.qwen/commands` on `.qwen`.
        gate: path.dirname(dir),
      });
    }
  }
  return destinations;
}

/** Harnesses we expect to be advertised as live (README, doctor). */
export function harnessesByStatus(registry: HarnessRegistry, status: HarnessStatus): Harness[] {
  return registry.harnesses.filter((harness) => harness.status === status);
}
