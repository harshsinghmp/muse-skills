# audit — Pre-removal inventory and safe plan

> **Council Lead**: **Sol** (Product Architect & Full-Stack Automator)
> **Target**: One named app, package, CLI, or service on Linux or macOS.
> **Contract**: Read-only. Produce a removal plan with exact paths, owners, dates, dependencies, and confirmation gates. Delete nothing.

---

## When to Use

- **Before a destructive removal**: the user wants to see what would be touched before agreeing to it.
- **Unknown install source**: the app may exist through a distro package, Flatpak, Snap, AppImage, Homebrew, or a manual binary.
- **Dependency risk**: the user is unsure whether removing the package would take other software with it.
- **Shared or pre-existing state**: the app writes into a directory other tools also use.
- **Second opinion**: a previous removal attempt left something behind and the user wants the full map first.

---

## Checklist

- [ ] Detect the platform and every available manager (`pacman`, `apt`, `dnf`, `zypper`, `apk`, `xbps-install`, `emerge`, `nix`, `flatpak`, `snap`, `brew`) plus the root helper (`sudo`, `doas`, or `pkexec`).
- [ ] Resolve **every** copy of the app, including a manual binary in `/usr/local/bin`, `~/.local/bin`, `/opt`, or a downloaded AppImage. Search the manager first; if the supplied package name is missing, report the correct name instead of guessing. When an AppImage and a package share a name or differ by `-bin`, resolve both and search desktop entries/icons by display name.
- [ ] Record the package name, version, install date, reason, and `Required By` for each package-manager copy. On pacman, separate new `installed` entries from `upgraded`/`reinstalled` ones and keep pre-existing orphans ([pacman-orphans.md](pacman-orphans.md)).
- [ ] Identify the owning package for suspicious binaries with `pacman -Qo`, `dpkg -S`, `rpm -qf`, `apk info --who-owns`, `xbps-query -o`, or `equery belongs`.
- [ ] Check whether any kept package depends on this one. If yes, the removal is blocked unless the user also wants the dependents removed.
- [ ] Inventory running state with `pgrep -f '[a]pp-name'` or `ps -eo comm,args` confirmed by `ps`/`lsof`, plus `ss -ltnp`. (`pgrep -x` matches only the first 15 chars of `comm`; avoid bare `pgrep -af` matching the agent's command line.)
- [ ] Inventory services, timers, sockets, and autostart entries across systemd, OpenRC, runit, and s6.
- [ ] Inventory launcher entries, icons, and MIME associations.
- [ ] Inventory user data, config, cache, state, and profile directories. Confirm the reverse-DNS id for Electron/Tauri apps.
- [ ] Inventory downloads, build leftovers, installers, and `/tmp` or `/var/tmp` artifacts created by the install.
- [ ] Compare birth times (`stat -c '%w %n'`, fallback `%y`) against the install date. Anything older stays.
- [ ] On pacman, plan explicit `pacman -R` for the curated list and re-scan/loop; reserve `pacman -Rns` for an intentional full orphan purge, and never remove pre-existing orphans or shared libraries ([pacman-orphans.md](pacman-orphans.md)).
- [ ] Check post-removal residue surfaces: `*.pacsave`/`*.pacnew`, `/etc/<app>`, `/var/lib/<app>`, and sysusers.d-created users/groups.
- [ ] Check for mounted or external data (`/media`, `/mnt`, backup drives) and mark it **ask-first**, never part of the plan.
- [ ] On NixOS, grep the declarative config (`/etc/nixos`, `~/.config/nixpkgs`, `~/.config/home-manager`) and confirm the store path is shared, not owned.
- [ ] State every sudo command the user will need to run, using the detected `$SUDO` (`sudo`, `doas`, or `pkexec`), and never assume a password is available.
- [ ] Flag journal deletion separately: a per-unit purge does not exist, and wiping the user journal removes all user history.
- [ ] Quote real paths and sizes from this machine; never reuse a number from another host or an earlier run.

---

## Output: the removal plan

Present the plan in five groups, each with real paths and sizes:

1. **Package records** — manager, package, version, install date, `Required By`, exact remove command.
2. **Running state** — process, service, timer, socket, autostart entry, exact stop and disable commands.
3. **Root-owned files** — binaries, libraries, launcher entries, icons, resource directories, exact `$SUDO rm` targets.
4. **User-owned state** — data, config, cache, state, trash, downloads, logs, exact paths.
5. **Confirmation gates** — journals, mounted drives, backups, shared directories, and anything whose ownership is uncertain.

Every row states whether it is **remove**, **keep**, or **ask**. Nothing is deleted during `audit`.

---

## Verdict & routing

| Finding | Verdict | Route to |
| :--- | :--- | :--- |
| A kept package requires the target | **BLOCK** | explain the dependency chain; ask whether the dependents go too |
| Target predates the recorded install or is a shared library | **KEEP** | remove it from the plan; it is not an install artifact |
| Path ownership is unconfirmed | **ASK** | show the path, owner evidence, and birth time before removal |
| Data on `/media`, `/mnt`, or a backup drive | **ASK** | user data; explicit consent required |
| NixOS store path or `/run/current-system` entry | **BLOCK** | edit the declaration and rebuild; never delete the store |
| Journal history would be wiped | **ASK** | state that all user-journal history goes, not just this unit |
| Every copy resolved, dependencies clear, paths confirmed | **PROCEED** | hand off to `remove` with this plan as the checklist |
| Reinstall is the real goal | **PROCEED** | `remove`, then reinstall; keep confirmed user config if the user wants it |

---

## Sources

- This skill's `remove` contract and package-manager matrix (`SKILL.md`, `references/remove.md`).
- The distribution's own package-manager documentation for the remove and orphan flags.
- `skills/references/audit-mode-guidance.md` — the suite's canonical audit-mode spec (severity classes, remediation action classes, companion routing).
