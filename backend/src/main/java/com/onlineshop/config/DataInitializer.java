package com.onlineshop.config;

import com.onlineshop.entity.Category;
import com.onlineshop.entity.Product;
import com.onlineshop.entity.User;
import com.onlineshop.repository.CategoryRepository;
import com.onlineshop.repository.ProductRepository;
import com.onlineshop.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(CategoryRepository categoryRepository,
                           ProductRepository productRepository,
                           UserRepository userRepository,
                           PasswordEncoder passwordEncoder) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        initCategories();
        initUsers();
        initProducts();
    }

    private void initCategories() {
        if (categoryRepository.count() == 0) {
            log.info("Khởi tạo danh mục sản phẩm mẫu...");
            List<Category> categories = Arrays.asList(
                    new Category("electronics", "Điện tử", "📱"),
                    new Category("fashion", "Thời trang", "👕"),
                    new Category("home", "Gia dụng", "🏠"),
                    new Category("sports", "Thể thao", "⚽"),
                    new Category("books", "Sách", "📚"),
                    new Category("beauty", "Làm đẹp", "💄")
            );
            categoryRepository.saveAll(categories);
        }
    }

    private void initUsers() {
        if (userRepository.count() == 0) {
            log.info("Khởi tạo tài khoản mẫu (mật khẩu mã hóa BCrypt)...");
            User admin = new User(
                    null,
                    "admin@onlineshop.vn",
                    passwordEncoder.encode("123456"),
                    "Quản Trị Viên",
                    "0901234567",
                    "Hà Nội",
                    "ROLE_ADMIN"
            );

            User user = new User(
                    null,
                    "user@onlineshop.vn",
                    passwordEncoder.encode("123456"),
                    "Nguyễn Văn A",
                    "0912345678",
                    "TP. Hồ Chí Minh",
                    "ROLE_USER"
            );

            userRepository.saveAll(Arrays.asList(admin, user));
        }
    }

    private void initProducts() {
        if (productRepository.count() == 0) {
            log.info("Khởi tạo sản phẩm mẫu...");
            Category electronics = categoryRepository.findById("electronics").orElse(null);
            Category fashion = categoryRepository.findById("fashion").orElse(null);
            Category home = categoryRepository.findById("home").orElse(null);
            Category sports = categoryRepository.findById("sports").orElse(null);
            Category books = categoryRepository.findById("books").orElse(null);
            Category beauty = categoryRepository.findById("beauty").orElse(null);

            List<Product> products = Arrays.asList(
                    new Product(null, "iPhone 15 Pro Max 256GB", 28990000.0, 32990000.0,
                            "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400&h=400&fit=crop",
                            electronics, "iPhone 15 Pro Max với chip A17 Pro mạnh mẽ, camera 48MP và màn hình Super Retina XDR 6.7 inch. Thiết kế titan cao cấp, pin dung lượng lớn.",
                            4.9, 2847, true, "sale"),

                    new Product(null, "Samsung Galaxy S24 Ultra", 26990000.0, 29990000.0,
                            "https://images.unsplash.com/photo-1707729024984-cfe00fa2d9c2?w=400&h=400&fit=crop",
                            electronics, "Samsung Galaxy S24 Ultra với bút S Pen tích hợp, camera 200MP và màn hình Dynamic AMOLED 2X 6.8 inch. Hiệu năng AI vượt trội.",
                            4.8, 1923, true, "hot"),

                    new Product(null, "MacBook Air M3 13 inch", 27990000.0, 30990000.0,
                            "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=400&fit=crop",
                            electronics, "MacBook Air với chip Apple M3, màn hình Liquid Retina 13.6 inch, pin lên đến 18 giờ. Mỏng nhẹ và mạnh mẽ hơn bao giờ hết.",
                            4.9, 1456, true, "new"),

                    new Product(null, "Áo Hoodie Premium Unisex", 350000.0, 490000.0,
                            "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=400&h=400&fit=crop",
                            fashion, "Áo hoodie chất liệu cotton nỉ bông cao cấp dày dặn, form dáng oversize thời thượng, phù hợp cả nam và nữ.",
                            4.7, 856, true, "sale"),

                    new Product(null, "Giày Thể Thao Sneaker Air Max", 1250000.0, 1600000.0,
                            "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop",
                            sports, "Giày thể thao đế đệm khí êm ái, thoáng khí, thiết kế trẻ trung năng động phù hợp chạy bộ và tập gym.",
                            4.8, 1204, true, "hot"),

                    new Product(null, "Nồi Chiên Không Dầu 5.5L", 890000.0, 1200000.0,
                            "https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=400&h=400&fit=crop",
                            home, "Nồi chiên không dầu dung tích lớn 5.5L công nghệ nhiệt đối lưu 360 độ, giảm 85% lượng dầu mỡ thừa.",
                            4.6, 642, true, "sale"),

                    new Product(null, "Sách - Thay Đổi Tí Hon Hiệu Quả Bất Ngờ (Atomic Habits)", 149000.0, 189000.0,
                            "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&h=400&fit=crop",
                            books, "Cuốn sách bán chạy toàn cầu của James Clear về cách xây dựng thói quen tốt và từ bỏ thói quen xấu một cách dễ dàng.",
                            4.9, 3210, true, "hot"),

                    new Product(null, "Bộ Chăm Sóc Da Mặt Tự Nhiên Organic", 450000.0, 600000.0,
                            "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400&h=400&fit=crop",
                            beauty, "Bộ 3 sản phẩm gồm sữa rửa mặt, toner hoa hồng và kem dưỡng ẩm chiết xuất 100% thảo mộc thiên nhiên.",
                            4.8, 934, true, "new")
            );

            productRepository.saveAll(products);
            log.info("Khởi tạo sản phẩm mẫu thành công ({} sản phẩm)!", products.size());
        }
    }
}
