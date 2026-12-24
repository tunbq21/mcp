#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
umask 077

if [[ "$(docker version --format '{{.Server.Os}}/{{.Server.Arch}}')" != linux/amd64 ]]; then
  echo 'This package requires a linux/amd64 Docker Engine.' >&2
  exit 1
fi

if [[ ! -f .env ]]; then
  cp .env.example .env
  echo 'Set ES_URL, ES_API_KEY and MCP_BIND_IP in .env, then rerun bash install.sh.' >&2
  exit 1
fi
chmod 600 .env

compose=(docker compose --env-file .env -f docker-compose.offline.yml)
"${compose[@]}" config --quiet
docker load --input images/elasticsearch-mcp.tar
"${compose[@]}" up -d --wait --wait-timeout 90
"${compose[@]}" port mcp 8080
