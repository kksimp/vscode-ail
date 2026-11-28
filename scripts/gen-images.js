// Writes images/icon.png and images/highlight-preview.png (needs playwright; run by hand, the images are committed).
// The preview is the repository's grammar tokenizing an example, drawn in a fixed palette: not a VS Code screenshot.
"use strict";
const fs = require("fs"), path = require("path");
const textmate = require("vscode-textmate"), onig = require("vscode-oniguruma");
const { chromium } = require("playwright");
const root = path.join(__dirname, "..");
const SAMPLE = `struct Finding
    severity str
    rule str
    line int

fn to_finding(doc Json) Finding?
    severity := doc.str("severity")?
    rule := doc.str("rule")?
`;  // examples/build.ail in kksimp/ail
const COLORS = [["comment", "#7f8794"], ["string", "#a5d6a7"], ["constant.numeric", "#f0b27a"], ["constant", "#f0b27a"], ["keyword", "#c792ea"],
  ["storage", "#c792ea"], ["entity.name.function", "#82aaff"], ["entity.name.type", "#ffcb6b"], ["entity.other.attribute", "#f78c6c"], ["support.type", "#ffcb6b"], ["meta.interpolation", "#89ddff"]];
const color = (scopes) => { for (let i = scopes.length - 1; i >= 0; i--) for (const [p, c] of COLORS) if (scopes[i].startsWith(p)) return c; return "#d6deeb"; };
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
(async () => {
  await onig.loadWASM(fs.readFileSync(require.resolve("vscode-oniguruma/release/onig.wasm")).buffer);
  const reg = new textmate.Registry({ onigLib: Promise.resolve({ createOnigScanner: (p) => new onig.OnigScanner(p), createOnigString: (s) => new onig.OnigString(s) }),
    loadGrammar: async () => textmate.parseRawGrammar(fs.readFileSync(path.join(root, "syntaxes", "ail.tmLanguage.json"), "utf8"), "x.json") });
  const g = await reg.loadGrammar("source.ail");
  let st = textmate.INITIAL, html = "";
  for (const line of SAMPLE.trimEnd().split("\n")) {
    const r = g.tokenizeLine(line, st); st = r.ruleStack;
    html += r.tokens.map((t) => `<span style="color:${color(t.scopes)}">${esc(line.slice(t.startIndex, t.endIndex).replace(/\n$/, ""))}</span>`).join("") + "\n";
  }
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: 860, height: 520 }, deviceScaleFactor: 2 });
  await page.setContent(`<body style="margin:0;background:#1b1b1f"><pre style="margin:0;padding:28px 32px;font:17px/1.55 Menlo,Consolas,'DejaVu Sans Mono',monospace;color:#d6deeb">${html}</pre></body>`);
  const h = await page.evaluate(() => document.body.scrollHeight);
  await page.setViewportSize({ width: 860, height: h });
  await page.screenshot({ path: path.join(root, "images", "highlight-preview.png") });
  const p2 = await b.newPage({ viewport: { width: 128, height: 128 }, deviceScaleFactor: 2 });
  await p2.setContent(`<body style="margin:0"><div style="width:128px;height:128px;background:#1b1b1f;border-radius:24px;display:flex;align-items:center;justify-content:center;font:700 60px/1 Helvetica,Arial,sans-serif;color:#c792ea;letter-spacing:-2px">a<span style="color:#82aaff">i</span><span style="color:#a5d6a7">l</span></div></body>`);
  await p2.screenshot({ path: path.join(root, "images", "icon.png"), omitBackground: true });
  await b.close();
})();
