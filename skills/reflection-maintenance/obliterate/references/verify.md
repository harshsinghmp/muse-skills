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
ls -l /usr/local/bin/<name> ~/.local/bin/<name> 2>/dev/null
```

`find` alone is not enough: it misses `PATH` shadowing, and `/usr/local/bin` shadows `/usr/bin`.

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

The target manager's query must return nothing. Other managers may be touched only if they held a copy.

### 3. Running state

```bash
pgrep -af '<exact name or path>'
ss -ltnp | grep -i <name>
systemctl --failed
systemctl --user --failed
rc-status                              # OpenRC
sv status /var/service/*               # runit
```

No process, listening socket, enabled unit, timer, socket, or failed unit should remain.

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
  command -v   <empty>
  package      <manager query empty>
  process      <pgrep/ss empty>
  units        <failed list empty>
  filesystem   <scan empty>
  launcher     <mime cache clean>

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

---

## Verification

1. Every applicable check above was run, and its output is quoted.
2. No binary resolves through `PATH`, including `/usr/local/bin` and `~/.local/bin`.
3. No package record remains in any manager that held a copy.
4. No process, socket, service, timer, or failed unit remains.
5. Filesystem sweeps for `/` and `/home` are both reported.
6. Launcher, autostart, icon, and MIME cache are clean.
7. Kept paths and unverified checks are named with reasons.
8. The final sentence is a verdict backed by the evidence, not a summary claim.
