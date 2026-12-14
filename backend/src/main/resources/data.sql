-- Dữ liệu mẫu danh mục
INSERT IGNORE INTO `categories` (`id`, `name`, `icon`) VALUES
('electronics', 'Điện tử', '📱'),
('gaming', 'Gaming & PC', '🎮'),
('fashion', 'Thời trang', '👕'),
('home', 'Gia dụng', '🏠'),
('sports', 'Thể thao', '⚽'),
('books', 'Sách', '📚'),
('beauty', 'Làm đẹp', '💄'),
('food', 'Đồ uống & Thực phẩm', '🍵');

-- Dữ liệu mẫu tài khoản (Mật khẩu mặc định: 123456 - đã mã hóa BCrypt)
INSERT IGNORE INTO `users` (`id`, `email`, `password`, `full_name`, `phone`, `address`, `role`) VALUES
(1, 'admin@onlineshop.vn', '$2a$10$O0kRjAdfc4l80o11uYQxquK3mCegrV62fO9s0d0uV1zXlY0RzXbfe', 'Quản Trị Viên', '0901234567', 'Số 1 Đại Cồ Việt, Hai Bà Trưng, Hà Nội', 'ROLE_ADMIN'),
(2, 'user@onlineshop.vn', '$2a$10$O0kRjAdfc4l80o11uYQxquK3mCegrV62fO9s0d0uV1zXlY0RzXbfe', 'Nguyễn Văn A', '0912345678', '123 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh', 'ROLE_USER');
