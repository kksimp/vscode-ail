"use strict";
const assert = require("assert");
const { findTargets } = require("../lib/lenses");
const { resolveAil, commandFor } = require("../lib/ail");

const eq = (src, want) => assert.deepStrictEqual(findTargets(src), want);
eq("fn main() !\n    x := 1\n", [{ kind: "run", name: "main", line: 0 }]);
eq("@test fn adds()\n    1\n", [{ kind: "test", name: "adds", line: 0 }]);
eq("# c\n@test\n# note\nfn adds()\n", [{ kind: "test", name: "adds", line: 3 }]);
eq("fn helper()\n    1\nfn Todo.main(self)\n", []);
eq("impl A for B\n    fn main()\n", []);
eq("@test fn a()\n    1\n\n@test fn b()\n    2\n", [{ kind: "test", name: "a", line: 0 }, { kind: "test", name: "b", line: 3 }]);
eq("# fn main()\n", []);
eq("@test\r\nfn crlf()\r\n", [{ kind: "test", name: "crlf", line: 1 }]);

assert.strictEqual(resolveAil(" /x/ail ", ["/nope"]), "/x/ail");
assert.strictEqual(resolveAil("", ["/nope"], "linux"), "ail");
const os = require("os"), fs = require("fs"), path = require("path");
const bin = fs.mkdtempSync(path.join(os.tmpdir(), "ail-path-"));
fs.writeFileSync(path.join(bin, "ail.cmd"), "");
assert.strictEqual(resolveAil("", [], "win32", { Path: bin }), path.join(bin, "ail.cmd"));
fs.rmSync(bin, { recursive: true });
assert.deepStrictEqual(commandFor("/x/ail", ["fmt"], "linux"), { file: "/x/ail", args: ["fmt"], verbatim: false });
const w = commandFor("C:\\a b\\ail.cmd", ["lsp"], "win32", "cmd.exe");
assert.deepStrictEqual(w.args, ["/d", "/s", "/c", '""C:\\a b\\ail.cmd" "lsp""']);

// Snippets are valid JSON with a prefix and a body each.
const snips = require("../snippets/ail.json");
for (const [k, v] of Object.entries(snips)) assert(v.prefix && Array.isArray(v.body), k);
console.log("lenses ok");
