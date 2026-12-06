#!/usr/bin/env bun
/**
 * migrate-skill-names — tooling for migrating skills to the uniform `muse-*` namespace.
 *
 * Usage:
 *   bun scripts/migrate-skill-names.ts --check [--root <dir>] [--manifest <path>]
 *   bun scripts/migrate-skill-names.ts --write [--root <dir>] [--manifest <path>]
 *
 * Phase 1 provides manifest validation, read-only planning (`--check`, default),
 * and idempotent identifier-context-only application (`--write`).
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { isDeepStrictEqual } from "node:util";

export const REPO_ROOT = resolve(import.meta.dir, "..");
export const VALID_SKILL_NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const MAX_SKILL_NAME_LENGTH = 64;

export interface MigrationManifest {
  version: number;
  namespace: string;
  unchanged: string[];
  renames: Record<string, string>;
}

export interface SkillEntry {
  name: string;
  description?: string;
  path: string;
  version?: string;
  category?: string;
  tools?: string[];
  tags?: string[];
  suggested_skills?: string[];
  aliases?: string[];
  scope?: string;
  councilLead?: string;
  defaultMode?: string;
  [key: string]: unknown;
}

export interface SkillsRegistry {
  skills: SkillEntry[];
  categories?: Array<{ id: string; label?: string; description?: string; [key: string]: unknown }>;
  selections?: Record<string, { description?: string; resolve?: string; [key: string]: unknown }>;
  [key: string]: unknown;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export interface DirectoryMove {
  oldName: string;
  newName: string;
  fromDir: string;
  toDir: string;
}

export interface FileUpdate {
  file: string;
  kind: "skill-md" | "openai-yaml" | "skills-json";
  changes: string[];
  nextContent: string;
}

export interface MigrationPlan {
  root: string;
  hasDrift: boolean;
  moves: DirectoryMove[];
  updates: FileUpdate[];
}

export interface ApplyResult {
  applied: boolean;
  movedDirs: number;
  updatedFiles: number;
  plan: MigrationPlan;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Load and structurally parse a skills-migration.json manifest. */
export function loadManifest(manifestPath: string = join(REPO_ROOT, "skills-migration.json")): MigrationManifest {
  if (!existsSync(manifestPath)) {
    throw new Error(`Migration manifest not found: ${manifestPath}`);
  }
  const parsed: unknown = JSON.parse(readFileSync(manifestPath, "utf8"));
  if (!isPlainObject(parsed)) {
    throw new Error(`Migration manifest must be a JSON object: ${manifestPath}`);
  }
  if (typeof parsed.version !== "number" || !Number.isInteger(parsed.version) || parsed.version < 1) {
    throw new Error(`Migration manifest has invalid "version": ${String(parsed.version)}`);
  }
  if (typeof parsed.namespace !== "string" || parsed.namespace.length === 0) {
    throw new Error(`Migration manifest has invalid "namespace": ${String(parsed.namespace)}`);
  }
  if (!Array.isArray(parsed.unchanged) || !parsed.unchanged.every((item) => typeof item === "string")) {
    throw new Error('Migration manifest "unchanged" must be an array of strings');
  }
  if (!isPlainObject(parsed.renames) || !Object.values(parsed.renames).every((value) => typeof value === "string")) {
    throw new Error('Migration manifest "renames" must be a string-to-string map');
  }
  return {
    version: parsed.version,
    namespace: parsed.namespace,
    unchanged: [...parsed.unchanged],
    renames: { ...(parsed.renames as Record<string, string>) },
  };
}

function validateManifestInternal(manifest: MigrationManifest): string[] {
  const errors: string[] = [];

  if (!Number.isInteger(manifest.version) || manifest.version < 1) {
    errors.push(`Invalid manifest version: ${manifest.version}`);
  }
  if (typeof manifest.namespace !== "string" || manifest.namespace.length === 0) {
    errors.push("Manifest namespace must be a non-empty string");
  }

  const unchangedSet = new Set<string>();
  for (const name of manifest.unchanged) {
    if (!VALID_SKILL_NAME_RE.test(name) || name.length > MAX_SKILL_NAME_LENGTH) {
      errors.push(`Unchanged skill name "${name}" violates naming rules`);
    }
    if (unchangedSet.has(name)) {
      errors.push(`Duplicate unchanged skill name: "${name}"`);
    }
    unchangedSet.add(name);
  }

  const targetNames = new Set<string>();
  for (const [oldName, newName] of Object.entries(manifest.renames)) {
    if (unchangedSet.has(oldName)) {
      errors.push(`Skill "${oldName}" appears in both unchanged and renames`);
    }
    if (oldName === newName) {
      errors.push(`Rename entry "${oldName}" maps to itself; place unchanged skills in "unchanged"`);
    }
    if (!VALID_SKILL_NAME_RE.test(newName)) {
      errors.push(`New name "${newName}" (from "${oldName}") does not match ${VALID_SKILL_NAME_RE}`);
    }
    if (newName.length > MAX_SKILL_NAME_LENGTH) {
      errors.push(`New name "${newName}" exceeds ${MAX_SKILL_NAME_LENGTH} characters (${newName.length})`);
    }
    if (targetNames.has(newName)) {
      errors.push(`Duplicate target name "${newName}" in renames`);
    }
    if (unchangedSet.has(newName)) {
      errors.push(`New name "${newName}" collides with unchanged skill "${newName}"`);
    }
    targetNames.add(newName);
  }

  return errors;
}

/**
 * Validate a migration manifest against a pre-migration skills.json registry.
 *
 * Enforces:
 * - every skills.json skill appears exactly once (either renamed or in unchanged)
 * - every manifest entry corresponds to a skill in skills.json
 * - new names match /^[a-z0-9]+(?:-[a-z0-9]+)*$/ and length <= 64
 * - no duplicate targets or unchanged entries
 * - no new name collides with an unchanged skill or an existing skills.json alias
 */
export function validateManifest(manifest: MigrationManifest, registry: SkillsRegistry): ValidationResult {
  const errors = validateManifestInternal(manifest);

  if (!Array.isArray(registry.skills)) {
    errors.push('Registry "skills" must be an array');
    return { valid: false, errors };
  }

  const unchangedSet = new Set(manifest.unchanged);
  const renameOldSet = new Set(Object.keys(manifest.renames));
  const registryNames = new Set<string>();
  const existingAliases = new Map<string, string[]>();

  for (const skill of registry.skills) {
    if (typeof skill.name !== "string" || skill.name.length === 0) {
      errors.push("Registry contains a skill entry without a valid name");
      continue;
    }
    if (registryNames.has(skill.name)) {
      errors.push(`Duplicate skill "${skill.name}" in skills.json`);
    }
    registryNames.add(skill.name);

    const inUnchanged = unchangedSet.has(skill.name);
    const inRenames = renameOldSet.has(skill.name);
    if (!inUnchanged && !inRenames) {
      errors.push(`Skill "${skill.name}" in skills.json is missing from manifest`);
    }

    for (const alias of skill.aliases ?? []) {
      const owners = existingAliases.get(alias) ?? [];
      owners.push(skill.name);
      existingAliases.set(alias, owners);
    }
  }

  for (const name of unchangedSet) {
    if (!registryNames.has(name)) {
      errors.push(`Manifest unchanged skill "${name}" does not exist in skills.json`);
    }
  }
  for (const [oldName, newName] of Object.entries(manifest.renames)) {
    if (!registryNames.has(oldName)) {
      errors.push(`Manifest rename "${oldName}" -> "${newName}" does not exist in skills.json`);
    }
    const aliasOwners = existingAliases.get(newName);
    if (aliasOwners) {
      errors.push(`New name "${newName}" collides with existing skills.json alias on [${aliasOwners.join(", ")}]`);
    }
  }

  return { valid: errors.length === 0, errors };
}

interface InlineYamlArrayItem {
  value: string;
  quote: '"' | "'" | "";
}

interface InlineYamlArray {
  items: InlineYamlArrayItem[];
  separator: string;
  leadPad: string;
  trailPad: string;
}

interface BlockYamlSequenceItem {
  lineIdx: number;
  prefix: string;
  quote: '"' | "'" | "";
  value: string;
  suffix: string;
}

function isMigrationManifest(value: unknown): value is MigrationManifest {
  return (
    isPlainObject(value) &&
    typeof value.version === "number" &&
    typeof value.namespace === "string" &&
    Array.isArray(value.unchanged) &&
    isPlainObject(value.renames)
  );
}

function resolveRenamesMap(
  manifestOrRenames: MigrationManifest | Record<string, string> | undefined,
  oldName: string,
  newName: string,
): Record<string, string> {
  if (manifestOrRenames) {
    return isMigrationManifest(manifestOrRenames) ? manifestOrRenames.renames : manifestOrRenames;
  }
  return oldName !== newName ? { [oldName]: newName } : {};
}

function formatYamlScalar(value: string, quote: '"' | "'" | ""): string {
  if (quote === '"') return JSON.stringify(value);
  if (quote === "'") return `'${value.replace(/'/g, "''")}'`;
  return /^[a-zA-Z0-9._/-]+$/.test(value) ? value : JSON.stringify(value);
}

function parseInlineYamlToken(token: string): InlineYamlArrayItem | null {
  const trimmed = token.trim();
  if (trimmed.length === 0) return null;
  if (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) {
    try {
      const parsed: unknown = JSON.parse(trimmed);
      if (typeof parsed === "string") return { value: parsed, quote: '"' };
    } catch {
      return { value: trimmed.slice(1, -1).replace(/\\(["\\])/g, "$1"), quote: '"' };
    }
  }
  if (trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length >= 2) {
    return { value: trimmed.slice(1, -1).replace(/''/g, "'"), quote: "'" };
  }
  return { value: trimmed, quote: "" };
}

function parseInlineYamlStringArray(raw: string): InlineYamlArray | null {
  const trimmed = raw.trim();
  if (!trimmed.startsWith("[") || !trimmed.endsWith("]")) return null;
  const separator = trimmed.includes(", ") ? ", " : ",";
  const inner = trimmed.slice(1, -1);
  if (inner.trim().length === 0) {
    return { items: [], separator: ", ", leadPad: "", trailPad: "" };
  }

  const leadPad = inner.match(/^\s*/)?.[0] ?? "";
  const trailPad = inner.match(/\s*$/)?.[0] ?? "";
  const body = inner.trim();

  const tokens: string[] = [];
  let current = "";
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (quote) {
      current += ch;
      if (quote === '"' && ch === "\\" && i + 1 < body.length) {
        current += body[++i];
      } else if (quote === "'" && ch === "'" && body[i + 1] === "'") {
        current += body[++i];
      } else if (ch === quote) {
        quote = null;
      }
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
    } else if (ch === ",") {
      tokens.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  tokens.push(current);

  const items: InlineYamlArrayItem[] = [];
  for (const token of tokens) {
    const item = parseInlineYamlToken(token);
    if (item) items.push(item);
  }

  return { items, separator, leadPad, trailPad };
}

function formatInlineYamlStringArray(parsed: InlineYamlArray): string {
  const formatted = parsed.items.map((item) => formatYamlScalar(item.value, item.quote)).join(parsed.separator);
  return `[${parsed.leadPad}${formatted}${parsed.trailPad}]`;
}

function parseYamlBlockSequence(
  lines: string[],
  keyLineIdx: number,
  endIdx: number,
  keyIndent: number,
): { items: BlockYamlSequenceItem[]; lastItemIdx: number } {
  const items: BlockYamlSequenceItem[] = [];
  let lastItemIdx = keyLineIdx;
  let expectedDashIndent: number | null = null;

  for (let j = keyLineIdx + 1; j < endIdx; j++) {
    const line = lines[j];
    if (/^\s*(?:#.*)?$/.test(line)) {
      continue;
    }
    const itemMatch = /^(\s*)(-\s*)(?:"([^"\n]*)"|'([^'\n]*)'|([^\s#\n]+))(\s*(?:#.*)?)?$/.exec(line);
    if (!itemMatch) break;

    const dashIndent = itemMatch[1].length;
    if (expectedDashIndent === null) {
      if (dashIndent < keyIndent) break;
      expectedDashIndent = dashIndent;
    } else if (dashIndent !== expectedDashIndent) {
      break;
    }

    const quote: '"' | "'" | "" = itemMatch[3] !== undefined ? '"' : itemMatch[4] !== undefined ? "'" : "";
    const value = itemMatch[3] ?? itemMatch[4] ?? itemMatch[5] ?? "";
    items.push({
      lineIdx: j,
      prefix: `${itemMatch[1]}${itemMatch[2]}`,
      quote,
      value,
      suffix: itemMatch[6] ?? "",
    });
    lastItemIdx = j;
  }

  return { items, lastItemIdx };
}

function appendAliasInline(
  lines: string[],
  lineIdx: number,
  oldName: string,
  changes: string[],
  label: string,
): boolean {
  const inlineMatch = /^(\s*aliases:\s*)(\[.*\])(\s*(?:#.*)?)$/.exec(lines[lineIdx]);
  if (!inlineMatch) return false;
  const parsedArr = parseInlineYamlStringArray(inlineMatch[2]);
  if (!parsedArr) return true;
  if (!parsedArr.items.some((item) => item.value === oldName)) {
    const quote = parsedArr.items.at(-1)?.quote ?? '"';
    const updated: InlineYamlArray = {
      ...parsedArr,
      items: [...parsedArr.items, { value: oldName, quote }],
    };
    lines[lineIdx] = `${inlineMatch[1]}${formatInlineYamlStringArray(updated)}${inlineMatch[3]}`;
    changes.push(`${label}: append "${oldName}"`);
  }
  return true;
}

function appendAliasBlock(
  lines: string[],
  keyLineIdx: number,
  endIdx: number,
  keyIndent: number,
  oldName: string,
  changes: string[],
  label: string,
): { matched: boolean; deltaEnd: number; nextIndex: number } {
  if (!/^\s*aliases:\s*(?:#.*)?$/.test(lines[keyLineIdx])) {
    return { matched: false, deltaEnd: 0, nextIndex: keyLineIdx };
  }

  const { items, lastItemIdx } = parseYamlBlockSequence(lines, keyLineIdx, endIdx, keyIndent);
  if (items.some((item) => item.value === oldName)) {
    return { matched: true, deltaEnd: 0, nextIndex: lastItemIdx };
  }

  const last = items.at(-1);
  const newItemLine = last
    ? `${last.prefix}${formatYamlScalar(oldName, last.quote)}`
    : `${" ".repeat(keyIndent + 2)}- ${oldName}`;
  lines.splice(lastItemIdx + 1, 0, newItemLine);
  changes.push(`${label}: append "${oldName}"`);
  return { matched: true, deltaEnd: 1, nextIndex: lastItemIdx + 1 };
}

function rewriteSkillReferenceArrayAtLine(
  lines: string[],
  lineIdx: number,
  endIdx: number,
  renames: Record<string, string>,
  changes: string[],
  changePrefix: string,
): { matched: boolean; nextIndex: number } {
  const line = lines[lineIdx];
  const inlineMatch = /^(\s*)(suggested_skills|related_skills):(\s*)(\[.*\])(\s*(?:#.*)?)$/.exec(line);
  if (inlineMatch) {
    const key = inlineMatch[2];
    const parsedArr = parseInlineYamlStringArray(inlineMatch[4]);
    if (!parsedArr) return { matched: true, nextIndex: lineIdx };

    let changed = false;
    const mappedItems = parsedArr.items.map((item) => {
      if (Object.hasOwn(renames, item.value)) {
        changed = true;
        return { value: renames[item.value], quote: item.quote };
      }
      return item;
    });
    if (changed) {
      lines[lineIdx] =
        `${inlineMatch[1]}${key}:${inlineMatch[3]}${formatInlineYamlStringArray({ ...parsedArr, items: mappedItems })}${inlineMatch[5]}`;
      changes.push(`${changePrefix}${key} updated`);
    }
    return { matched: true, nextIndex: lineIdx };
  }

  const blockMatch = /^(\s*)(suggested_skills|related_skills):\s*(?:#.*)?$/.exec(line);
  if (!blockMatch) return { matched: false, nextIndex: lineIdx };

  const keyIndent = blockMatch[1].length;
  const key = blockMatch[2];
  const { items, lastItemIdx } = parseYamlBlockSequence(lines, lineIdx, endIdx, keyIndent);
  let changed = false;
  for (const item of items) {
    if (Object.hasOwn(renames, item.value)) {
      changed = true;
      lines[item.lineIdx] = `${item.prefix}${formatYamlScalar(renames[item.value], item.quote)}${item.suffix}`;
    }
  }
  if (changed) {
    changes.push(`${changePrefix}${key} updated`);
  }
  return { matched: true, nextIndex: lastItemIdx };
}

function parseScalarYamlLine(
  line: string,
  expectedKey: string,
  indentPrefix: string,
): { quote: '"' | "'" | ""; value: string; suffix: string } | null {
  if (!line.startsWith(indentPrefix)) return null;
  const rest = line.slice(indentPrefix.length);
  const match = new RegExp(`^${expectedKey}:\\s*(?:"([^"\\n]*)"|'([^'\\n]*)'|([^\\s#\\n]+))(\\s*(?:#.*)?)?$`).exec(
    rest,
  );
  if (!match) return null;
  const suffix = match[4] ?? "";
  if (match[1] !== undefined) return { quote: '"', value: match[1], suffix };
  if (match[2] !== undefined) return { quote: "'", value: match[2], suffix };
  return { quote: "", value: match[3] ?? "", suffix };
}

function rewriteCooperateSuggestedSkills(
  text: string,
  renames: Record<string, string>,
): { nextText: string; changed: boolean } {
  let changed = false;
  const nextText = text.replace(
    /(\bCooperate\s+with\s+suggested\s+skills:\s*)([a-z0-9-]+(?:\s*,\s*[a-z0-9-]+)*)/g,
    (full, prefix: string, listBody: string) => {
      const parts = listBody.split(",");
      let localChanged = false;
      const mapped = parts.map((part) => {
        const m = /^(\s*)([^\s,]+)(\s*)$/.exec(part);
        if (!m) return part;
        const [, lead, token, trail] = m;
        if (Object.hasOwn(renames, token)) {
          localChanged = true;
          return `${lead}${renames[token]}${trail}`;
        }
        return part;
      });
      if (!localChanged) return full;
      changed = true;
      return `${prefix}${mapped.join(",")}`;
    },
  );
  return { nextText, changed };
}

/**
 * Rewrite structured frontmatter identifiers and skill references in SKILL.md:
 * - top-level `name: <old>` -> `name: <new>`
 * - top-level `aliases` and `metadata.aliases`: append `<old>` if absent (preserving style)
 * - every `suggested_skills` and `related_skills` array (inline or block, any depth): map through `manifest`
 * Tags, requires_tools, primary_triggers, compatibility, tools, and body prose are never touched.
 */
export function transformSkillMd(
  content: string,
  oldName: string,
  newName: string,
  manifestOrRenames?: MigrationManifest | Record<string, string>,
): { nextContent: string; changes: string[] } {
  const eol = content.includes("\r\n") ? "\r\n" : "\n";
  const lines = content.split(/\r?\n/);
  if (lines[0]?.trim() !== "---") {
    return { nextContent: content, changes: [] };
  }
  let endIdx = lines.indexOf("---", 1);
  if (endIdx === -1) {
    return { nextContent: content, changes: [] };
  }

  const renames = resolveRenamesMap(manifestOrRenames, oldName, newName);
  const isRenamed = oldName !== newName;
  const nextLines = [...lines];
  const changes: string[] = [];

  let inMetadata = false;
  let metadataIdx = -1;
  let metaChildIndent: number | null = null;
  let nameIdx = -1;
  let foundTopAliases = false;
  let foundMetaAliases = false;
  let blockScalarIndent: number | null = null;

  for (let i = 1; i < endIdx; i++) {
    const line = nextLines[i];
    if (/^\s*(?:#.*)?$/.test(line)) {
      continue;
    }

    const indent = line.match(/^(\s*)/)?.[1].length ?? 0;
    if (blockScalarIndent !== null) {
      if (indent > blockScalarIndent) continue;
      blockScalarIndent = null;
    }

    if (indent === 0) {
      inMetadata = /^metadata:\s*(?:#.*)?$/.test(line);
      metaChildIndent = null;
      if (inMetadata) {
        metadataIdx = i;
        continue;
      }

      if (/^name:\s*/.test(line)) {
        nameIdx = i;
        if (isRenamed) {
          const parsedName = parseScalarYamlLine(line, "name", "");
          if (parsedName && parsedName.value === oldName) {
            nextLines[i] = `name: ${parsedName.quote}${newName}${parsedName.quote}${parsedName.suffix}`;
            changes.push(`frontmatter name: ${oldName} -> ${newName}`);
          }
        }
        continue;
      }

      if (isRenamed) {
        if (appendAliasInline(nextLines, i, oldName, changes, "aliases")) {
          foundTopAliases = true;
          continue;
        }
        const topAliasBlock = appendAliasBlock(nextLines, i, endIdx, 0, oldName, changes, "aliases");
        if (topAliasBlock.matched) {
          foundTopAliases = true;
          endIdx += topAliasBlock.deltaEnd;
          i = topAliasBlock.nextIndex;
          continue;
        }
      }
    } else if (inMetadata) {
      if (metaChildIndent === null) {
        metaChildIndent = indent;
      }
      if (isRenamed && indent === metaChildIndent) {
        if (appendAliasInline(nextLines, i, oldName, changes, "metadata.aliases")) {
          foundMetaAliases = true;
          continue;
        }
        const metaAliasBlock = appendAliasBlock(nextLines, i, endIdx, indent, oldName, changes, "metadata.aliases");
        if (metaAliasBlock.matched) {
          foundMetaAliases = true;
          endIdx += metaAliasBlock.deltaEnd;
          i = metaAliasBlock.nextIndex;
          continue;
        }
      }
    }

    const refRes = rewriteSkillReferenceArrayAtLine(nextLines, i, endIdx, renames, changes, "frontmatter ");
    if (refRes.matched) {
      i = refRes.nextIndex;
      continue;
    }

    if (/^\s*[A-Za-z0-9_-]+:\s*[|>][+-]?\s*(?:#.*)?$/.test(line)) {
      blockScalarIndent = indent;
    }
  }

  if (isRenamed) {
    if (!foundTopAliases) {
      const insertAt = nameIdx !== -1 ? nameIdx + 1 : endIdx;
      nextLines.splice(insertAt, 0, `aliases: [${JSON.stringify(oldName)}]`);
      endIdx++;
      if (metadataIdx !== -1 && insertAt <= metadataIdx) {
        metadataIdx++;
      }
      changes.push(`aliases: add ["${oldName}"]`);
    }

    if (!foundMetaAliases) {
      if (metadataIdx !== -1) {
        nextLines.splice(metadataIdx + 1, 0, `  aliases: [${JSON.stringify(oldName)}]`);
        endIdx++;
      } else {
        nextLines.splice(endIdx, 0, "metadata:", `  aliases: [${JSON.stringify(oldName)}]`);
        endIdx += 2;
      }
      changes.push(`metadata.aliases: add ["${oldName}"]`);
    }
  }

  return { nextContent: nextLines.join(eol), changes };
}

/**
 * Rewrite structured skill identifiers and references in agents/openai.yaml:
 * - top-level `name:` or `skill.name` (`<old>` -> `<new>`)
 * - `skill.path` (`<old>/SKILL.md` -> `<new>/SKILL.md`)
 * - `suggested_skills` / `related_skills` arrays (if present)
 * - `Cooperate with suggested skills: <comma list>` inside `instructions`
 * Never touches `agent.name` or tool names.
 */
export function transformOpenAiYaml(
  content: string,
  oldName: string,
  newName: string,
  manifestOrRenames?: MigrationManifest | Record<string, string>,
): { nextContent: string; changes: string[] } {
  const eol = content.includes("\r\n") ? "\r\n" : "\n";
  const lines = content.split(/\r?\n/);
  const renames = resolveRenamesMap(manifestOrRenames, oldName, newName);
  const isRenamed = oldName !== newName;
  const nextLines = [...lines];
  const changes: string[] = [];

  let inSkillBlock = false;
  let skillChildIndent: number | null = null;
  let blockScalarIndent: number | null = null;
  let blockScalarIsInstructions = false;
  let blockScalarStartIdx = -1;
  const instructionBlockRanges: Array<{ start: number; end: number }> = [];

  for (let i = 0; i < nextLines.length; i++) {
    const line = nextLines[i];
    if (/^\s*(?:#.*)?$/.test(line)) {
      continue;
    }

    const indent = line.match(/^(\s*)/)?.[1].length ?? 0;
    if (blockScalarIndent !== null) {
      if (indent > blockScalarIndent) continue;
      if (blockScalarIsInstructions && blockScalarStartIdx !== -1) {
        instructionBlockRanges.push({ start: blockScalarStartIdx, end: i });
      }
      blockScalarIndent = null;
      blockScalarIsInstructions = false;
      blockScalarStartIdx = -1;
    }

    if (indent === 0) {
      inSkillBlock = /^skill:\s*(?:#.*)?$/.test(line);
      skillChildIndent = null;
      if (!inSkillBlock && isRenamed) {
        const parsedName = parseScalarYamlLine(line, "name", "");
        if (parsedName && parsedName.value === oldName) {
          nextLines[i] = `name: ${parsedName.quote}${newName}${parsedName.quote}${parsedName.suffix}`;
          changes.push(`openai.yaml name: ${oldName} -> ${newName}`);
          continue;
        }
      }
    } else if (inSkillBlock) {
      if (skillChildIndent === null) {
        skillChildIndent = indent;
      }
      if (isRenamed && indent === skillChildIndent) {
        const indentPrefix = " ".repeat(indent);
        const parsedName = parseScalarYamlLine(line, "name", indentPrefix);
        if (parsedName && parsedName.value === oldName) {
          nextLines[i] = `${indentPrefix}name: ${parsedName.quote}${newName}${parsedName.quote}${parsedName.suffix}`;
          changes.push(`openai.yaml skill.name: ${oldName} -> ${newName}`);
          continue;
        }
        const parsedPath = parseScalarYamlLine(line, "path", indentPrefix);
        if (parsedPath && parsedPath.value === `${oldName}/SKILL.md`) {
          const nextPath = `${newName}/SKILL.md`;
          nextLines[i] = `${indentPrefix}path: ${parsedPath.quote}${nextPath}${parsedPath.quote}${parsedPath.suffix}`;
          changes.push(`openai.yaml skill.path: ${parsedPath.value} -> ${nextPath}`);
          continue;
        }
      }
    }

    const refRes = rewriteSkillReferenceArrayAtLine(nextLines, i, nextLines.length, renames, changes, "openai.yaml ");
    if (refRes.matched) {
      i = refRes.nextIndex;
      continue;
    }

    const scalarMatch = /^(\s*)([A-Za-z0-9_-]+):\s*[|>][+-]?\s*(?:#.*)?$/.exec(line);
    if (scalarMatch) {
      blockScalarIndent = indent;
      blockScalarIsInstructions = scalarMatch[2] === "instructions";
      blockScalarStartIdx = i + 1;
      continue;
    }

    if (/^\s*instructions:\s*\S/.test(line)) {
      const { nextText, changed } = rewriteCooperateSuggestedSkills(line, renames);
      if (changed) {
        nextLines[i] = nextText;
        changes.push("openai.yaml instructions suggested skills updated");
      }
    }
  }

  if (blockScalarIndent !== null && blockScalarIsInstructions && blockScalarStartIdx !== -1) {
    instructionBlockRanges.push({ start: blockScalarStartIdx, end: nextLines.length });
  }

  for (const range of instructionBlockRanges) {
    const slice = nextLines.slice(range.start, range.end).join(eol);
    const { nextText, changed } = rewriteCooperateSuggestedSkills(slice, renames);
    if (changed) {
      const updatedSlice = nextText.split(eol);
      nextLines.splice(range.start, range.end - range.start, ...updatedSlice);
      changes.push("openai.yaml instructions suggested skills updated");
    }
  }

  return { nextContent: nextLines.join(eol), changes };
}

/**
 * Produce the migrated skills.json object by operating on parsed JSON only:
 * - update `name` and `path` for renamed skills
 * - prepend `<old>` to `aliases` if absent
 * - update every occurrence in `suggested_skills` arrays
 * - update `selections.*.resolve` `names:` lists
 */
export function transformSkillsJson(
  registry: SkillsRegistry,
  manifest: MigrationManifest,
): { nextRegistry: SkillsRegistry; changes: string[] } {
  const nextRegistry = structuredClone(registry);
  const changes: string[] = [];
  const newToOld = new Map<string, string>(
    Object.entries(manifest.renames).map(([oldName, newName]) => [newName, oldName]),
  );

  for (const skill of nextRegistry.skills) {
    let oldName: string | null = null;
    let newName = skill.name;

    if (Object.hasOwn(manifest.renames, skill.name)) {
      oldName = skill.name;
      newName = manifest.renames[oldName];
    } else if (newToOld.has(skill.name)) {
      oldName = newToOld.get(skill.name) ?? null;
    }

    if (oldName) {
      if (skill.name !== newName) {
        skill.name = newName;
        changes.push(`skills[${oldName}].name -> ${newName}`);
      }

      if (typeof skill.path === "string") {
        const parts = skill.path.split("/");
        if (parts.length >= 2 && parts[parts.length - 2] === oldName) {
          parts[parts.length - 2] = newName;
          skill.path = parts.join("/");
          changes.push(`skills[${oldName}].path -> ${skill.path}`);
        }
      }

      const currentAliases = Array.isArray(skill.aliases) ? skill.aliases : [];
      if (!currentAliases.includes(oldName)) {
        skill.aliases = [oldName, ...currentAliases];
        changes.push(`skills[${oldName}].aliases: prepend "${oldName}"`);
      }
    }

    if (Array.isArray(skill.suggested_skills)) {
      let suggestedChanged = false;
      const updatedSuggested = skill.suggested_skills.map((ref) => {
        if (Object.hasOwn(manifest.renames, ref)) {
          suggestedChanged = true;
          return manifest.renames[ref];
        }
        return ref;
      });
      if (suggestedChanged) {
        skill.suggested_skills = updatedSuggested;
        changes.push(`skills[${skill.name}].suggested_skills updated`);
      }
    }
  }

  for (const [selectionKey, selection] of Object.entries(nextRegistry.selections ?? {})) {
    if (typeof selection?.resolve === "string" && selection.resolve.startsWith("names:")) {
      const names = selection.resolve
        .slice("names:".length)
        .split(",")
        .map((n) => n.trim())
        .filter(Boolean);
      const updatedNames = names.map((name) => (Object.hasOwn(manifest.renames, name) ? manifest.renames[name] : name));
      const nextResolve = `names:${updatedNames.join(",")}`;
      if (nextResolve !== selection.resolve) {
        selection.resolve = nextResolve;
        changes.push(`selections.${selectionKey}.resolve -> ${nextResolve}`);
      }
    }
  }

  return { nextRegistry, changes };
}

function resolveSkillParentDir(skillPath: string): string {
  const normalized = skillPath.replace(/\\/g, "/");
  const dir = dirname(normalized);
  return dirname(dir);
}

/**
 * Compute a read-only, deterministic migration plan for `root`.
 * Works against both pre-migration and post-migration trees.
 */
export function planMigration(root: string = REPO_ROOT, manifest?: MigrationManifest): MigrationPlan {
  const resolvedRoot = resolve(root);
  const resolvedManifest =
    manifest ??
    loadManifest(
      existsSync(join(resolvedRoot, "skills-migration.json"))
        ? join(resolvedRoot, "skills-migration.json")
        : join(REPO_ROOT, "skills-migration.json"),
    );

  const manifestErrors = validateManifestInternal(resolvedManifest);
  if (manifestErrors.length > 0) {
    throw new Error(`Invalid migration manifest:\n- ${manifestErrors.join("\n- ")}`);
  }

  const registryPath = join(resolvedRoot, "skills.json");
  if (!existsSync(registryPath)) {
    throw new Error(`skills.json not found under root: ${resolvedRoot}`);
  }
  const registry = JSON.parse(readFileSync(registryPath, "utf8")) as SkillsRegistry;
  if (!Array.isArray(registry.skills)) {
    throw new Error(`Invalid skills.json under root: ${resolvedRoot}`);
  }

  const unchangedSet = new Set(resolvedManifest.unchanged);
  const newToOld = new Map<string, string>(
    Object.entries(resolvedManifest.renames).map(([oldName, newName]) => [newName, oldName]),
  );

  // When unmigrated skills exist, verify no new name collides with an existing alias.
  const aliasCollisions: string[] = [];
  for (const skill of registry.skills) {
    if (Object.hasOwn(resolvedManifest.renames, skill.name)) {
      const targetNew = resolvedManifest.renames[skill.name];
      for (const other of registry.skills) {
        if ((other.aliases ?? []).includes(targetNew)) {
          aliasCollisions.push(`New name "${targetNew}" collides with existing alias on "${other.name}"`);
        }
      }
    }
  }
  if (aliasCollisions.length > 0) {
    throw new Error(`Invalid migration manifest:\n- ${aliasCollisions.join("\n- ")}`);
  }

  const moves: DirectoryMove[] = [];
  const updates: FileUpdate[] = [];

  for (const skill of registry.skills) {
    let oldName: string | null = null;
    let newName: string | null = null;

    if (unchangedSet.has(skill.name)) {
      oldName = skill.name;
      newName = skill.name;
    } else if (Object.hasOwn(resolvedManifest.renames, skill.name)) {
      oldName = skill.name;
      newName = resolvedManifest.renames[oldName];
    } else if (newToOld.has(skill.name)) {
      oldName = newToOld.get(skill.name) ?? null;
      newName = skill.name;
    } else {
      throw new Error(`Skill "${skill.name}" in skills.json is not listed in the migration manifest`);
    }

    if (!oldName || !newName) continue;

    const categoryDir = resolveSkillParentDir(skill.path);
    const fromDir = `${categoryDir}/${oldName}`;
    const toDir = `${categoryDir}/${newName}`;
    const absFrom = join(resolvedRoot, fromDir);
    const absTo = join(resolvedRoot, toDir);
    const isRenamed = oldName !== newName;

    let activeDir = toDir;
    if (isRenamed) {
      const fromExists = existsSync(absFrom);
      const toExists = existsSync(absTo);

      if (fromExists && toExists) {
        throw new Error(`Both source "${fromDir}" and destination "${toDir}" already exist`);
      }
      if (!fromExists && !toExists) {
        throw new Error(`Skill directory missing for "${skill.name}": neither "${fromDir}" nor "${toDir}" exists`);
      }

      activeDir = fromExists ? fromDir : toDir;
      if (fromExists) {
        moves.push({ oldName, newName, fromDir, toDir });
      }
    } else if (!existsSync(absTo)) {
      throw new Error(`Skill directory missing for "${skill.name}": "${toDir}" does not exist`);
    }

    const currentSkillMdRel = `${activeDir}/SKILL.md`;
    const targetSkillMdRel = `${toDir}/SKILL.md`;
    const absSkillMd = join(resolvedRoot, currentSkillMdRel);
    if (existsSync(absSkillMd)) {
      const original = readFileSync(absSkillMd, "utf8");
      const { nextContent, changes } = transformSkillMd(original, oldName, newName, resolvedManifest);
      if (changes.length > 0 && nextContent !== original) {
        updates.push({ file: targetSkillMdRel, kind: "skill-md", changes, nextContent });
      }
    }

    const currentOpenAiRel = `${activeDir}/agents/openai.yaml`;
    const targetOpenAiRel = `${toDir}/agents/openai.yaml`;
    const absOpenAi = join(resolvedRoot, currentOpenAiRel);
    if (existsSync(absOpenAi)) {
      const original = readFileSync(absOpenAi, "utf8");
      const { nextContent, changes } = transformOpenAiYaml(original, oldName, newName, resolvedManifest);
      if (changes.length > 0 && nextContent !== original) {
        updates.push({ file: targetOpenAiRel, kind: "openai-yaml", changes, nextContent });
      }
    }
  }

  const { nextRegistry, changes: registryChanges } = transformSkillsJson(registry, resolvedManifest);
  if (registryChanges.length > 0 && !isDeepStrictEqual(registry, nextRegistry)) {
    updates.push({
      file: "skills.json",
      kind: "skills-json",
      changes: registryChanges,
      nextContent: `${JSON.stringify(nextRegistry, null, 2)}\n`,
    });
  }

  const compareAscii = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
  moves.sort((a, b) => compareAscii(a.fromDir, b.fromDir));
  updates.sort((a, b) => compareAscii(a.file, b.file));

  return {
    root: resolvedRoot,
    hasDrift: moves.length > 0 || updates.length > 0,
    moves,
    updates,
  };
}

function isTrackedInGit(root: string, relPath: string): boolean {
  const probe = spawnSync("git", ["-C", root, "ls-files", "--error-unmatch", relPath], {
    encoding: "utf8",
  });
  return probe.status === 0;
}

function moveDirectory(root: string, move: DirectoryMove): void {
  if (isTrackedInGit(root, move.fromDir)) {
    const res = spawnSync("git", ["-C", root, "mv", move.fromDir, move.toDir], {
      encoding: "utf8",
    });
    if (res.status !== 0) {
      throw new Error(`git mv ${move.fromDir} -> ${move.toDir} failed: ${res.stderr || res.stdout}`);
    }
    return;
  }

  const absFrom = join(root, move.fromDir);
  const absTo = join(root, move.toDir);
  mkdirSync(dirname(absTo), { recursive: true });
  renameSync(absFrom, absTo);
}

/** Apply a migration plan cleanly and idempotently. */
export function applyMigration(root: string = REPO_ROOT, manifest?: MigrationManifest): ApplyResult {
  const plan = planMigration(root, manifest);
  if (!plan.hasDrift) {
    return { applied: false, movedDirs: 0, updatedFiles: 0, plan };
  }

  for (const move of plan.moves) {
    moveDirectory(plan.root, move);
  }
  for (const update of plan.updates) {
    const absTarget = join(plan.root, update.file);
    writeFileSync(absTarget, update.nextContent, "utf8");
  }

  return {
    applied: true,
    movedDirs: plan.moves.length,
    updatedFiles: plan.updates.length,
    plan,
  };
}

/** Render a deterministic, human-readable report for --check or --write. */
export function formatPlanReport(plan: MigrationPlan, mode: "check" | "write"): string {
  if (!plan.hasDrift) {
    return "OK: 0 directory moves, 0 file updates (tree matches manifest).";
  }

  const lines: string[] = [
    mode === "check"
      ? `DRIFT: ${plan.moves.length} directory move(s), ${plan.updates.length} file update(s) required:`
      : `APPLIED: ${plan.moves.length} directory move(s), ${plan.updates.length} file update(s):`,
  ];

  for (const move of plan.moves) {
    lines.push(`  MOVE ${move.fromDir} -> ${move.toDir}`);
  }
  for (const update of plan.updates) {
    lines.push(`  UPDATE ${update.file} (${update.changes.length} change(s)): ${update.changes.join("; ")}`);
  }

  return lines.join("\n");
}

function parseCliArgs(argv: string[]): {
  mode: "check" | "write";
  root: string;
  manifestPath?: string;
} {
  let hasCheck = false;
  let hasWrite = false;
  let root = REPO_ROOT;
  let manifestPath: string | undefined;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--check") {
      hasCheck = true;
    } else if (arg === "--write") {
      hasWrite = true;
    } else if (arg === "--root") {
      const value = argv[++i];
      if (!value) throw new Error("--root requires a directory argument");
      root = resolve(value);
    } else if (arg === "--manifest") {
      const value = argv[++i];
      if (!value) throw new Error("--manifest requires a file path argument");
      manifestPath = resolve(value);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  if (hasCheck && hasWrite) {
    throw new Error("Cannot pass both --check and --write");
  }

  return {
    mode: hasWrite ? "write" : "check",
    root,
    manifestPath,
  };
}

if (import.meta.main) {
  try {
    const { mode, root, manifestPath } = parseCliArgs(Bun.argv.slice(2));
    const manifest = manifestPath ? loadManifest(manifestPath) : undefined;

    if (mode === "write") {
      const result = applyMigration(root, manifest);
      console.log(formatPlanReport(result.plan, "write"));
      process.exit(0);
    }

    const plan = planMigration(root, manifest);
    console.log(formatPlanReport(plan, "check"));
    process.exit(plan.hasDrift ? 1 : 0);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[migrate-skill-names] ${message}`);
    process.exit(2);
  }
}
