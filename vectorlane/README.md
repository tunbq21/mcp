# Cổng triển khai VectorLane và MCP

| Dịch vụ | Cổng | Biến trong .env |
| --- | --- | --- |
| Dynatrace MCP | 9300 | MCP_PORT |
| Elasticsearch MCP | 9400 | MCP_PORT |
| VectorLane UI / Admin | 9500 | AGENTGATEWAY_ADMIN_PORT |
| VectorLane MCP data plane | 9501 | AGENTGATEWAY_MCP_PORT |

Mỗi ZIP MCP có `.env.example` riêng. Zip Elasticsearch dùng mặc định 9400 và Zip Dynatrace dùng mặc định 9300.

Trong thư mục bộ cài VectorLane, chép ba dòng ở [mẫu cổng](.env.example) vào file `.env` hiện có, thay các giá trị trùng tên và giữ phần cấu hình cơ sở dữ liệu cũng như xác thực. Dùng IP riêng cho `GATEWAY_PUBLISH_HOST` nếu cần truy cập từ máy khác. Với mặc định loopback, UI là `http://127.0.0.1:9500/ui/` và endpoint MCP là `http://127.0.0.1:9501/mcp`.

Áp dụng lại với project Compose hiện có:

```bash
docker compose -f docker-compose.offline.yml up -d --no-deps --pull never gateway
```

Nếu bộ cài đang dùng tên project riêng, giữ nguyên tham số `-p` hoặc biến `COMPOSE_PROJECT_NAME`. Sau khi đổi cổng, cập nhật URL client của VectorLane. Hai upstream được thêm trong UI với URL `http://<IP-MCP>:9300/mcp` và `http://<IP-MCP>:9400/mcp`.
