// AIL for VS Code: starts `ail lsp` (ADR 0966) on stdio, formats with `ail fmt`, and runs programs and tests.
"use strict";
const path = require("path");
const vscode = require("vscode");
const { LanguageClient } = require("vscode-languageclient/node");
const { resolveAil, commandFor } = require("./lib/ail");
const { findTargets } = require("./lib/lenses");
const { formatText } = require("./lib/format");

let client;
let log;

function ailPath() {
  const configured = vscode.workspace.getConfiguration("ail").get("path", "");
  return resolveAil(configured, (vscode.workspace.workspaceFolders || []).map((f) => f.uri.fsPath));
}

function serverEnv(ail) {
  const env = Object.assign({}, process.env, { AIL: ail });
  if (vscode.workspace.getConfiguration("ail").get("debug", false)) env.AIL_LSP_DEBUG = "1";
  return env;
}

async function start() {
  const ail = ailPath();
  // No `transport`: stdio is the default, and naming it appends `--stdio` after the quoted `cmd /c` line.
  const cmd = commandFor(ail, ["lsp"]);
  const run = { command: cmd.file, args: cmd.args, options: { env: serverEnv(ail), windowsVerbatimArguments: cmd.verbatim } };
  client = new LanguageClient("ail", "AIL", { run, debug: run }, {
    documentSelector: [{ scheme: "file", language: "ail" }],
    outputChannel: log,
    traceOutputChannel: log,
  });
  try {
    await client.start();
  } catch (e) {
    vscode.window.showErrorMessage(`AIL: could not start \`${ail} lsp\` (${e.message}). Set "ail.path" to your ail executable.`);
  }
}

async function stop() {
  if (client) {
    const c = client;
    client = undefined;
    try { await c.stop(); } catch (_) { /* already gone */ }
  }
}

// `ail fmt` as the document formatter, so Format Document and editor.formatOnSave work.
const formatter = {
  async provideDocumentFormattingEdits(doc) {
    const ail = ailPath();
    try {
      const out = await formatText(ail, doc.getText(), doc.fileName, serverEnv(ail));
      if (out === doc.getText()) return [];
      const all = new vscode.Range(doc.positionAt(0), doc.positionAt(doc.getText().length));
      return [vscode.TextEdit.replace(all, out)];
    } catch (e) {
      // A file that does not parse cannot be formatted; the diagnostics already say why.
      log.appendLine(`ail fmt: ${e.message}`);
      return [];
    }
  },
};

const lenses = {
  provideCodeLenses(doc) {
    if (!vscode.workspace.getConfiguration("ail").get("codeLens.enabled", true)) return [];
    return findTargets(doc.getText()).map((t) => {
      const range = new vscode.Range(t.line, 0, t.line, 0);
      return t.kind === "run"
        ? new vscode.CodeLens(range, { title: "$(play) Run", command: "ail.run", arguments: [doc.uri] })
        : new vscode.CodeLens(range, { title: "$(beaker) Run test", command: "ail.testOne", arguments: [doc.uri, t.name] });
    });
  },
};

function runAil(title, uri, args) {
  const ail = ailPath();
  const folder = vscode.workspace.getWorkspaceFolder(uri);
  const cwd = folder ? folder.uri.fsPath : path.dirname(uri.fsPath);
  const exec = new vscode.ShellExecution(ail, args, { cwd, env: { AIL: ail } });
  const task = new vscode.Task({ type: "ail", command: args[0] }, folder || vscode.TaskScope.Workspace, title, "ail", exec);
  task.presentationOptions = { reveal: vscode.TaskRevealKind.Always, clear: true, panel: vscode.TaskPanelKind.Shared };
  return vscode.tasks.executeTask(task);
}

const activeAil = () => {
  const e = vscode.window.activeTextEditor;
  return e && e.document.languageId === "ail" ? e.document.uri : undefined;
};

async function activate(context) {
  log = vscode.window.createOutputChannel("AIL");
  const ailFile = { language: "ail", scheme: "file" };
  context.subscriptions.push(
    log,
    vscode.languages.registerDocumentFormattingEditProvider(ailFile, formatter),
    vscode.languages.registerCodeLensProvider(ailFile, lenses),
    vscode.commands.registerCommand("ail.restartServer", async () => { await stop(); await start(); }),
    vscode.commands.registerCommand("ail.showLog", () => log.show(true)),
    vscode.commands.registerCommand("ail.run", (uri) => {
      uri = uri || activeAil();
      if (uri) runAil(`ail run ${path.basename(uri.fsPath)}`, uri, ["run", uri.fsPath]);
    }),
    vscode.commands.registerCommand("ail.test", (uri) => {
      uri = uri || activeAil();
      if (uri) runAil(`ail test ${path.basename(uri.fsPath)}`, uri, ["test", uri.fsPath]);
    }),
    vscode.commands.registerCommand("ail.testOne", (uri, name) => {
      if (uri && name) runAil(`ail test ${name}`, uri, ["test", uri.fsPath, "--filter", name]);
    }),
    vscode.commands.registerCommand("ail.fixAll", () =>
      vscode.commands.executeCommand("editor.action.codeAction", { kind: "source.fixAll.ail", apply: "first" })),
    vscode.workspace.onDidChangeConfiguration(async (e) => {
      if (e.affectsConfiguration("ail.path") || e.affectsConfiguration("ail.debug")) {
        await stop();
        await start();
      }
    })
  );
  await start();
}

module.exports = { activate, deactivate: stop };
