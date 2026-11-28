// Finds what can be run in an AIL file: `fn main` and the functions marked `@test`. Pure text, no `vscode`.
"use strict";

const FN = /^\s*(?:pub\s+)?fn\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/;

// Returns [{ kind: "run" | "test", name, line }] with 0-based lines of the `fn` itself.
// `@test` is written on the line of its `fn` (`@test fn adds()`) or on the line above it.
function findTargets(text) {
  const out = [];
  const lines = text.split(/\r?\n/);
  let pendingTest = false;
  for (let i = 0; i < lines.length; i++) {
    let l = lines[i];
    if (/^\s*(#|$)/.test(l)) continue; // comments and blank lines keep an attribute pending
    let test = pendingTest;
    const attr = /^\s*@test\b\s*/.exec(l);
    if (attr) { test = true; l = l.slice(attr[0].length); if (!l) { pendingTest = true; continue; } }
    else if (/^\s*@/.test(l)) continue; // another attribute: the pending one still applies
    const m = FN.exec(l);
    if (m) {
      if (test) out.push({ kind: "test", name: m[1], line: i });
      else if (m[1] === "main" && !/^\s/.test(lines[i])) out.push({ kind: "run", name: "main", line: i });
    }
    pendingTest = false;
  }
  return out;
}

module.exports = { findTargets };
