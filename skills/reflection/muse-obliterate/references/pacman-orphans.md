# pacman-orphans — Pacman dependency sweeps and orphan cleanup

> **Scope**: Arch-based systems (pacman). Read after identifying the named apps and before pruning dependencies.
> **Contract**: Remove the named apps first, then prune only dependencies that became orphaned during this removal window. Pre-existing orphans, shared libraries, and unrelated packages stay unless the user explicitly asks to clean them.

---

## Contents

- [1. Read the removal window correctly](#1-read-the-removal-window-correctly)
- [2. Curated removal vs full orphan purge](#2-curated-removal-vs-full-orphan-purge)
- [3. Dependency-tree sweep](#3-dependency-tree-sweep)
- [4. Cache cleanup](#4-cache-cleanup)
- [5. Checklist](#5-checklist)

---

## 1. Read the removal window correctly

`/var/log/pacman.log` records transactions as `installed`, `upgraded`, and `reinstalled`. Distinguish them before classifying anything as a build leftover:

```bash
grep -E 'installed|upgraded|reinstalled' /var/log/pacman.log | tail -n 200
# Narrow to the window around the named app install
grep -E 'installed|upgraded|reinstalled' /var/log/pacman.log | grep -iE '<app>|<dep>'
```

- **Only new `installed` entries** (the named app and dependencies introduced with it) are build leftovers.
- **`upgraded` and `reinstalled` entries are not leftovers.** `pacman -Qi` Install Date is rewritten by an upgrade or reinstall, so a recent Install Date does not prove the package arrived with the app. A tool that predates the app and was upgraded during the window (for example `pnpm`) stays.
- Check the install reason before removing anything:

```bash
pacman -Qi <pkg> | grep -E 'Install Date|Install Reason|Required By|Installed Size'
```

- Dependencies installed explicitly or as optional dependencies for something the user is keeping stay.
- Pre-existing orphans (packages that were already unrequired before this task) and shared libraries stay. Name them in the report as deliberately kept.
- A user-named related app set (for example `quickgui`, `quickemu`, `virt-manager`, and QEMU/libvirt) plus its dependency tree is **not** a whole-system bulk clean: remove the named apps first, then prune only dependencies orphaned in that removal window, in rounds.

## 2. Curated removal vs full orphan purge

- **Curated list** (the named apps and confirmed window leftovers): use explicit `pacman -R`, one curated list at a time, then re-scan and loop. Do not reach for `-Rns` by reflex.
- **Intentional full orphan purge**: `pacman -Rns <pkg>` cascades to everything unrequired. Reserve it for an explicit "remove everything orphaned" request, and review the transaction prompt before confirming.
- Never use `-Rdd` (ignores dependency checks) and never force removal of a package a kept package requires.

```bash
# Show which packages would go before approving any removal
pacman -Qi <pkg> | grep -E 'Required By|Install Date|Install Reason'
pacman -Rns --print <pkg>

# Approval gate: confirm the curated list with the user; remove named apps first.
# Rollback: reinstall the exact listed versions with pacman -S <pkg>=<version>.
sudo pacman -R <named-app-1> <named-app-2>
```

## 3. Dependency-tree sweep

`pacman -Qtdq` alone can miss top-level and optional-dependency leftovers, including packages whose only requester was just removed. Sweep the dependency tree explicitly for each removed package:

```bash
# Reverse dependencies still requiring a candidate
pactree -r <pkg>
pacman -Qi <pkg> | grep -E 'Required By|Optional For'

# Old dependencies and declared dependency tree
pactree -l <pkg>
pacman -Si <pkg> | sed -n '/^Depends On/,/^$/p'

# Not required by any installed package (does not catch every optional/top-level case)
pacman -Qtdq
```

For each candidate, inspect `Required By` and `pactree -r <pkg>`: remove it only when it has **no keepers** (nothing installed requires it) and it arrived during this removal window. Remove one confirmed batch, re-scan with `pacman -Qtdq` plus the explicit `Required By` / `pactree -r` checks, and repeat until no new window leftovers appear. Stop when the only candidates are pre-existing orphans or shared dependencies; report them instead of removing them.

## 4. Cache cleanup

- Routine safe cleanup: `paccache -r` keeps the 3 most recent versions of each package.
- Removing archives for packages no longer installed: `paccache -ruk0` (scans only uninstalled packages and keeps none of their cached versions).
- `paccache -k0` deletes current-version archives too, removing the ability to roll back offline. Require explicit confirmation before running it.
- Pure cache-only requests (no package removal) route to [`muse-clean-system-cache`](../../muse-clean-system-cache/SKILL.md).

## 5. Checklist

- [ ] Exact package names resolved with `pacman -Ss` / `pacman -Qi`; missing names reported instead of guessed.
- [ ] `/var/log/pacman.log` window separated `installed` from `upgraded`/`reinstalled`.
- [ ] Install Reason and Required By checked for every candidate; upgrade-rewritten Install Date not trusted on its own.
- [ ] Named apps removed first with explicit `pacman -R`; `-Rns` reserved for an intentional full orphan purge.
- [ ] Dependency-tree sweep run with `pactree -l`, `pacman -Si` Depends On, `pacman -Qi` Required By, and `pactree -r`, followed by a re-scan loop.
- [ ] Pre-existing orphans, shared libraries, and unrelated upgraded/installed packages kept and reported.
- [ ] Cache steps chosen deliberately: `paccache -r` + uninstalled archives; `paccache -k0` only with explicit confirmation.
