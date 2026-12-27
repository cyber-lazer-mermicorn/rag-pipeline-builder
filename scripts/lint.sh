#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
LINT_DIR="$(mktemp -d)"
trap 'rm -rf -- "$LINT_DIR"' EXIT

# The demo's application graph has optional/native provider dependencies.
# Install lint tooling in its own temporary graph, never mutate node_modules
# or package-lock.json in the source checkout.
printf '%s\n' '{"name":"rag-ci-lint","private":true}' > "$LINT_DIR/package.json"
npm install --prefix "$LINT_DIR" --ignore-scripts --no-audit --no-fund --save-exact \
  eslint@8.57.1 eslint-config-next@14.2.35 typescript@5.9.3
cp "$ROOT/.eslintrc.json" "$LINT_DIR/.eslintrc.json"

cd "$ROOT"
"$LINT_DIR/node_modules/.bin/eslint" --no-eslintrc \
  --config "$LINT_DIR/.eslintrc.json" \
  --resolve-plugins-relative-to "$LINT_DIR" \
  --ext .ts,.tsx lib __tests__
