# 🛒 OnlineShop - Website bán hàng trực tuyến

> Đồ án: **Xây dựng website bán hàng trực tuyến tích hợp thanh toán điện tử**
> Công nghệ: **React 19 + TypeScript + Vite** (Frontend) · **Java 21 + Spring Boot 3 + Spring Security (JWT) + JPA** (Backend) · **H2 / MySQL** (Database)

---

## ⚡ Chạy nhanh trong 1 phút (KHÔNG cần cài MySQL)

Chỉ cần máy đã cài: **JDK 21**, **Apache Maven 3.9+**, **Node.js 18+**.

### Cách 1: Chạy bằng file .bat (Windows - khuyên dùng)

1. Nhấn đúp file **`chay-toan-he-thong.bat`** — nó sẽ tự mở 2 cửa sổ:
   - Cửa sổ 1: Backend Spring Boot chạy ở cổng `8080` (lần đầu chạy ~2-5 phút để tải thư viện).
   - Cửa sổ 2: Frontend React chạy ở cổng `3000`.
2. Mở trình duyệt truy cập: **http://localhost:3000**

> Có thể chạy riêng từng phần bằng `chay-backend.bat` và `chay-frontend.bat`.

### Cách 2: Chạy bằng dòng lệnh

Terminal 1 (backend):
```bash
cd backend
mvn spring-boot:run
```

Terminal 2 (frontend):
```bash
npm install        # chỉ cần làm 1 lần
npm run dev
```

Mở trình duyệt: **http://localhost:3000**

### Tài khoản mẫu (được tạo tự động khi backend khởi động)

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Khách hàng | `user@onlineshop.vn` | `123456` |
| Quản trị viên | `admin@onlineshop.vn` | `123456` |

Bạn cũng có thể **đăng ký tài khoản mới** ngay tại trang Đăng nhập — mật khẩu được mã hóa BCrypt, đăng ký xong là đăng nhập được luôn.

---

## 🔐 Chế độ cơ sở dữ liệu

| Chế độ | Khi nào dùng | Cách chạy | Dữ liệu lưu ở đâu |
|---|---|---|---|
| **H2 (mặc định)** | Không cài MySQL, demo nhanh, chạy đồ án | `mvn spring-boot:run` | File `backend/data/onlineshopdb.mv` (không mất khi restart) |
| **MySQL** | Đồ án yêu cầu MySQL / XAMPP | `mvn spring-boot:run -Dspring-boot.run.profiles=mysql` | MySQL `onlineshop_db` ở cổng 3306 |

Lưu ý khi dùng MySQL:
- MySQL Server phải đang chạy (XAMPP/Laragon). Database và bảng được **tự tạo tự động** (`createDatabaseIfNotExist=true` + `ddl-auto=update`), dữ liệu mẫu do `DataInitializer` tự nhập.
- Nếu mật khẩu `root` khác rỗng, sửa dòng `spring.datasource.password=` trong file `backend/src/main/resources/application-mysql.properties`.
- Script SQL tạo bảng thủ công (nếu muốn tự chạy trong phpMyAdmin): `backend/src/main/resources/schema.sql`.

---

## 📁 Cấu trúc dự án

```
OnlineShop/
├── chay-toan-he-thong.bat     # 🚀 Kịch bản chạy cả 2 phân hệ (Windows)
├── chay-backend.bat           # Kịch bản chạy riêng backend
├── chay-frontend.bat          # Kịch bản chạy riêng frontend
├── index.html
├── package.json               # Thư viện frontend
├── vite.config.ts             # ⚙️ Cấu hình Vite: cổng 3000 + proxy /api → 8080
├── src/                       # ===== FRONTEND (React + TS) =====
│   ├── main.tsx               # Điểm khởi động React
│   ├── App.tsx                # Component gốc, quản lý routing
│   ├── services/api.ts        # 📌 Gọi REST API backend (login, register, sản phẩm, đơn hàng)
│   ├── context/CartContext.tsx# 📌 Quản lý giỏ hàng (React Context + useReducer)
│   ├── data/products.ts       # Dữ liệu mẫu dự phòng khi backend chưa chạy
│   ├── components/            # Navbar, ProductCard, Footer
│   ├── pages/                 # Home, ProductDetail, Cart, Checkout, Login/Đăng ký
│   ├── types/index.ts         # Kiểu dữ liệu TypeScript
│   └── styles/                # CSS thuần (global, navbar, home, cart, checkout...)
└── backend/                   # ===== BACKEND (Spring Boot) =====
    ├── pom.xml                # 📌 Thư viện backend (Spring Boot, Security, JWT, H2, MySQL)
    └── src/main/
        ├── java/com/onlineshop/
        │   ├── controller/    # AuthController, ProductController, CategoryController, OrderController
        │   ├── service/       # AuthService, ProductService, CategoryService, OrderService
        │   ├── repository/    # Spring Data JPA repositories
        │   ├── entity/        # User, Category, Product, Order, OrderDetail, Payment
        │   ├── dto/           # LoginRequest, RegisterRequest, AuthResponse, ApiResponse...
        │   ├── security/      # JwtTokenProvider, JwtAuthenticationFilter, UserDetails
        │   ├── config/        # SecurityConfig (CORS + phân quyền), DataInitializer (dữ liệu mẫu)
        │   └── exception/     # Xử lý lỗi tập trung
        └── resources/
            ├── application.properties         # ⚙️ Cấu hình mặc định (H2)
            ├── application-mysql.properties   # ⚙️ Cấu hình khi dùng MySQL
            ├── schema.sql                     # Script tạo bảng MySQL (tùy chọn)
            └── data.sql                       # Script dữ liệu mẫu MySQL (tùy chọn)
```

---

## 🔑 Đăng nhập / Đăng ký hoạt động thế nào?

1. Người dùng nhập email + mật khẩu tại trang **Đăng nhập** (hoặc điền form **Đăng ký**).
2. Frontend gọi `POST /api/auth/login` (hoặc `/api/auth/register`) thông qua **proxy của Vite** (`/api` → `http://localhost:8080`) nên không bị lỗi CORS.
3. Backend kiểm tra mật khẩu bằng **BCrypt**, tạo **JWT token** (hạn 24 giờ) trả về cùng thông tin người dùng.
4. Frontend lưu token + thông tin user vào `localStorage`, từ đó hiển thị tên người dùng trên Navbar và gửi kèm header `Authorization: Bearer <token>` cho các yêu cầu cần đăng nhập.
5. Nhấn **Đăng xuất** để xóa token đã lưu.

Các API xác thực:
- `POST /api/auth/register` — đăng ký (fullName, email, password, phone, address)
- `POST /api/auth/login` — đăng nhập (trả về JWT token)
- `POST /api/auth/logout` — đăng xuất (thu hồi/blacklist JWT token ở server)
- `GET /api/auth/me` — thông tin người dùng hiện tại (cần token)
- `PUT /api/auth/profile` — cập nhật hồ sơ cá nhân (cần token)
- `PUT /api/auth/change-password` — đổi mật khẩu (cần token)

Các API chính khác:
- `GET /api/products?category=...&search=...` — danh sách/lọc/tìm sản phẩm (36+ sản phẩm, 8 danh mục)
- `GET /api/categories` — danh mục
- `POST /api/orders` — đặt hàng (hỗ trợ mã giảm giá `GIAM10`, `SALE50K`, `FREESHIP` & ghi chú)
- `GET /api/orders/my-orders` — lịch sử đơn hàng của người dùng
- `POST /api/orders/{id}/cancel` — hủy đơn hàng đang chờ xác nhận
- `GET /api/orders`, `PATCH /api/orders/{id}/status` — quản lý đơn hàng (Admin)

Xem chi tiết cách test API bằng cURL/Postman: [BACKEND_GUIDE.md](BACKEND_GUIDE.md)

---

## ✨ Tính năng đã hoàn thiện

| Tính năng | Trạng thái |
|-----------|-----------|
| Navbar với logo, điều hướng, tìm kiếm | ✅ |
| Banner quảng cáo hero | ✅ |
| Sản phẩm mẫu + ảnh thực (lấy từ backend) | ✅ |
| Tìm kiếm, lọc theo danh mục, sắp xếp | ✅ |
| Badge SALE/NEW/HOT | ✅ |
| Trang chi tiết sản phẩm | ✅ |
| Giỏ hàng (thêm/xóa/sửa số lượng) | ✅ |
| Toast notification | ✅ |
| **Đăng ký tài khoản (BCrypt + validation)** | ✅ |
| **Đăng nhập bằng JWT + token lưu localStorage** | ✅ |
| **Đăng xuất, Navbar hiển thị tên người dùng** | ✅ |
| Trang đặt hàng có validation + tự điền thông tin user đã đăng nhập | ✅ |
| 5 phương thức thanh toán (COD, banking, MoMo, VNPay, ZaloPay) | ✅ |
| Lưu đơn hàng vào database + lịch sử đơn (API) | ✅ |
| Modal xác nhận đơn hàng | ✅ |
| Responsive (máy tính + điện thoại) | ✅ |

---

## 🔧 Ghi chú kỹ thuật

- **Cổng**: Frontend `3000` · Backend `8080`. Frontend gọi `/api` (tương đối) — Vite proxy tự chuyển sang backend nên **không cần cấu hình CORS thêm**.
- **Dự phòng thông minh**: nếu backend chưa chạy, trang chủ vẫn hiển thị 12 sản phẩm mẫu tĩnh; riêng Đăng nhập/Đăng ký/Đặt hàng **bắt buộc phải có backend**.
- **Bảo mật**: mật khẩu băm BCrypt, JWT ký HMAC-SHA256 (hạn 24 giờ), mật khẩu không bao giờ lưu dạng văn bản thuần.
- **Ảnh sản phẩm**: lấy từ Unsplash (cần internet). Font: Inter (Google Fonts).
- Console quản trị H2 (chế độ H2): http://localhost:8080/h2-console — JDBC URL `jdbc:h2:file:./data/onlineshopdb`, user `sa`, mật khẩu rỗng.
