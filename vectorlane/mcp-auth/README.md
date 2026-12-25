# Bản sửa MCP Bearer cho VectorLane v2.5

Gói này áp dụng cho image gốc `vectorlane-agentgateway:v2.5` của bộ triển khai offline. Build sẽ kiểm tra các điểm sửa trong source và dừng nếu bundle không khớp.

Từ thư mục chứa Dockerfile trong gói này, chạy:

```sh
docker build --pull=false -t vectorlane-agentgateway:v2.5-mcp-auth .
```

Trong Compose hiện tại, đổi riêng `services.gateway.image` thành `vectorlane-agentgateway:v2.5-mcp-auth`. Chạy lại lệnh Compose của deployment với cùng project, các file override, cổng và volumes đang sử dụng. Ví dụ với bộ offline mặc định:

```sh
docker compose -f docker-compose.offline.yml up -d --no-deps gateway
```

Mở MCP → Servers → Add server hoặc Edit. Nhập URL và chọn **Authorization → Auth type**. Với **Bearer Token**, dán token vào ô **Token**. Với **Basic Auth**, điền **Username** và **Password**. Với **API Key**, điền **Header name** và **Value**, rồi bấm **Save server**. Target cũ đã có `policies.backendAuth.key.value` sẽ dùng ngay giá trị đã lưu. Check Health phải hiện Online và Tool Playground phải gọi được tool khi để trống token phía client nếu gateway không yêu cầu xác thực đầu vào riêng.

Nếu trình duyệt còn hiện form cũ, tải lại bằng Ctrl+F5. Để quay lại bản gốc, đặt lại image gateway trong Compose rồi tạo lại service với cùng lệnh.
