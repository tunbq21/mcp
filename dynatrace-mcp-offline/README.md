# Dynatrace MCP 2.1.2 cho VectorLane

Hai gói Linux amd64 chứa cùng phiên bản Dynatrace MCP, Node.js 24.16.0, runtime dependencies và tài nguyên UI đã build. Các gói không cần npm hoặc Internet để cài. MCP cần kết nối đến tenant Dynatrace và dịch vụ đăng nhập liên quan để truy vấn dữ liệu thực tế.

- **Native ZIP** dành cho máy không cài được Docker hay Node.js. Cần Linux x86-64 dùng glibc 2.28 trở lên và Bash. Giải nén vào thư mục cho phép chạy file, rồi chạy `bash run-native.sh`. Tiến trình chạy foreground.
- **Docker ZIP** dùng Docker Engine Linux amd64 và Docker Compose v2 có sẵn. Giải nén rồi chạy `bash install.sh`. Bộ cài nạp image từ TAR, chạy bằng host networking và tự khởi động lại theo chính sách Docker.

Lần chạy đầu tạo `.env`. Điền `DT_ENVIRONMENT` (URL `*.apps.dynatrace.com`) cùng `DT_PLATFORM_TOKEN` hoặc cặp `OAUTH_CLIENT_ID` và `OAUTH_CLIENT_SECRET`. Đặt `MCP_BEARER_TOKEN` thành một bí mật ngẫu nhiên riêng, dùng để xác thực ở cổng MCP. Đặt `MCP_BIND_IP` bằng IP riêng hoặc IP VPN trên máy MCP mà VectorLane truy cập được. Cổng mặc định là 9300. Đổi biến `MCP_PORT` trong `.env` nếu cần chọn cổng TCP khác từ 9000 đến 10000, rồi chạy lại lệnh khởi động.

## UI VectorLane

1. Vào **MCP Servers → Add server**, chọn **MCP** và nhập URL như `http://10.20.30.40:9300/mcp`, thay bằng IP và cổng thực tế. Dùng địa chỉ IP đã cấu hình ở `MCP_BIND_IP` vì Dynatrace MCP kiểm tra HTTP Host header.
2. Trong **MCP Playground → Authorization header**, nhập giá trị `MCP_BEARER_TOKEN` vào trường **Bearer token**. Dùng **List tools**, rồi thử công cụ đọc như `list_problems`.
3. Probe trong trang MCP Servers của VectorLane v2.5 gửi yêu cầu không có bearer nên có thể báo 401. Kiểm tra với bearer trong Playground hoặc bằng MCP client. Nếu VectorLane không có bearer phù hợp khi gọi upstream, cần cấu hình chuyển tiếp xác thực hoặc nâng cấp gateway trước khi dùng.
4. `GET /health` trả trạng thái tiến trình. Quyền Dynatrace chỉ được xác nhận bằng một truy vấn thật. Giới hạn cổng MCP cho VectorLane qua mạng riêng/VPN hoặc HTTPS proxy. Với proxy HTTPS, đặt Host header upstream theo IP và cổng được cấu hình trong MCP.

Tắt telemetry mặc định trong cấu hình mẫu. Repo upstream đã ngừng cập nhật sau bản 2.1.2. Nguồn ứng dụng: https://github.com/dynatrace-oss/dynatrace-mcp/tree/v2.1.2.
