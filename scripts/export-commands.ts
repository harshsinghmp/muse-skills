#!/usr/bin/env bun
/**
 * export-commands.ts — Universal Multi-Harness Command Exporter & Onboarding Engine
 *
 * Scans all 46 canonical Muse skills from skills.json and exports first-class
 * native slash commands into the harnesses this engine actually implements —
 * OpenCode, Gemini/Antigravity, Windsurf and Cursor (every destination is
 * existence-gated). The surface is three layers: one command per skill, one
 * generated `<skill>-<mode>` command per references/<mode>.md (unique by
 * default, so no mode — including every skill's `audit` mode — is shadowed by
 * another skill's), and 10 curated flat aliases on top.
 *
 * Usage:
 *   bun scripts/export-commands.ts --setup           # Auto-detect harnesses, install skills & export commands
 *   bun scripts/export-commands.ts --skills-only     # Install skills only
 *   bun scripts/export-commands.ts --commands-only   # Export slash commands only
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  commandDestinations,
  expandHarnessPath,
  type HarnessFormat,
  type InstallScope,
  loadHarnessRegistry,
} from "./harness-registry";
import { isNonRoutedSupportReference } from "./support-references";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function isEntryPoint(): boolean {
  if (typeof import.meta.main === "boolean") return import.meta.main;
  const entry = process.argv[1];
  if (!entry) return false;
  try {
    return path.resolve(entry) === fileURLToPath(import.meta.url);
  } catch {
    return false;
  }
}
const SKILLS_JSON_PATH = path.join(REPO_ROOT, "skills.json");
const MIGRATION_MANIFEST_PATH = path.join(REPO_ROOT, "skills-migration.json");

interface SkillItem {
  name: string;
  description: string;
  path: string;
  version: string;
  category: string;
  priority: number;
  aliases?: string[];
  /** Curated council lead (Sol / Jasper / Crew / Nexus, or a pair). */
  councilLead?: string;
  /** Mode used when routing cannot infer one. */
  defaultMode?: string;
}

interface SkillsRegistry {
  skills: SkillItem[];
}

// ─── Council Lead Assignment Mapping ──────────────────────────────────────────
/** Presentation-only annotations for a canonical lead from skills.json. */
const LEAD_ROLES: Record<string, string> = {
  Sol: "Sol (Product Architect & Full-Stack Automator)",
  Jasper: "Jasper (Creative Technologist & Growth Mastermind)",
  Crew: "Crew (Operations Lead & Client Delivery Specialist)",
  Nexus: "Nexus (Technical Director & Review Head)",
  "Sol & Jasper": "Sol & Jasper (Architecture & Growth)",
  "Jasper & Crew": "Jasper & Crew (Creative & Operations)",
  "Crew & Jasper": "Crew & Jasper (Operations & Creative)",
  "Sol & Crew": "Sol & Crew (Architecture & Operations)",
  "Nexus & Sol": "Nexus & Sol (Governance & Architecture)",
  "Sol & Nexus": "Sol & Nexus (Architecture & Governance)",
  "Crew & Nexus": "Crew & Nexus (Operations & Governance)",
};

/** Rendered lead for a skill: annotation when known, canonical value otherwise. */
function renderLead(skill: SkillItem): string {
  const lead = skill.councilLead ?? "Nexus";
  return LEAD_ROLES[lead] ?? `${lead} (Technical Director)`;
}

// ─── High-Leverage Sub-Mode Aliases ──────────────────────────────────────────
export const SUBMODE_ALIASES: Array<{ command: string; skill: string; mode: string; desc: string }> = [
  {
    command: "carousel",
    skill: "muse-smm",
    mode: "carousel",
    desc: "Autonomous 6-slide viral TikTok/Instagram carousel generator",
  },
  {
    command: "funnel",
    skill: "muse-webdev",
    mode: "funnel",
    desc: "High-converting sales funnel and checkout engineering",
  },
  {
    command: "obsidian",
    skill: "muse-ops",
    mode: "obsidian",
    desc: "Obsidian PKM vault notes, OFM syntax, and JSON Canvas builder",
  },
  {
    command: "wrangler",
    skill: "muse-devops",
    mode: "cloudflare",
    desc: "Cloudflare Workers, Pages, and declarative wrangler.jsonc bindings",
  },
  {
    command: "pr",
    skill: "muse-growth",
    mode: "pr",
    desc: "Media outreach, press release distribution, and crisis communications",
  },
  {
    command: "aso",
    skill: "muse-mobile",
    mode: "aso",
    desc: "App Store Optimization, keyword clustering, and screenshot conversion",
  },
  {
    command: "delight",
    skill: "muse-animate",
    mode: "delight",
    desc: "Micro-delight physics, canvas confetti, and Easter eggs",
  },
  {
    command: "podcast",
    skill: "muse-content",
    mode: "podcast",
    desc: "Broadcast podcast audio engineering and voice-first scripts",
  },
  {
    command: "aeo",
    skill: "muse-seo",
    mode: "aeo",
    desc: "AI Engine Optimization for Perplexity, ChatGPT, and Gemini Overviews",
  },
  {
    command: "dispatch",
    skill: "muse-secretary",
    mode: "dispatch",
    desc: "Universal Agency Department Directory & Autonomous Dispatcher",
  },
];

// ─── Generated Skill-Mode Command Surface ────────────────────────────────────
export interface SkillModeCommand {
  command: string;
  skill: string;
  mode: string;
  desc: string;
}

/** First markdown heading of a reference file, cleaned into a command description. */
function referenceHeadline(refFile: string): string | null {
  if (!fs.existsSync(refFile)) return null;
  for (const line of fs.readFileSync(refFile, "utf8").split("\n")) {
    const heading = /^#{1,3}\s+(.*)$/.exec(line);
    if (!heading) continue;
    const cleaned = heading[1]
      .replace(/^[^\w]+/, "") // leading emoji/decorations
      .replace(/[*`_]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    return cleaned || null;
  }
  return null;
}

/**
 * Mode-reference naming convention: a routable mode reference is lowercase
 * kebab-case (`<mode>.md`). Uppercase files in references/ (POLICY, SECURITY,
 * CHECKLIST, ...) are governance/support documents, not routable modes — they
 * are deliberately excluded from the command surface, dispatch.md, and mode
 * counts so all three agree on one definition.
 */
export function isModeRefFile(fileName: string, skillName?: string): boolean {
  if (!/^[a-z0-9-]+\.md$/.test(fileName)) return false;
  if (skillName && isNonRoutedSupportReference(skillName, fileName)) return false;
  return true;
}

/**
 * The full generated skill-mode surface: one `<skill>-<mode>` command per
 * routable references/<mode>.md. This is the same source dispatch.md is
 * drift-gated against (getModesForSkill), so the command surface and the
 * routing surface can never disagree. Names are prefixed with the skill so
 * modes that repeat across departments (every skill ships an `audit` mode)
 * stay unique and self-describing instead of shadowing each other.
 */
export function getSkillModeCommands(skills: SkillItem[]): SkillModeCommand[] {
  const reserved = new Set<string>([...skills.map((s) => s.name), ...SUBMODE_ALIASES.map((a) => a.command)]);
  const entries: SkillModeCommand[] = [];
  const seen = new Set<string>();

  for (const skill of skills) {
    const refDir = path.join(resolveSkillSourceDir(skill), "references");
    if (!fs.existsSync(refDir)) continue;
    for (const file of fs
      .readdirSync(refDir)
      .filter((entry) => isModeRefFile(entry, skill.name))
      .sort()) {
      const mode = file.replace(/\.md$/, "");
      const command = `${skill.name}-${mode}`;
      if (seen.has(command)) {
        throw new Error(`getSkillModeCommands: duplicate skill-mode command '${command}'`);
      }
      if (reserved.has(command)) {
        throw new Error(`getSkillModeCommands: '${command}' collides with an existing per-skill or alias command`);
      }
      seen.add(command);
      const desc = referenceHeadline(path.join(refDir, file)) ?? `${skill.name} — ${mode} mode`;
      entries.push({ command, skill: skill.name, mode, desc });
    }
  }

  return entries;
}

/** Command-surface breakdown per harness: per-skill + generated skill-mode + curated aliases. */
export function commandSurfaceCounts(skills: SkillItem[]): {
  perSkill: number;
  skillModes: number;
  aliases: number;
  total: number;
} {
  const skillModes = getSkillModeCommands(skills).length;
  return {
    perSkill: skills.length,
    skillModes,
    aliases: SUBMODE_ALIASES.length,
    total: skills.length + skillModes + SUBMODE_ALIASES.length,
  };
}

/** Write the generated `<skill>-<mode>` layer into a harness destination. */
function writeSkillModeCommands(
  destDir: string,
  skills: SkillItem[],
  generate: (skill: SkillItem, mode: string, desc: string) => string,
  extension = ".md",
): number {
  let count = 0;
  for (const entry of getSkillModeCommands(skills)) {
    const parent = skills.find((s) => s.name === entry.skill);
    if (!parent) continue; // unreachable: entries are derived from `skills`
    fs.writeFileSync(path.join(destDir, `${entry.command}${extension}`), generate(parent, entry.mode, entry.desc));
    count++;
  }
  return count;
}

export function getSkills(): SkillItem[] {
  if (!fs.existsSync(SKILLS_JSON_PATH)) {
    throw new Error(`skills.json not found at ${SKILLS_JSON_PATH}`);
  }
  const registry: SkillsRegistry = JSON.parse(fs.readFileSync(SKILLS_JSON_PATH, "utf8"));
  return registry.skills;
}

/** Markdown body shared by every harness that stores a prompt as markdown. */
export function generateCommandBody(skill: SkillItem, mode?: string, customDesc?: string): string {
  const lead = renderLead(skill);
  const modeText = mode ? ` in \`${mode}\` mode` : "";
  const desc = customDesc || skill.description;
  const refPath = mode ? `references/${mode}.md` : "SKILL.md";

  return `# Autonomous Agency Execution: \`${skill.name}\`${modeText}

${desc}

You are executing the canonical Muse Department **\`${skill.name}\`**${modeText} governed by **${lead}**.

## Mandatory Operating Protocol:
1. **Load Exact Guidance**: Execute \`view_file\` on \`~/.agents/skills/${skill.name}/${refPath}\` immediately before modifying code.
2. **Adopt Council Persona**: Embody ${lead}'s standards, terminology, and engineering discipline.
3. **Execute Incrementally**: Keep diffs minimal, test locally with modern tools (\`rg\`, \`fd\`, \`bun test\`).
4. **Verification Gate**: Deliver work only when verified against the pre-merge contract.
`;
}

function frontmatterDescription(desc: string): string {
  return desc.replace(/"/g, '\\"').replace(/\n/g, " ").slice(0, 200);
}

/** OpenCode, Claude Code, Codex, Cursor and Roo all read markdown commands. */
export function generateMarkdownCommand(skill: SkillItem, mode?: string, customDesc?: string): string {
  const desc = customDesc || skill.description;
  return `---
description: "${frontmatterDescription(desc)}"
argument-hint: "[task or objective]"
---

${generateCommandBody(skill, mode, customDesc)}`;
}

/** Continue prompts carry name/description/invokable frontmatter and a .prompt extension. */
export function generateContinuePrompt(skill: SkillItem, mode?: string, customDesc?: string): string {
  const desc = customDesc || skill.description;
  return `---
name: ${mode ? `${skill.name}-${mode}` : skill.name}
description: "${frontmatterDescription(desc)}"
invokable: true
---

${generateCommandBody(skill, mode, customDesc)}`;
}

/** GitHub Copilot prompt files use the .prompt.md extension. */
export function generateCopilotPrompt(skill: SkillItem, mode?: string, customDesc?: string): string {
  const desc = customDesc || skill.description;
  return `---
description: "${frontmatterDescription(desc)}"
---

${generateCommandBody(skill, mode, customDesc)}`;
}

/**
 * Gemini CLI (and Antigravity) require TOML: only `prompt` (required) and
 * `description` (optional) are read. Markdown placed in .gemini/commands is
 * never discovered, so this is the only valid format for that harness.
 */
export function generateGeminiToml(skill: SkillItem, mode?: string, customDesc?: string): string {
  const desc = customDesc || skill.description;
  const body = generateCommandBody(skill, mode, customDesc).replace(/"""/g, '\\"\\"\\"');
  return `description = "${frontmatterDescription(desc)}"
prompt = """
${body}"""
`;
}

/** Kept for the Windsurf workflow body (its files read as workflows, not commands). */
export function generateWorkflowMarkdown(skill: SkillItem, mode?: string, customDesc?: string): string {
  const lead = renderLead(skill);
  const modeText = mode ? ` - Mode: ${mode}` : "";
  const desc = customDesc || skill.description;

  return `# Workflow: ${skill.name}${modeText}
${desc}

## Steps:
1. Inspect \`~/.agents/skills/${skill.name}/SKILL.md\`${mode ? ` and \`references/${mode}.md\`` : ""}.
2. Adopt persona: ${lead}.
3. Execute user request strictly adhering to the department's verification checklist.
4. Run \`bun test\` and audit changes before concluding.
`;
}

export interface HarnessSurface {
  /** Full suffix for the command file, including the dot (".md", ".toml", ".prompt"). */
  extension: string;
  generate: (skill: SkillItem, mode?: string, customDesc?: string) => string;
}

/** One writer for every harness: 46 skills + 10 aliases + one command per routable mode. */
export function writeHarnessCommands(destDir: string, skills: SkillItem[], surface: HarnessSurface): number {
  fs.mkdirSync(destDir, { recursive: true });
  const { extension, generate } = surface;
  let count = 0;

  for (const skill of skills) {
    fs.writeFileSync(path.join(destDir, `${skill.name}${extension}`), generate(skill));
    count++;
  }

  for (const sub of SUBMODE_ALIASES) {
    const parentSkill = skills.find((s) => s.name === sub.skill);
    if (!parentSkill) continue;
    fs.writeFileSync(path.join(destDir, `${sub.command}${extension}`), generate(parentSkill, sub.mode, sub.desc));
    count++;
  }

  count += writeSkillModeCommands(destDir, skills, (skill, mode, desc) => generate(skill, mode, desc), extension);

  return count;
}

const MARKDOWN_SURFACE: HarnessSurface = { extension: ".md", generate: generateMarkdownCommand };

/** OpenCode: ~/.config/opencode/commands (global) or .opencode/commands (project). */
export function exportOpenCodeCommands(destDir: string, skills: SkillItem[]): number {
  return writeHarnessCommands(destDir, skills, MARKDOWN_SURFACE);
}

/** Claude Code: ~/.claude/commands (user) or .claude/commands (project). */
export function exportClaudeCommands(destDir: string, skills: SkillItem[]): number {
  return writeHarnessCommands(destDir, skills, MARKDOWN_SURFACE);
}

/** Cursor: .cursor/commands (project). */
export function exportCursorCommands(destDir: string, skills: SkillItem[]): number {
  return writeHarnessCommands(destDir, skills, MARKDOWN_SURFACE);
}

/** Roo Code: .roo/commands (project) or ~/.roo/commands (global). */
export function exportRooCommands(destDir: string, skills: SkillItem[]): number {
  return writeHarnessCommands(destDir, skills, MARKDOWN_SURFACE);
}

/**
 * Older versions wrote markdown into .gemini/commands, which Gemini CLI never
 * discovers. Remove only OUR named leftovers — never an unrelated user file.
 */
function pruneSupersededMarkdown(destDir: string, skills: SkillItem[]): number {
  if (!fs.existsSync(destDir)) return 0;
  const known = new Set([
    ...skills.map((skill) => skill.name),
    ...SUBMODE_ALIASES.map((alias) => alias.command),
    ...getSkillModeCommands(skills).map((entry) => entry.command),
  ]);
  let removed = 0;
  for (const file of fs.readdirSync(destDir)) {
    if (!file.endsWith(".md")) continue;
    const command = file.slice(0, -".md".length);
    if (!known.has(command)) continue;
    fs.rmSync(path.join(destDir, file), { force: true });
    removed++;
  }
  return removed;
}

/** Qwen Code: .qwen/commands (markdown with optional frontmatter; TOML is deprecated there). */
export function exportQwenCommands(destDir: string, skills: SkillItem[]): number {
  return writeHarnessCommands(destDir, skills, MARKDOWN_SURFACE);
}

/**
 * Gemini CLI was retired on 2026-06-18 in favour of Antigravity CLI, which
 * reads `.agents/skills` directly. TOML commands remain here because Gemini CLI
 * paid/enterprise users still exist and Antigravity's migration imports them.
 */
/** Gemini CLI (legacy) / Antigravity: .gemini/commands — TOML only. */
export function exportGeminiCommands(destDir: string, skills: SkillItem[]): number {
  const count = writeHarnessCommands(destDir, skills, { extension: ".toml", generate: generateGeminiToml });
  pruneSupersededMarkdown(destDir, skills);
  return count;
}

/** GitHub Copilot: .github/prompts/*.prompt.md (project). */
export function exportCopilotPrompts(destDir: string, skills: SkillItem[]): number {
  return writeHarnessCommands(destDir, skills, { extension: ".prompt.md", generate: generateCopilotPrompt });
}

/** Continue: .continue/prompts (project) or ~/.continue/prompts (global). */
export function exportContinuePrompts(destDir: string, skills: SkillItem[]): number {
  return writeHarnessCommands(destDir, skills, { extension: ".prompt", generate: generateContinuePrompt });
}

/** Windsurf: .windsurf/workflows (project). */
export function exportWindsurfWorkflows(destDir: string, skills: SkillItem[]): number {
  return writeHarnessCommands(destDir, skills, { extension: ".md", generate: generateWorkflowMarkdown });
}

/**
 * Resolve a skill's on-disk source directory from its skills.json `path`
 * (e.g. "skills/core/muse-updatedocs/SKILL.md" → "skills/core/muse-updatedocs").
 * Skills never live at REPO_ROOT/<name>; resolving by bare name installs nothing.
 */
export function resolveSkillSourceDir(skill: SkillItem): string {
  const raw = typeof skill.path === "string" && skill.path.trim() !== "" ? skill.path.trim() : skill.name;
  const resolved = path.resolve(REPO_ROOT, raw);
  const rel = path.relative(REPO_ROOT, resolved);
  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    throw new Error(`Skill path '${raw}' escapes the repository.`);
  }
  return path.basename(resolved) === "SKILL.md" ? path.dirname(resolved) : resolved;
}

export const MUSE_VERSION_MARKER = ".muse-version";

/**
 * Mirror an installed skills tree into another harness's skill root as
 * symlinks, so an update to the canonical root is immediately visible there
 * (Amp and Claude Code both read their own roots; copying would go stale).
 * Falls back to a copy where symlinks are unavailable (e.g. Windows without
 * developer mode).
 */
export function exportSkillMirror(root: string, skills: SkillItem[], sourceRoot: string): number {
  fs.mkdirSync(root, { recursive: true });
  let count = 0;
  for (const skill of skills) {
    const source = path.resolve(sourceRoot, skill.name);
    if (!fs.existsSync(source)) continue;
    const dest = path.join(root, skill.name);
    fs.rmSync(dest, { recursive: true, force: true });
    try {
      fs.symlinkSync(source, dest, "dir");
    } catch {
      fs.cpSync(source, dest, { recursive: true });
    }
    count++;
  }
  return count;
}

export function exportSkills(targetDir: string, skills: SkillItem[]): number {
  fs.mkdirSync(targetDir, { recursive: true });
  let count = 0;
  const missing: string[] = [];

  for (const skill of skills) {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(skill.name)) {
      throw new Error(`Invalid skill name '${skill.name}': refusing to write outside the target directory.`);
    }
    const srcDir = resolveSkillSourceDir(skill);
    const destDir = path.join(targetDir, skill.name);
    if (!fs.existsSync(srcDir) || !fs.statSync(srcDir).isDirectory()) {
      missing.push(`${skill.name} → ${srcDir}`);
      continue;
    }
    const staging = `${destDir}.staging-${process.pid}`;
    fs.rmSync(staging, { recursive: true, force: true });
    fs.cpSync(srcDir, staging, { recursive: true });
    fs.rmSync(destDir, { recursive: true, force: true });
    fs.renameSync(staging, destDir);
    count++;
  }

  // Stamp the installed version so `muse doctor` / `muse update` can tell
  // whether this device is current without guessing from skill versions.
  let version = "unknown";
  try {
    version = (JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "package.json"), "utf8")) as { version: string })
      .version;
  } catch {
    // keep "unknown": doctor reports an unversioned install rather than failing
  }
  fs.writeFileSync(path.join(targetDir, MUSE_VERSION_MARKER), `v${version}\n`, "utf8");

  // Ship the harness map with the install so the portable doctor (which lives
  // inside a skill) can verify destinations without the repository.
  const registrySource = path.join(REPO_ROOT, "harness.json");
  if (fs.existsSync(registrySource)) {
    fs.mkdirSync(path.join(targetDir, ".muse"), { recursive: true });
    fs.copyFileSync(registrySource, path.join(targetDir, ".muse", "harness.json"));
  }

  // Never swallow a missing source: a silent skip is exactly how the exporter
  // ended up shipping commands that pointed at never-installed skills.
  if (missing.length > 0) {
    throw new Error(
      `exportSkills: ${missing.length} skill source directory(ies) missing — refusing to ship commands for uninstalled skills:\n  ${missing.join("\n  ")}`,
    );
  }

  return count;
}

export const SECRETARY_ROUTER_START = "[//]: # (muse-secretary-router:start)";
export const SECRETARY_ROUTER_END = "[//]: # (muse-secretary-router:end)";
/** Sentinel dialect written by older versions of this exporter (updateagents never shipped it). */
export const LEGACY_SECRETARY_ROUTER_START = "<!-- muse-secretary-router:start -->";

export function wireSecretaryIntoAgentsMd(targetAgentsMdPath: string): boolean {
  if (!fs.existsSync(targetAgentsMdPath)) return false;

  const content = fs.readFileSync(targetAgentsMdPath, "utf8");
  // Dedupe across BOTH dialects: updateagents writes the markdown reference-comment
  // sentinel, so an HTML-comment-only check re-injected a second router block.
  if (content.includes(SECRETARY_ROUTER_START) || content.includes(LEGACY_SECRETARY_ROUTER_START)) {
    return false; // Already wired
  }

  const hookBlock = `
${SECRETARY_ROUTER_START}
## 🏛️ Autonomous Agency Orchestration (Secretary Protocol)
- **Default Session Orchestrator**: On session start or when receiving non-trivial agency tasks (coding, design, marketing, operations, reviews), immediately activate **\`muse-secretary:dispatch\`** (\`view_file ~/.agents/skills/muse-secretary/references/dispatch.md\`).
- **Autonomous Routing**: Triage user intent against the 46 canonical Muse departments, adopt the designated Council Lead persona (**Sol**, **Jasper**, **Crew**, **Nexus**), and selectively load only the matching \`references/<mode>.md\` before writing code.
- **Verification Gate**: All work must pass the pre-merge contract (\`bun test\`, lint, zero secret exposure) before claiming completion.
${SECRETARY_ROUTER_END}
`;

  fs.writeFileSync(targetAgentsMdPath, content + hookBlock);
  return true;
}

export interface SetupOptions {
  workspaceRoot?: string;
  /** Defaults to `all` for direct `--setup`; the installer always passes a scope. */
  scope?: InstallScope;
  installSkills?: boolean;
  skillsDest?: string;
  exportCommands?: boolean;
  wireAgentsMd?: boolean;
}

export function runSetup(options: SetupOptions = {}): void {
  const workspaceRoot = options.workspaceRoot || process.cwd();
  const userHome = process.env.HOME || os.homedir();
  const skills = getSkills();
  const scope = options.scope ?? "all";

  console.log("🚀 [Muse Engine] Initializing Multi-Harness Command Exporter & Onboarding...\n");
  console.log(`📦 Loaded ${skills.length} canonical Muse skills from skills.json`);

  const doSkills = options.installSkills !== false;
  const doCommands = options.exportCommands !== false;
  // Opt-in only: never append to a global/local AGENTS.md unless the caller
  // explicitly requests it (--wire-agents).
  const doWire = options.wireAgentsMd === true;

  // 1. Install Skills
  const defaultSkillsRoot =
    scope === "project" ? path.join(workspaceRoot, ".agents", "skills") : path.join(userHome, ".agents", "skills");
  const canonicalSkillsRoot = options.skillsDest || defaultSkillsRoot;
  if (doSkills) {
    const count = exportSkills(canonicalSkillsRoot, skills);
    console.log(`✅ Skills: Installed ${count} canonical departments → ${canonicalSkillsRoot}`);

    // Amp reads ~/.agents/skills already; Claude Code reads its own root, and
    // Amp also falls back to it. Mirror by symlink so refreshes propagate.
    // Scope keeps a global install out of the workspace and a project install
    // out of the user's home.
    const mirrors =
      scope === "global"
        ? [path.join(userHome, ".claude", "skills")]
        : scope === "project"
          ? [path.join(workspaceRoot, ".claude", "skills")]
          : [path.join(userHome, ".claude", "skills"), path.join(workspaceRoot, ".claude", "skills")];
    for (const mirror of mirrors) {
      if (!fs.existsSync(path.dirname(mirror))) continue;
      const mirrored = exportSkillMirror(mirror, skills, canonicalSkillsRoot);
      console.log(`✅ Skills (Claude Code / Amp): ${mirrored} linked → ${mirror}`);
    }
  }

  // 2. Export Slash Commands
  // Destinations come from harness.json — the same registry the install matrix,
  // `muse doctor`, and the README table read — so a retired surface (Codex
  // prompts, Gemini commands beyond migration) is never written silently.
  let totalCommands = 0;
  if (doCommands) {
    const registry = loadHarnessRegistry();
    const generators: Record<HarnessFormat, (skill: SkillItem, mode?: string, desc?: string) => string> = {
      markdown: generateMarkdownCommand,
      toml: generateGeminiToml,
      copilot: generateCopilotPrompt,
      continue: generateContinuePrompt,
      workflow: generateWorkflowMarkdown,
    };

    for (const destination of commandDestinations(registry, { home: userHome, workspace: workspaceRoot }, scope)) {
      if (!fs.existsSync(destination.gate)) continue;
      // Gemini's writer also prunes markdown left by the pre-TOML releases.
      const count =
        destination.format === "toml"
          ? exportGeminiCommands(destination.dir, skills)
          : writeHarnessCommands(destination.dir, skills, {
              extension: destination.extension,
              generate: generators[destination.format],
            });
      const destinationScope = destination.scope === "global" ? "Global" : "Local";
      const label =
        destination.harness.status === "legacy" ? `${destination.harness.label} (legacy)` : destination.harness.label;
      const noun = destination.format === "workflow" ? "workflows" : "commands";
      console.log(`✅ ${label} (${destinationScope}): Exported ${count} ${noun} → ${destination.dir}`);
      totalCommands += count;
    }

    // Say explicitly what was left untouched instead of pretending a
    // destination in the other scope was installed (or writing it into a
    // throwaway clone).
    const otherScope = scope === "global" ? "project" : scope === "project" ? "global" : null;
    if (otherScope) {
      const skipped = commandDestinations(registry, { home: userHome, workspace: workspaceRoot }, otherScope).filter(
        (destination) => fs.existsSync(destination.gate),
      );
      if (skipped.length > 0) {
        const labels = skipped.map((destination) => `${destination.harness.id} (${destination.scope})`).join(", ");
        console.log(
          `ℹ️  ${otherScope === "project" ? "Project" : "Global"} harness destinations left untouched by this ${
            scope
          } install: ${labels}`,
        );
      }
    }
  }

  // 3. Wire Secretary into AGENTS.md
  if (doWire) {
    const globalAgentsMd = path.join(userHome, ".agents", "AGENTS.md");
    const localAgentsMd = path.join(workspaceRoot, "AGENTS.md");

    if (wireSecretaryIntoAgentsMd(globalAgentsMd)) {
      console.log(`✅ Injected Secretary Dispatch Protocol into Global AGENTS.md (${globalAgentsMd})`);
    }
    if (wireSecretaryIntoAgentsMd(localAgentsMd)) {
      console.log(`✅ Injected Secretary Dispatch Protocol into Local AGENTS.md (${localAgentsMd})`);
    }
  }

  console.log(
    `\n🎉 Setup Complete: Active across all detected harnesses!${totalCommands > 0 ? ` (${totalCommands} slash commands exported)` : ""}`,
  );
}

export interface MigrationManifest {
  version: number;
  namespace: string;
  unchanged: string[];
  renames: Record<string, string>;
}

export interface LegacyPruneOptions {
  home?: string;
  workspace?: string;
  skillsRoot?: string;
  backupRoot?: string;
  dryRun?: boolean;
  manifestPath?: string;
  registryPath?: string;
}

export interface LegacyPruneItem {
  kind: "skill-dir" | "mirror-dir" | "mirror-symlink" | "command-file";
  oldName: string;
  newName: string;
  sourcePath: string;
  backupPath?: string;
  detail: string;
}

export interface LegacySkippedItem {
  kind: "skill-dir" | "mirror-dir" | "category-dir";
  oldName: string;
  sourcePath: string;
  reason: string;
}

export interface LegacyPruneReport {
  ok: boolean;
  dryRun: boolean;
  skillsRoot: string;
  backupRoot: string;
  moved: LegacyPruneItem[];
  removedSymlinks: LegacyPruneItem[];
  skipped: LegacySkippedItem[];
  pendingUpgrade: Array<{ oldName: string; newName: string; sourcePath: string }>;
}

const SKILL_SUPPORT_SUBDIRS = new Set([
  "references",
  "scripts",
  "agents",
  "examples",
  "templates",
  "assets",
  "fixtures",
  "node_modules",
  ".git",
]);

/** Load the legacy-to-muse rename manifest from skills-migration.json. */
export function loadMigrationManifest(manifestPath: string = MIGRATION_MANIFEST_PATH): MigrationManifest {
  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Migration manifest not found at ${manifestPath}`);
  }
  const parsed = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as Partial<MigrationManifest>;
  if (!parsed || typeof parsed.renames !== "object" || parsed.renames === null) {
    throw new Error(`Invalid migration manifest at ${manifestPath}`);
  }
  return {
    version: typeof parsed.version === "number" ? parsed.version : 1,
    namespace: typeof parsed.namespace === "string" ? parsed.namespace : "muse-",
    unchanged: Array.isArray(parsed.unchanged) ? parsed.unchanged : [],
    renames: parsed.renames,
  };
}

function resolvePhysicalPath(target: string): string {
  const abs = path.resolve(target);
  if (fs.existsSync(abs)) {
    try {
      return fs.realpathSync(abs);
    } catch {
      return abs;
    }
  }
  const parent = path.dirname(abs);
  if (parent === abs) return abs;
  return path.join(resolvePhysicalPath(parent), path.basename(abs));
}

function isSameOrInside(candidate: string, parent: string): boolean {
  const rel = path.relative(parent, candidate);
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

/** Ensure backups never land at or inside skillsRoot where tools re-discover them. */
export function assertBackupOutsideSkillsRoot(backupRoot: string, skillsRoot: string): void {
  const lexicalBackup = path.resolve(backupRoot);
  const lexicalSkills = path.resolve(skillsRoot);
  const physicalBackup = resolvePhysicalPath(backupRoot);
  const physicalSkills = resolvePhysicalPath(skillsRoot);
  if (isSameOrInside(lexicalBackup, lexicalSkills) || isSameOrInside(physicalBackup, physicalSkills)) {
    throw new Error(
      `Refusing to write legacy backups inside skills root (backup="${backupRoot}", skillsRoot="${skillsRoot}")`,
    );
  }
}

function utcBackupTimestamp(): string {
  return new Date().toISOString().replace(/[:.]/g, "-");
}

function safeLstat(target: string): fs.Stats | null {
  try {
    return fs.lstatSync(target);
  } catch {
    return null;
  }
}

function readSkillFrontmatterName(skillMdPath: string): string | null {
  if (!fs.existsSync(skillMdPath)) return null;
  const text = fs.readFileSync(skillMdPath, "utf8");
  const fm = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text);
  if (!fm) return null;
  const match = /^name:\s*(?:"([^"\r\n]+)"|'([^'\r\n]+)'|([^\s#\r\n]+))\s*(?:#.*)?$/m.exec(fm[1]);
  const raw = match?.[1] ?? match?.[2] ?? match?.[3] ?? "";
  return raw.trim() || null;
}

function findNestedSkillChildren(dirPath: string): string[] {
  const nested: string[] = [];
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dirPath, { withFileTypes: true });
  } catch {
    return nested;
  }
  for (const entry of entries) {
    if (SKILL_SUPPORT_SUBDIRS.has(entry.name) || entry.name.startsWith(".")) continue;
    const child = path.join(dirPath, entry.name);
    let isDir = entry.isDirectory();
    if (entry.isSymbolicLink()) {
      try {
        isDir = fs.statSync(child).isDirectory();
      } catch {
        isDir = false;
      }
    }
    if (isDir && fs.existsSync(path.join(child, "SKILL.md"))) {
      nested.push(entry.name);
    }
  }
  return nested.sort();
}

type LegacyDirClassification =
  | { kind: "missing" }
  | { kind: "not-dir" }
  | { kind: "legacy-skill" }
  | { kind: "category-dir"; nestedChildren: string[] }
  | { kind: "ambiguous"; reason: string };

function classifyLegacySkillDir(dirPath: string, expectedName: string): LegacyDirClassification {
  const lstat = safeLstat(dirPath);
  if (!lstat) return { kind: "missing" };
  let isDir = lstat.isDirectory();
  if (lstat.isSymbolicLink()) {
    try {
      isDir = fs.statSync(dirPath).isDirectory();
    } catch {
      return { kind: "not-dir" };
    }
  }
  if (!isDir) return { kind: "not-dir" };

  const skillMdPath = path.join(dirPath, "SKILL.md");
  const nestedChildren = findNestedSkillChildren(dirPath);
  if (!fs.existsSync(skillMdPath)) {
    if (nestedChildren.length > 0) return { kind: "category-dir", nestedChildren };
    return { kind: "not-dir" };
  }

  const fmName = readSkillFrontmatterName(skillMdPath);
  if (fmName !== expectedName) {
    return {
      kind: "ambiguous",
      reason: `SKILL.md frontmatter name is ${fmName ? `"${fmName}"` : "missing"}, expected "${expectedName}"`,
    };
  }
  if (nestedChildren.length > 0) {
    return {
      kind: "ambiguous",
      reason: `contains both SKILL.md and nested skill dir(s): ${nestedChildren.join(", ")}`,
    };
  }
  return { kind: "legacy-skill" };
}

function uniqueBackupPath(target: string): string {
  if (!safeLstat(target)) return target;
  const dir = path.dirname(target);
  const base = path.basename(target);
  for (let i = 1; i < 1000; i += 1) {
    const candidate = path.join(dir, `${base}-${i}`);
    if (!safeLstat(candidate)) return candidate;
  }
  return `${target}-${process.pid}`;
}

function moveToBackup(src: string, desiredDest: string, dryRun: boolean): string {
  const dest = dryRun ? desiredDest : uniqueBackupPath(desiredDest);
  if (dryRun) return dest;
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  try {
    fs.renameSync(src, dest);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EXDEV") throw error;
    const stat = fs.lstatSync(src);
    if (stat.isSymbolicLink()) {
      fs.symlinkSync(fs.readlinkSync(src), dest);
      fs.unlinkSync(src);
    } else {
      fs.cpSync(src, dest, { recursive: true });
      fs.rmSync(src, { recursive: true, force: true });
    }
  }
  return dest;
}

/** Check whether a command file's content proves it was generated for a legacy bare skill name. */
export function isGeneratedLegacyCommandContent(content: string, oldName: string): boolean {
  if (content.includes(`Autonomous Agency Execution: \`${oldName}\``)) return true;
  if (content.includes(`~/.agents/skills/${oldName}/`)) return true;
  if (content.includes(`# Workflow: ${oldName}`) && content.includes(`${oldName}/SKILL.md`)) return true;
  return false;
}

function symlinkTargetsLegacyDir(symlinkPath: string, legacyDir: string, legacyDirPhysical: string): boolean {
  let rawTarget: string;
  try {
    rawTarget = fs.readlinkSync(symlinkPath);
  } catch {
    return false;
  }
  const resolvedTarget = path.resolve(path.dirname(symlinkPath), rawTarget);
  if (isSameOrInside(resolvedTarget, path.resolve(legacyDir))) return true;
  if (isSameOrInside(resolvedTarget, legacyDirPhysical)) return true;
  if (fs.existsSync(symlinkPath)) {
    try {
      const physicalTarget = fs.realpathSync(symlinkPath);
      if (isSameOrInside(physicalTarget, legacyDirPhysical)) return true;
    } catch {
      return false;
    }
  }
  return false;
}

function resolveDefaultSkillsRoot(home: string, workspace: string): string {
  const project = path.join(workspace, ".agents", "skills");
  return fs.existsSync(project) ? project : path.join(home, ".agents", "skills");
}

function collectLegacyCommandTargets(
  registry: ReturnType<typeof loadHarnessRegistry>,
  context: { home: string; workspace: string },
): Array<{ dir: string; extension: string; label: string }> {
  const targets: Array<{ dir: string; extension: string; label: string }> = [];
  const seen = new Set<string>();
  const add = (dir: string, extension: string, label: string) => {
    const key = `${path.resolve(dir)}::${extension}`;
    if (seen.has(key)) return;
    seen.add(key);
    targets.push({ dir, extension, label });
  };

  for (const dest of commandDestinations(registry, context)) {
    add(dest.dir, dest.extension, `${dest.harness.id}-${dest.scope}`);
  }
  for (const harness of registry.harnesses) {
    for (const template of harness.retiredPaths ?? []) {
      add(expandHarnessPath(template, context), ".md", `${harness.id}-retired`);
    }
  }
  return targets;
}

/**
 * Inspect and (unless `dryRun: true`) safely move legacy bare-name skill
 * directories, matching mirror directories, and proven legacy slash-command
 * files into an external timestamped backup root. Mirror symlinks pointing
 * into a pruned or missing legacy dir are removed so no dangling links remain.
 */
export function pruneLegacyArtifacts(options: LegacyPruneOptions = {}): LegacyPruneReport {
  const home = options.home ?? process.env.HOME ?? os.homedir();
  const workspace = options.workspace ?? process.cwd();
  const skillsRoot = path.resolve(options.skillsRoot ?? resolveDefaultSkillsRoot(home, workspace));
  const backupRoot = path.resolve(
    options.backupRoot ?? path.join(path.dirname(skillsRoot), "skill-backups", utcBackupTimestamp()),
  );
  const dryRun = options.dryRun === true;

  assertBackupOutsideSkillsRoot(backupRoot, skillsRoot);

  const manifest = loadMigrationManifest(options.manifestPath);
  const registry = loadHarnessRegistry(options.registryPath);
  const renames = Object.entries(manifest.renames).sort((a, b) => b[0].length - a[0].length);
  const physicalSkillsRoot = resolvePhysicalPath(skillsRoot);

  const moved: LegacyPruneItem[] = [];
  const removedSymlinks: LegacyPruneItem[] = [];
  const skipped: LegacySkippedItem[] = [];
  const pendingUpgrade: Array<{ oldName: string; newName: string; sourcePath: string }> = [];
  const prunedOrMissingLegacy = new Set<string>();

  // 1. Canonical skills root: move <skillsRoot>/<old> only when <old>/SKILL.md
  //    declares `name: <old>`, has no nested child skills, and <new>/SKILL.md exists.
  for (const [oldName, newName] of renames) {
    const legacyDir = path.join(skillsRoot, oldName);
    const hasNew = fs.existsSync(path.join(skillsRoot, newName, "SKILL.md"));
    const classification = classifyLegacySkillDir(legacyDir, oldName);

    if (classification.kind === "missing") {
      prunedOrMissingLegacy.add(oldName);
      continue;
    }
    if (classification.kind === "category-dir") {
      skipped.push({
        kind: "category-dir",
        oldName,
        sourcePath: legacyDir,
        reason: `category directory containing nested skill(s): ${classification.nestedChildren.join(", ")}`,
      });
      continue;
    }
    if (classification.kind === "ambiguous") {
      skipped.push({
        kind: "skill-dir",
        oldName,
        sourcePath: legacyDir,
        reason: classification.reason,
      });
      continue;
    }
    if (classification.kind !== "legacy-skill") continue;

    if (!hasNew) {
      pendingUpgrade.push({ oldName, newName, sourcePath: legacyDir });
      continue;
    }

    const backupPath = moveToBackup(legacyDir, path.join(backupRoot, oldName), dryRun);
    moved.push({
      kind: "skill-dir",
      oldName,
      newName,
      sourcePath: legacyDir,
      backupPath,
      detail: `${legacyDir} -> ${backupPath}`,
    });
    prunedOrMissingLegacy.add(oldName);
  }

  // 2. Harness mirrors (e.g. ~/.claude/skills/<old>, <project>/.claude/skills/<old>).
  const mirrorTemplates = registry.skillRoots?.mirrors ?? ["~/.claude/skills", "<project>/.claude/skills"];
  const seenMirrors = new Set<string>();
  for (const template of mirrorTemplates) {
    const mirrorRoot = expandHarnessPath(template, { home, workspace });
    const mirrorKey = path.resolve(mirrorRoot);
    if (seenMirrors.has(mirrorKey) || !fs.existsSync(mirrorRoot)) continue;
    seenMirrors.add(mirrorKey);

    const mirrorLabel = isSameOrInside(mirrorKey, path.resolve(home))
      ? `home-${path.basename(path.dirname(mirrorKey))}`
      : `project-${path.basename(path.dirname(mirrorKey))}`;

    for (const [oldName, newName] of renames) {
      const mirrorEntry = path.join(mirrorRoot, oldName);
      const lstat = safeLstat(mirrorEntry);
      if (!lstat) continue;

      const hasNew = fs.existsSync(path.join(skillsRoot, newName, "SKILL.md"));
      if (lstat.isSymbolicLink()) {
        const legacyDir = path.join(skillsRoot, oldName);
        const legacyDirPhysical = path.join(physicalSkillsRoot, oldName);
        if (!symlinkTargetsLegacyDir(mirrorEntry, legacyDir, legacyDirPhysical)) continue;
        if (!prunedOrMissingLegacy.has(oldName)) continue;

        if (!dryRun) fs.unlinkSync(mirrorEntry);
        removedSymlinks.push({
          kind: "mirror-symlink",
          oldName,
          newName,
          sourcePath: mirrorEntry,
          detail: `removed mirror symlink ${mirrorEntry}`,
        });
        continue;
      }

      if (!lstat.isDirectory()) continue;
      const classification = classifyLegacySkillDir(mirrorEntry, oldName);
      if (classification.kind === "category-dir") {
        skipped.push({
          kind: "category-dir",
          oldName,
          sourcePath: mirrorEntry,
          reason: `mirror category directory containing nested skill(s): ${classification.nestedChildren.join(", ")}`,
        });
        continue;
      }
      if (classification.kind === "ambiguous") {
        skipped.push({
          kind: "mirror-dir",
          oldName,
          sourcePath: mirrorEntry,
          reason: classification.reason,
        });
        continue;
      }
      if (classification.kind !== "legacy-skill") continue;
      if (!hasNew) {
        pendingUpgrade.push({ oldName, newName, sourcePath: mirrorEntry });
        continue;
      }

      const backupPath = moveToBackup(mirrorEntry, path.join(backupRoot, "mirrors", mirrorLabel, oldName), dryRun);
      moved.push({
        kind: "mirror-dir",
        oldName,
        newName,
        sourcePath: mirrorEntry,
        backupPath,
        detail: `${mirrorEntry} -> ${backupPath}`,
      });
    }
  }

  // 3. Legacy slash-command files across all harness command destinations.
  for (const target of collectLegacyCommandTargets(registry, { home, workspace })) {
    if (!fs.existsSync(target.dir)) continue;
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(target.dir, { withFileTypes: true });
    } catch {
      continue;
    }

    for (const entry of entries) {
      if (!entry.name.endsWith(target.extension)) continue;
      const fullPath = path.join(target.dir, entry.name);
      if (!entry.isFile()) {
        if (!entry.isSymbolicLink()) continue;
        try {
          if (!fs.statSync(fullPath).isFile()) continue;
        } catch {
          continue;
        }
      }

      const commandName = entry.name.slice(0, -target.extension.length);
      const matched = renames.find(
        ([oldName]) =>
          commandName === oldName ||
          (commandName.startsWith(`${oldName}-`) && /^[a-z0-9-]+$/.test(commandName.slice(oldName.length + 1))),
      );
      if (!matched) continue;
      const [oldName, newName] = matched;

      let content: string;
      try {
        content = fs.readFileSync(fullPath, "utf8");
      } catch {
        continue;
      }
      if (!isGeneratedLegacyCommandContent(content, oldName)) continue;

      if (!fs.existsSync(path.join(skillsRoot, newName, "SKILL.md"))) {
        pendingUpgrade.push({ oldName, newName, sourcePath: fullPath });
        continue;
      }

      const backupPath = moveToBackup(fullPath, path.join(backupRoot, "commands", target.label, entry.name), dryRun);
      moved.push({
        kind: "command-file",
        oldName,
        newName,
        sourcePath: fullPath,
        backupPath,
        detail: `${fullPath} -> ${backupPath}`,
      });
    }
  }

  return {
    ok: true,
    dryRun,
    skillsRoot,
    backupRoot,
    moved,
    removedSymlinks,
    skipped,
    pendingUpgrade,
  };
}

export function formatLegacyPruneReport(report: LegacyPruneReport): string {
  const lines: string[] = [];
  const verb = report.dryRun ? "Would move" : "Moved";
  const symlinkVerb = report.dryRun ? "Would remove" : "Removed";
  if (report.moved.length === 0 && report.removedSymlinks.length === 0) {
    lines.push("No legacy bare-name artifacts to prune.");
  } else {
    lines.push(`${verb} ${report.moved.length} legacy artifact(s) to ${report.backupRoot}`);
    for (const item of report.moved) lines.push(`  - [${item.kind}] ${item.detail}`);
    if (report.removedSymlinks.length > 0) {
      lines.push(`${symlinkVerb} ${report.removedSymlinks.length} legacy mirror symlink(s):`);
      for (const item of report.removedSymlinks) lines.push(`  - ${item.sourcePath}`);
    }
  }
  if (report.pendingUpgrade.length > 0) {
    lines.push(
      `Pending upgrade (${report.pendingUpgrade.length} item(s) kept because target muse-* skill is not installed yet).`,
    );
  }
  if (report.skipped.length > 0) {
    lines.push(`Skipped ${report.skipped.length} non-legacy or ambiguous item(s):`);
    for (const item of report.skipped) lines.push(`  - [${item.kind}] ${item.sourcePath}: ${item.reason}`);
  }
  return lines.join("\n");
}

if (isEntryPoint()) {
  const args = process.argv.slice(2);
  const argValue = (flag: string): string | undefined => {
    const idx = args.indexOf(flag);
    return idx !== -1 && args[idx + 1] ? args[idx + 1] : undefined;
  };
  const pruneLegacy = args.includes("--prune-legacy");
  const dryRun = args.includes("--dry-run");
  const json = args.includes("--json");

  if (pruneLegacy && !args.includes("--setup")) {
    const report = pruneLegacyArtifacts({
      home: argValue("--home"),
      workspace: argValue("--workspace"),
      skillsRoot: argValue("--skills-dest"),
      backupRoot: argValue("--backup-dir"),
      dryRun,
    });
    if (json) console.log(JSON.stringify(report, null, 2));
    else console.log(formatLegacyPruneReport(report));
    process.exit(report.ok ? 0 : 1);
  }

  const opts: SetupOptions = {
    installSkills: true,
    exportCommands: true,
    wireAgentsMd: false,
  };

  if (args.includes("--wire-agents")) {
    opts.wireAgentsMd = true;
  }

  if (args.includes("--project") && args.includes("--global")) {
    console.error("❌ --project and --global are mutually exclusive.");
    process.exit(2);
  }
  const scopeArg = argValue("--scope");
  const scope = scopeArg ?? (args.includes("--project") ? "project" : args.includes("--global") ? "global" : "all");
  if (!["all", "global", "project"].includes(scope)) {
    console.error(`❌ Invalid scope '${scope}': expected all, global, or project.`);
    process.exit(2);
  }
  opts.scope = scope as InstallScope;

  if (args.includes("--skills-only")) {
    opts.exportCommands = false;
    opts.wireAgentsMd = false;
  } else if (args.includes("--commands-only")) {
    opts.installSkills = false;
    opts.wireAgentsMd = false;
  }

  const destArg = argValue("--skills-dest");
  if (destArg) {
    opts.skillsDest = path.resolve(destArg);
  }

  runSetup(opts);

  if (pruneLegacy) {
    const report = pruneLegacyArtifacts({
      home: argValue("--home"),
      workspace: argValue("--workspace"),
      skillsRoot: opts.skillsDest,
      backupRoot: argValue("--backup-dir"),
      dryRun,
    });
    if (json) console.log(JSON.stringify(report, null, 2));
    else console.log(`\n${formatLegacyPruneReport(report)}`);
  }

  if (args.includes("--onboard") || args.includes("--interview")) {
    const isGlobal = !args.includes("--project");
    const updateagentsScript = path.join(REPO_ROOT, "skills/core/muse-updateagents/scripts/updateagents.ts");
    const isBun = typeof (globalThis as { Bun?: unknown }).Bun !== "undefined";
    const runner = isBun ? process.execPath : process.platform === "win32" ? "npx.cmd" : "npx";
    const runnerArgs = [
      ...(isBun ? [] : ["--yes", "tsx@4.19.2"]),
      updateagentsScript,
      "--onboard",
      isGlobal ? "--global" : "",
    ].filter(Boolean);
    spawnSync(runner, runnerArgs, { stdio: "inherit" });
  }
}
