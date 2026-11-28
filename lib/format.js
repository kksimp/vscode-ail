// Formats a buffer with `ail fmt --stdout` (ADR 0170). The command takes paths, so the text goes to a temp file.
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFile } = require("child_process");
const { commandFor } = require("./ail");

function formatText(ail, text, fileName, env, timeoutMs = 20000) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ail-fmt-"));
  const file = path.join(dir, path.basename(fileName) || "buffer.ail");
  fs.writeFileSync(file, text);
  const cmd = commandFor(ail, ["fmt", "--stdout", file]);
  return new Promise((resolve, reject) => {
    execFile(cmd.file, cmd.args, { env, timeout: timeoutMs, maxBuffer: 64 << 20, windowsVerbatimArguments: cmd.verbatim }, (err, stdout, stderr) => {
      fs.rmSync(dir, { recursive: true, force: true });
      if (err) reject(new Error((stderr || err.message).trim()));
      else resolve(stdout);
    });
  });
}

module.exports = { formatText };
