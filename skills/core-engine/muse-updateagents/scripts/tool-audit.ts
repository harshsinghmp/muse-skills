import { spawnSync } from "node:child_process";

export const MODERN_TOOL_PAIRS = [
  ["rga", "grep (all files & archives)"],
  ["rg", "grep"],
  ["fd", "find"],
  ["bat", "cat"],
  ["eza", "ls"],
  ["lsd", "ls (secondary to eza)"],
  ["sd", "sed"],
  ["choose", "cut"],
  ["gojq", "jq"],
  ["delta", "git diff"],
  ["zoxide", "cd"],
  ["procs", "ps"],
  ["btop", "top"],
  ["ncdu", "du"],
  ["zstd", "gzip"],
  ["parallel", "xargs -P"],
  ["ast-grep", "regex shape-search"],
  ["rsync", "cp -r/scp"],
  ["xh", "curl"],
  ["lazygit", "git TUI"],
  ["just", "make"],
  ["mise", "asdf/nvm/pyenv"],
  ["micro", "nano/vi"],
  ["lnav", "less/tail on logs"],
  ["ouch", "tar/unzip"],
] as const;

export function checkModernToolsAvailability(): { installed: string[]; missing: string[] } {
  const installed: string[] = [];
  const missing: string[] = [];
  const lookup = process.platform === "win32" ? "where" : "which";

  for (const [tool] of MODERN_TOOL_PAIRS) {
    const result = spawnSync(lookup, [tool], { encoding: "utf8", stdio: "ignore" });
    (result.status === 0 ? installed : missing).push(tool);
  }

  return { installed, missing };
}
