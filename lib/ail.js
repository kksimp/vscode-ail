// Pure helpers shared by the extension and its tests (no `vscode` import).
"use strict";
const fs = require("fs");
const path = require("path");

// Order: the `ail.path` setting, then an `ail` script (`ail.cmd` on Windows) at a workspace root, then PATH.
// Windows cannot spawn a `.cmd` file directly: every process start goes through `commandFor`.
function resolveAil(configured, folders, platform = process.platform, env = process.env) {
  if (configured && configured.trim()) return configured.trim();
  for (const folder of folders || []) {
    const script = path.join(folder, platform === "win32" ? "ail.cmd" : "ail");
    if (fs.existsSync(script)) return script;
  }
  // Windows: spawn finds only `ail.exe` by bare name, so look for `ail.cmd` on PATH here.
  if (platform === "win32") {
    for (const dir of (env.PATH || env.Path || "").split(";").filter(Boolean)) {
      for (const name of ["ail.exe", "ail.cmd"]) {
        const found = path.join(dir, name);
        if (fs.existsSync(found)) return found;
      }
    }
  }
  return "ail";
}

// Where to run a command: `ail.cmd` is a batch file and goes through cmd.exe.
function commandFor(ail, args, platform = process.platform, comSpec = process.env.ComSpec || "cmd.exe") {
  if (platform === "win32" && /\.(cmd|bat)$/i.test(ail)) {
    const quoted = [ail, ...args].map((a) => `"${a}"`).join(" ");
    return { file: comSpec, args: ["/d", "/s", "/c", `"${quoted}"`], verbatim: true };
  }
  return { file: ail, args, verbatim: false };
}

module.exports = { resolveAil, commandFor };
