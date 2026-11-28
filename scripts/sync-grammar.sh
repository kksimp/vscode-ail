#!/usr/bin/env bash
# Copies the grammar files from kksimp/ail at the commit pinned in .ail-version (the grammar's source of truth).
#   scripts/sync-grammar.sh          write syntaxes/ and language-configuration.json
#   scripts/sync-grammar.sh --check  fail if the vendored copies differ from the pin
set -euo pipefail
cd "$(dirname "$0")/.."
sha=$(tr -d '[:space:]' < .ail-version)
base="https://raw.githubusercontent.com/kksimp/ail/$sha/tools/vscode"
files="syntaxes/ail.tmLanguage.json syntaxes/ail.sublime-syntax language-configuration.json"
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
rc=0
for f in $files; do
  curl -fsSL "$base/$f" -o "$tmp/x"
  if [ "${1:-}" = "--check" ]; then
    cmp -s "$tmp/x" "$f" || { echo "out of date: $f (run scripts/sync-grammar.sh)" >&2; rc=1; }
  else
    cp "$tmp/x" "$f"
  fi
done
exit $rc
