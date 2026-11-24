#!/bin/zsh
cd "$(dirname "$0")" || exit 1
clinic_node="$(command -v node)"
if [[ -z "$clinic_node" ]]; then
  clinic_node="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node"
fi
if [[ ! -x "$clinic_node" ]]; then
  echo "Node.js is missing. Install the current LTS version from nodejs.org."
  read -r "?Press Enter to close."
  exit 1
fi
"$clinic_node" node_modules/vite/bin/vite.js --config vite.figma.config.ts --host 127.0.0.1 --port 5173 --strictPort
read -r "?Press Enter to close."
