# 🛒 OnlineShop - Hướng dẫn cài đặt & cấu trúc dự án

> Đồ án: **Xây dựng website bán hàng trực tuyến tích hợp thanh toán điện tử**  
> Công nghệ: React 19 + TypeScript + Vite + CSS thuần

---

## 🚀 Cài đặt và chạy dự án

### Yêu cầu hệ thống
- **Node.js** v18+ (đã có v24 trên máy)
- **npm** v9+ (đã có v11 trên máy)

### Bước 1: Mở terminal trong thư mục dự án

```powershell
cd "d:\huynhduyky\DO AN THHT\OnlineShop"
```

### Bước 2: Cài đặt thư viện (chỉ cần làm 1 lần)

```powershell
npm install
```

### Bước 3: Chạy chế độ phát triển

```powershell
npm run dev
```

Mở trình duyệt và truy cập: **http://localhost:5173**

### Lệnh khác

| Lệnh | Mô tả |
|------|-------|
| `npm run dev` | Chạy server phát triển (hot reload) |
| `npm run build` | Build sản phẩm cho production |
| `npm run preview` | Xem trước bản build production |
| `npx tsc --noEmit` | Kiểm tra lỗi TypeScript |

---

## 📁 Cấu trúc thư mục dự án

```
OnlineShop/
├── index.html                  # File HTML gốc (entry point)
├── package.json                # Thông tin dự án và thư viện
├── tsconfig.json               # Cấu hình TypeScript
├── vite.config.ts              # Cấu hình Vite
├── public/
│   └── favicon.svg             # Icon tab trình duyệt
└── src/
    ├── main.tsx                # Điểm khởi động React
    ├── App.tsx                 # Component gốc, quản lý routing
    ├── types/
    │   └── index.ts            # 📌 Định nghĩa kiểu TypeScript
    ├── data/
    │   └── products.ts         # 📌 Dữ liệu mẫu sản phẩm (12 sản phẩm)
    ├── context/
    │   └── CartContext.tsx     # 📌 Quản lý giỏ hàng (React Context)
    ├── utils/
    │   └── helpers.ts          # 📌 Hàm tiện ích (format tiền, ...)
    ├── components/
    │   ├── Navbar.tsx          # 📌 Thanh điều hướng
    │   ├── ProductCard.tsx     # 📌 Thẻ sản phẩm
    │   └── Footer.tsx          # Footer
    ├── pages/
    │   ├── HomePage.tsx        # 📌 Trang chủ
    │   ├── ProductDetailPage.tsx # 📌 Trang chi tiết sản phẩm
    │   ├── CartPage.tsx        # 📌 Trang giỏ hàng
    │   ├── CheckoutPage.tsx    # 📌 Trang đặt hàng & thanh toán
    │   └── LoginPage.tsx       # 📌 Trang đăng nhập
    └── styles/
        ├── global.css          # CSS toàn cục, biến màu sắc
        ├── navbar.css          # Style thanh điều hướng
        ├── home.css            # Style trang chủ
        ├── productcard.css     # Style thẻ sản phẩm
        ├── productdetail.css   # Style trang chi tiết
        ├── cart.css            # Style trang giỏ hàng
        └── checkout.css        # Style trang thanh toán
```

---

## 📌 Giải thích các file quan trọng

### `src/types/index.ts`
Định nghĩa các **kiểu dữ liệu TypeScript** dùng trong toàn dự án:
- `Product`: kiểu dữ liệu sản phẩm (id, tên, giá, ảnh, danh mục...)
- `CartItem`: một sản phẩm trong giỏ hàng (product + quantity)
- `Order`: thông tin đơn hàng
- `ShippingInfo`: thông tin giao hàng
- `PaymentMethod`: phương thức thanh toán (COD, banking, MoMo, VNPay, ZaloPay)

---

### `src/data/products.ts`
Chứa **12 sản phẩm mẫu** thuộc 6 danh mục:
- 📱 Điện tử (iPhone, Samsung, MacBook, Sony, Apple Watch)
- 👕 Thời trang (Hoodie, Balo)
- 🏠 Gia dụng (Nồi chiên, Máy pha cà phê)
- ⚽ Thể thao (Giày Nike)
- 📚 Sách (Đắc Nhân Tâm)
- 💄 Làm đẹp (Skin1004)

---

### `src/context/CartContext.tsx`
**Trái tim của chức năng giỏ hàng** - sử dụng React Context + useReducer để:
- Thêm sản phẩm vào giỏ (`addItem`)
- Xóa sản phẩm (`removeItem`)
- Cập nhật số lượng (`updateQuantity`)
- Xóa toàn bộ giỏ (`clearCart`)
- Tính tổng tiền và số lượng

> **Cách dùng**: Bọc toàn bộ app trong `<CartProvider>`, sau đó dùng hook `useCart()` ở bất kỳ component nào.

---

### `src/App.tsx`
**File gốc** - thay thế React Router bằng state đơn giản:
- `currentPage`: trang hiện tại (`'home'`, `'product'`, `'cart'`, `'checkout'`, `'login'`)
- `selectedProduct`: sản phẩm đang xem chi tiết
- Hàm `handleNavigate()`: chuyển trang
- Hàm `handleViewDetail()`: mở trang chi tiết sản phẩm
- Toast notification: thông báo "Đã thêm vào giỏ"

---

### `src/styles/global.css`
Định nghĩa **CSS Custom Properties (biến màu)**:
```css
--primary: #1565C0;       /* Xanh dương chính */
--primary-dark: #0D47A1;  /* Xanh đậm */
--accent: #2196F3;        /* Xanh nhạt */
--accent-light: #BBDEFB;  /* Xanh rất nhạt */
--white: #FFFFFF;         /* Trắng */
```

---

## 🎨 Tính năng đã hoàn thiện

| Tính năng | Trạng thái |
|-----------|-----------|
| Navbar với logo, điều hướng, tìm kiếm | ✅ |
| Banner quảng cáo hero | ✅ |
| 12 sản phẩm mẫu với ảnh thực | ✅ |
| Tìm kiếm sản phẩm | ✅ |
| Lọc theo danh mục (6 danh mục) | ✅ |
| Sắp xếp sản phẩm | ✅ |
| Badge SALE/NEW/HOT | ✅ |
| Trang chi tiết sản phẩm | ✅ |
| Giỏ hàng (thêm/xóa/sửa số lượng) | ✅ |
| Toast notification | ✅ |
| Trang đặt hàng có validation | ✅ |
| 5 phương thức thanh toán | ✅ |
| Modal xác nhận đơn hàng | ✅ |
| Trang đăng nhập/đăng ký | ✅ |
| Footer đầy đủ thông tin | ✅ |
| Responsive (máy tính + điện thoại) | ✅ |

---

## 🔧 Ghi chú kỹ thuật

- **Không cần backend**: Toàn bộ là dữ liệu mẫu tĩnh (static)
- **Không cần database**: Giỏ hàng lưu trong React state (mất khi reload)
- **Ảnh sản phẩm**: Lấy từ Unsplash qua URL (cần internet)
- **Font chữ**: Inter (Google Fonts, cần internet)

---

## 💡 Các bước phát triển tiếp theo (cho báo cáo)

1. **Backend**: Node.js + Express hoặc Next.js
2. **Database**: MongoDB hoặc PostgreSQL
3. **Authentication**: JWT hoặc NextAuth
4. **Payment Gateway**: VNPay, MoMo, ZaloPay API thực
5. **Admin panel**: Quản lý sản phẩm, đơn hàng
6. **Deploy**: Vercel (frontend) + Render (backend)
