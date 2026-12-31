# AIL for VS Code

Support for [AIL](https://github.com/kksimp/ail) (the AI-First Language, `.ail` files): highlighting, a language server,
format on save, run and test lenses, and snippets. Licence: Apache-2.0.

![AIL highlighting, drawn from the extension's grammar](images/highlight-preview.png)

## Features

- **Highlighting** from a TextMate grammar: keywords, strings with interpolation and format specs, raw strings, bytes, numbers, attributes, and rule IDs in comments.
- **Language server** (`ail lsp`, [ADR 0966](https://github.com/kksimp/ail/blob/main/docs/decisions/0966-ail-lsp-language-server.md)):
  diagnostics whose code is the rule ID, hover, go to definition, find references, document symbols, completion,
  rename, quick fixes and a *fix all* action (`AIL: Fix All`).
- **Format on save** with `ail fmt`. The extension sets `editor.formatOnSave` and the default formatter for `[ail]`; override them in your settings. A file that does not parse is left as it is (the diagnostics say why).
- **Run and test lenses:** *Run* above `fn main`, *Run test* above each `@test` function. Commands *AIL: Run File* and *AIL: Test File* are also in the editor title bar. Output goes to the terminal panel.
- **Snippets:** `main`, `fn`, `test`, `struct`, `enum`, `method`, `for`, `while`, `if`, `match`.

## Install

Search for **AIL** in the Extensions view (publisher `voltare`), or build it yourself (see Develop).

## Requirements

The `ail` executable, version 0.3.0 or newer for the language server ([install AIL](https://github.com/kksimp/ail#readme)). The extension uses, in order: the `ail.path` setting, the `ail` script
(`ail.cmd` on Windows) at the workspace root, then `ail` on your PATH. Nothing here runs the compiler itself; the extension
only starts `ail`.

## Settings and commands

| Setting | Default | Meaning |
|---|---|---|
| `ail.path` | empty | Path to the `ail` executable |
| `ail.codeLens.enabled` | `true` | Run and test lenses |
| `ail.trace.server` | `off` | Trace messages to `ail lsp` in the AIL output channel |
| `ail.debug` | `false` | Sets `AIL_LSP_DEBUG=1`: the server prints each `ail` command it runs |

Commands: *AIL: Run File*, *AIL: Test File*, *AIL: Fix All*, *AIL: Restart Language Server*, *AIL: Show Server Log*.

In an untrusted workspace the extension runs with `ail.path` restricted, because it starts an executable.

## Not yet

Debugging, semantic tokens, a test explorer view.

## Publish

Bump `version` in `package.json` and add a `CHANGELOG.md` entry, then merge to `main`.

- Open VSX: GitHub, Actions, *publish*, *Run workflow*. It reads the `OVSX_PAT` repository secret.
- Visual Studio Marketplace: upload the `.vsix` from that run's artifacts at <https://marketplace.visualstudio.com/manage/publishers/voltare>.

## Develop

```sh
npm install
npm test                          # grammar scope cases, lens finder, snippets
scripts/sync-grammar.sh --check   # vendored grammar equals the one at the commit pinned in .ail-version
npx vsce package                  # writes ail-VERSION.vsix
code --install-extension ail-0.3.0.vsix
```

The grammar files (`syntaxes/`, `language-configuration.json`) are vendored from `tools/vscode` in kksimp/ail, where the
whole-repository and lexer-keyword tests run. Change them there, bump `.ail-version`, run `scripts/sync-grammar.sh`.
`scripts/gen-images.js` redraws the icon and the preview (needs playwright). The preview is the grammar's output in a fixed palette, not a VS Code screenshot.

Issues: <https://github.com/kksimp/vscode-ail/issues> (language or server bugs: <https://github.com/kksimp/ail/issues>).
