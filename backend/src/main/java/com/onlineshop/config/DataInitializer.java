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
import java.util.Map;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private static final Map<String, String> BROKEN_IMAGE_REPAIRS = Map.of(
            "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1707729024984-cfe00fa2d9c2?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=400&h=400&fit=crop"
    );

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
        repairBrokenImages();
        initProducts();
    }

    private void initCategories() {
        List<Category> categories = Arrays.asList(
                new Category("electronics", "Điện tử", "📱"),
                new Category("gaming", "Gaming & PC", "🎮"),
                new Category("fashion", "Thời trang", "👕"),
                new Category("home", "Gia dụng", "🏠"),
                new Category("sports", "Thể thao", "⚽"),
                new Category("books", "Sách", "📚"),
                new Category("beauty", "Làm đẹp", "💄"),
                new Category("food", "Đồ uống & Thực phẩm", "🍵")
        );

        int added = 0;
        for (Category cat : categories) {
            if (!categoryRepository.existsById(cat.getId())) {
                categoryRepository.save(cat);
                added++;
            }
        }
        if (added > 0) {
            log.info("Đã khởi tạo {} danh mục sản phẩm mới.", added);
        }
    }

    private void initUsers() {
        if (userRepository.findByEmail("admin@onlineshop.vn").isEmpty()) {
            User admin = new User(
                    null,
                    "admin@onlineshop.vn",
                    passwordEncoder.encode("123456"),
                    "Quản Trị Viên",
                    "0901234567",
                    "Số 1 Đại Cồ Việt, Hai Bà Trưng, Hà Nội",
                    "ROLE_ADMIN"
            );
            userRepository.save(admin);
            log.info("Đã tạo tài khoản Admin mặc định: admin@onlineshop.vn");
        }

        if (userRepository.findByEmail("user@onlineshop.vn").isEmpty()) {
            User user = new User(
                    null,
                    "user@onlineshop.vn",
                    passwordEncoder.encode("123456"),
                    "Nguyễn Văn A",
                    "0912345678",
                    "123 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh",
                    "ROLE_USER"
            );
            userRepository.save(user);
            log.info("Đã tạo tài khoản Khách hàng mặc định: user@onlineshop.vn");
        }
    }

    private void repairBrokenImages() {
        List<Product> existing = productRepository.findAll();
        int repaired = 0;
        for (Product p : existing) {
            String fixed = BROKEN_IMAGE_REPAIRS.get(p.getImage());
            if (fixed != null) {
                p.setImage(fixed);
                productRepository.save(p);
                repaired++;
            }
        }
        if (repaired > 0) {
            log.info("Đã cập nhật lại {} URL ảnh sản phẩm bị lỗi.", repaired);
        }
    }

    private void initProducts() {
        Category electronics = categoryRepository.findById("electronics").orElse(null);
        Category gaming = categoryRepository.findById("gaming").orElse(null);
        Category fashion = categoryRepository.findById("fashion").orElse(null);
        Category home = categoryRepository.findById("home").orElse(null);
        Category sports = categoryRepository.findById("sports").orElse(null);
        Category books = categoryRepository.findById("books").orElse(null);
        Category beauty = categoryRepository.findById("beauty").orElse(null);
        Category food = categoryRepository.findById("food").orElse(null);

        List<Product> products = Arrays.asList(
                // === ĐIỆN TỬ (10 sản phẩm) ===
                new Product(null, "iPhone 15 Pro Max 256GB", 28990000.0, 32990000.0,
                        "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400&h=400&fit=crop",
                        electronics, "iPhone 15 Pro Max với chip A17 Pro mạnh mẽ, camera 48MP và màn hình Super Retina XDR 6.7 inch. Thiết kế titan cao cấp, pin dung lượng lớn.",
                        4.9, 2847, true, "sale"),

                new Product(null, "Samsung Galaxy S24 Ultra 512GB", 26990000.0, 29990000.0,
                        "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400&h=400&fit=crop",
                        electronics, "Samsung Galaxy S24 Ultra với bút S Pen tích hợp, camera 200MP và màn hình Dynamic AMOLED 2X 6.8 inch. Hiệu năng Galaxy AI vượt trội.",
                        4.8, 1923, true, "hot"),

                new Product(null, "MacBook Air M3 13 inch 16GB/512GB", 27990000.0, 30990000.0,
                        "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=400&fit=crop",
                        electronics, "MacBook Air với chip Apple M3 8 nhân, màn hình Liquid Retina 13.6 inch sắc nét, pin lên đến 18 giờ. Mỏng nhẹ và mạnh mẽ cho công việc.",
                        4.9, 1456, true, "new"),

                new Product(null, "Tai Nghe Chống Ồn Sony WH-1000XM5", 6490000.0, 7990000.0,
                        "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=400&h=400&fit=crop",
                        electronics, "Tai nghe chống ồn chủ động hàng đầu Sony WH-1000XM5, âm thanh Hi-Res Audio, pin 30 giờ, kết nối Bluetooth 5.2 đa thiết bị.",
                        4.9, 2134, true, "sale"),

                new Product(null, "Đồng Hồ Apple Watch Series 9 GPS", 9490000.0, 11490000.0,
                        "https://images.unsplash.com/photo-1551816230-ef5deaed4a26?w=400&h=400&fit=crop",
                        electronics, "Apple Watch Series 9 với chip S9 SiP, màn hình Always-On Retina 2000 nits, tính năng chạm hai lần Double Tap và theo dõi sức khỏe toàn diện.",
                        4.8, 1876, true, "new"),

                new Product(null, "iPad Air M2 11 inch Wi-Fi 128GB", 15990000.0, 17490000.0,
                        "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&h=400&fit=crop",
                        electronics, "iPad Air thế hệ mới trang bị chip Apple M2 siêu mạnh, hỗ trợ Apple Pencil Pro, màn hình Liquid Retina chống phản chiếu.",
                        4.9, 980, true, "hot"),

                new Product(null, "Loa Bluetooth JBL Charge 5 Chống Nước", 3190000.0, 3990000.0,
                        "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=400&fit=crop",
                        electronics, "Loa di động JBL Charge 5 công suất 40W mạnh mẽ, chuẩn kháng nước bụi IP67, pin 20 giờ kiêm sạc dự phòng tiện lợi.",
                        4.7, 1340, true, "sale"),

                new Product(null, "Máy Ảnh Sony Alpha A7 IV Mirrorless", 52900000.0, 57990000.0,
                        "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&h=400&fit=crop",
                        electronics, "Máy ảnh Full-Frame 33MP chuyên nghiệp quay 4K 60fps 10-bit, lấy nét Real-time Eye AF siêu nhanh cho nhiếp ảnh gia và nhà sáng tạo nội dung.",
                        4.9, 642, true, "hot"),

                new Product(null, "Sạc Dự Phòng Anker PowerCore 20000mAh 65W", 1290000.0, 1590000.0,
                        "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=400&h=400&fit=crop",
                        electronics, "Pin sạc dự phòng công suất cao 65W chuẩn Power Delivery sạc được cả MacBook, iPad và điện thoại, màn hình LED hiển thị phần trăm pin.",
                        4.8, 1780, true, "sale"),

                new Product(null, "Máy Đọc Sách Kindle Paperwhite 5 (16GB)", 3690000.0, 4290000.0,
                        "https://images.unsplash.com/photo-1592496431122-2349e0fbc666?w=400&h=400&fit=crop",
                        electronics, "Màn hình E-Ink 6.8 inch chống chói như giấy thật, đèn nền điều chỉnh ấm lạnh, chống nước IPX8, thời lượng pin lên đến 10 tuần.",
                        4.9, 1540, true, "new"),

                // === GAMING & PC (6 sản phẩm) ===
                new Product(null, "Bàn Phím Cơ Keychron K2 Pro Wireless", 2150000.0, 2490000.0,
                        "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&h=400&fit=crop",
                        gaming, "Bàn phím cơ không dây hỗ trợ QMK/VIA, keycap PBT double-shot, hot-swap switch êm ái, tương thích cả Windows và macOS.",
                        4.8, 764, true, "hot"),

                new Product(null, "Chuột Gaming Logitech G Pro X Superlight", 2790000.0, 3390000.0,
                        "https://images.unsplash.com/photo-1527814050087-3793815479db?w=400&h=400&fit=crop",
                        gaming, "Chuột gaming không dây siêu nhẹ chỉ 63g, cảm biến HERO 25K độ chính xác tuyệt đối, thời lượng pin 70 giờ cho game thủ FPS.",
                        4.9, 1520, true, "sale"),

                new Product(null, "Tay Cầm Sony PS5 DualSense Wireless", 1690000.0, 1950000.0,
                        "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=400&h=400&fit=crop",
                        gaming, "Tay cầm DualSense chính hãng Sony với phản hồi xúc giác Haptic Feedback và cò bấm thích ứng Adaptive Triggers sống động.",
                        4.8, 1120, true, "new"),

                new Product(null, "Màn Hình Gaming LG UltraGear 27\" 144Hz", 6290000.0, 7490000.0,
                        "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&h=400&fit=crop",
                        gaming, "Màn hình gaming 27 inch QHD tấm nền Nano IPS, tần số quét 144Hz, tốc độ phản hồi 1ms GtG, hỗ trợ NVIDIA G-Sync.",
                        4.8, 615, true, "sale"),

                new Product(null, "Tai Nghe Gaming HyperX Cloud III Wireless", 3290000.0, 3890000.0,
                        "https://images.unsplash.com/photo-1599669454699-248893623440?w=400&h=400&fit=crop",
                        gaming, "Tai nghe không dây dành cho game thủ với âm thanh vòm DTS Spatial Audio, micro lọc ồn trong trẻo và thời lượng pin kỷ lục 120 giờ.",
                        4.8, 890, true, "hot"),

                new Product(null, "Ghế Công Thái Học Gaming Sihoo M57", 3690000.0, 4490000.0,
                        "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=400&h=400&fit=crop",
                        gaming, "Ghế lưới công thái học tựa lưng 2D hỗ trợ cột sống, ngả lưng 135 độ, kê tay 3D và tựa đầu linh hoạt cho dân văn phòng & game thủ.",
                        4.7, 735, true, "sale"),

                // === THỜI TRANG (7 sản phẩm) ===
                new Product(null, "Áo Hoodie Premium Unisex Cotton 100%", 350000.0, 490000.0,
                        "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=400&h=400&fit=crop",
                        fashion, "Áo hoodie chất liệu cotton nỉ bông cao cấp dày dặn, không xù lông, form dáng oversize thời thượng phù hợp cả nam và nữ.",
                        4.7, 892, true, "sale"),

                new Product(null, "Balo Laptop The North Face Borealis 30L", 1890000.0, 2390000.0,
                        "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop",
                        fashion, "Balo dung tích 30L rộng rãi, ngăn chống sốc laptop 15.6 inch, vải chống thấm nước, đệm lưng thoáng khí chuẩn du lịch và đi làm.",
                        4.7, 723, true, null),

                new Product(null, "Áo Khoác Denim Classic Vintage", 590000.0, 790000.0,
                        "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=400&h=400&fit=crop",
                        fashion, "Áo khoác bò denim wash cổ điển, chất vải dày vừa phải thoáng mát, đường may tỉ mỉ dễ phối với áo thun và quần jeans.",
                        4.6, 540, true, "new"),

                new Product(null, "Kính Mát Polarized Chống Tia UV400", 420000.0, 580000.0,
                        "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=400&h=400&fit=crop",
                        fashion, "Kính râm tròng phân cực Polarized chống chói hiệu quả khi lái xe, bảo vệ mắt khỏi tia UV400 với gọng hợp kim siêu nhẹ.",
                        4.8, 634, true, "hot"),

                new Product(null, "Túi Xách Tote Da Công Sở Cao Cấp", 850000.0, 1150000.0,
                        "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400&h=400&fit=crop",
                        fashion, "Túi xách tote da PU vân nổi cao cấp chống trầy xước, đựng vừa tài liệu A4 và laptop 14 inch, phong cách thanh lịch.",
                        4.7, 418, true, "sale"),

                new Product(null, "Áo Thun Unisex Cotton Compact 240GSM", 249000.0, 320000.0,
                        "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop",
                        fashion, "Áo thun cổ tròn vải cotton 100% định lượng 240GSM đứng form, thấm hút mồ hôi vượt trội, không bai nhão sau nhiều lần giặt.",
                        4.8, 1290, true, "new"),

                new Product(null, "Đồng Hồ Cơ Nam Seiko 5 Sports Automatic", 5890000.0, 6990000.0,
                        "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=400&h=400&fit=crop",
                        fashion, "Đồng hồ cơ tự động Nhật Bản Seiko 5 máy 4R36 trữ cót 41 giờ, kính Hardlex chịu lực, chống nước 100m lịch lãm.",
                        4.9, 512, true, "hot"),

                // === GIA DỤNG (7 sản phẩm) ===
                new Product(null, "Nồi Chiên Không Dầu Philips HD9252 4.1L", 2290000.0, 2890000.0,
                        "https://images.unsplash.com/photo-1585515320310-259814833e62?w=400&h=400&fit=crop",
                        home, "Nồi chiên không dầu Philips công nghệ Rapid Air giảm đến 90% dầu mỡ, màn hình cảm ứng 7 chế độ cài sẵn dễ sử dụng.",
                        4.7, 1678, true, "sale"),

                new Product(null, "Máy Pha Cà Phê Delonghi Espresso", 8990000.0, 11500000.0,
                        "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&h=400&fit=crop",
                        home, "Máy pha cà phê Delonghi áp suất 15 bar chuẩn Ý, vòi đánh sữa tạo bọt mịn cho cappuccino và latte thơm ngon tại nhà.",
                        4.6, 432, false, "sale"),

                new Product(null, "Robot Hút Bụi Lau Nhà Xiaomi Vacuum S10", 5490000.0, 6990000.0,
                        "https://images.unsplash.com/photo-1558317374-067fb5f30001?w=400&h=400&fit=crop",
                        home, "Robot hút bụi điều hướng laser LDS thông minh, lực hút 4000Pa kết hợp lau nhà chữ Y, điều khiển qua app Mi Home.",
                        4.8, 1290, true, "hot"),

                new Product(null, "Máy Lọc Không Khí Sharp Inverter Ion", 3790000.0, 4590000.0,
                        "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&h=400&fit=crop",
                        home, "Máy lọc không khí trang bị màng lọc HEPA lọc 99.97% bụi mịn PM2.5 và công nghệ Plasmacluster Ion khử mùi, diệt khuẩn.",
                        4.8, 845, true, "new"),

                new Product(null, "Đèn Bàn LED Chống Cận Thông Minh", 490000.0, 650000.0,
                        "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&h=400&fit=crop",
                        home, "Đèn học và làm việc ánh sáng chuẩn tự nhiên CRI > 95 không nhấp nháy, 3 chế độ màu, điều chỉnh độ sáng cảm ứng.",
                        4.7, 920, true, null),

                new Product(null, "Ấm Đun Siêu Tốc Lock&Lock Inox 304 1.8L", 540000.0, 720000.0,
                        "https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?w=400&h=400&fit=crop",
                        home, "Bình đun nước siêu tốc công suất 1800W đun sôi nhanh trong 4 phút, thân inox 304 hai lớp chống bỏng, tự ngắt an toàn.",
                        4.8, 1180, true, "sale"),

                new Product(null, "Máy Xay Sinh Tố Đa Năng Bosch 800W", 1650000.0, 2100000.0,
                        "https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=400&h=400&fit=crop",
                        home, "Cối thủy tinh chịu lực 1.5L, lưỡi dao 6 cánh thép không gỉ xay nhuyễn đá viên và sinh tố mịn mượt chỉ trong vài giây.",
                        4.7, 670, true, "new"),

                // === THỂ THAO (6 sản phẩm) ===
                new Product(null, "Giày Chạy Bộ Nike Air Max 270", 2890000.0, 3490000.0,
                        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop",
                        sports, "Giày Nike Air Max 270 với đệm khí Max Air êm ái, thân vải lưới thoáng khí, thiết kế năng động cho chạy bộ và tập gym.",
                        4.8, 3241, true, "hot"),

                new Product(null, "Thảm Tập Yoga TPE 2 Lớp Cao Cấp 8mm", 320000.0, 450000.0,
                        "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400&h=400&fit=crop",
                        sports, "Thảm yoga chất liệu TPE tự nhiên thân thiện môi trường, độ dày 8mm êm ái bảo vệ khớp gối, bề mặt chống trượt hai mặt.",
                        4.7, 1105, true, "sale"),

                new Product(null, "Bộ Tạ Tay Điều Chỉnh Trọng Lượng 20kg", 1190000.0, 1490000.0,
                        "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=400&h=400&fit=crop",
                        sports, "Bộ tạ tay tháo lắp đa năng kèm thanh nối thành tạ đòn, bọc nhựa ABS an toàn cho sàn nhà, tập luyện hiệu quả tại gia.",
                        4.8, 780, true, "new"),

                new Product(null, "Bình Nước Thể Thao Giữ Nhiệt Inox 1L", 290000.0, 380000.0,
                        "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&h=400&fit=crop",
                        sports, "Bình giữ nhiệt thép không gỉ 304 hai lớp chân không, giữ lạnh đến 24 giờ, nắp bật tiện lợi mang theo tập gym, leo núi.",
                        4.9, 1430, true, null),

                new Product(null, "Vợt Cầu Lông Yonex Astrox 77 Pro", 3150000.0, 3690000.0,
                        "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=400&h=400&fit=crop",
                        sports, "Vợt cầu lông thiên công khung carbon siêu bền, trợ lực tốt cho những cú smash uy lực, tặng kèm quấn cán và túi đựng chính hãng.",
                        4.9, 610, true, "hot"),

                new Product(null, "Xe Đạp Thể Thao Địa Hình MTB 26 Inch", 4590000.0, 5490000.0,
                        "https://images.unsplash.com/photo-1532298229144-0ec0c57515c7?w=400&h=400&fit=crop",
                        sports, "Khung hợp kim nhôm siêu nhẹ, bộ truyền động Shimano 21 tốc độ, phanh đĩa cơ trước sau an toàn trên mọi cung đường.",
                        4.8, 445, true, "sale"),

                // === SÁCH (5 sản phẩm) ===
                new Product(null, "Sách - Thay Đổi Tí Hon Hiệu Quả Bất Ngờ (Atomic Habits)", 149000.0, 189000.0,
                        "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&h=400&fit=crop",
                        books, "Cuốn sách bán chạy toàn cầu của James Clear về phương pháp khoa học giúp xây dựng thói quen tốt và thay đổi cuộc sống từng ngày.",
                        4.9, 3210, true, "hot"),

                new Product(null, "Sách - Đắc Nhân Tâm (Bản Dịch Đầy Đủ)", 89000.0, 120000.0,
                        "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=400&fit=crop",
                        books, "Tác phẩm kinh điển của Dale Carnegie về nghệ thuật giao tiếp, thuyết phục và xây dựng mối quan hệ bền vững trong cuộc sống.",
                        4.8, 5632, true, "sale"),

                new Product(null, "Sách - Nhà Giả Kim (Paulo Coelho)", 79000.0, 105000.0,
                        "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=400&fit=crop",
                        books, "Tiểu thuyết truyền cảm hứng nổi tiếng thế giới về hành trình theo đuổi ước mơ và lắng nghe trái tim của chàng chăn cừu Santiago.",
                        4.9, 4120, true, null),

                new Product(null, "Sách - Clean Code (Mã Sạch Cho Lập Trình Viên)", 285000.0, 350000.0,
                        "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400&h=400&fit=crop",
                        books, "Cẩm nang gối đầu giường của mọi kỹ sư phần mềm về cách viết code rõ ràng, dễ bảo trì và tối ưu kiến trúc phần mềm.",
                        4.9, 1890, true, "new"),

                new Product(null, "Sách - Tư Duy Nhanh Và Chậm (Daniel Kahneman)", 185000.0, 239000.0,
                        "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=400&h=400&fit=crop",
                        books, "Tác phẩm đoạt giải Nobel Kinh tế giải mã hai hệ thống tư duy của con người, giúp bạn ra quyết định sáng suốt hơn trong công việc và cuộc sống.",
                        4.9, 2740, true, "hot"),

                // === LÀM ĐẸP (5 sản phẩm) ===
                new Product(null, "Bộ Dưỡng Da Rau Má Skin1004 Madagascar", 680000.0, 850000.0,
                        "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&h=400&fit=crop",
                        beauty, "Bộ dưỡng da SKIN1004 chiết xuất rau má Madagascar dịu nhẹ, cấp ẩm phục hồi hàng rào bảo vệ da, phù hợp cả da nhạy cảm.",
                        4.7, 945, true, "new"),

                new Product(null, "Bộ Chăm Sóc Da Mặt Tự Nhiên Organic", 450000.0, 600000.0,
                        "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400&h=400&fit=crop",
                        beauty, "Combo 3 bước sữa rửa mặt, toner hoa hồng và kem dưỡng ẩm 100% thảo mộc thiên nhiên lành tính, giúp da sáng khỏe mịn màng.",
                        4.8, 934, true, "sale"),

                new Product(null, "Kem Chống Nắng Anessa Perfect UV SPF50+", 465000.0, 595000.0,
                        "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=400&h=400&fit=crop",
                        beauty, "Sữa chống nắng bảo vệ toàn diện với công nghệ Auto Booster kháng nước mồ hôi, kết cấu mỏng nhẹ kiềm dầu không gây bí da.",
                        4.9, 2410, true, "hot"),

                new Product(null, "Serum Vitamin C Dưỡng Sáng Da La Roche-Posay", 890000.0, 1080000.0,
                        "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=400&h=400&fit=crop",
                        beauty, "Tinh chất 10% Vitamin C nguyên chất kết hợp Salicylic Acid giúp làm mờ thâm nám, đều màu da và chống oxy hóa hiệu quả.",
                        4.8, 1120, true, null),

                new Product(null, "Son Kem Lì Velvet Tint Black Rouge Ver 8", 165000.0, 220000.0,
                        "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=400&h=400&fit=crop",
                        beauty, "Chất son kem nhung mịn nhẹ môi không gây khô, lên màu chuẩn từ lần lướt đầu tiên, bám màu lâu suốt 6-8 giờ.",
                        4.8, 1980, true, "sale"),

                // === ĐỒ UỐNG & THỰC PHẨM (4 sản phẩm) ===
                new Product(null, "Cà Phê Hạt Arabica Cầu Đất Rang Mộc 500g", 245000.0, 295000.0,
                        "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&h=400&fit=crop",
                        food, "100% hạt Arabica tuyển chọn từ vùng cao nguyên Cầu Đất Đà Lạt, hương thơm hoa quả thanh tao, hậu vị ngọt tự nhiên.",
                        4.9, 860, true, "hot"),

                new Product(null, "Trà Matcha Nhật Bản Nguyên Chất Uji 100g", 320000.0, 390000.0,
                        "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=400&h=400&fit=crop",
                        food, "Bột trà xanh Matcha nghiền cối đá truyền thống vùng Uji Kyoto, màu xanh ngọc bích, vị umami đậm đà thích hợp pha latte.",
                        4.8, 540, true, "new"),

                new Product(null, "Hạt Dinh Dưỡng Mix Óc Chó Hạnh Nhân 500g", 195000.0, 250000.0,
                        "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=400&h=400&fit=crop",
                        food, "Tổng hợp 5 loại hạt sấy giòn không dầu muối: macca, óc chó, hạnh nhân, hạt điều, bí xanh giàu Omega-3 tốt cho sức khỏe.",
                        4.7, 730, true, "sale"),

                new Product(null, "Mật Ong Hoa Nhãn Nguyên Chất Hưng Yên 500ml", 210000.0, 270000.0,
                        "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400&h=400&fit=crop",
                        food, "Mật ong thu hoạch tự nhiên mùa hoa nhãn, sánh mịn vàng óng, vị ngọt thanh không pha tạp, tăng cường đề kháng mỗi sáng.",
                        4.9, 915, true, "new")
        );

        int added = 0;
        for (Product p : products) {
            if (!productRepository.existsByName(p.getName())) {
                productRepository.save(p);
                added++;
            }
        }
        if (added > 0) {
            log.info("Đã khởi tạo thêm {} sản phẩm mẫu (tổng cộng {} sản phẩm trong DB)!", added, productRepository.count());
        }
    }
}
