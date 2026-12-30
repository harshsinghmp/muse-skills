# verify — Post-removal evidence check

> **Council Lead**: **Nexus** (Technical Director & Quality Review Head)
> **Target**: A named app, package, CLI, or service the user believes is removed.
> **Contract**: Prove the state with command output. A removal without evidence is an unverified claim.

---

## When to Use

- After `remove` finishes, before the agent reports success.
- The user asks "is X really gone?", "prove it", or "check for leftovers".
- A reinstall still behaves like the old copy, suggesting a shadow binary or a surviving service.
- A previous removal was interrupted or its result was never checked.

---

## Procedure

Run every check that applies. Quote the command and its output; an empty result is evidence and must be shown as such.

### 1. Binary and `PATH` shadowing

```bash
command -v <name>          # must be empty for every copy
type -a <name>             # shows every PATH match; must be empty
ls -l /usr/local/bin/<name>* ~/.local/bin/<name>* 2>/dev/null
# Versioned binaries and both package + AppImage copies
find /usr/bin /usr/local/bin ~/.local/bin /usr/lib /opt -maxdepth 3 -iname '*<name>*' 2>/dev/null
find ~ /Downloads /tmp -maxdepth 3 -iname '*<name>*.AppImage' 2>/dev/null
```

`find` alone is not enough: it misses `PATH` shadowing, and `/usr/local/bin` shadows `/usr/bin`. When an AppImage and a package share a name or differ by a `-bin` suffix, verify both copies are absent. Check versioned binaries too, not just the unversioned name.

### 2. Package records

```bash
pacman -Q | grep -i <n>              # or: pacman -Qi <pkg>
dpkg -l | grep -i <n>                # or: apt-mark showmanual | grep -i <n>
rpm -qa | grep -i <n>                # or: dnf list installed | grep -i <n>
zypper se -i <n>
apk info | grep -i <n>
xbps-query -l | grep -i <n>
flatpak list --app --columns=application,name | grep -i <id>
snap list | grep -i <name>
nix profile list | grep -i <name>
brew list | grep -i <name>
```

The target manager's query must return nothing. Other managers may be touched only if they held a copy. Confirm both package and AppImage copies are resolved: `pacman -Qi <pkg>` must have no record, and the AppImage file plus its desktop entry are absent.

### 3. Running state and unit files

```bash
pgrep -f '[a]pp-name'                  # note: pgrep -x matches only the first 15 chars of comm
ps -eo comm,args | grep -i '[a]pp-name'
ps -fp <pid>; lsof -p <pid>            # confirm any candidate process
ss -ltnp | grep -i <name>
systemctl --failed
systemctl --user --failed
rc-status                              # OpenRC
sv status /var/service/*               # runit

# Unit files and enables/symlinks, not just failed units
systemctl list-unit-files | grep -i <name>
find /etc/systemd /usr/lib/systemd ~/.config/systemd -name '*<name>*' 2>/dev/null
ls -l /etc/systemd/system/*.wants/*<name>* ~/.config/systemd/user/*.wants/*<name>* 2>/dev/null
```

No process, listening socket, enabled unit, timer, socket, failed unit, or app unit file/symlink should remain. Do not use bare `pgrep -af <name>` as the only process check — it matches the agent's or shell's own command line; confirm matches with `ps`/`lsof`.

### 4. Filesystem sweep

```bash
sudo find / -xdev -iname '*<name>*' 2>/dev/null
find /home -iname '*<name>*' 2>/dev/null        # /home is often its own mount
grep -rn '<name>' /etc/nixos ~/.config/nixpkgs ~/.config/home-manager 2>/dev/null   # NixOS
```

Split the scan by filesystem: `-xdev` on `/` does not cross into a separately mounted `/home`. Exclude confirmed user data you deliberately kept, and name it in the report.

### 5. Launcher, autostart, and icons

```bash
grep -i <name> /usr/share/applications/mimeinfo.cache ~/.local/share/applications/mimeinfo.cache 2>/dev/null
ls /usr/share/applications ~/.local/share/applications 2>/dev/null | grep -i <name>
ls ~/.config/autostart /etc/xdg/autostart 2>/dev/null | grep -i <name>
ls /usr/share/icons/hicolor/*/apps 2>/dev/null | grep -i <name>
```

The desktop entry and autostart entry must be absent and the MIME cache must be refreshed (`update-desktop-database`).

### 6. User state and caches

```bash
ls -d ~/.<name> ~/.config/<id> ~/.local/share/<id> ~/.local/state/<id> ~/.cache/<id> ~/.var/app/<id> 2>/dev/null
```

Each path is either gone or deliberately kept and named in the report.

### 7. Journal and logs

Confirm what happened to the journal. A per-unit purge does not exist; if user-journal history was deleted, say so explicitly. App logs under `/var/log` are either removed or named. Package-manager logs stay as audit history.

### 8. Post-removal residue and sysusers accounts

```bash
find /etc /var/lib -maxdepth 2 \( -name '*.pacsave' -o -name '*.pacnew' \) -ls 2>/dev/null
ls -la /etc/<app> /var/lib/<app> 2>/dev/null
getent passwd <user>; getent group <group>
grep -rn '<app>' /usr/lib/sysusers.d /etc/sysusers.d 2>/dev/null
```

App-generated `*.pacsave`/`*.pacnew`, `/etc/<app>`, and `/var/lib/<app>` leftovers should be gone or deliberately kept and named. Confirm sysusers-created users/groups are removed (with consent) or reported as deliberately kept. Never claim pre-existing user data was removed.

### 9. Dependency tree

```bash
pacman -Qtdq
# For each package that was removed or remained, check keepers explicitly
pactree -r <pkg>
pacman -Qi <pkg> | grep -E 'Required By|Optional For'
pactree -l <pkg>
pacman -Si <pkg> | sed -n '/^Depends On/,/^$/p'
```

`pacman -Qtdq` alone can omit top-level/optional-dependency leftovers. Verify no kept package has a dangling dependency and no freshly orphaned window dependency remains; pre-existing orphans and shared libraries stay and are named in the report.

### 10. Rebuild smoke test

After any rebuild-after-purge, run the app and confirm it works: `<name> --version` plus a smoke or doctor test (for example `<name> doctor` or a minimal operation). A clean build exit is not proof the installed binary runs.

---

## Evidence report

Return this shape, filled from real output:

```text
Obliterate report — <app>

Removed
  package      <manager> <pkg> <version>       (install date <date>)
  binaries     <paths>
  services     <units / init scripts>
  launcher     <desktop file, icons>
  user state   <paths + sizes>
  logs/cache   <paths + sizes>

Verified clean
  command -v   <empty, including /usr/local/bin and versioned binaries>
  package      <manager query empty; both package and AppImage copies absent>
  process      <pgrep/ps/lsof and ss empty>
  units        <failed list empty; unit files/symlinks absent>
  filesystem   </ and /home scans empty>
  launcher     <mime cache, autostart, icons clean>
  residue      <.pacsave/.pacnew, /etc/<app>, /var/lib/<app>, sysusers accounts checked>
  deps         <Required By/pactree verified>
  smoke test   <--version / doctor result after rebuild>

Deliberately kept
  <path>       <reason: older than install / required by <pkg> / user data / external drive>

Not verified
  <anything the environment blocked, and why>
```

---

## Anti-Patterns

- **Do not report "removed" from the package manager alone.** A manual binary, Flatpak copy, or surviving service can remain.
- **Do not use `find` as the only check.** It misses `PATH` shadowing.
- **Do not scan only `/` when `/home` is a separate mount.**
- **Do not hide a permission error.** State that the scan was incomplete instead of implying it was clean.
- **Do not call a deliberately kept path a failure.** Name it and give the reason.
- **Do not quote a removal that the user has not run.** If the sudo block is still pending, say so.
- **Do not stop at failed units.** Check for absent app unit files and `.wants` symlinks too.
- **Do not use `pgrep -x` or bare `pgrep -af` as the only process check.** Confirm matches with `ps`/`lsof`.
- **Do not rely on `pacman -Qtdq` alone** or treat pre-existing orphans as new leftovers; confirm with `Required By` and `pactree -r`.
- **Do not forget AppImage copies, `-bin` twins, `/usr/local/bin`, or versioned binaries.**
- **Do not call a rebuild verified from its build exit code.** Run `--version` or a smoke/doctor test.

---

## Verification

1. Every applicable check above was run, and its output is quoted.
2. No binary resolves through `PATH`, including `/usr/local/bin`, `~/.local/bin`, and versioned binaries; both package and AppImage copies are absent.
3. No package record remains in any manager that held a copy.
4. No process, socket, service, timer, failed unit, or app unit file/symlink remains.
5. Filesystem sweeps for `/` and `/home` are both reported.
6. Launcher, autostart, icon, and MIME cache are clean.
7. `.pacsave`/`.pacnew`, `/etc/<app>`, `/var/lib/<app>`, and sysusers-created users/groups are removed or reported.
8. Dependency-tree checks via `Required By`/`pactree -r` pass, with kept pre-existing orphans named.
9. After a rebuild, the app passes `--version` and a smoke/doctor test.
10. Kept paths and unverified checks are named with reasons.
11. The final sentence is a verdict backed by the evidence, not a summary claim.
