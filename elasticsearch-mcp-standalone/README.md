# Elasticsearch MCP 0.4.7 độc lập cho VectorLane

Gói **Docker offline** cho **Linux amd64** (`elasticsearch-mcp-0.4.7-docker-linux-amd64.zip`, không tải image hay thư viện từ Internet). Yêu cầu Docker Engine và Docker Compose v2 hỗ trợ `up --wait`. MCP chạy trên server riêng và được đăng ký bằng URL trong UI VectorLane.

## 1. Cài và khởi chạy trên server MCP

Giải nén ZIP, vào thư mục vừa giải nén và chạy `bash install.sh`. Lần đầu, script tạo `.env` rồi dừng để bạn điền cấu hình:

```dotenv
ES_URL=https://elasticsearch.example.internal:9200
ES_API_KEY=<encoded API key của Elasticsearch>
MCP_BIND_IP=10.20.30.40
MCP_PORT=9400
```

Thay `10.20.30.40` bằng IP riêng hoặc IP VPN thực tế trên **server MCP** mà **server VectorLane** truy cập được. Dùng API key chỉ có quyền đọc và xem metadata của các index cần tra cứu. Chạy lại `bash install.sh` để nạp Docker image từ TAR (`pull_policy: never`) và khởi động service.

Endpoint dùng API key chung đã cấu hình trong MCP. Giới hạn cổng tại firewall mạng hoặc chuỗi lọc dành cho Docker theo địa chỉ nguồn của server VectorLane. Trên đường truyền qua Internet, giữ `MCP_BIND_IP=127.0.0.1` và dùng VPN hoặc reverse proxy HTTPS trên cùng máy có giới hạn truy cập cho VectorLane. Với reverse proxy, chuyển tiếp cả `/mcp` và `/ping`, giữ nguyên phương thức HTTP và các header MCP, đồng thời tắt buffering cho phản hồi dạng stream.

## 2. Đăng ký trong UI VectorLane

1. Mở **MCP Servers → Add server**.
2. Đặt tên `elasticsearch`, chọn loại **MCP** (Streamable HTTP).
3. Nhập URL `http://10.20.30.40:9400/mcp` hoặc URL HTTPS của reverse proxy kèm đường dẫn `/mcp`.
4. Lưu và xem trạng thái **Online**. Từ MCP Playground, chọn `get_mappings` hoặc `search` và chạy trên một index mà API key được phép đọc.

Kiểm tra đường mạng từ phía VectorLane bằng `curl -fsS http://10.20.30.40:9400/ping`. `Ready` xác nhận MCP có thể nhận kết nối. Một truy vấn qua Playground xác nhận thêm kết nối và quyền đọc Elasticsearch.

## Vận hành

```bash
docker compose -f docker-compose.offline.yml ps
docker compose -f docker-compose.offline.yml logs --tail=100 mcp
docker compose -f docker-compose.offline.yml down
```

Gói sử dụng binary của [Elasticsearch MCP Server](https://github.com/elastic/mcp-server-elasticsearch) trên nền Debian Bookworm có OpenSSL 3. Elastic đã đánh dấu repo là deprecated. Gói gồm image MCP, bộ cài và Compose. Elasticsearch dùng URL bạn cung cấp.
