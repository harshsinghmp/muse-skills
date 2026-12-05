# 📝 Release Notes Template — Tiered GitHub Release Notes

Turn merged pull requests into release notes a human actually reads. One shared grammar, four intensity tiers, and an attribution contract that makes every claim traceable to a maintainer and a PR number.

> **Core rule**: `gh release create --generate-notes` produces raw material, never the published note. The generator lists commits; release notes explain what changed for the reader.

---

## 1. One Grammar, Four Intensities

Every note answers four questions in order: **what is this**, **why care**, **what changed**, and **what do I do now**. The tier changes depth, never vocabulary.

| Tier | Version | Voice | Typical length | Primary reader |
| :--- | :--- | :--- | :--- | :--- |
| **Major** | `X.0.0` | Picturesque | 60–150 lines | Users deciding whether to migrate |
| **Minor** | `X.Y.0` | Descriptive | 25–60 lines | Users scanning for relevant features |
| **Patch / Bugfix** | `X.Y.Z` | Quick | 8–25 lines | Users affected by a specific defect |
| **Hotfix** | `X.Y.Z` out-of-band | Quick + incident note | 10–30 lines | Users blocked in production |
| **Prerelease / Canary** | `-alpha`, `-beta`, `-rc`, `canary` | Status-first | 20–60 lines | Testers and CI consumers |

| Section | Major | Minor | Patch | Hotfix | Prerelease |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Lead paragraph | ✅ 3–5 sentences | ✅ 1–3 sentences | ✅ 1 sentence | ✅ 2 sentences | ✅ 2–3 sentences |
| Status callout | optional | optional | optional | ✅ | ✅ |
| Highlights | ✅ 3–5 groups | ✅ 2–4 groups | — | — | — |
| Breaking changes | ✅ when present | ✅ when present | — (must be major) | — | ✅ when present |
| Categorized changes | ✅ | ✅ | ✅ | ✅ | ✅ |
| Validation / smoke status | optional | optional | — | ✅ | ✅ |
| New contributors | ✅ | ✅ | ✅ when non-empty | ✅ when non-empty | ✅ when non-empty |
| What's next | ✅ | optional | — | — | — |

Omit empty sections. Never publish "New Contributors: none" or an empty "What's Next" heading.

---

## 2. Shared Skeleton

Delete every `<!-- -->` comment and every section the tier does not require. Comments are invisible in the rendered note, but leaving them in the source is sloppy.

````markdown
# <Product> v<X.Y.Z> — <Concrete Tagline>        <!-- patch: tagline optional -->

**Release date:** <YYYY-MM-DD> · **Channel:** stable · **Tag:** `v<X.Y.Z>`

<Lead: one sentence for a patch, 1–3 for a minor, 3–5 for a major. State the outcome, not the process.>

> [!IMPORTANT]                                   <!-- hotfix or breaking change only -->
> <Who must act, what happens if they do not, and the workaround.>

## ⚠️ Breaking Changes                         <!-- when present, first content section -->
| What changed | Who is affected | Action |
| :--- | :--- | :--- |
| <change> | <audience> | <migration step> |

## ✨ Highlights                                 <!-- major/minor only; 2–4 groups -->
### <Theme>
- <Outcome bullet> by @<author> in #<pr>

## 🛠️ What's Changed
### 🛡️ Security
- <fix> by @<author> in #<pr>
### ✨ Features
- <feature> by @<author> in #<pr>
### 🐛 Fixes
- <fix> by @<author> in #<pr>
### ⚡ Performance
- <measured delta> by @<author> in #<pr>
### 🏗️ Infrastructure
- <collapsed chores and dependency bumps> by @<author> in #<pr>
### 🧪 Tests                                  <!-- prerelease only -->
- <test change> by @<author> in #<pr>

## 📊 Verification                             <!-- optional; major/minor -->
| Metric | <PREV> | <X.Y.Z> |
| :--- | :--- | :--- |
| <metric> | <value> | <value> |

## 👥 New Contributors                         <!-- omit when empty -->
- @<user> made their first contribution in #<pr>

## 🚀 What's Next                              <!-- major; optional minor -->
- <committed direction, no dates>

**Full Changelog**: https://github.com/<owner>/<repo>/compare/v<PREV>...v<X.Y.Z>

### 🚀 Install / Upgrade
```bash
<install or upgrade command>
```
````

Prereleases add the build status block and keep the commit SHA for every entry:

````markdown
# <Product> v<X.Y.Z>-<channel>.<build>

**Release date:** <YYYY-MM-DD> · **Channel:** <alpha|beta|rc|canary> · **Tag:** `v<X.Y.Z>-<channel>.<build>`

<What this build proves, what is stable, and what is deliberately not.>

> [!WARNING]
> <What does not work yet, on which platform, and the workaround.>

## 📦 Downloads
| OS | Architecture | Artifact |
| :--- | :--- | :--- |
| <OS> | <arch> | <link> |

## ✅ Smoke Status
| Package | Result |
| :--- | :--- |
| <artifact> | <passed / failed / not run> |

## 🛠️ What's Changed
### ✨ Features
- <feature> (<short-sha>) — @<author>
### 🐛 Fixes
- <fix> (<short-sha>) — @<author>

## ⚠️ Known Issues
- <issue and workaround>

**Full Changelog**: https://github.com/<owner>/<repo>/compare/<prev-build>...<this-build>
````

---

## 3. Section Rules

- **Title**: name the version and a concrete theme. `Windows and server builds` beats `Miscellaneous updates`. The version must match the tag, manifest, and changelog heading.
- **Lead**: the first sentence must stand alone. It is the sentence people quote and search. No "We are excited to announce" and no "various improvements."
- **Status callout**: use GitHub alert syntax (`> [!IMPORTANT]`, `> [!WARNING]`, `> [!NOTE]`). Name the affected platform and the workaround; a warning without a workaround is just anxiety.
- **Hotfix**: name the affected versions, the fix window, and the rollback path in the status callout; link the regression test in the fix bullet.
- **Highlights**: 3–5 themed groups for a major, 2–4 for a minor. Each bullet leads with the user-visible outcome, not the module name.
- **Breaking changes**: first content section after the lead when present. Use a `What changed | Who is affected | Action` table and include the migration command.
- **Categorized changes**: group by reader-facing category, not raw commit type. Order: Breaking → Security → Features → Fixes → Performance → Docs → Infrastructure → Tests → Other. Collapse dependency bumps and CI tweaks into one infrastructure line.
- **Verification**: optional for a major or minor. Use a `Metric | <PREV> | <NEW>` table with measured values; never publish an unmeasured checkmark.
- **New contributors**: first-time contributors only. Omit the section when empty.
- **Full changelog**: derive the compare URL from the repository's real `origin`. Monorepos use scoped tags (`web-v1.3.0...web-v1.4.0`). If there is no previous tag, link the tag tree instead of fabricating a comparison.
- **Install / upgrade**: use the heading that applies — `### 🚀 Install` for first-time consumers, `### 🚀 Upgrade` for existing ones. Exact, copy-pasteable commands. No placeholders and no "ask your admin."
- **What's next**: 2–4 bullets, no dates unless the date is committed.

---

## 4. Attribution Contract

Every change bullet carries an attribution unless it is a release-management chore (version bump, changelog stamp). Use one canonical form per repository.

| Situation | Format | Example |
| :--- | :--- | :--- |
| PR with a known author | `by @author in #123` | `by @jamiepine in #2940` |
| PR, author unknown | `in #123` | `in #2940` |
| Direct commit, no PR | `(<short-sha>) — @author` | `(443bf8cd) — @tydynrain369` |
| Reporter credit | `(#123, reported by @user)` | `(#10968, reported by @andreineacsu)` |
| Co-authored PR | `by @a and @b in #123` | `by @a and @b in #123` |
| Bot | keep the `[bot]` suffix | `by @tembo[bot] in #2973` |
| Cross-repo PR | full URL | `by @a in https://github.com/o/r/pull/123` |

- Credit the **PR author**, not the merger, committer, or release manager.
- GitHub's API returns bot logins as `app/<name>` (for example `app/dependabot`); render the mention as `@<name>[bot]`, never `@app/<name>`.
- Never invent a handle, PR number, or co-author. If the data is missing, use the short SHA or omit the attribution.
- A bullet combining several PRs lists each number: `by @a in #12, #18`.
- Issue reporters get `reported by`, not `by`.
- Keep attribution trailing, after the description, in every bullet.

---

## 5. Voice Dial

Voice changes the lead and headings. It never changes the facts, grouping, or attribution.

| Dial | Use for | Allowed | Forbidden |
| :--- | :--- | :--- | :--- |
| **Quick** | Patch, hotfix | Numbers, platform names, commands | Metaphor, scene-setting, roadmap |
| **Descriptive** | Minor | One concrete theme, then evidence | Hype, exclamation marks, "journey" |
| **Picturesque** | Major | A short scene or contrast, then the concrete delta | Fiction, promises, "revolutionary" |

The same fact at each dial:

- **Quick**: `Fixes a crash when opening a library stored on an NTFS volume.`
- **Descriptive**: `NTFS volumes now open reliably; the crash came from assuming every Windows path was case-insensitive.`
- **Picturesque**: `Windows libraries finally behave like local disks: mount an NTFS volume, browse it, and sync it without the explorer crashing on the first rename.`

If a sentence would not survive a skeptical maintainer asking "show me the PR", cut it.

---

## 6. Assembly and Quality Gate

```bash
NEW_TAG="v<X.Y.Z>"
PREV_TAG="$(git describe --tags --abbrev=0 "${NEW_TAG}^")"
git log --oneline "${PREV_TAG}..${NEW_TAG}"

gh pr list --state merged --base <branch> \
  --search "merged:>=<YYYY-MM-DD>" \
  --json number,title,author,labels,mergedAt
```

1. Drop release-management chores (version bump, changelog stamp, lockfile-only updates).
2. Map each PR to one reader-facing section; do not duplicate it.
3. Collapse dependency bumps and CI tweaks into one infrastructure line.
4. Promote security fixes and breaking changes above features.
5. Mark first-time contributors separately.

Before publishing:

- [ ] Title names the version and a concrete theme.
- [ ] The first sentence answers "what shipped and why it matters" without context.
- [ ] Every unstable platform, breaking change, or required action has a callout.
- [ ] Every change bullet has a maintainer and PR number (or an explicit short SHA).
- [ ] Breaking changes appear before features.
- [ ] New contributors are verified first-timers.
- [ ] The compare link is canonical and resolves.
- [ ] No `<placeholder>`, `TODO`, `TBD`, or invented metadata remains.
- [ ] The rendered GitHub release matches the source file.

```bash
gh release create "${NEW_TAG}" --title "<Product> ${NEW_TAG} — <Tagline>" --notes-file RELEASE_NOTES.md
gh release view "${NEW_TAG}"   # read the rendered note, not the source
```

---

## 7. Anti-Patterns

| Anti-pattern | Why it fails | Fix |
| :--- | :--- | :--- |
| Publishing `--generate-notes` verbatim | Commit subjects are implementation noise | Write a lead and group the list |
| "Various bug fixes and improvements" | Unverifiable and unactionable | Name the defect and the PR |
| Hype ("revolutionary") | Erodes trust and dates the note | State the measured outcome |
| Burying breaking changes | Users upgrade before discovering the break | Put them first |
| Crediting the merger | Misattributes work | Use the PR author |
| Inventing a PR number or handle | Breaks traceability | Omit the attribution |
| Empty "New Contributors" section | Reads as filler | Omit the section |
| Promising dates in "What's Next" | Turns a roadmap into a broken commitment | State direction, not dates |

---

## 8. Worked Example (Major)

````markdown
# Acme CLI v3.0.0 — One binary, every platform

**Release date:** 2026-12-04 · **Channel:** stable · **Tag:** `v3.0.0`

Acme CLI no longer needs Node installed. v3 ships as a signed native binary for macOS, Linux, and Windows, rewrites the sync engine around a content-addressed store, and opens the plugin API to languages other than JavaScript. The result is a 3.2× faster sync on a 100k-file repository, 40% less memory at rest, and one upgrade path that migrates v2 config and plugins automatically.

> [!IMPORTANT]
> v3 changes the config format and the plugin API. Run `acme migrate --from v2` before the first v3 sync; v1 plugins load only with `--compat-plugins`, and `acme sync --watch` is now `acme watch`.

## ⚠️ Breaking Changes
| What changed | Who is affected | Action |
| :--- | :--- | :--- |
| Node.js is no longer required or bundled | CI images that installed Acme through npm | Install the native binary; `npm install -g acme` now fetches a platform package |
| Config moved from `.acme/config.json` to `acme.toml` | Every existing project | Run `acme migrate --from v2`; the old file is backed up, not deleted |
| Plugin API v2 replaces the v1 hooks | Plugin authors | Port to the v2 manifest; v1 plugins run only with `--compat-plugins` |
| `acme sync --watch` becomes `acme watch` | Scripts and aliases | Rename the command; the old flag exits with a migration hint |

## ✨ Highlights
### 📦 One binary, no runtime
- Signed native builds for macOS (arm64/x64), Linux (glibc/musl), and Windows (x64/arm64) by @devon in #512
- Cold start drops from 1.8s to 0.4s because there is no Node bootstrap by @mira in #519
### 🗂️ A sync engine that scales
- Content-addressed store cuts a 100k-file sync from 42s to 13s and memory at rest by 40% by @sam in #527
- Interrupted syncs resume from the last verified chunk instead of rescanning the tree by @devon in #531
### 🔌 Plugins in any language
- Plugin API v2 speaks JSON-RPC over stdio, so plugins can be written in Rust, Go, or Python by @mira in #536
- The v1 compatibility shim keeps existing JavaScript plugins working through 3.x by @sam in #541

## 🛠️ What's Changed
### 🛡️ Security
- Binaries are signed and notarized; `acme doctor` verifies the signature before first run by @devon in #512
- Tokens move to the OS keychain on upgrade, and debug logs redact them by @mira in #521
### ✨ Features
- Add `acme migrate --from v2` with a dry-run plan and automatic backup by @sam in #524
- Add `acme doctor` for install, config, and plugin diagnostics by @devon in #529
- Add Windows ARM64 builds by @mira in #534
### 🐛 Fixes
- Fix the NTFS crash when a library path changes case by @sam in #517
- Fix config writes when the project directory is read-only by @mira in #522
### ⚡ Performance
- 3.2× faster sync and 40% lower memory at rest on the 100k-file benchmark by @sam in #527
### 🏗️ Infrastructure
- Reproducible builds with pinned toolchains and published checksums by @devon in #538
### 📚 Documentation
- Add the v2 → v3 migration guide and plugin API reference by @mira in #543

## 👥 New Contributors
- @ravi made their first contribution in #517
- @lena made their first contribution in #534

## 🚀 What's Next
- Incremental sync for very large monorepos
- A signed plugin registry with per-plugin permissions
- Native ARM64 Linux packages

**Full Changelog**: https://github.com/acme/cli/compare/v2.4.1...v3.0.0

### 🚀 Upgrade
```bash
brew install acme/tap/acme
acme migrate --from v2
acme doctor
```
````

---

## 9. Worked Example (Minor)

````markdown
# Acme CLI v2.4.0 — Faster sync, safer credentials

This release cuts cold-start time by 38% and moves credentials out of the
project file. Existing projects keep working; run `acme auth migrate` once to
move stored tokens into the OS keychain.

## ✨ Highlights
### ⚡ Faster startup
- Cold start drops from 1.8s to 1.1s on a 10k-file project by @devon in #412
### 🛡️ Credential isolation
- Tokens now live in the OS keychain, not `.acme/config.json` by @mira in #421

## 🛠️ What's Changed
### 🛡️ Security
- Redact tokens from debug logs by @sam in #426
### ✨ Features
- Add `--json` output to `acme status` by @devon in #412
### 🐛 Fixes
- Fix a crash when the config directory is read-only by @mira in #418

## 👥 New Contributors
- @sam made their first contribution in #426

**Full Changelog**: https://github.com/acme/cli/compare/v2.3.1...v2.4.0

### 🚀 Upgrade
```bash
npm install -g acme@2.4.0
acme auth migrate
```
````

---

## 10. Worked Example (Hotfix)

````markdown
# Acme API v2.4.1 — Token refresh loop fixed

**Release date:** 2026-12-04 · **Channel:** stable · **Tag:** `v2.4.1`

v2.4.0 could trap active sessions in a refresh loop after a key rotation,
signing users out every few minutes. This out-of-band patch fixes the reuse and
adds a regression test; no schema or config migration is required.

> [!IMPORTANT]
> If you run v2.4.0, upgrade to v2.4.1. Sessions already looping recover on
> their next refresh; restarting the API clears the stale cache immediately.

## 🛠️ What's Changed
### 🐛 Fixes
- Stop reusing a rotated refresh token, the cause of the loop by @mira in #431
- Add a concurrent-rotation regression test by @sam in #432

## 📊 Verification
| Check | Result |
| :--- | :--- |
| Upgrade from v2.4.0 on Docker, Kubernetes, and bare metal | passed |
| 12-hour soak with 500 concurrent sessions | no loops |
| Rollback to v2.4.0 | passed |

**Full Changelog**: https://github.com/acme/api/compare/v2.4.0...v2.4.1

### 🚀 Upgrade
```bash
docker pull acme/api:2.4.1
```
````

---

## 11. Related References

- 🌳 [Branching, Commits & Release Matrix](references/branching-and-release-matrix.md) — SemVer rules and release branch flow
- 📦 [Monorepo Tagging & Pre-Release Sanitization Protocol](references/monorepo-and-sanitization.md) — scoped tags and pre-release hygiene
- 📜 [Changelog Policy & High-Signal Craft Standard](../muse-updatedocs/references/CHANGELOG-POLICY.md) — changelog entry rules
