#!/usr/bin/env bash
set -euo pipefail
SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
cd -- "${SCRIPT_DIR}"
umask 077

if [[ "$(uname -s)/$(uname -m)" != Linux/x86_64 ]]; then
  echo 'This native package requires Linux x86_64 (amd64).' >&2
  exit 1
fi

if [[ ! -f .env ]]; then
  cp .env.example .env
  echo 'Set ES_URL, ES_API_KEY and MCP_BIND_IP in .env, then rerun bash run-native.sh.' >&2
  exit 1
fi
chmod 600 .env

set -a
# shellcheck disable=SC1091
source ./.env
set +a

ES_URL="${ES_URL:-}"
ES_URL="${ES_URL%$'\r'}"
ES_API_KEY="${ES_API_KEY:-}"
ES_API_KEY="${ES_API_KEY%$'\r'}"
MCP_BIND_IP="${MCP_BIND_IP:-127.0.0.1}"
MCP_BIND_IP="${MCP_BIND_IP%$'\r'}"
MCP_PORT="${MCP_PORT:-9400}"
MCP_PORT="${MCP_PORT%$'\r'}"

: "${ES_URL:?Set ES_URL in .env}"
: "${ES_API_KEY:?Set ES_API_KEY in .env}"
export ES_URL ES_API_KEY

export LD_LIBRARY_PATH="${SCRIPT_DIR}/runtime/lib${LD_LIBRARY_PATH:+:${LD_LIBRARY_PATH}}"
unset CONTAINER_MODE

exec ./runtime/bin/elasticsearch-core-mcp-server http \
  --address "${MCP_BIND_IP}:${MCP_PORT}" \
  --allow-anonymous
