# Elasticsearch MCP cho VectorLane

Bộ cài offline cho server Linux amd64. MCP chạy trên server riêng và được đăng ký bằng URL trong UI VectorLane.

[Tải ZIP bộ cài](../../raw/main/elasticsearch-mcp-standalone-linux-amd64.zip) · [Hướng dẫn triển khai](elasticsearch-mcp-standalone/README.md)

Giải nén ZIP trên máy đích để lấy Docker image TAR và bộ cài. Điền URL và API key của cụm Elasticsearch trong file cấu hình trên server.

## Dynatrace MCP 2.1.2

- [Tải ZIP native Linux amd64](../../raw/main/dynatrace-mcp-2.1.2-native-linux-amd64.zip) có sẵn Node.js, không cần Docker.
- [Tải ZIP Docker Linux amd64](../../raw/main/dynatrace-mcp-2.1.2-docker-linux-amd64.zip) có sẵn image TAR.
- [Hướng dẫn cài và kết nối qua UI VectorLane](dynatrace-mcp-offline/README.md).

## Phân cổng 9000–10000

Dynatrace MCP **9300**, Elasticsearch MCP **9400**, VectorLane UI **9500**, VectorLane MCP **9501**. [Mẫu .env và hướng dẫn VectorLane](vectorlane/README.md).
