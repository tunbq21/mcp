#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
umask 077
if [[ ! -f .env ]]; then
  cp .env.example .env
  echo 'Set Dynatrace credentials, MCP_BEARER_TOKEN and MCP_BIND_IP in .env, then rerun.'
  exit 1
fi
chmod 600 .env
exec ./runtime/bin/node --env-file=.env ./runtime/app/index.js --http \
  --host "$(./runtime/bin/node --env-file=.env -p 'process.env.MCP_BIND_IP || "127.0.0.1"')" \
  --port "$(./runtime/bin/node --env-file=.env -p 'process.env.MCP_PORT || "3000"')"
