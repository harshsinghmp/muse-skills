/**
 * support-references — shared registry of references/*.md support documents.
 *
 * A lowercase kebab-case file under `references/` is normally a routed mode.
 * Support references are deliberately non-routed: they are loaded by section
 * from a mode playbook and must never appear in mode tables, mode counts,
 * command exports, dispatch listings, or routing baselines.
 *
 * Keep this the single source of truth for every surface tool.
 */
export const SUPPORT_REFERENCES: Record<string, string[]> = {
  "muse-clean-system-cache": ["candidate-catalog.md"],
  "muse-design": [
    "visual-foundations.md",
    "interface-patterns.md",
    "evidence-protocol.md",
    "decision-adoption.md",
    "web-standards-2027.md",
    "design-critic-2027.md",
    "color-tokens.md",
    "responsive-css.md",
    "semantics-accessibility.md",
    "motion-performance.md",
    "visual-qa.md",
  ],
  "muse-obliterate": ["pacman-orphans.md"],
};

export function supportReferencesFor(skillName: string): Set<string> {
  return new Set(SUPPORT_REFERENCES[skillName] ?? []);
}

export function isSupportReference(skillName: string, fileName: string): boolean {
  return SUPPORT_REFERENCES[skillName]?.includes(fileName) ?? false;
}

/**
 * Legacy support references that existing routing/command surfaces already
 * exposed as routable. Keep them routable so frozen routing fixtures and
 * baselines do not change; only new support references are hidden everywhere.
 */
const LEGACY_ROUTABLE_SUPPORT_REFERENCES = new Set(["muse-clean-system-cache:candidate-catalog.md"]);

export function isNonRoutedSupportReference(skillName: string, fileName: string): boolean {
  if (!isSupportReference(skillName, fileName)) return false;
  return !LEGACY_ROUTABLE_SUPPORT_REFERENCES.has(`${skillName}:${fileName}`);
}
