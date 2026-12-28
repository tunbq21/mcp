# Offline MCP Servers cho VectorLane

Các bộ cài **Docker offline** hoàn toàn cho server **Linux amd64** (không tải image hay thư viện từ Internet khi triển khai). Tải các gói ZIP và file kiểm tra toàn vẹn tại [GitHub Release v1.0.0](https://github.com/tunbq21/mcp/releases/tag/v1.0.0).

## Tải xuống (Release v1.0.0)

### Dynatrace MCP 2.1.2 (cổng mặc định `9300`)

- [dynatrace-mcp-2.1.2-docker-linux-amd64.zip](https://github.com/tunbq21/mcp/releases/download/v1.0.0/dynatrace-mcp-2.1.2-docker-linux-amd64.zip) — có sẵn Docker image TAR (`pull_policy: never`).
- [Hướng dẫn cài và kết nối qua UI VectorLane](dynatrace-mcp-offline/README.md).

### Elasticsearch MCP 0.4.7 (cổng mặc định `9400`)

- [elasticsearch-mcp-0.4.7-docker-linux-amd64.zip](https://github.com/tunbq21/mcp/releases/download/v1.0.0/elasticsearch-mcp-0.4.7-docker-linux-amd64.zip) — có sẵn Docker image TAR (`pull_policy: never`).
- [Hướng dẫn triển khai](elasticsearch-mcp-standalone/README.md).

### Kiểm tra checksum

- [SHA256SUMS.txt](https://github.com/tunbq21/mcp/releases/download/v1.0.0/SHA256SUMS.txt)

```bash
sha256sum -c SHA256SUMS.txt
```

## Phân cổng 9000–10000

Dynatrace MCP **9300**, Elasticsearch MCP **9400**.
