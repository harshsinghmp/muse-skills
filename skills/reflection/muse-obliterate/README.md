# 🧨 muse-obliterate — Complete Application Removal & Trace Verification

[![License: Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg?style=for-the-badge)](../../../LICENSE)
[![Type: Agent Skill](https://img.shields.io/badge/Type-Agent%20Skill-blue.svg?style=for-the-badge)](#)
[![Platforms: Linux & macOS](https://img.shields.io/badge/Platforms-Linux%20%26%20macOS-purple.svg?style=for-the-badge)](#)

Remove an app, package, command-line tool, or background service completely — then show proof that nothing is left.

---

## What it does, in plain terms

When you install software, it leaves pieces in many places: a package record, a program file, a background service, a menu icon, saved settings, a cache, downloads, and logs. A normal uninstall often removes only the program itself. `obliterate` removes the rest too, and then checks every one of those places and shows you the results.

It is careful about two things:

- It does **not** remove shared pieces that other software still needs.
- It does **not** remove files that existed before the app was installed.

## Install

```bash
npx skills add harshsinghmp/muse-skills --skill muse-obliterate
```

## How to use it

Just ask in normal language:

> "Obliterate Spotify."

> "Remove Docker completely and delete everything it left behind."

> "Nuke that old Flatpak app."

The agent works out where the app came from, finds every copy, stops anything running, removes the package and its leftovers, and finishes with a checklist that proves the result.

You can also name a mode directly:

| Command | What it does |
| :--- | :--- |
| `/obliterate` | Full removal (the default). Finds, stops, removes, and proves. |
| `/obliterate-audit` | Shows you a plan first. Deletes nothing. |
| `/obliterate-verify` | Checks a past removal and reports what remains. |

### The three modes

| Mode | Use it when | What happens |
| :--- | :--- | :--- |
| **remove** | You want the app gone now. | Full removal plus an evidence report. |
| **audit** | You want to see the plan before anything is deleted. | Read-only inventory with exact paths and risks. |
| **verify** | You want proof an app is already gone. | Checks programs, services, menu entries, and data. |

## What it supports

Any Linux distribution or macOS. It knows how to handle the common ways software is installed:

- **Linux package managers**: Arch-based (pacman), Debian/Ubuntu (apt), Fedora (dnf), openSUSE (zypper), Alpine (apk), Void (xbps), Gentoo (emerge), and NixOS (Nix).
- **Universal formats**: Flatpak, Snap, AppImage, and Homebrew.

If the same app was installed twice — say once with the system package manager and once as a Flatpak — it finds both.

## What it will never do

- Remove a shared library or dependency that other software still uses.
- Delete a folder just because it is named after the app, without confirming it belongs to the app.
- Touch `/nix/store` on NixOS; it changes the configuration and rebuilds instead.
- Delete files on a USB drive, external disk, or backup folder without asking you first.
- Wipe your system journal without warning you that all journal history will go.

## A typical run

1. **Detect** which package managers exist and which one owns the app.
2. **Find every copy**, including a hidden second install.
3. **Show the plan** (or stop here if you only asked for an audit).
4. **Stop** the app, its service, and its autostart entry.
5. **Remove** the package, data, settings, cache, downloads, menu entry, and icons.
6. **Hand you one copy-paste command block** when administrator rights are needed, or run it if passwordless admin access is available.
7. **Check again** and report what is gone, what was deliberately kept, and why.

## Safety notes

- Removal is permanent. The audit mode is there if you want a dry run.
- The agent will not guess administrator passwords. It gives you the exact commands to run.
- Anything it cannot check is reported as "not verified" instead of being called clean.
