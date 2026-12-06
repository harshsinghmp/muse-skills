# Muse Skills `muse-*` Namespace Migration Guide (v9.0.0)

**Muse Skills v9.0.0 renames all 45 bare skill names to the `muse-*` prefix while keeping `muse-security` unchanged.** This prevents `[SKILLS_CATEGORY_DIR_CONFLICT]` errors in the `skills` CLI and isolates Muse Skills from user-owned category directories.

---

## Why the Namespace Changed

**Generic bare skill names collide with category directories that hold nested skills.**

The `skills` CLI (`npx skills add`) installs each skill to `<skills-root>/<frontmatter name>`. Before overwriting an existing directory, `findCategoryDirSkills()` scans child folders for nested `SKILL.md` files and `assertNotCategoryDir()` throws `[SKILLS_CATEGORY_DIR_CONFLICT]` if any exist.

When a user or harness organizes third-party skills under a generic folder such as `~/.agents/skills/devops/sdlc-review/SKILL.md` or `~/.agents/skills/research/market-scan/SKILL.md`, bare names like `devops` or `research` hit that guard. Prefixing every department with `muse-` (`muse-devops`, `muse-research`, …) separates Muse Skills from generic folder names.

> [!NOTE]
> Namespacing eliminates collisions with generic category names. It cannot prevent a conflict if a user manually creates a category directory named `muse-devops` containing nested skills.

---

## Upgrade Commands

Choose the upgrade path that matches how your device was installed.

### (a) `npx skills` Users (Global)

**Re-run `npx skills add` to install all 46 `muse-*` skills, then prune legacy bare directories if present.**

```bash
# Install the v9.0.0 muse-* skills globally
npx skills add harshsinghmp/muse-skills

# If upgrading over an older bare-name install, inspect and back up legacy directories/commands
# (optional if you have a repo clone)
bun scripts/muse.ts prune --dry-run
bun scripts/muse.ts prune
```

If you previously installed with `npx skills` without a local clone, check `~/.agents/skills/` and move any leftover bare directories (listed in the mapping table below) out to `~/.agents/skill-backups/` only after verifying they are legacy Muse skills rather than user category folders.

### (b) `bun scripts/muse.ts update` Users (Full Surface)

**Run `bun scripts/muse.ts update` to install `v9.0.0`, back up legacy bare artifacts outside the skills root, and verify the device with `doctor`.**

```bash
# Preview which legacy skill dirs, mirrors, and slash commands would be backed up
bun scripts/muse.ts update --dry-run

# Perform the checksum-verified update, prune legacy artifacts to backup, and run doctor
bun scripts/muse.ts update

# Or inspect and repair an existing v9.0.0 install in place
bun scripts/muse.ts doctor
bun scripts/muse.ts doctor --fix
```

`muse.ts update` and `muse.ts doctor --fix` never delete legacy skill directories or slash commands—they move verified legacy artifacts to `~/.agents/skill-backups/<UTC-timestamp>/` outside `~/.agents/skills/` so nothing is re-discovered as a category directory.

### (c) Project-Scoped Installs

**Pass `--scope project` to `npx skills` or `--project` to `muse.ts update` to upgrade `./.agents/skills`.**

```bash
# Option 1: npx skills (project scope)
npx skills add harshsinghmp/muse-skills --scope project

# Option 2: muse.ts (project scope — backs up legacy project artifacts to ./.agents/skill-backups/)
bun scripts/muse.ts update --project
bun scripts/muse.ts doctor --fix
```

---

## What Remains Compatible (and What Does Not)

**Legacy bare names remain as routing aliases in `skills.json` and `SKILL.md` frontmatter, while install targets and slash commands move to `muse-*`.**

- **Routing aliases preserved**: Every renamed skill retains its old bare name in `aliases:` (`SKILL.md` and `skills.json`) so `muse-secretary` and existing prompts continue resolving bare department references.
- **`npx skills` ignores aliases**: The `skills` CLI reads only frontmatter `name:` for directory placement and discovery, so `npx skills add` always installs into `<skills-root>/muse-<name>`.
- **`muse-security` is unchanged**: It already carried the `muse-` prefix before v9.0.0.
- **Category directories are protected**: `muse.ts` inspects `SKILL.md` frontmatter before pruning. A directory named `<old>` containing nested skills (such as `devops/sdlc-review/SKILL.md`) or a mismatched `name:` is skipped and reported, never moved.
- **User slash commands are protected**: Legacy command files in harness directories are moved to backup only when their filename matches `<old>` or `<old>-<mode>` **and** their contents prove they were generated for that legacy Muse skill (`Autonomous Agency Execution: \`<old>\`` or `~/.agents/skills/<old>/`).

---

## Troubleshooting `[SKILLS_CATEGORY_DIR_CONFLICT]`

**Move or rename the conflicting category directory outside `<skills-root>`—never delete nested user skills.**

1. Read the conflicting path reported by `npx skills` (for example `~/.agents/skills/devops/` or `~/.hermes/skills/research/`).
2. Inspect the contents before taking action:
   - If the folder holds nested third-party skills (`devops/my-tool/SKILL.md`), move or rename that category folder (for example, `mv ~/.agents/skills/devops ~/.agents/skills/custom-devops` or move the nested skills directly into `~/.agents/skills/`).
   - If the folder is an old Muse install (`devops/SKILL.md` with `name: devops`), move it to a backup folder outside `<skills-root>` (`mkdir -p ~/.agents/skill-backups/manual && mv ~/.agents/skills/devops ~/.agents/skill-backups/manual/`).
3. Re-run `npx skills add harshsinghmp/muse-skills` (or `bun scripts/muse.ts update`) and confirm `bun scripts/muse.ts doctor` passes.

---

## Rollback

**Restore legacy directories from the timestamped backup root or reinstall `v8.10.1` to revert.**

```bash
# 1. Reinstall the pre-migration release (example for global muse.ts users)
bun scripts/muse.ts update --ref v8.10.1

# 2. Or move backed-up legacy directories back from the timestamped backup folder
ls ~/.agents/skill-backups/
mv ~/.agents/skill-backups/<UTC-timestamp>/<old-skill> ~/.agents/skills/

# 3. For npx skills users pinning the previous tag
npx skills add harshsinghmp/muse-skills#v8.10.1
```

Because `skills-migration.json` is a 1:1 bidirectional map and backups stay untouched outside `<skills-root>`, rolling back requires no network recovery of custom overrides.

---

## Full Namespace Mapping Table (46 Skills)

All 45 renamed skills and 1 unchanged skill from [`skills-migration.json`](../skills-migration.json):

| Legacy Name | v9.0.0 Name (`muse-*`) | Status |
| :--- | :--- | :--- |
| `accounts` | `muse-accounts` | Renamed (breaking major bump) |
| `analytics` | `muse-analytics` | Renamed (breaking major bump) |
| `animate` | `muse-animate` | Renamed (breaking major bump) |
| `audit` | `muse-audit` | Renamed (breaking major bump) |
| `automation` | `muse-automation` | Renamed (breaking major bump) |
| `brand` | `muse-brand` | Renamed (breaking major bump) |
| `clean-system-cache` | `muse-clean-system-cache` | Renamed (breaking major bump) |
| `client-comms` | `muse-client-comms` | Renamed (breaking major bump) |
| `coach` | `muse-coach` | Renamed (breaking major bump) |
| `code-review` | `muse-code-review` | Renamed (breaking major bump) |
| `content` | `muse-content` | Renamed (breaking major bump) |
| `context-anchor` | `muse-context-anchor` | Renamed (breaking major bump) |
| `coupling-router` | `muse-coupling-router` | Renamed (breaking major bump) |
| `crm` | `muse-crm` | Renamed (breaking major bump) |
| `database` | `muse-database` | Renamed (breaking major bump) |
| `dead-letter` | `muse-dead-letter` | Renamed (breaking major bump) |
| `design` | `muse-design` | Renamed (breaking major bump) |
| `devops` | `muse-devops` | Renamed (breaking major bump) |
| `evidence-ledger` | `muse-evidence-ledger` | Renamed (breaking major bump) |
| `gauntlet-loop` | `muse-gauntlet-loop` | Renamed (breaking major bump) |
| `git` | `muse-git` | Renamed (breaking major bump) |
| `growth` | `muse-growth` | Renamed (breaking major bump) |
| `gtm` | `muse-gtm` | Renamed (breaking major bump) |
| `humanize` | `muse-humanize` | Renamed (breaking major bump) |
| `incident-response` | `muse-incident-response` | Renamed (breaking major bump) |
| `mobile` | `muse-mobile` | Renamed (breaking major bump) |
| `muse-security` | `muse-security` | Unchanged |
| `new-project` | `muse-new-project` | Renamed (breaking major bump) |
| `obliterate` | `muse-obliterate` | Renamed (breaking major bump) |
| `ops` | `muse-ops` | Renamed (breaking major bump) |
| `paidads` | `muse-paidads` | Renamed (breaking major bump) |
| `periodic-retreat` | `muse-periodic-retreat` | Renamed (breaking major bump) |
| `pua` | `muse-pua` | Renamed (breaking major bump) |
| `qa-launch` | `muse-qa-launch` | Renamed (breaking major bump) |
| `research` | `muse-research` | Renamed (breaking major bump) |
| `retain` | `muse-retain` | Renamed (breaking major bump) |
| `refactor` | `muse-refactor` | Renamed (breaking major bump) |
| `relay` | `muse-relay` | Renamed (breaking major bump) |
| `sales-enablement` | `muse-sales-enablement` | Renamed (breaking major bump) |
| `secretary` | `muse-secretary` | Renamed (breaking major bump) |
| `seo` | `muse-seo` | Renamed (breaking major bump) |
| `smm` | `muse-smm` | Renamed (breaking major bump) |
| `telegram` | `muse-telegram` | Renamed (breaking major bump) |
| `updateagents` | `muse-updateagents` | Renamed (breaking major bump) |
| `updatedocs` | `muse-updatedocs` | Renamed (breaking major bump) |
| `webdev` | `muse-webdev` | Renamed (breaking major bump) |
