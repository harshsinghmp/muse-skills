# remove — Full application obliteration

> **Council Lead**: **Sol** (Product Architect & Full-Stack Automator)
> **Target**: One named app, package, CLI, or service on Linux or macOS.
> **Contract**: Remove the app and everything it introduced; leave everything that pre-existed it or that other software still depends on. Finish with command evidence.

---

## When to Use

Use `remove` when the user wants the application gone: "obliterate X", "nuke X", "uninstall X and delete everything", "purge every trace of X", or "reinstall X clean because leftovers keep breaking it".

Run [audit.md](audit.md) instead when the user only wants to know what removal would touch. Run [verify.md](verify.md) after removal when the request is proof rather than action.

---

## Procedure

### 0. Detect the platform first

```bash
ps -p 1 -o comm=                                   # init: systemd | init (OpenRC) | runit | s6
for m in pacman apt dnf zypper apk xbps-install emerge nix flatpak snap brew; do
  command -v "$m" >/dev/null && echo "manager: $m"; done
for s in sudo doas pkexec; do command -v "$s" >/dev/null && echo "root: $s"; done
```

Several can coexist (for example Debian + Flatpak + AppImage), so resolve **every** copy of the app, not just the first. Resolve the exact package name with the manager's search command first; if it is missing, stop and report the correct name — never substitute a guessed name.

### 1. Package manager cheat sheet

| Manager | Distros | Installed / info | File owner | Remove (+ orphans) | Cache |
|---|---|---|---|---|---|
| pacman | Arch, CachyOS, Manjaro, EndeavourOS | `pacman -Q \| grep -i <n>`, `pacman -Qi <pkg>` (Install Date, Required By) | `pacman -Qo <path>` | `pacman -R <pkg>` for a curated list, re-scan and loop; `pacman -Rns <pkg>` only for an intentional full orphan purge ([pacman-orphans.md](pacman-orphans.md)) | `/var/cache/pacman/pkg/<pkg>-*` |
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

### 2. Inventory before deleting

| Surface | Where to look |
|---|---|
| Running state | `pgrep -f '[a]pp-name'` or `ps -eo comm,args \| grep -i '[a]pp-name'`; confirm with `ps -fp <pid>` / `lsof -p <pid>` (note: `pgrep -x` matches only the first 15 chars of `comm`, and bare `pgrep -af` matches the agent's own command line); `ss -ltnp` |
| Services | systemd: `systemctl [--user] list-unit-files`, `/etc/systemd/system`, `~/.config/systemd/user` · OpenRC: `/etc/init.d`, `/etc/runlevels` · runit: `/etc/sv`, `/var/service` · s6: `/etc/s6` |
| Binaries/libs | `/usr/bin`, `/usr/local/bin`, `~/.local/bin`, `/usr/lib/<App>`, `/usr/lib64`, `/opt`, `/nix/store` (read-only) |
| Launcher | `/usr/share/applications`, `~/.local/share/applications`, `/run/current-system/sw/share/applications` (NixOS), `mimeinfo.cache` |
| Autostart | `~/.config/autostart`, `/etc/xdg/autostart` |
| Icons | `/usr/share/icons/hicolor/*/apps/`, `~/.local/share/icons` |
| Data/config/cache | `~/.<app>`, `~/.config/<id>`, `~/.local/share/<id>`, `~/.local/state/<id>`, `~/.cache/<id>`, `~/.var/app/<id>` (Flatpak) |
| Trash | `~/.local/share/Trash/{files,info}` |
| Build/download leftovers | `~/builds`, `~/Downloads`, `/tmp`, `/var/tmp` |
| Journals/logs | systemd: `journalctl [--user] -u <unit>` · Alpine/Void: `/var/log/<app>` · package logs (audit) |
| Declarative configs (Nix) | `grep -rn <name> /etc/nixos ~/.config/nixpkgs ~/.config/home-manager` |

**Classify with timestamps.** `stat -c '%w %n'` (GNU birth time; BusyBox may print `-`, then use `%y`). Package metadata: Install Date / Required By / Reason. Anything older than the install, or required by a package you are keeping, stays. Shared libraries that predate the app are not yours to remove — on NixOS the store path is shared by design.

AppImage has no manager: the "install" is the file itself, a desktop entry in `~/.local/share/applications`, and usually `~/.config/<name>`. When an AppImage and a package share a name, or differ by a `-bin` suffix, resolve **both** copies. Search desktop entries and icons by the app's display name, not only the AppImage filename — versioned icon names often differ from package icon names.

**Old symlinks**: before removing a matching symlink, check its target and birth time. A name match such as `quickgui.svg -> qemu-launcher.svg` may be a theme alias that pre-dates the install; leave it and report it instead of deleting it.

**Pacman orphans**: separate new installs from `upgraded`/`reinstalled` entries, keep pre-existing orphans and shared libraries, and sweep dependencies with `pactree` / `Required By` — see [pacman-orphans.md](pacman-orphans.md).

### 3. Stop it

```bash
pkill -TERM -f '<exact binary path>'
# systemd
systemctl --user disable --now <unit>; systemctl disable --now <unit>
rm -f ~/.config/systemd/user/<unit> ~/.config/systemd/user/default.target.wants/<unit>
systemctl daemon-reload; systemctl reset-failed <unit> 2>/dev/null
# OpenRC                     # runit
rc-service <svc> stop        sv down <svc>
rc-update del <svc>          rm /var/service/<svc>
rm /etc/init.d/<svc>
```

Flatpak and Snap: stop the app, then let `uninstall` / `remove` handle the rest.

### 4. Delete user-level state

Data, config, cache, state, profile dirs, trash entries, build tree, downloaded installers, and toolchains that did not exist before the task (check birth time — `~/.cargo`, `~/.rustup`, `~/.bun`, `~/.npm` often pre-exist; remove only the subpaths the build added).

```bash
# Approval gate: only paths confirmed by the inventory. Snapshot non-regenerable data
# first (cp -a or tar); rollback = restore the snapshot.
rm -rf -- <dir>...
rm -f -- <file>...
```

If a harness safety net blocks recursive `rm` under `$HOME`, use Python to remove exactly the confirmed paths:

```bash
python3 -c 'import shutil,sys
for p in sys.argv[1:]:
    try: shutil.rmtree(p)
    except FileNotFoundError: print(f"already absent: {p}")
    except OSError as e:
        print(f"FAILED {p}: {e}", file=sys.stderr); sys.exit(1)' <dir>...
```

### 5. Root removal — one command block

You have no sudo password; hand the user one copy-paste block. Use `$SUDO` = `sudo`, `doas`, or `pkexec`. If `sudo` needs a password, try `pkexec` for a specific command; if it is blocked or dismissed by approval hooks, stop and hand over one block — never retry with wrappers or bypass approvals.

```bash
# Approval gate: show the exact package and paths, and keep the reinstall command
# ready as the rollback. Never run this block unprompted.
$SUDO <manager remove command> <pkg>          # pacman -R <curated> (+ loop) | apt-get purge+autoremove | dnf remove+autoremove | apk del | xbps-remove -R | zypper rm | emerge -C+--depclean
$SUDO rm -f <orphan binaries> <desktop entries> <icons>
$SUDO rm -rf <app lib/resource dirs>
command -v update-desktop-database >/dev/null && $SUDO update-desktop-database /usr/share/applications
command -v gtk-update-icon-cache  >/dev/null && $SUDO gtk-update-icon-cache -f -t /usr/share/icons/hicolor
```

- **Pacman**: remove the named apps with explicit `pacman -R` first, re-scan and loop; reserve `-Rns` for an intentional full orphan purge and never `-Rdd`. Sweep dependencies with [pacman-orphans.md](pacman-orphans.md). Cache cleanup is `paccache -r` (keep 3) plus uninstalled archives; `paccache -k0` needs explicit confirmation.
- **Debian**: `apt remove` leaves config — use `purge`. `apt-get autoremove --purge` cleans deps.
- **NixOS**: do **not** delete store paths or `/run/current-system` entries. Remove the declaration, `nixos-rebuild switch`, then optionally `nix-collect-garbage -d` (this drops old generations and rollbacks — confirm first).
- **Nix profile installs**: `nix profile remove <name>` (or `nix-env -e`).
- **Flatpak / Snap**: `uninstall --delete-data` / `remove --purge` already cover data; check their directories afterward.
- **Homebrew**: `brew uninstall --zap` also removes caches, configs, and linked files tracked by the formula; confirm the zap list before running it.

### 5.1 Post-removal residue checks

After the package is gone, inspect what the manager left behind:

```bash
# Backup/new config files and app dirs (ownership/timestamps checked first)
find /etc /var/lib -maxdepth 2 \( -name '*.pacsave' -o -name '*.pacnew' \) -ls 2>/dev/null
ls -la /etc/<app> /var/lib/<app> 2>/dev/null

# sysusers.d-created system users/groups and declaration snippets
getent passwd <user>; getent group <group>
grep -rn '<app>' /usr/lib/sysusers.d /etc/sysusers.d 2>/dev/null
```

Remove only app-generated or empty leftovers after checking ownership and timestamps. Never delete pre-existing user data. Ask the user before deleting any sysusers-created system account or group (do not run `userdel`/`groupdel` unprompted). Approval gate: show the exact paths, ownership, and timestamps first; rollback is restoring the listed backup files or accounts.

### 6. Journals — ask first

systemd has no per-unit journal purge. Removing a user unit's lines means deleting the user journal:

```bash
$SUDO systemctl stop systemd-journald.socket systemd-journald.service
$SUDO rm -f /var/log/journal/*/user-1000*.journal
$SUDO systemctl start systemd-journald.socket systemd-journald.service
```

This wipes all user-journal history, not just that unit — say so before running it. Non-systemd distros: delete only the app's own log files under `/var/log`; leave package-manager logs as audit history.

### 6.1 Rebuild after purge

If the user removed a toolchain or PKGBUILD dependency set and needs the package rebuilt:

- Capture the **first build error** before editing any PKGBUILD; fix the recorded cause, not later symptoms.
- If a venv or `sitecustomize` Python lacks `build`, use system Python with a clean `PATH` (for example `env -i PATH=/usr/bin:/bin /usr/bin/python3 -m build`).
- If a `uv_build<0.13` pin conflicts with a newer repo, use an isolated build environment or compatible backend instead of silently loosening pins.
- Use `--nocheck` only for a recorded known fixture/revocation failure, with the failing check and reason noted; never as a default.
- Verify the installed binary with `--version` or a smoke/doctor test.

### 7. Verify with output

- `command -v <name>` → empty for every copy, including `/usr/local/bin`, `~/.local/bin`, and versioned binaries; check both package and AppImage copies
- manager query → empty (`pacman -Q`, `dpkg -l`, `rpm -qa`, `apk info`, `xbps-query -l`, `flatpak list`, `snap list`, `nix profile list`, `brew list`)
- `find / -xdev ... -iname '*<name>*'` → empty, plus a separate `/home` scan (home is usually its own mount) and a config grep for NixOS
- `pgrep -f '[a]pp-name'` (confirmed with `ps`/`lsof`), `ss -ltnp`, `systemctl --failed`, `systemctl --user --failed`, `rc-status` (OpenRC), `sv status /var/service/*` (runit), and systemd unit files/symlinks absent
- desktop file absent from `mimeinfo.cache`; no entry in `~/.config/autostart`; launcher/icon caches refreshed; no app `.pacsave`/`.pacnew`, `/etc/<app>`, or `/var/lib/<app>` residue
- dependency tree verified via `Required By` / `pactree -r`; sysusers-created accounts checked; app smoke test run after any rebuild
- final report states package count, version, Installed Size/`du -sh`, major stacks, and what remains with the reason

### 8. Report honestly

State the package count, total and per-package Installed Size (from `pacman -Qi`), installed versions, path sizes (`du -sh` captured before deletion), the major stacks removed (for example QEMU/libvirt/virt-manager), each removed path with its size, and what remains with the reason: shell history, package-manager log, app logs, browser history, backups, pre-existing orphans, and shared libraries. Get explicit consent before deleting anything under `/media`, `/mnt`, or a mounted drive — that is user data, not an install artifact.

---

## Anti-Patterns

- **Do not remove a dependency that predates the app.** Check Install Date and Required By.
- **Do not guess `~/.<name>`.** Confirm the directory belongs to the app.
- **Do not delete `~/.cargo` / `~/.rustup` / `~/.bun` wholesale.** Remove only subpaths the build added.
- **Do not forget `/usr/local/bin`.** It shadows `/usr/bin` in `PATH`.
- **Do not verify with `find` alone.** It misses `PATH` shadowing.
- **Do not delete `/nix/store` paths by hand.** Change declarations and rebuild.
- **Do not use `apt remove` when the user asked to purge.** Config survives.
- **Do not run `snap remove` without `--purge`, or `flatpak uninstall` without `--delete-data`.**
- **Do not assume `sudo`.** Detect `sudo`, `doas`, and `pkexec`; if approval hooks block `pkexec`, stop and hand over one block — never retry with wrappers or bypass approvals.
- **Do not guess package names.** Search first; a guessed name like `pcsc-lite` fails against Arch's `pcsclite`. Stop and report the correct name.
- **Do not trust `pgrep -x` or bare `pgrep -af`.** `-x` matches only the first 15 chars of `comm`, and bare `-af` matches the agent's own command line; confirm with `ps`/`lsof`.
- **Do not delete a name-matching symlink without checking its target and birth time.** A theme alias such as `quickgui.svg -> qemu-launcher.svg` may pre-date the app; leave and report it.
- **Do not search only by AppImage filename.** When both a package and AppImage (`-bin`) exist, resolve both and search desktop entries/icons by display name; versioned icon names differ.
- **Do not delete pre-existing user data in `.pacsave`/`.pacnew` or `/etc`/`/var/lib`.** Check ownership/timestamps; ask before deleting sysusers-created accounts.
- **Do not wipe journals or logs without warning.**
- **Do not delete installers on external or backup drives.** Ask first.

---

## Verification

1. Platform detected, and every manager holding a copy was resolved.
2. Package record gone for each copy.
3. Every binary path absent from `PATH`, including `/usr/local/bin` and `~/.local/bin`.
4. No process, listening socket, service, timer, unit file, or failed unit remains; `pgrep -f '[a]pp-name'` confirmed with `ps`/`lsof`.
5. Launcher entry, autostart entry, and icon are gone; desktop and icon caches refreshed.
6. Confirmed app data, config, cache, state, downloads, and logs removed (or deliberately kept and named).
7. Shared dependencies and pre-existing paths untouched; dependency tree checked via `Required By`/`pactree -r`.
8. Journal handling was announced and consented to before any deletion.
9. No app `.pacsave`/`.pacnew`, `/etc/<app>`, or `/var/lib/<app>` residue; sysusers-created accounts checked and reported.
10. Both package and AppImage copies absent (including `/usr/local/bin` and versioned binaries).
11. Final report lists package count, version, sizes, major stacks, removed paths, and what remains with the reason.
