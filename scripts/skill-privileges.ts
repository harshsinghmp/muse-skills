#!/usr/bin/env bun
/**
 * skill-privileges.ts - shared privilege metadata for the skill registry.
 *
 * `skills.json` carries a top-level `privileges{}` map: one level per skill.
 * `destructive` marks skills whose first-class modes remove data or software;
 * skills that can push or deploy but gate destructive steps behind approval
 * stay at `remote-write`. The `standard` selection excludes `destructive`.
 *
 * Used by `scripts/select-skills.ts` and the `muse doctor` audit-posture check.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const PRIVILEGE_LEVELS = ["read-only", "local-write", "remote-write", "destructive"] as const;
export type PrivilegeLevel = (typeof PRIVILEGE_LEVELS)[number];

export interface PrivilegeRegistry {
  skills?: Array<{ name?: string }>;
  privileges?: Record<string, string>;
  selections?: Record<string, { resolve?: string }>;
}

export interface PrivilegeSummary {
  total: number;
  byLevel: Record<PrivilegeLevel, number>;
  unclassified: string[];
  standard: string[];
  excluded: string[];
}

export function isPrivilegeLevel(value: string): value is PrivilegeLevel {
  return (PRIVILEGE_LEVELS as readonly string[]).includes(value);
}

export function summarizePrivileges(registry: PrivilegeRegistry): PrivilegeSummary {
  const names = (registry.skills ?? []).map((skill) => skill.name).filter((name): name is string => Boolean(name));
  const byLevel: Record<PrivilegeLevel, number> = {
    "read-only": 0,
    "local-write": 0,
    "remote-write": 0,
    destructive: 0,
  };
  const unclassified: string[] = [];

  for (const name of names) {
    const level = registry.privileges?.[name];
    if (!level || !isPrivilegeLevel(level)) {
      unclassified.push(name);
      continue;
    }
    byLevel[level] += 1;
  }

  return {
    total: names.length,
    byLevel,
    unclassified,
    standard: names.filter((name) => registry.privileges?.[name] !== "destructive"),
    excluded: names.filter((name) => registry.privileges?.[name] === "destructive"),
  };
}

export function formatPrivilegeSummary(summary: PrivilegeSummary): string {
  if (summary.unclassified.length > 0) {
    return `${summary.unclassified.length} skill(s) without a valid privilege level: ${summary.unclassified.join(", ")}`;
  }
  const levels = PRIVILEGE_LEVELS.map((level) => `${level} ${summary.byLevel[level]}`).join(" · ");
  return `${summary.total} skills · ${levels} · standard ${summary.standard.length} (excludes ${summary.excluded.join(", ")})`;
}

export function loadPrivilegeRegistry(root = join(import.meta.dir, "..")): PrivilegeRegistry {
  return JSON.parse(readFileSync(join(root, "skills.json"), "utf8")) as PrivilegeRegistry;
}
