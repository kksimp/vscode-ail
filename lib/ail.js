// Pure helpers shared by the extension and its tests (no `vscode` import).
"use strict";
const fs = require("fs");
const path = require("path");

// Order: the `ail.path` setting, then an `ail` script (`ail.cmd` on Windows) at a workspace root, then PATH.
function resolveAil(configured, folders, platform = process.platform) {
  if (configured && configured.trim()) return configured.trim();
  for (const folder of folders || []) {
    const script = path.join(folder, platform === "win32" ? "ail.cmd" : "ail");
    if (fs.existsSync(script)) return script;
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
