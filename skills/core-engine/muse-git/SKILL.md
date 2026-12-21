---
name: muse-git
aliases: ["git-flow","git-lifecycle","github-workflow","git-workflow","github-release","git"]
description: "Autonomous end-to-end Git & GitHub release engine: 9-tier anti-slop issue triage, strict 4-phase branching (dev/master/release/feat, optionally production), surgical test gating, automated doc sync, PR review gates, GitHub SEO & Open Graph asset tuning, production release cuts with semver tagging, and branch cleanup. Trigger when asked to: 'manage git workflow', 'triage issues', 'create PR', 'release project', 'cut release', 'run git', 'sync github seo', or 'execute release lifecycle'."
argument-hint: "[triage|branch|pr|pr-check|release|cleanup|resolve|history|audit|mine]"
user-invocable: true
version: 2.0.0
author: Harsh Singh
license: LicenseRef-MITNC-1.0
platforms: [macos, linux, windows]
category: core-engine
metadata:
  skill_orchestration:
    pre: ["muse-updatedocs", "muse-code-review"]
    optional: ["muse-gauntlet-loop"]
  category: core-engine
  priority: 3
  aliases: ["git-flow","git-lifecycle","github-workflow","git-workflow","github-release","git"]
  suggested_skills: ["muse-code-review","muse-updatedocs","muse-updateagents","muse-gauntlet-loop"]
  hermes:
    tags: [git, github, release, pr, triage, branching, semver, workflow, devops, seo]
    related_skills: [muse-code-review, muse-updatedocs, muse-updateagents, muse-gauntlet-loop]
    suggested_skills: [muse-code-review, muse-updatedocs, muse-updateagents, muse-gauntlet-loop]
    requires_tools: [bash, run_command, view_file, write_to_file]
  openclaw:
    category: core-engine
    suggested_skills: [muse-code-review, muse-updatedocs, muse-updateagents, muse-gauntlet-loop]
    primary_triggers: ["manage git workflow","triage issues","create PR","release project","cut release","run git","sync github seo","execute release lifecycle"]
    requires_tools: [bash, run_command, view_file, write_to_file]
  compatibility: [hermes, openclaw, claude-code, codex, cursor, gemini-cli, opencode]
---

# 🐙 Git — Autonomous End-to-End Release & GitHub Lifecycle Engine

> **Aliases**: `git-flow` | `git-lifecycle` | `github-workflow` | `git-workflow` | `github-release`

Autonomous, vendor-neutral Git and GitHub release orchestrator. Enforces the strict **4-Phase Branch Model** (`master` production, `dev` staging, `release/vX.Y.Z` cuts, `feature/*` lanes), 9-tier anti-slop issue triage, automated documentation synchronization, GitHub SEO/metadata tuning, semantic release tagging, and post-release cleanup.

---

## When to Use

Execute this skill when:
- Triage and classify incoming GitHub issues or bug reports before writing code.
- Starting feature or bugfix development that requires a clean branch from `dev`.
- Preparing a pull request with verified test evidence, secret scanning, and automated doc updates.
- Optimizing GitHub repository SEO, topics, tags, descriptions, and README visual hierarchy.
- Cutting a production release: staging on `release/vX.Y.Z`, merging into protected `master`, tagging with SemVer (`vX.Y.Z`), back-merging to `dev`, and publishing GitHub release notes.
- Drafting, formatting, or auditing GitHub release notes for a major, minor, patch/hotfix, or prerelease tag.
- Cleaning up merged local and remote branches safely after a sprint or milestone.

Do **NOT** use this skill for:
- One-line scratch edits in untracked local exploration workspaces.
- Committing directly to `master` (commits to `master` are strictly prohibited).

---

### Anti-Triggers
Not for code correctness review (code-review), CI/CD configuration (devops), or documenting shipped changes (updatedocs).

## Quick Reference

### The 11-Phase Lifecycle Protocol

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│                       11-PHASE LIFECYCLE PIPELINE                           │
├─────────────────────────────────────────────────────────────────────────────┤
│ 1. Issue Intake & 9-Tier Anti-Slop Triage                                   │
│ 2. Feature Branch Creation from dev (feat/*, fix/*)                         │
│ 3. Surgical Code Edits & Local Gate (bun test, tsc, secret scan)             │
│ 4. Documentation & Changelog Sync (updatedocs)                              │
│ 5. GitHub SEO, Open Graph & README Copywriting Pass                         │
│ 6. PR Creation Against dev with Evidence Receipt                            │
│ 7. Staging Integration & Merge into dev                                     │
│ 8. Cut release/vX.Y.Z from dev & Bump package.json                          │
│ 9. Production Merge into master (no-ff) + Tag vX.Y.Z + GitHub Release       │
│ 10. Back-Merge master into dev                                              │
│ 11. Branch Cleanup & Linked Issue Closure                                   │
└─────────────────────────────────────────────────────────────────────────────┘
```
## Modes

| Mode | Covers | Loads ONLY |
| :--- | :--- | :--- |
| `triage` | Issue intake + triage + thread read + dup sweep | `anti-slop-triage.md` + `issue-to-pr-discipline.md` |
| `branch` | Branch creation + worktree lanes | `branching-and-release-matrix.md` + `worktree-parallel-lanes.md` |
| `pr` | Surgical gate + docs + SEO + PR open + staging + honest CI | `issue-to-pr-discipline.md` + `github-seo-and-presentation.md` |
| `pr-check` | Inspect CI checks on open PR, pull failure logs, extract failure snippet, `--json` machine-readable output | `pr-checks.md` |
| `release` | Release branch + sanitization + semver + tag + back-merge | `monorepo-and-sanitization.md` + `branching-and-release-matrix.md` + `RELEASE-NOTES.md` (template) |
| `cleanup` | Pruning + worktree audit | `worktree-parallel-lanes.md` |
| `resolve` | Conflict resolution | `conflict-resolution-and-recovery.md` |
| `history` | Session-linked commit history | `history.md` |
| `audit` | "audit git", "branch hygiene", "commit audit", "workflow audit", "gitignore audit" — History, secret exposure, and .gitignore wildcard trap/cache audit | `audit.md` + `exposure-audit.md` + `gitignore-audit.md` |
| `mine` | "mine conventions", "extract PR rules", "audit commit", "synthesize guidelines" | `convention-mining.md` |
| **anti-slop-triage** | Anti-Slop Issue & PR Triage Guide | [references/anti-slop-triage.md](references/anti-slop-triage.md) |
| **branching-and-release-matrix** | Branching, Commits & Release Matrix | [references/branching-and-release-matrix.md](references/branching-and-release-matrix.md) |
| **conflict-resolution-and-recovery** | ⚔️ Merge Conflict Resolution & Git Recovery Playbook | [references/conflict-resolution-and-recovery.md](references/conflict-resolution-and-recovery.md) |
| **convention-mining** | Automated PR & Commit Convention Mining Engine | [references/convention-mining.md](references/convention-mining.md) |
| **exposure-audit** | Git Secret Exposure Auditing & History Sanitization | [references/exposure-audit.md](references/exposure-audit.md) |
| **github-seo-and-presentation** | GitHub SEO, Presentation & Copywriting Guide | [references/github-seo-and-presentation.md](references/github-seo-and-presentation.md) |
| **gitignore-audit** | Recursive .gitignore Wildcard Traps & Cache Auditing | [references/gitignore-audit.md](references/gitignore-audit.md) |
| **issue-to-pr-discipline** | Issue-to-PR Discipline | [references/issue-to-pr-discipline.md](references/issue-to-pr-discipline.md) |
| **monorepo-and-sanitization** | 📦 Monorepo Tagging & Pre-Release Sanitization Protocol | [references/monorepo-and-sanitization.md](references/monorepo-and-sanitization.md) |
| **pr-checks** | Git Skill | [references/pr-checks.md](references/pr-checks.md) |
| **report-template** | Run Report Template | [references/report-template.md](references/report-template.md) |
| **worktree-parallel-lanes** | 🌲 Worktree Parallel Lanes Protocol | [references/worktree-parallel-lanes.md](references/worktree-parallel-lanes.md) |

Token rule: in a mode, load only the references in its row — never the full set.


### Support references (load on topic)

Loadable by topic; also routable as `/git-<file>` commands (not separate routed modes):

- [report-template.md](references/report-template.md)

## Verification

Run before reporting completion:
- [ ] Pre-flight context and documentation freshness verified (`CACHE_HIT` or synchronized)
- [ ] Target branch exists (or was created) from `dev`
- [ ] Current branch ≠ `master` (commits to master forbidden)
- [ ] `bun test` passes with ≥1 updated test file
- [ ] No secrets in staged files (scan `sk-*`, `ghp_*`)
- [ ] Commit message follows Conventional Commits `<type>(<scope>): <subject>`
- [ ] .gitignore passes wildcard trap and index cache audit (`gitignore-audit.ts --audit && --check-tracked`)
- [ ] PR description includes test-evidence refs and deploy notes
- [ ] Changelog entry added (not under `### Unreleased` alone)
- [ ] Release notes follow the tier template: concrete title, human lead, attributed changes, compare link, no placeholders
- [ ] `.agents/artifacts/WORKTREE-LEASE.md` released (if held)

For shared-worktree safety: `bun skills/context-orchestration/muse-coupling-router/scripts/worktree-lease.ts probe` checks `WORKTREE-LEASE.md` before git mutations.

Full audit-mode spec: `skills/references/audit-mode-guidance.md`.

### Review-mode substeps (invoked from `pr` after the PR is open)

- **code-review-comments** — review comments arrived on the PR: fetch → number + summarize each → apply selected fixes. Delegates to `code-review` (receive mode) for the actual feedback triage. Use when a review round lands and you need to triage, acknowledge, and clear comments before merging.
- **pr-check** — CI checks failed on the open PR: inspect → pull failure logs → extract the failure snippet → `--json` machine-readable output + human-readable fix plan. Use before merging when CI is red; does not implement fixes, only diagnoses.

### 9-Tier Anti-Slop Classification Matrix

| Classification | Meaning | Action |
| :--- | :--- | :--- |
| `actionable-bug` | Reproducible defect with clear error trace | Create `fix/*` branch from `dev` |
| `actionable-feature` | Scoped request matching product roadmap | Create `feat/*` branch from `dev` |
| `actionable-docs` | Missing, stale, or conflicting documentation | Run `updatedocs` or `docs/*` branch |
| `duplicate` | Another issue/PR covers identical outcome | Link canonical ticket; close duplicate |
| `spam-or-promotion` | Irrelevant marketing or malicious content | Close immediately with summary note |
| `generated-slop` | Mechanically generated or ungrounded diffs | Reject or demand narrow reproducer |
| `unsafe-or-secret` | Exposes tokens, keys, or exploit payloads | Move to private path; redact secrets |
| `not-reproducible` | Lacks runtime environment or steps | Request reproducer before writing code |
| `externally-blocked`| Blocked on external API or credential | Defer with explicit unblock condition |

### Branching Rules & Permissions

| Branch | State | Protection | Allowed Source | Allowed Target |
| :--- | :--- | :--- | :--- | :--- |
| `master` | Production | Protected | `release/*`, `hotfix/*` | Deployment |
| `dev` | Staging | Active Target | `feat/*`, `fix/*`, `master` | `release/*` |
| `feat/*` | Working | Working branch | `dev` | `dev` |
| `fix/*` | Working | Working branch | `dev` | `dev` |
| `release/*` | Staging | Release branch | `dev` | `master` & `dev` |
| `hotfix/*` | Urgent | Hotfix branch | `master` | `master` & `dev` |

---

## Operational Safety

Git commands change state by default. Before any destructive, remote-changing,
or history-rewriting action (`reset --hard`, `clean -fd`, `push --force*`,
`push --delete`, `worktree remove`, `filter-repo`), follow the shared contract in
[secure operations](../../references/secure-operations.md)
(`skills/references/secure-operations.md`): state the blast radius, take a
snapshot, get explicit approval, verify, and keep the rollback ready. Never hide
a failure on a mutation step with `|| true` or `2>/dev/null`.

---

## Procedure

### Phase 0: Pre-Flight Context & Doc Sync Gate, Dynamic `.gitignore` & Workspace Security
Before executing any Git operations or staging commits, verify context synchronization and repository hygiene:

1. **Pre-Flight Context & Doc Freshness Gate (Zero Token Waste)**:
   - Check if `updateagents` and `updatedocs` are already fresh from the current turn or last message (`bun skills/core-engine/muse-git/scripts/git-preflight.ts --preflight-check`).
   - If fresh (`CACHE_HIT`), skip execution immediately to avoid burning 10,000–30,000 tokens on redundant passes.
   - If drift is detected, run `bun skills/core-engine/muse-git/scripts/git-preflight.ts --preflight-run` to synchronize context (`updateagents`) first, then documentation (`updatedocs`), and record cache receipts before staging commits.

2. **Dynamic `.gitignore` Seeding**:
   ```bash
   if [ ! -f ".gitignore" ]; then
     echo "🛡️ .gitignore missing. Seeding hardened Zero-Leakage template from updateagents..."
     TEMPLATE_PATH="$(git rev-parse --show-toplevel 2>/dev/null)/updateagents/templates/gitignore.template"
     if [ -f "$TEMPLATE_PATH" ]; then
       cp "$TEMPLATE_PATH" .gitignore
     else
       cat > .gitignore << 'EOF'
.e[n]v
.e[n]v.*
!.e[n]v.example
node_modules/
dist/
build/
.worktrees/
worktrees/
.agents/
.gemini/
.claude/
.cursor/
.DS_Store
*.log
EOF
     fi
     git add .gitignore
     git commit -m "chore(git): seed hardened zero-leakage .gitignore"
   else
     # Ensure worktrees directory is ignored
     if ! git check-ignore -q .worktrees 2>/dev/null; then
       echo -e "\n# Git Worktrees\n.worktrees/\nworktrees/" >> .gitignore
     fi
   fi
   ```

3. **`.gitignore` Wildcard Trap & Tracked Index Cache Audit**:
   Audit `.gitignore` rules for negative parent directory exclusion traps (`dir/` pruning `!dir/file`) and index cache leaks:
   ```bash
   bun skills/core-engine/muse-git/scripts/gitignore-audit.ts --audit
   bun skills/core-engine/muse-git/scripts/gitignore-audit.ts --check-tracked
   ```
   If parent traps exist, automatically fix them with `bun skills/core-engine/muse-git/scripts/gitignore-audit.ts --fix`.

### Phase 1: Issue Intake & Anti-Slop Triage
1. View issue details using GitHub CLI:
   ```bash
   gh issue view <issue-id>
   ```
2. Classify against the 9-tier taxonomy.
3. If non-actionable, comment with clear evidence and close or defer.
4. If actionable, note the exact minimal scope and proceed to Phase 2.

### Phase 2: Feature Branch Creation & Worktree Parallel Lanes
Choose the execution lane appropriate for your environment:

#### Option A: Worktree Parallel Lane (Recommended for Multi-Agent Workflows & Active Watchers)
Protects running dev servers (`bun dev`), file watchers, and parallel subagents from branch-switching churn:
1. **Detect Existing Isolation & Submodule Guard**:
   ```bash
   GIT_DIR=$(cd "$(git rev-parse --git-dir)" 2>/dev/null && pwd -P)
   GIT_COMMON=$(cd "$(git rev-parse --git-common-dir)" 2>/dev/null && pwd -P)
   SUBMODULE=$(git rev-parse --show-superproject-working-tree 2>/dev/null)
   # If GIT_DIR != GIT_COMMON and no SUBMODULE, already in a worktree—work in place!
   ```
2. **Create Worktree Lane**:
   ```bash
   git checkout dev && git pull origin dev
   git worktree add .worktrees/feat-<slug> -b feat/<issue-id>-<slug> dev
   cd .worktrees/feat-<slug>
   ```
3. **Bootstrap & Verify Clean Baseline**:
   ```bash
   if [ -f package.json ]; then bun install || npm install; elif [ -f Cargo.toml ]; then cargo check; fi
   bun test || npm test || cargo test
   ```
*(For detailed worktree mechanics, see [Worktree Parallel Lanes](references/worktree-parallel-lanes.md)).*

#### Option B: In-Place Working Tree Lane (Standard Single-Agent Fallback)
Used when sandboxing restricts worktrees or for simple isolated edits:
1. Ensure working tree is clean and `dev` is up to date:
   ```bash
   git checkout dev && git pull origin dev
   git checkout -b feat/<issue-id>-<slug> dev
   ```

### Phase 3: Surgical Implementation, Interactive Rebase & Local Verification Gate
1. Implement the requested changes following the **Surgical Changes Doctrine** (touch only what is necessary; no unrequested refactors of adjacent code).
2. **Interactive Rebase & Atomic Commits**:
   - Keep commits atomic and self-contained.
   - Clean up intermediate checkpoint commits before pushing:
     ```bash
     git rebase -i dev  # Squash fixups, clean up commit messages
     ```
   - When updating a remote feature branch, always use `--force-with-lease` (never bare `--force` and never on shared branches).
3. Execute the verification suite:
   ```bash
   # Run tests
   bun test
   # Run type checks
   tsc --noEmit
   # Run pre-ship secret scan. Fail closed: a scanner error is never a pass,
   # and a finding is never echoed into the terminal or a report.
   if ! bun run secret-scan .; then
     echo "🚨 Secret scan found credentials or failed to run. Stop and remediate; never paste the match into chat or logs." >&2
     exit 1
   fi
   ```
4. Commit using Conventional Commits format:
   ```bash
   git status --short          # review every line before staging
   git add <explicit paths>    # never `git add -A` / `git add .`
   git commit -m "feat(<scope>): <imperative summary> (Closes #<issue-id>)"
   ```
   The commit message must match `git show --stat HEAD`.

### Phase 4: Documentation Synchronization (`updatedocs`)
1. Invoke `updatedocs` to synchronize project context with new code behavior:
   ```bash
   # Update CHANGELOG.md under [Unreleased] following the High-Signal Feature Craft Standard
   # (Section 4 in updatedocs/references/CHANGELOG-POLICY.md: thematic naming, multi-category, PR links)
   # Synchronize .agents/context/current.md
   ```
2. If docs were updated, commit:
   ```bash
   git add CHANGELOG.md .agents/context/
   git commit -m "docs(<scope>): update documentation and changelog"
   ```

### Phase 5: GitHub SEO, Open Graph & Presentation Polish
1. Audit and sync repository topics, description, and homepage:
   ```bash
   gh repo edit --add-topic "ai-agents,developer-tools,agent-skills,devops,release-automation"
   gh repo edit --description "Autonomous end-to-end Git release engine with anti-slop issue triage and automated doc sync."
   ```
2. Verify social preview card exists in `assets/banner.svg` or `assets/banner.png`.
3. Check README visual layout against Refactoring UI standards (clean badges, scannable tables, crisp typography, copy-paste quickstart).

### Phase 6: Pull Request Creation & Review Gate
1. Push the branch to remote:
   ```bash
   git push -u origin feat/<issue-id>-<slug>
   ```
2. Open PR against `dev`:
   ```bash
   gh pr create --base dev --title "feat(<scope>): <summary>" --body "$(cat << 'EOF'
   ### Summary
   - Concise summary of changes.

   ### Verification Evidence
   - [x] All automated tests pass (`bun test`).
   - [x] Static type check passes (`tsc --noEmit`).
   - [x] Pre-ship secret scan passed.
   - [x] Documentation synchronized.

   Closes #<issue-id>
   EOF
   )"
   ```

2b. **Clean-PR branch (GSD scaffolding filter, micro).** When the branch carries
GSD planning commits (`.planning/` artifacts: PLAN.md, SUMMARY.md, STATE.md),
mint a reviewer-facing branch with only code commits so the PR diff stays clean.

   Source: `tomascortereal/claude-code-setup` `gsd-pr-branch` (same shape in
   `open-gsd/gsd-core`), raw SKILL.md fetched per lane-a-skillshub-remainder.md
   #11; enrich-only, no new skill or mode.

   **Approval gate:** this rewrites a disposable branch. Get explicit approval,
   require a clean working tree (never discard uncommitted edits silently), and
   keep the full branch as the build record. If anything fails, stop and keep
   the `-pr` branch for recovery; never skip the commit.
   ```bash
   set -euo pipefail
   if [ -n "$(git status --porcelain)" ]; then
     echo "Working tree is dirty. Snapshot first: git stash push -u -m clean-pr-snapshot"; exit 1
   fi
   git checkout -b feat/<issue-id>-<slug>-pr <base>
   git log --reverse --format=%H <base>..feat/<issue-id>-<slug> | while read c; do
     git cherry-pick -n "$c" || { echo "cherry-pick failed: $c (branch kept for recovery)"; exit 1; }
     if [ -d .planning ]; then
       git reset -q HEAD -- '.planning'                       # disposable -pr branch only
       git checkout -q -- '.planning'                         # drop GSD scaffolding from this branch
     fi
     git commit -C "$c" --allow-empty --allow-empty-message || { echo "commit failed: $c"; exit 1; }
   done
   ```
   Open (or retarget) the PR from the `-pr` branch; keep the full branch as the
   build record. Skip entirely when no `.planning/` commits exist.

3. After the PR is open and CI runs, use review-mode substeps as needed:   - **pr-check** — if CI is red: inspect failing checks, pull the failure logs, extract the failure snippet, produce `--json` machine-readable output + a human-readable fix plan. Does not implement fixes; diagnoses so the right mode (or a human) can.
   - **code-review-comments** — if review comments arrive: fetch → number + summarize each comment → apply selected fixes (delegates to `code-review` receive mode for the actual triage).

### Phase 7: Staging Integration & Conflict Resolution Playbook (`dev`)
1. Verify CI workflow passes:
   ```bash
   gh pr checks
   ```
2. **Merge Conflict Resolution (If conflicts occur during staging)**:
   - **Scope Assessment**:
     ```bash
     git diff --name-only --diff-filter=U
     ```
   - **Rebase vs. Merge Decision**: Rebase feature branches (`git rebase dev`); never rebase or force-push shared branches (`dev`, `master`). Use `--force-with-lease` on feature branches.
   - **Emergency Abort & Code Extraction**: If rebase loops or diverges catastrophically:
     ```bash
     git rebase --abort 2>/dev/null || git merge --abort 2>/dev/null
     git show feat/<slug>:path/to/file > /tmp/recovered-file
     # Reset branch to latest dev, re-apply extracted files, test, and commit cleanly
     ```
   - **Reflog Safety Net**: Recover lost states with `git reflog -n 25` and `git checkout -b recovery-branch HEAD@{n}`.
   *(For full details, see [Conflict Resolution & Recovery Playbook](references/conflict-resolution-and-recovery.md)).*
3. Merge PR into `dev` using squash or linear rebase:
   ```bash
   gh pr merge --squash --delete-branch=false
   git checkout dev && git pull origin dev
   ```

### Phase 8: Cut Production Release Branch & Pre-Release Sanitization Gate
1. **Pre-Release Sanitization Gate**:
   - Sweep and purge uncommitted scratch files (`SESSION.md`, `planning/`, `screenshots/`, `test-*.ts`, `scratch/`).
   - Audit repository visibility and licensing:
     ```bash
     VISIBILITY=$(gh repo view --json visibility -q '.visibility' 2>/dev/null || echo "UNKNOWN")
     # Ensure private client repos carry proprietary notices and package.json has "private": true
     ```
   - **Synthetic ADE/IDE Artifact Sweep**: Audit for and unwrap any synthetic ADE/IDE placeholders before release:
     ```bash
     if rg "\[\[ORCA_RICH_MD|<antArtifact|\[cursor:|<<<windsurf" . --exclude-dir={.git,node_modules,dist,.worktrees}; then
       echo "🚨 Synthetic ADE/IDE artifacts detected! Run 'bun skills/core-engine/muse-updateagents/scripts/updateagents.ts . --sanitize' before release."
       exit 1
     fi
     ```
2. **Determine SemVer Version & Monorepo Tag Scoping**:
   - Auto-detect monorepo (`pnpm-workspace.yaml`, `packages/`, `lerna.json`, `turbo.json`):
     - Monorepo format: `{package-name}-v{semver}`
     - Standard single package: `v{semver}`
   - **Pre-Tag Gate** (run this *before* `git tag`, not after):
     ```bash
     set -euo pipefail
     git fetch origin "$PRODUCTION_BRANCH" --quiet
     # 1. the tag must point at what production actually is
     test "$(git rev-parse HEAD)" = "$(git rev-parse "origin/$PRODUCTION_BRANCH")" \
       || { echo "🚨 HEAD is not origin/$PRODUCTION_BRANCH — fetch and merge first."; exit 1; }
     # 2. a tag is write-once; refuse rather than re-point it
     git tag -l "$TAG_NAME" | grep -q "^${TAG_NAME}$" && { echo "🚨 Tag $TAG_NAME already exists locally."; exit 1; }
     git ls-remote --tags origin "refs/tags/$TAG_NAME" | grep -q "$TAG_NAME" \
       && { echo "🚨 Tag $TAG_NAME already exists on the remote."; exit 1; }
     # 3. every version surface must agree before an immutable artifact exists
     #    (package manifest, changelog heading, release notes, docs ledger)
     ```

     **Why before and not in CI**: a tag-triggered workflow runs the workflow file **from the tag**, not from the production branch. A broken workflow inside a tag cannot be repaired by re-running it — the only fix is deleting and re-creating a published tag. Verify first, and make the release step dispatchable (`workflow_dispatch`) so a workflow bug is fixable without touching a tag.
   *(For sanitization & monorepo rules, see [Monorepo & Sanitization Protocol](references/monorepo-and-sanitization.md)).*
3. Cut release branch from updated `dev`:
   ```bash
   git checkout -b release/vX.Y.Z dev
   ```
4. Bump version in `package.json` and stamp `CHANGELOG.md` with version and release date:
   - Audit `CHANGELOG.md` against the High-Signal Feature Craft Standard (`updatedocs/references/CHANGELOG-POLICY.md`).
   - Append the comparison diff URL before the release divider:
     `**Full Changelog**: https://github.com/<owner>/<repo>/compare/v<PREV>...v<NEW>`
5. Commit release preparation:
   ```bash
   git add package.json CHANGELOG.md
   git commit -m "chore(release): vX.Y.Z"
   ```

### Phase 9: Production Merge & Semantic Tagging
1. Switch to `master` and merge the release branch with `--no-ff`:
   ```bash
   git checkout master
   git pull origin master
   git merge --no-ff release/vX.Y.Z -m "Release: vX.Y.Z"
   git push origin master
   ```
2. Create annotated tag and push:
   ```bash
   git tag -a vX.Y.Z -m "release: vX.Y.Z"
   git push origin vX.Y.Z
   ```
3. Create the GitHub release with release notes:
   - Pick the tier: major, minor, patch/hotfix, or prerelease.
   - Draft the lead, highlights, categorized changes, contributors, and compare link from the frozen tag range using [Release Notes Template](RELEASE-NOTES.md). `gh release create --generate-notes` is raw material, never the published note.
   - Run the template's quality gate — every change carries a maintainer and PR number, breaking changes come first, and no placeholders remain.
   ```bash
   gh release create vX.Y.Z --title "<Product> vX.Y.Z — <Tagline>" --notes-file RELEASE_NOTES.md
   gh release view vX.Y.Z   # read the rendered note, not the source
   ```

### Phase 10: Back-Merge to `dev`
1. Merge `master` back into `dev` to keep staging strictly synchronized:
   ```bash
   git checkout dev
   git merge master
   git push origin dev
   ```

### Phase 11: Safe Branch Pruning, Worktree Teardown & Issue Closure
1. Delete local and remote feature/release branches safely. Snapshot first and
   require approval; `git branch -d` refuses unmerged branches by design:
   ```bash
   # Approval gate: quote the branches, confirm they are merged into dev, and
   # keep a snapshot: git branch backup/cleanup-$(date +%Y%m%d-%H%M%S) <branch>
   for BRANCH in "feat/<issue-id>-<slug>" "release/vX.Y.Z"; do
     if git show-ref --verify --quiet "refs/heads/$BRANCH"; then
       git branch -d "$BRANCH"
     else
       echo "Local branch already absent: $BRANCH"
     fi
     if git ls-remote --exit-code --heads origin "$BRANCH" >/dev/null; then
       git push origin --delete "$BRANCH"
     else
       echo "Remote branch already absent: $BRANCH"
     fi
   done
   ```
2. **Safe Bulk Branch Pruning** (Sweeps merged branches while protecting `dev`, `master`, and `main`):
   ```bash
   git branch --merged dev | (rg -v '^\*|main|master|dev|develop' 2>/dev/null || grep -vE '^\*|main|master|dev|develop') | xargs -r git branch -d
   git fetch --prune
   ```
3. **Worktree Teardown** (If feature lane was executed in a worktree):
   ```bash
   cd "$MAIN_REPO_ROOT"
   # Approval gate: only after the Worktree Audit classifies this lane as
   # candidate-merged. It refuses when dirty or untracked; never add --force.
   git worktree remove .worktrees/feat-<slug>
   git worktree prune
   ```
4. Close linked issues with release receipts:
   ```bash
   gh issue close <issue-id> --comment "Resolved and released in vX.Y.Z."
   ```
5. **Post-merge workspace sweep**: remove regenerable build/test/scratch leftovers with explicit paths only (never `git clean -fdx`) and record the reclaimed space in the run report. The approval gate in [secure operations](../../references/secure-operations.md) applies.
*(For worktree audit taxonomy before deleting anything, see [Worktree Parallel Lanes](references/worktree-parallel-lanes.md) § Worktree Audit.)*

---

## Pitfalls

- **Never Commit Directly to `master`**: Direct commits to `master` violate production protection invariants. All changes must arrive via `dev` and `release/*`.
- **Never Skip the Verification Gate**: Merging unverified PRs introduces regressions and breaks staging pipelines. Always run tests and secret scans before opening or merging PRs.
- **Never Leave Stale Branches**: Unmerged or orphaned branches create cognitive clutter and trigger spurious merge conflicts. Clean up immediately after release.
- **Never Include Unredacted Credentials**: Scan diffs for `.env` files, API keys (`sk-*`, `ghp_*`), and private tokens before pushing.
- **No Vague Commit Messages**: Messages like "fixes bug" or "updates" are strictly forbidden. Always use Conventional Commits with scope and rationale.
- **Never Force-Push Shared Branches**: `--force-with-lease` is permissible only on isolated feature branches; force-pushing `dev` or `master` is catastrophic.
- **Annotated tag pushes carry tagger identity.** A `git tag -a` stores the committer's email in the tag object, so the same email-privacy rule as commits applies: use the noreply address (the repo's configured identity) or the push is rejected. Lightweight tags (`git tag vX.Y.Z`) do not, but annotated tags do. The same applies to merge commits (e.g. back-merging `main` into `dev`) — set the identity or amend with `--reset-author`.
- **Never commit ordinary work on an integration branch.** `git checkout <branch>` can silently fall through, so "I was on the wrong branch" is invisible until the push — it happened three times in one session. Install a pre-commit guard that refuses non-merge commits on `main`/`master`/`trunk`/`dev`, with `MERGE_HEAD` exempted: back-merging production into the integration branch is a normal, intended commit on those branches. Recovering afterwards always costs a branch dance (`git reset --soft HEAD~1 && git switch -c feat/x`), so catch it before the commit exists.
- **Make a release resumable.** A release that fails at step 6 of 9 (a stale docs ledger, a formatting gate) leaves a half-written tree; re-running from the top rewrites files that were already correct, and hand-fixing risks shipping a half-stamped version. Record completed steps in a state file outside the work tree (e.g. `.git/<tool>-state.json`), skip them on `--resume`, and make every step idempotent.
- **Verify the current branch before any write, amend, or push.** `git checkout <branch>` can silently fall through to `dev` when the target is missing or ambiguous. Run `git branch --show-current` immediately before committing, amending, tagging, or pushing; a merge/amend/tag created on the wrong branch wastes a release cycle.
- **`gh pr merge --delete-branch` fails when that branch is checked out.** Switch off the branch (e.g. `git checkout dev`) before merging, or delete the branch in a separate step after the merge.
- **`gh api` branch-protection context changes need POST, not PATCH.** `gh api -X PATCH .../branches/<b>/protection/required_status_checks` does not add contexts reliably; POST to `.../required_status_checks/contexts` with `contexts[]=name` is the working call. Verify with a GET afterwards.
- **Process-spawning tests need explicit timeout headroom.** CLI/process tests that spawn subprocesses routinely exceed default 5s caps on CI (e.g. 15015ms vs 15000ms). Give explicit headroom in the test rather than weakening assertions; flaky red on a clean tree is a timeout, not a regression.
- **Landing Gate (delivery is not commitment)**: A commit is not a delivery. Work is LANDED only when reachable from the integration branch on the remote; until then it is LOCAL. The words landed/shipped/merged/released/deployed/"verified on <branch>" may be used only after the gate exits 0 in the same session. Verdicts that cannot be confused: `LANDED`/`LOCAL`, `REVIEWABLE`/`NOT REVIEWABLE` — never "NOT LANDED" (it contains "LANDED"). Run `bun run check:landed` (or the repo's equivalent) and include the Remote state block in the close-out. If you cannot push, say `LOCAL`. Full standard: `.agents/standards/landing-gate.md`.
- **Stuck?** See [Troubleshooting](references/TROUBLESHOOTING.md) for symptom → one-command fix → deeper link.

---

## Verification

Before marking this skill complete, verify:
1. `git status` shows a clean working tree.
2. `master` and `dev` branch pointers are properly synchronized.
3. Feature branch is cut strictly from `dev` (in-place or via `.worktrees/`).
4. Tests and secret scans pass cleanly.
5. GitHub release is published with valid tag `vX.Y.Z` (or `{package}-vX.Y.Z` in monorepos) and notes that pass the release-notes quality gate.
6. Obsolete feature branches and worktrees have been deleted locally and remotely.
7. Delivery uses the [run report template](references/report-template.md) — fill it at delivery.
8. Landing Gate exits 0 (or the report says LOCAL with the remaining steps).

---

## References

- 🌲 [Worktree Parallel Lanes Protocol](references/worktree-parallel-lanes.md)
- ⚔️ [Merge Conflict Resolution & Git Recovery Playbook](references/conflict-resolution-and-recovery.md)
- 📦 [Monorepo Tagging & Pre-Release Sanitization Protocol](references/monorepo-and-sanitization.md)
- 📝 [Release Notes Template](RELEASE-NOTES.md)
- 🌳 [Branching, Commits & Release Matrix](references/branching-and-release-matrix.md)
- 🛡️ [Anti-Slop Issue Intake Matrix](references/anti-slop-triage.md)
- 🎨 [GitHub SEO & Open Graph Presentation Guide](references/github-seo-and-presentation.md)
- 📥 [Issue-to-PR Discipline](references/issue-to-pr-discipline.md)
- 🕘 [Session-Linked Commit History](references/history.md)
- 🩺 [Troubleshooting](references/TROUBLESHOOTING.md)
- 🧾 [Run Report Template](references/report-template.md)
- 📜 [Changelog Policy & High-Signal Craft Standard](../muse-updatedocs/references/CHANGELOG-POLICY.md)
