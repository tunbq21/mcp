# Elasticsearch MCP 0.4.7 độc lập cho VectorLane

Hai gói **Linux amd64** chạy hoàn toàn offline (không tải image hay thư viện từ Internet). MCP chạy trên server riêng và được đăng ký bằng URL trong UI VectorLane.

- **Docker ZIP** (`elasticsearch-mcp-0.4.7-docker-linux-amd64.zip`): dành cho server Linux amd64 có Docker Engine và Docker Compose v2 hỗ trợ `up --wait`. Giải nén và chạy `bash install.sh` (dùng image TAR offline với `pull_policy: never`).
- **Native ZIP** (`elasticsearch-mcp-0.4.7-native-linux-amd64.zip`): dành cho server không cài Docker. Gói kèm sẵn binary `elasticsearch-core-mcp-server` cùng thư viện OpenSSL 3 (`libssl.so.3`, `libcrypto.so.3`). Cần Linux x86-64 dùng **glibc 2.34 trở lên** (vd. Ubuntu 22.04+, Debian 12+, RHEL 9+/Rocky 9+) và Bash. Giải nén và chạy `bash run-native.sh` (chạy foreground; có thể bọc bằng `systemd` nếu muốn chạy nền/tự khởi động).

## 1. Cấu hình và khởi chạy trên server MCP

- Với bản **Docker**: vào thư mục vừa giải nén và chạy `bash install.sh`.
- Với bản **Native**: vào thư mục vừa giải nén và chạy `bash run-native.sh`.

Lần đầu, script tạo `.env` rồi dừng để bạn điền cấu hình:

```dotenv
ES_URL=https://elasticsearch.example.internal:9200
ES_API_KEY=<encoded API key của Elasticsearch>
MCP_BIND_IP=10.20.30.40
MCP_PORT=9400
```

Thay `10.20.30.40` bằng IP riêng hoặc IP VPN thực tế trên **server MCP** mà **server VectorLane** truy cập được. Dùng API key chỉ có quyền đọc và xem metadata của các index cần tra cứu. Chạy lại `bash install.sh` (Docker) hoặc `bash run-native.sh` (Native) để khởi động service.

Endpoint dùng API key chung đã cấu hình trong MCP. Giới hạn cổng tại firewall mạng hoặc chuỗi lọc dành cho Docker theo địa chỉ nguồn của server VectorLane. Trên đường truyền qua Internet, giữ `MCP_BIND_IP=127.0.0.1` và dùng VPN hoặc reverse proxy HTTPS trên cùng máy có giới hạn truy cập cho VectorLane. Với reverse proxy, chuyển tiếp cả `/mcp` và `/ping`, giữ nguyên phương thức HTTP và các header MCP, đồng thời tắt buffering cho phản hồi dạng stream.

## 2. Đăng ký trong UI VectorLane

1. Mở **MCP Servers → Add server**.
2. Đặt tên `elasticsearch`, chọn loại **MCP** (Streamable HTTP).
3. Nhập URL `http://10.20.30.40:9400/mcp` hoặc URL HTTPS của reverse proxy kèm đường dẫn `/mcp`.
4. Lưu và xem trạng thái **Online**. Từ MCP Playground, chọn `get_mappings` hoặc `search` và chạy trên một index mà API key được phép đọc.

Kiểm tra đường mạng từ phía VectorLane bằng `curl -fsS http://10.20.30.40:9400/ping`. `Ready` xác nhận MCP có thể nhận kết nối. Một truy vấn qua Playground xác nhận thêm kết nối và quyền đọc Elasticsearch.

## Vận hành (bản Docker)

```bash
docker compose -f docker-compose.offline.yml ps
docker compose -f docker-compose.offline.yml logs --tail=100 mcp
docker compose -f docker-compose.offline.yml down
```

Gói sử dụng binary của [Elasticsearch MCP Server](https://github.com/elastic/mcp-server-elasticsearch) trên nền Debian Bookworm có OpenSSL 3. Elastic đã đánh dấu repo là deprecated. Gói Docker gồm image MCP, bộ cài và Compose; gói Native gồm binary, thư viện OpenSSL 3 và script chạy trực tiếp. Elasticsearch dùng URL bạn cung cấp.
