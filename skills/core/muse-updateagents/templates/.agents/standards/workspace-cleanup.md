# 🧹 Workspace Cleanup — Post-Merge & Post-Release Hygiene

> **Doctrine**: Every successful merge to `{{integration_branch}}` and every
> release cut ends with a disposable-artifact sweep. Disk usage must not grow
> without cause. Cleanup may remove only regenerable leftovers — never source,
> tracked files, durable context, memory stores, or anything a live process
> depends on.

---

## 1. When to run

Run the sweep in the same session, immediately after:

1. A PR is squash-merged to `{{integration_branch}}` **and** `bun run check:landed` reports `LANDED`.
2. A release is cut or tagged on `{{production_branch}}`.
3. A test/debug session leaves more than ~1 GB of regenerable debris, or the user asks.

The sweep is part of the closeout DOX pass, before the final report.

---

## 2. Safe to delete (regenerable only)

| Category | Examples | Rollback |
| :--- | :--- | :--- |
| Build trees | Rust `target/` with a sibling `Cargo.toml` or `CACHEDIR.TAG` | rebuild with the project's build command |
| Generated web output | `.next`, `.nuxt`, `.svelte-kit`, `.turbo`, `.parcel-cache`, `coverage`, `.nyc_output` | rebuild or re-run tests |
| Project test temp | this project's test temp prefix (for example `mkdtemp` fixtures under the OS temp dir) | tests recreate them |
| Stale scratch | retired `.agents/artifacts/` drafts, local logs, throwaway dumps | archive durable material first; otherwise regenerate |
| Package caches | `~/.cache` entries and tool caches covered by the `muse-clean-system-cache` skill | re-download on next use |

`dist/` and other generated output are **not automatically safe**: a global
install or a live process may depend on them. Delete them only when nothing
uses them, and rebuild instead when in doubt.

---

## 3. Never delete

- Source, tracked files, `.git/`, lockfiles, or configuration.
- `./.memory/**` — engine-owned; never touched.
- `.agents/context/**`, `.agents/standards/**`, `.agents/brand/**`, and other durable docs.
- Untracked user deliverables such as `docs/reviews/**`.
- Secrets, credentials, auth state, or agent session snapshots.
- `node_modules` unless the user explicitly approves (reinstall cost, not a build cache).
- Any path a live process, dev server, or global install depends on.

---

## 4. Procedure

1. **Inventory with evidence**: `du -sh` the known build trees, `git status --short`,
   and `pgrep` for the project's dev servers and build processes.
2. **System caches**: use the `muse-clean-system-cache` skill. `--discover` first;
   a normal run may clear `SAFE`/`T1`, but `ASK`/`ASK!` selections require explicit
   user approval with real paths and sizes.
3. **Delete explicit paths only**: no `git clean -fdx`, no broad globs, no `rm -rf`
   without the Destructive Command Gate (blast radius + rollback + authorization).
4. **Verify**: deleted paths are gone; `git status` is unchanged apart from
   previously untracked deliverables; `df -h` shows the reclaimed space; the global
   CLI still runs if generated output was involved.
5. **Record**: closeout names removed paths, reclaimed bytes, and retained items
   with the reason they stayed.

---

## 5. Guardrails

- **Destructive Command Gate** applies to every deletion outside the skill's
  pre-approved `SAFE`/`T1` scope.
- **Re-validate before deleting**: skip a path that changed, became active, or is
  symlinked since discovery.
- **Never broaden a selection**: approved keys are deleted exactly; no "while we're
  here" additions.
- **Preserve the ability to rebuild**: if rollback needs network access the user may
  not have, say so before deleting.
