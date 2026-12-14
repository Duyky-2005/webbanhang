# 🚀 HƯỚNG DẪN VẬN HÀNH HỆ THỐNG ONLINESHOP (SPRING BOOT + REACT)

Hệ thống OnlineShop gồm hai phân hệ:
- **Frontend:** React 19 + TypeScript + Vite — chạy ở cổng **3000**
- **Backend:** Java 21 + Spring Boot 3.3.5 + Spring Data JPA + Spring Security (BCrypt + JWT) — chạy ở cổng **8080**
- **Database:** H2 (mặc định, không cần cài) hoặc MySQL 8+ (`onlineshop_db`)

> ⚡ Xem mục "Chạy nhanh trong 1 phút" trong [README.md](README.md) để khởi động bằng file `.bat`.

---

## 📋 Mục lục
1. [Chuẩn bị môi trường](#1-chuẩn-bị-môi-trường)
2. [Chạy Backend Spring Boot](#2-chạy-backend-spring-boot)
3. [Chạy Frontend React](#3-chạy-frontend-react)
4. [Kiểm thử REST API (cURL / Postman)](#4-kiểm-thử-rest-api)
5. [Tài khoản mẫu thử nghiệm](#5-tài-khoản-mẫu-thử-nghiệm)
6. [Xử lý sự cố thường gặp](#6-xử-lý-sự-cố-thường-gặp)

---

## 1. Chuẩn bị môi trường
Kiểm tra máy đã cài:
- **JDK 21** (`java -version`)
- **Apache Maven 3.9+** (`mvn -version`)
- **Node.js 18+** & npm (`node -v`)
- (Tùy chọn) **MySQL Server** nếu muốn dùng MySQL — nếu không có thì backend tự dùng H2, vẫn chạy đầy đủ chức năng.

## 2. Chạy Backend Spring Boot

```powershell
cd backend
mvn spring-boot:run
```
Backend khởi chạy tại: **http://localhost:8080**. Lần đầu chạy sẽ tự:
1. Tạo database + 6 bảng (`users`, `categories`, `products`, `orders`, `order_details`, `payments`).
2. Nhập dữ liệu mẫu nhờ `DataInitializer` (6 danh mục, 8 sản phẩm, 2 tài khoản mẫu).

Biên dịch JAR rồi chạy (khuyên dùng khi demo):
```powershell
mvn clean package -DskipTests
java -jar target/onlineshop-backend-1.0.0.jar
```

**Dùng MySQL thay cho H2** (cần MySQL đang chạy ở cổng 3306):
```powershell
mvn spring-boot:run -Dspring-boot.run.profiles=mysql
```
Nếu mật khẩu root khác rỗng, sửa `spring.datasource.password=` trong `backend/src/main/resources/application-mysql.properties`.

## 3. Chạy Frontend React

```powershell
npm install   # lần đầu
npm run dev
```
Frontend chạy tại: **http://localhost:3000**. Vite đã cấu hình proxy: mọi request `/api/*` được chuyển thẳng tới `http://localhost:8080` nên không cần lo lỗi CORS.

## 4. Kiểm thử REST API

### A. Xác thực (Auth)
**Đăng nhập:**
```powershell
curl -X POST http://localhost:8080/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"user@onlineshop.vn\",\"password\":\"123456\"}"
```
Phản hồi: chuỗi `token` JWT + thông tin `user`.

**Đăng ký:**
```powershell
curl -X POST http://localhost:8080/api/auth/register -H "Content-Type: application/json" -d "{\"fullName\":\"Trần Văn B\",\"email\":\"tranvanb@gmail.com\",\"password\":\"password123\",\"phone\":\"0987654321\",\"address\":\"123 Lê Lợi, Q1, TP.HCM\"}"
```

**Thông tin người dùng hiện tại:**
```powershell
curl http://localhost:8080/api/auth/me -H "Authorization: Bearer <TOKEN>"
```

### B. Danh mục (Categories)
- `GET /api/categories` — danh sách danh mục
- `GET /api/categories/{id}` — chi tiết (`electronics`, `fashion`,...)

### C. Sản phẩm (Products)
- `GET /api/products` — toàn bộ sản phẩm
- `GET /api/products?category=electronics` — lọc theo danh mục
- `GET /api/products?search=iphone` — tìm theo tên/mô tả
- `GET /api/products/{id}` — chi tiết
- `GET /api/products/{id}/reviews` — danh sách đánh giá
- `POST /api/products/{id}/reviews` — gửi đánh giá (1–5 sao, tối đa 2.000 ký tự; lưu trong database)
- `POST /api/products` / `PUT /api/products/{id}` / `DELETE /api/products/{id}` — chỉ dành cho **ADMIN** (kèm token admin)

### D. Đặt hàng & lịch sử (Orders)
**Tạo đơn hàng:**
```powershell
curl -X POST http://localhost:8080/api/orders -H "Content-Type: application/json" -H "Authorization: Bearer <TOKEN>" -d "{\"fullName\":\"Nguyễn Văn A\",\"phone\":\"0912345678\",\"email\":\"user@onlineshop.vn\",\"address\":\"456 Nguyễn Huệ\",\"city\":\"TP. Hồ Chí Minh\",\"district\":\"Quận 1\",\"paymentMethod\":\"cod\",\"items\":[{\"productId\":1,\"productName\":\"iPhone 15 Pro Max 256GB\",\"productImage\":\"https://...\",\"price\":28990000,\"quantity\":1}]}"
```
Phản hồi trả về mã đơn dạng `ONS-XXXXXXXX`.

**Tra cứu:**
- `GET /api/orders/{id}` — chi tiết theo mã đơn
- `GET /api/orders/my-orders` — lịch sử đơn của người dùng (gửi kèm token), hoặc `?email=...` nếu khách chưa đăng nhập

## 5. Tài khoản mẫu thử nghiệm

Tự động tạo bởi `DataInitializer` (mật khẩu đã băm BCrypt):

| Vai trò | Email | Mật khẩu | Ghi chú |
|---|---|---|---|
| **Khách hàng** | `user@onlineshop.vn` | `123456` | Quyền `ROLE_USER` |
| **Quản trị viên** | `admin@onlineshop.vn` | `123456` | Quyền `ROLE_ADMIN` |

> 🔒 **Bảo mật:** Mật khẩu trong database luôn được băm BCrypt, không lưu văn bản thuần. Frontend chỉ trao đổi JWT qua header `Authorization`.

## 6. Xử lý sự cố thường gặp

| Hiện tượng | Nguyên nhân & cách xử lý |
|---|---|
| Đăng nhập báo "Không thể kết nối máy chủ!" | Backend chưa chạy → mở terminal: `cd backend` rồi `mvn spring-boot:run` |
| Cổng 8080 đã bị chiếm | Đổi `server.port` trong `application.properties` (hoặc tắt tiến trình cũ) |
| Cổng 3000 đã bị chiếm | Vite sẽ tự hỏi bạn có muốn dùng cổng khác — nhập `y` hoặc tắt tiến trình cũ |
| Backend lỗi khi chạy chế độ MySQL | MySQL chưa bật, sai mật khẩu root, hoặc chưa sửa `application-mysql.properties` |
| Lỗi `mvn` không tồn tại | Cài Apache Maven 3.9+ và thêm vào PATH |
| Lỗi phiên bản Java | Dự án cần JDK 21 — kiểm tra `java -version` |
