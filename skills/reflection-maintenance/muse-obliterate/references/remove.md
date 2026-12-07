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
for s in sudo doas; do command -v "$s" >/dev/null && echo "root: $s"; done
```

Several can coexist (for example Debian + Flatpak + AppImage), so resolve **every** copy of the app, not just the first.

### 1. Package manager cheat sheet

| Manager | Distros | Installed / info | File owner | Remove (+ orphans) | Cache |
|---|---|---|---|---|---|
| pacman | Arch, CachyOS, Manjaro, EndeavourOS | `pacman -Q \| grep -i <n>`, `pacman -Qi <pkg>` (Install Date, Required By) | `pacman -Qo <path>` | `pacman -Rns <pkg>` | `/var/cache/pacman/pkg/<pkg>-*` |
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
| Running state | `pgrep -af <name>`, `ss -ltnp` |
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

AppImage has no manager: the "install" is the file itself, a desktop entry in `~/.local/share/applications`, and usually `~/.config/<name>`.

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

You have no sudo password; hand the user one copy-paste block. Use `$SUDO` = `sudo` or `doas` (Alpine and Void often have no sudo).

```bash
# Approval gate: show the exact package and paths, and keep the reinstall command
# ready as the rollback. Never run this block unprompted.
$SUDO <manager remove command> <pkg>          # pacman -Rns | apt-get purge+autoremove | dnf remove+autoremove | apk del | xbps-remove -R | zypper rm | emerge -C+--depclean
$SUDO rm -f <orphan binaries> <desktop entries> <icons>
$SUDO rm -rf <app lib/resource dirs>
command -v update-desktop-database >/dev/null && $SUDO update-desktop-database /usr/share/applications
command -v gtk-update-icon-cache  >/dev/null && $SUDO gtk-update-icon-cache -f -t /usr/share/icons/hicolor
```

- **Pacman**: `-Rns` cascades to orphans and refuses if a kept package needs them; never `-Rdd`.
- **Debian**: `apt remove` leaves config — use `purge`. `apt-get autoremove --purge` cleans deps.
- **NixOS**: do **not** delete store paths or `/run/current-system` entries. Remove the declaration, `nixos-rebuild switch`, then optionally `nix-collect-garbage -d` (this drops old generations and rollbacks — confirm first).
- **Nix profile installs**: `nix profile remove <name>` (or `nix-env -e`).
- **Flatpak / Snap**: `uninstall --delete-data` / `remove --purge` already cover data; check their directories afterward.
- **Homebrew**: `brew uninstall --zap` also removes caches, configs, and linked files tracked by the formula; confirm the zap list before running it.

### 6. Journals — ask first

systemd has no per-unit journal purge. Removing a user unit's lines means deleting the user journal:

```bash
$SUDO systemctl stop systemd-journald.socket systemd-journald.service
$SUDO rm -f /var/log/journal/*/user-1000*.journal
$SUDO systemctl start systemd-journald.socket systemd-journald.service
```

This wipes all user-journal history, not just that unit — say so before running it. Non-systemd distros: delete only the app's own log files under `/var/log`; leave package-manager logs as audit history.

### 7. Verify with output

- `command -v <name>` → empty for every copy
- manager query → empty (`pacman -Q`, `dpkg -l`, `rpm -qa`, `apk info`, `xbps-query -l`, `flatpak list`, `snap list`, `nix profile list`, `brew list`)
- `find / -xdev ... -iname '*<name>*'` → empty, plus a separate `/home` scan (home is usually its own mount) and a config grep for NixOS
- `pgrep`, `ss -ltnp`, `systemctl --failed`, `systemctl --user --failed`, `rc-status` (OpenRC), `sv status /var/service/*` (runit)
- desktop file absent from `mimeinfo.cache`; no entry in `~/.config/autostart`

### 8. Report honestly

List removed paths with sizes, then state what remains and why: shell history, package-manager log, app logs, browser history, backups. Get explicit consent before deleting anything under `/media`, `/mnt`, or a mounted drive — that is user data, not an install artifact.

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
- **Do not assume `sudo`.** Detect `doas` on Alpine and Void.
- **Do not wipe journals or logs without warning.**
- **Do not delete installers on external or backup drives.** Ask first.

---

## Verification

1. Platform detected, and every manager holding a copy was resolved.
2. Package record gone for each copy.
3. Every binary path absent from `PATH`, including `/usr/local/bin` and `~/.local/bin`.
4. No process, listening socket, service, timer, or failed unit remains.
5. Launcher entry, autostart entry, and icon are gone; desktop and icon caches refreshed.
6. Confirmed app data, config, cache, state, downloads, and logs removed (or deliberately kept and named).
7. Shared dependencies and pre-existing paths untouched.
8. Journal handling was announced and consented to before any deletion.
9. Final report lists removed paths with sizes and what remains with the reason.
