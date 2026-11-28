# AGENTS.md

AIL for VS Code: syntax highlighting and an `ail lsp` client. Licence: Apache-2.0 (same as kksimp/ail).

- The grammar is not edited here. Its source of truth is `tools/vscode/syntaxes/` in kksimp/ail (tested against the
  lexer and every `.ail` file there). `.ail-version` pins the ail commit; `scripts/sync-grammar.sh` copies from it and
  `--check` fails if the copy differs. Bump the pin in its own commit.
- The server is `ail lsp` (ADR 0966 in kksimp/ail); this repo only starts it. Server features go to kksimp/ail.
- Never write a model name into a committed file. No paid service. Publishing to the Marketplace or Open VSX needs Kaleb's OK.
- Git: `main` is the only long-lived branch; work on a short-lived branch and merge through a pull request.
- Anything Kaleb runs is one script from the repository root.
