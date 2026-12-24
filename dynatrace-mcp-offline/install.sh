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
[[ "$(docker version --format '{{.Server.Os}}/{{.Server.Arch}}')" == linux/amd64 ]] || {
  echo 'Linux amd64 Docker Engine required.' >&2
  exit 1
}
compose=(docker compose --env-file .env -f docker-compose.offline.yml)
"${compose[@]}" config --quiet
docker load --input images/dynatrace-mcp.tar
"${compose[@]}" up --wait --wait-timeout 90
