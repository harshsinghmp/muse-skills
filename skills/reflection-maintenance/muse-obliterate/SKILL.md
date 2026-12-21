---
name: muse-obliterate
aliases: ["nuke","purge-app","remove-completely","uninstall-everything","obliterate"]
description: "Completely remove an app, package, CLI, or service from Linux or macOS and prove no traces remain. Covers pacman, apt/dpkg, dnf/rpm, zypper, apk, xbps, emerge, Nix, Flatpak, Snap, AppImage, and Homebrew. Inventories every copy before deleting, stops services, purges user data, config, caches, launcher entries, downloads, and logs, then verifies with command output. Never removes shared dependencies or files that pre-existed the install. Use when asked to obliterate X, remove X completely, nuke X, uninstall X and delete everything, or purge every trace of X. Modes: remove (default), audit, verify."
argument-hint: "[audit|verify|remove]"
user-invocable: true
version: 2.0.0
author: Harsh Singh
license: LicenseRef-MITNC-1.0
platforms: [linux, macos]
category: reflection-maintenance
metadata:
  category: reflection-maintenance
  priority: 48
  aliases: ["nuke","purge-app","remove-completely","uninstall-everything","obliterate"]
  suggested_skills: ["muse-clean-system-cache","muse-audit","muse-devops","muse-periodic-retreat"]
  hermes:
    tags: [uninstall, purge, obliterate, remove-app, package-manager, pacman, apt, dpkg, dnf, rpm, zypper, apk, xbps, emerge, nix, flatpak, snap, appimage, homebrew, linux, macos, system-maintenance, services, launcher-entries, trace-verification]
    related_skills: [muse-clean-system-cache, muse-audit, muse-devops, muse-periodic-retreat]
    suggested_skills: [muse-clean-system-cache, muse-audit, muse-devops, muse-periodic-retreat]
    requires_tools: [bash, run_command, view_file, write_to_file]
  openclaw:
    category: reflection-maintenance
    suggested_skills: [muse-clean-system-cache, muse-audit, muse-devops, muse-periodic-retreat]
    primary_triggers: ["obliterate an app","remove an app completely","nuke a package","uninstall and delete everything","purge every trace of an app"]
    requires_tools: [bash, run_command, view_file, write_to_file]
  compatibility: [hermes, openclaw, claude-code, codex, cursor, gemini-cli, opencode]
---

# 🧨 Obliterate — Complete Application Removal & Trace Verification

> **Aliases**: `nuke` | `purge-app` | `remove-completely` | `uninstall-everything`

Remove one application and everything it introduced — and nothing that pre-existed it or that other software still depends on. The job is finished only when the evidence proves it: no binary on `PATH`, no package record, no service, no launcher entry, no data directory, no running process.

## Modes

Every invocation resolves to exactly one mode. Load **only** the matched reference.

| Mode | Trigger phrases | Behavior | Reference |
| :--- | :--- | :--- | :--- |
| **`remove`** *(default)* | "obliterate X", "nuke X", "remove X completely" | Full removal: inventory every copy, stop it, purge package + data + config + cache + launcher + services, then verify. | this file |
| **`audit`** | "what would removing X touch", "plan the removal", "is it safe to purge X" | Read-only inventory and removal plan. Deletes nothing. | [references/audit.md](references/audit.md) |
| **`verify`** | "is X really gone", "prove X is removed", "check for leftovers" | Post-removal proof across package records, `PATH`, services, launcher entries, and data paths. | [references/verify.md](references/verify.md) |
| **remove** | "remove" | Full application obliteration | [references/remove.md](references/remove.md) |

Route to `remove` unless the user explicitly asks for a plan or a post-removal check. When in doubt, run `audit` first and show the plan.

## When to Use

Execute this skill when the user wants an application **gone**, not merely cleaned:

1. **Full uninstall**: "remove Docker completely", "nuke Spotify", "uninstall VS Code and delete everything".
2. **Reinstall from scratch**: leftover config or a stale service is breaking the new install.
3. **Broken or orphaned package**: the manager record is corrupt, the binary is missing, or a service keeps respawning.
4. **Second copy found**: the same app exists through the distro package manager and Flatpak/Snap/AppImage/Homebrew at once.
5. **Freeing a machine**: purge a tool plus its caches, downloads, logs, and user state before handing the machine on.
6. **Trace verification**: the user wants proof that nothing remains.

### Anti-triggers

Do **NOT** use this skill for:

- **Cache-only cleanup** — route to [`muse-clean-system-cache`](../muse-clean-system-cache/SKILL.md); it is safer and reversible by re-download.
- **System upgrades or package-manager repair** — use the distro's own tooling.
- **Removing a library that other packages depend on** — the dependency guard must refuse it.
- **Deleting data on mounted or external drives** (`/media`, `/mnt`, backups) — that is user data, not an install artifact; ask first.
- **Bulk "clean my whole system" requests** — remove one named application at a time.

## Quick Reference

### Package manager matrix

| Manager | Distros | Installed / info | File owner | Remove (+ orphans) | Cache |
|---|---|---|---|---|---|
| pacman | Arch, CachyOS, Manjaro, EndeavourOS | `pacman -Q \| grep -i <n>`, `pacman -Qi <pkg>` (Install Date, Required By) | `pacman -Qo <path>` | `pacman -R <pkg>` for a curated list, re-scan and loop; `pacman -Rns <pkg>` only for an intentional full orphan purge ([pacman-orphans.md](references/pacman-orphans.md)) | `/var/cache/pacman/pkg/<pkg>-*` |
| apt/dpkg | Debian, Ubuntu, Mint, Pop, Kali | `dpkg -l \| grep -i <n>`, `apt-mark showmanual` | `dpkg -S <path>` | `apt-get purge <pkg>`, `apt-get autoremove --purge` | `/var/cache/apt/archives/<pkg>_*.deb` |
| dnf/rpm | Fedora, RHEL, Nobara | `rpm -qa \| grep -i <n>`, `dnf info <pkg>`, `dnf history` | `rpm -qf <path>` | `dnf remove <pkg>`, `dnf autoremove` | `/var/cache/dnf/` |
| zypper/rpm | openSUSE | `zypper se -i <n>`, `zypper if <pkg>` | `rpm -qf <path>` | `zypper rm <pkg>`, `zypper packages --orphaned` | `/var/cache/zypp/packages/` |
| apk | Alpine, postmarketOS | `apk info \| grep -i <n>`, `apk info -a <pkg>` | `apk info --who-owns <path>` | `apk del <pkg>` | `/var/cache/apk/` |
| xbps | Void | `xbps-query -l \| grep -i <n>` | `xbps-query -o <path>` | `xbps-remove -R <pkg>` | `/var/cache/xbps/` |
| emerge | Gentoo | `qlist -I \| grep -i <n>` or `cat /var/lib/portage/world` | `equery belongs <path>` | `emerge -C <pkg>`, `emerge --depclean` | — |
| nix | NixOS, any distro | `nix profile list`, `nix-env -q` | none (store paths are shared) | edit `configuration.nix`/`home.nix` + rebuild, or `nix profile remove`, then `nix-collect-garbage -d` | — **never delete `/nix/store`** |
| flatpak | any | `flatpak list --app --columns=application,name` | `flatpak info <id>` | `flatpak uninstall --delete-data <id>` | `~/.var/app/<id>` |
| snap | any | `snap list` | `snap info <name>` | `snap remove --purge <name>` | `/var/snap/<name>`, `~/snap/<name>` |
| brew | macOS, Linux | `brew list` | `brew info <pkg>` | `brew uninstall --zap <pkg>` | `~/Library/Caches/Homebrew` (macOS), `~/.cache/Homebrew` (Linux) |

Install-date and history sources when the manager has no "Install Date" field: `/var/log/pacman.log`, `/var/log/dpkg.log` plus `apt history`, `dnf history`, `/var/log/apk.log`, `/var/log/zypp/history`, `nix profile history`, `flatpak history`.

**Pacman cache cleanup**: use `paccache -r` (keeps 3 versions) plus `paccache -ruk0` to drop cached archives for packages that are no longer installed. `paccache -k0` deletes current-version archives and removes offline rollback ability — require explicit confirmation first. Pure cache-only requests route to [`muse-clean-system-cache`](../muse-clean-system-cache/SKILL.md).

### Inventory surfaces

| Surface | Where to look |
|---|---|
| Running state | `pgrep -f '[a]pp-name'` (e.g. `pgrep -f '[q]emu-system'`; `pgrep -x` matches only the first 15 chars of `comm`), or `ps -eo comm,args \| grep -i '[a]pp-name'`; confirm with `ps -fp <pid>` / `lsof -p <pid>`; `ss -ltnp` |
| Services | systemd: `systemctl [--user] list-unit-files`, `/etc/systemd/system`, `~/.config/systemd/user` · OpenRC: `/etc/init.d`, `/etc/runlevels` · runit: `/etc/sv`, `/var/service` · s6: `/etc/s6` |
| Binaries/libs | `/usr/bin`, `/usr/local/bin`, `~/.local/bin`, `/usr/lib/<App>`, `/usr/lib64`, `/opt`, `/nix/store` (read-only) |
| Launcher | `/usr/share/applications`, `~/.local/share/applications`, `/run/current-system/sw/share/applications` (NixOS), `mimeinfo.cache` |
| Autostart | `~/.config/autostart`, `/etc/xdg/autostart` |
| Icons | `/usr/share/icons/hicolor/*/apps/`, `~/.local/share/icons` |
| Data/config/cache | `~/.<app>`, `~/.config/<id>`, `~/.local/share/<id>`, `~/.local/state/<id>`, `~/.cache/<id>`, `~/.var/app/<id>` (Flatpak) — `<id>` is the reverse-DNS app id for Electron/Tauri (e.g. `com.vendor.app`) |
| Trash | `~/.local/share/Trash/{files,info}` |
| Build/download leftovers | `~/builds`, `~/Downloads`, `/tmp`, `/var/tmp` |
| Journals/logs | `journalctl [--user] -u <unit>` · Alpine/Void: `/var/log/<app>` · package logs (audit) |
| Declarative configs (Nix) | `grep -rn <name> /etc/nixos ~/.config/nixpkgs ~/.config/home-manager` |

AppImage has no manager: the "install" is the file itself, a desktop entry in `~/.local/share/applications`, and usually `~/.config/<name>`.

### Hard rules

1. **Inventory before deleting.** Resolve every copy, not just the first manager that matches.
2. **Classify by ownership and birth time.** Anything older than the install, or required by a package you are keeping, stays.
3. **Stop the app before removing it.** A running service rewrites files or restarts itself mid-removal.
4. **Never guess a data path.** Confirm the directory belongs to the app before `rm`.
5. **Ask before irreversible actions.** Journals, mounts, backups, and `/media`/`/mnt` data need explicit consent.
6. **Prove it with output.** A removal without command evidence is a claim, not a result.
7. **Resolve package names first.** Search the manager (`pacman -Ss`, `apt-cache search`, `dnf search`, `zypper search`, `apk search`, `xbps-query -Rs`, `emerge --search`, `nix search nixpkgs`, `flatpak search`, `snap find`, `brew search`) before running any command. If the supplied name is missing, stop and report the correct name; never silently substitute a guessed name.
8. **Scope to the named apps and their new leftovers.** A user-named related app set plus its dependency tree is not a whole-system bulk clean: remove the named apps first, prune only dependencies orphaned in that window in rounds, and keep pre-existing orphans, shared libraries, and unrelated packages installed or upgraded in the same window. See [references/pacman-orphans.md](references/pacman-orphans.md).
9. **Respect the approval boundary.** Detect `sudo`, `doas`, and `pkexec`. Try `pkexec` for a specific command when `sudo` needs a password; if blocked or dismissed by approval hooks, stop and give the user one copy-paste block — never retry through wrappers or bypass approvals.

## Operational Safety

Before any write, delete, remote, or history-rewriting action, follow the shared
contract in [secure operations](../../references/secure-operations.md)
(`skills/references/secure-operations.md`): state the blast radius, dry-run when
possible, snapshot, get explicit approval, verify, and keep the rollback ready.
Never echo a credential, even partially: print `[REDACTED] <sha256:8>`. Never hide
a mutation failure with `|| true` or `2>/dev/null`.

---

## Procedure

The default `remove` flow. Full per-distro edges, the Python fallback for blocked recursive deletes, and the root command block live in [references/remove.md](references/remove.md).

### Phase 1: Detect the platform

```bash
ps -p 1 -o comm=                                   # init: systemd | init (OpenRC) | runit | s6
for m in pacman apt dnf zypper apk xbps-install emerge nix flatpak snap brew; do
  command -v "$m" >/dev/null && echo "manager: $m"; done
for s in sudo doas pkexec; do command -v "$s" >/dev/null && echo "root: $s"; done
```

Several managers can coexist (for example Debian + Flatpak + AppImage), so resolve every copy of the app.

### Phase 2: Inventory and classify

First resolve the exact package name with the manager's search/info commands (`pacman -Ss <name>`, `pacman -Qi <pkg>`). If it does not exist (for example the Arch package is `pcsclite`, not `pcsc-lite`), stop and report the correct name — never silently swap in a guessed name.

Walk the surfaces above. Record for each candidate: path, owning package, install date (`stat -c '%w %n'`, falling back to `%y`), and whether a kept package requires it. Anything that predates the install or is shared stays. For pacman, separate new `installed` entries from packages merely `upgraded`/`reinstalled` in `/var/log/pacman.log`, check `Install Reason`, and keep pre-existing orphans and shared libraries ([references/pacman-orphans.md](references/pacman-orphans.md)). A named related app set is not a whole-system bulk clean; prune only dependencies orphaned during this removal window, in rounds, re-scanning after each round.

### Phase 3: Stop it

Stop the process, then disable and remove any user or system unit. Detail: [references/remove.md](references/remove.md).

### Phase 4: Delete user-level state

Remove the app's data, config, cache, state, desktop entries, autostart entries, icons, trash entries, build leftovers, and downloaded installers. Delete only confirmed app-owned paths; when a recursive `rm` under `$HOME` is blocked, use the Python fallback documented in the remove reference.

### Phase 5: Root removal

You normally have no sudo password, so detect `sudo`, `doas`, and `pkexec`. If `sudo` needs a password, you may try `pkexec` for a specific command; if it is blocked or dismissed by approval hooks, stop and hand the user **one copy-paste block** using `$SUDO` = `sudo`, `doas`, or `pkexec`. Never retry with wrappers (`sh -c`, `nohup`, `env`, backgrounding) or bypass approvals. The block removes the named packages with the manager's curated-list command (re-scan and loop), prunes only dependencies orphaned in this window, then removes any orphan binaries, desktop entries, icons, and app resource directories, then refreshes desktop and icon caches. For pacman, use `pacman -R` for a curated list and loop; reserve `-Rns` for an intentional full orphan purge ([references/pacman-orphans.md](references/pacman-orphans.md)).

### Phase 6: Journals — ask first

systemd has no per-unit journal purge, and deleting the user journal wipes all user-journal history. Say so before running anything. On non-systemd distros, delete only the app's own log files and leave package-manager logs as audit history.

### Phase 7: Verify with output

Run the checks in [references/verify.md](references/verify.md): `command -v` for every copy, the manager query, `pgrep -f '[a]pp-name'` (confirmed with `ps`/`lsof`), `ss`, failed units and absent unit files, pacsave/pacnew and `/etc` + `/var/lib` residue, sysusers-created users/groups, a `find` sweep split by filesystem, launcher database absence, and a NixOS config grep where relevant. Quote the output.

### Phase 8: Report honestly

Before deletion, capture `pacman -Qi <pkg>` (version and Installed Size) and `du -sh` for each confirmed path so the report can state package count, total size, the major stacks/types removed, and each removed path with its size. Then state what remains and why: shell history, package-manager logs, app logs, browser history, backups, pre-existing orphans, and shared libraries. Get explicit consent before deleting anything under `/media`, `/mnt`, or a mounted drive.

### Rebuild after purge

If the user purged a build toolchain or PKGBUILD dependencies and needs the package back:

1. **Capture the first build error before editing any PKGBUILD.** Do not blindly patch around later failures.
2. **Use system Python / a clean PATH** when a venv or `sitecustomize` Python lacks the `build` module (for example `env -i PATH=/usr/bin:/bin /usr/bin/python3 -m build`).
3. **Handle a `uv_build<0.13` pin against a newer repo** with an isolated build environment or a compatible backend instead of weakening the project's pins silently.
4. **Use `--nocheck` only for a recorded known fixture/revocation failure**, noting the failing check and why it is unrelated. Never make `--nocheck` the default.
5. **Verify the installed binary** with `--version` or a smoke/doctor test. Rebuild details: [references/remove.md](references/remove.md).

## Pitfalls

| Mistake | Consequence |
|---|---|
| Removing a dependency that predates the app | Breaks unrelated software (check Install Date + Required By) |
| Guessing `~/.<name>` and deleting it | Data loss; confirm the dir belongs to the app |
| Deleting `~/.cargo` / `~/.rustup` / `~/.bun` wholesale | They may predate the task; check birth, remove only added subpaths |
| Forgetting `/usr/local/bin` | It shadows `/usr/bin` in PATH; the old binary keeps running |
| Verifying with `find` instead of `command -v` | Misses PATH shadowing |
| NixOS: deleting `/nix/store` paths by hand | Breaks the system; only change declarations + rebuild |
| Debian: `apt remove` instead of `purge` | Config files survive |
| Snap: `snap remove` without `--purge` | User data survives |
| Flatpak: looking in `~/.local/share` | App data lives in `~/.var/app/<id>` |
| Alpine/Void: assuming `sudo` | Many use `doas`; detect it |
| Trusting `pgrep -af <name>` or `pgrep -x` | `pgrep -x` matches only the first 15 chars of `comm` (long names like `qemu-system-x86_64` are missed); bare `pgrep -af` matches the agent's own command line; use `pgrep -f '[q]emu-system'` / `ps -eo comm,args`, then confirm with `ps`/`lsof` |
| Using `pacman -Rns` for a curated app set | Cascades to unrelated orphans; use `pacman -R` + loop, reserve `-Rns` for intentional full orphan purges |
| Running `paccache -k0` casually | Removes current-version archives and offline rollback ability; confirm first |
| Skipping pacsave/pacnew and `/etc`/`/var/lib` residue | Package removal leaves config backups and app state behind |
| Assuming an old symlink target match means app-owned | A name match such as `quickgui.svg -> qemu-launcher.svg` may be a theme alias; check target and birth time, leave and report |
| Guessing a package name instead of searching | Fails with "target not found" or removes the wrong package; search first, stop if missing |
| Wiping journals/logs without warning | Loses history; package-manager logs are audit trails |
| Deleting installers on external/backup drives | User data; ask first |

## Verification

Before reporting success, confirm with command output:

1. `command -v <name>` is empty for every copy, and `type -a <name>` shows no `PATH` shadow.
2. The manager query returns nothing (`pacman -Q`, `dpkg -l`, `rpm -qa`, `apk info`, `xbps-query -l`, `flatpak list`, `snap list`, `nix profile list`, `brew list`).
3. `pgrep -f '[a]pp-name'` (confirmed with `ps`/`lsof`) and `ss -ltnp` show no process or listening socket.
4. `systemctl --failed`, `systemctl --user --failed`, `rc-status`, or `sv status /var/service/*` is clean, and the app's unit files/symlinks are absent.
5. A filesystem sweep finds no remaining app paths: `find / -xdev ... -iname '*<name>*'` plus a separate `/home` scan, and a config grep on NixOS.
6. The desktop entry is absent from `mimeinfo.cache` and no autostart entry remains.
7. No app `.pacsave`/`.pacnew`, `/etc/<app>`, `/var/lib/<app>`, or sysusers-created user/group remains; `Required By`/`pactree -r` confirms no dependency was left dangling.
8. The final report lists package count, version/size, major stacks, removed paths with sizes, and names what stayed, with the reason.

Any missing check is an unverified claim — say so instead of declaring the app gone.
