# 🚀 HƯỚNG DẪN VẬN HÀNH HỆ THỐNG ONLINESHOP (SPRING BOOT + MYSQL + REACT)

Hệ thống OnlineShop bao gồm hai phân hệ chính:
- **Frontend:** React 19 + TypeScript + Vite (`/`)
- **Backend:** Java 21 + Spring Boot 3.3.5 + Spring Data JPA + Spring Security (BCrypt + JWT) (`/backend`)
- **Database:** MySQL 8+ (`onlineshop_db`)

---

## 📋 Mục lục
1. [Chuẩn bị môi trường](#1-chuẩn-bị-môi-trường)
2. [Cấu hình & Khởi tạo Database MySQL](#2-cấu-hình--khởi-tạo-database-mysql)
3. [Chạy Backend Spring Boot](#3-chạy-backend-spring-boot)
4. [Chạy Frontend React](#4-chạy-frontend-react)
5. [Kiểm thử REST API (cURL / Postman)](#5-kiểm-thử-rest-api)
6. [Tài khoản mẫu thử nghiệm](#6-tài-khoản-mẫu-thử-nghiệm)

---

## 1. Chuẩn bị môi trường
Đảm bảo máy tính đã cài đặt:
- **JDK 21** (`java -version`)
- **Apache Maven 3.9+** (`mvn -version`)
- **MySQL Server** (XAMPP / Laragon / MySQL Community Server cổng `3306`)
- **Node.js 18+** & **npm**

---

## 2. Cấu hình & Khởi tạo Database MySQL

### Cách 1: Tự động (Khuyên dùng)
Spring Boot được cấu hình `createDatabaseIfNotExist=true` và `spring.jpa.hibernate.ddl-auto=update`. Khi khởi động backend và MySQL đang chạy ở cổng 3306, Hibernate sẽ **tự động tạo database `onlineshop_db` và toàn bộ 6 bảng** cùng dữ liệu mẫu (nhờ `DataInitializer`).

### Cách 2: Tạo thủ công bằng SQL Script
Mở **phpMyAdmin** (`http://localhost/phpmyadmin`) hoặc **MySQL Workbench**, chạy file:
`backend/src/main/resources/schema.sql`

File script sẽ tạo đầy đủ 6 bảng:
1. `users`: Tài khoản khách hàng & quản trị viên
2. `categories`: Danh mục sản phẩm
3. `products`: Chi tiết sản phẩm, giá, hình ảnh, đánh giá
4. `orders`: Thông tin đơn hàng và người nhận
5. `order_details`: Chi tiết từng sản phẩm trong đơn hàng
6. `payments`: Bản ghi thanh toán (COD, Ngân hàng, Ví điện tử)

### Cấu hình kết nối MySQL trong `backend/src/main/resources/application.properties`
Nếu mật khẩu tài khoản `root` của MySQL trên máy của bạn khác rỗng, vui lòng cập nhật lại:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/onlineshop_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=Asia/Ho_Chi_Minh&allowPublicKeyRetrieval=true&characterEncoding=UTF-8
spring.datasource.username=root
spring.datasource.password=  # Điền mật khẩu MySQL nếu có (ví dụ: root hoặc 123456)
```

---

## 3. Chạy Backend Spring Boot

Mở một cửa sổ dòng lệnh (Terminal/PowerShell):
```powershell
cd backend
mvn spring-boot:run
```
Hoặc biên dịch ra file JAR rồi chạy:
```powershell
mvn clean package -DskipTests
java -jar target/onlineshop-backend-1.0.0.jar
```
Backend sẽ khởi chạy tại: **`http://localhost:8080`**

---

## 4. Chạy Frontend React

Mở cửa sổ dòng lệnh thứ hai tại thư mục gốc:
```powershell
npm run dev
```
Frontend sẽ chạy tại: **`http://localhost:5173`**

---

## 5. Danh sách REST API & Cách kiểm thử

### A. Xác thực người dùng (Auth)
- **Đăng ký tài khoản:**
  - `POST /api/auth/register`
  - Body (JSON):
    ```json
    {
      "fullName": "Trần Văn B",
      "email": "tranvanb@gmail.com",
      "password": "password123",
      "phone": "0987654321",
      "address": "123 Lê Lợi, Q1, TP.HCM"
    }
    ```
- **Đăng nhập:**
  - `POST /api/auth/login`
  - Body (JSON):
    ```json
    {
      "email": "user@onlineshop.vn",
      "password": "123456"
    }
    ```
  - Phản hồi: Chuỗi `token` JWT và đối tượng thông tin người dùng.
- **Lấy thông tin người dùng hiện tại:**
  - `GET /api/auth/me` (Gửi kèm Header: `Authorization: Bearer <TOKEN>`)

### B. Danh mục (Categories)
- `GET /api/categories`: Lấy danh sách tất cả danh mục.
- `GET /api/categories/{id}`: Chi tiết danh mục theo mã (`electronics`, `fashion`,...).

### C. Sản phẩm (Products)
- `GET /api/products`: Lấy toàn bộ sản phẩm.
- `GET /api/products?category=electronics`: Lọc theo danh mục.
- `GET /api/products?search=iphone`: Tìm kiếm sản phẩm theo tên / mô tả.
- `GET /api/products/{id}`: Xem chi tiết sản phẩm.
- `POST /api/products`: Thêm sản phẩm mới (Dành cho ADMIN).
- `PUT /api/products/{id}`: Cập nhật sản phẩm (Dành cho ADMIN).
- `DELETE /api/products/{id}`: Xóa sản phẩm (Dành cho ADMIN).

### D. Đặt hàng & Lịch sử đơn hàng (Orders)
- `POST /api/orders`: Tạo đơn hàng mới.
  - Body (JSON):
    ```json
    {
      "fullName": "Nguyễn Văn A",
      "phone": "0912345678",
      "email": "user@onlineshop.vn",
      "address": "456 Nguyễn Huệ",
      "city": "TP. Hồ Chí Minh",
      "district": "Quận 1",
      "paymentMethod": "cod",
      "items": [
        {
          "productId": 1,
          "productName": "iPhone 15 Pro Max 256GB",
          "productImage": "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400&h=400&fit=crop",
          "price": 28990000,
          "quantity": 1
        }
      ]
    }
    ```
- `GET /api/orders/{id}`: Xem chi tiết đơn hàng theo mã đơn (ví dụ: `ONS-1A2B3C4D`).
- `GET /api/orders/my-orders?email=user@onlineshop.vn`: Lịch sử đơn hàng theo người dùng / email.

---

## 6. Tài khoản mẫu thử nghiệm

Hệ thống đã tự động kích hoạt tài khoản mẫu trong `DataInitializer`:
| Vai trò | Email | Mật khẩu | Chú thích |
|---|---|---|---|
| **Khách hàng** | `user@onlineshop.vn` | `123456` | Đã mã hóa BCrypt |
| **Quản trị viên (Admin)** | `admin@onlineshop.vn` | `123456` | Đã mã hóa BCrypt, quyền `ROLE_ADMIN` |

> 🔒 **Bảo mật:** Mật khẩu trong cơ sở dữ liệu luôn được băm bằng thuật toán BCrypt với Salt ngẫu nhiên, không bao giờ lưu trữ dạng văn bản thuần. Frontend chỉ trao đổi token JWT qua header `Authorization`.
