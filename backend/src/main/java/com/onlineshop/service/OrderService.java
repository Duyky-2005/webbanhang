package com.onlineshop.service;

import com.onlineshop.dto.OrderItemRequest;
import com.onlineshop.dto.OrderRequest;
import com.onlineshop.entity.*;
import com.onlineshop.exception.BadRequestException;
import com.onlineshop.exception.ResourceNotFoundException;
import com.onlineshop.repository.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class OrderService {

    private static final Set<String> VALID_STATUSES = Set.of(
            "pending", "confirmed", "shipping", "delivered", "cancelled"
    );

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final PaymentRepository paymentRepository;
    private final AuthService authService;

    public OrderService(OrderRepository orderRepository,
                        ProductRepository productRepository,
                        PaymentRepository paymentRepository,
                        AuthService authService) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.paymentRepository = paymentRepository;
        this.authService = authService;
    }

    @Transactional
    public Order createOrder(OrderRequest request) {
        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new BadRequestException("Đơn hàng không có sản phẩm nào");
        }

        Order order = new Order();
        String orderId = "ONS-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        order.setId(orderId);

        // Gán thông tin người dùng nếu đã đăng nhập
        User currentUser = authService.getCurrentUserOrNull();
        if (currentUser != null) {
            order.setUser(currentUser);
        }

        order.setFullName(request.getFullName().trim());
        order.setPhone(request.getPhone().trim());
        order.setEmail(request.getEmail().trim());
        order.setAddress(request.getAddress().trim());
        order.setCity(request.getCity().trim());
        order.setDistrict(request.getDistrict().trim());
        order.setPaymentMethod(request.getPaymentMethod());
        order.setStatus("pending");
        if (request.getNote() != null && !request.getNote().trim().isEmpty()) {
            order.setNote(request.getNote().trim());
        }

        double totalAmount = 0.0;

        for (OrderItemRequest itemReq : request.getItems()) {
            OrderDetail detail = new OrderDetail();
            detail.setOrder(order);
            detail.setProductName(itemReq.getProductName());
            detail.setProductImage(itemReq.getProductImage());

            Product product = null;
            if (itemReq.getProductId() != null) {
                product = productRepository.findById(itemReq.getProductId()).orElse(null);
            }

            double unitPrice = product != null ? product.getPrice() : itemReq.getPrice();
            detail.setPrice(unitPrice);
            detail.setQuantity(itemReq.getQuantity());

            double subtotal = unitPrice * itemReq.getQuantity();
            detail.setSubtotal(subtotal);
            totalAmount += subtotal;

            detail.setProduct(product);
            order.addItem(detail);
        }

        String couponCode = request.getCouponCode() != null
                ? request.getCouponCode().trim().toUpperCase()
                : "";
        double discountAmount = 0.0;
        boolean freeShipCoupon = false;

        if ("GIAM10".equals(couponCode)) {
            discountAmount = Math.min(totalAmount * 0.10, 500000.0);
        } else if ("SALE50K".equals(couponCode) && totalAmount >= 300000.0) {
            discountAmount = 50000.0;
        } else if ("FREESHIP".equals(couponCode)) {
            freeShipCoupon = true;
        } else {
            couponCode = null;
        }

        // Tính phí ship: Miễn phí nếu >= 500,000 đ hoặc dùng mã FREESHIP, ngược lại 30,000 đ
        double shippingFee = (totalAmount >= 500000.0 || freeShipCoupon) ? 0.0 : 30000.0;
        double finalAmount = Math.max(0.0, totalAmount - discountAmount) + shippingFee;

        order.setTotalAmount(totalAmount);
        order.setDiscountAmount(discountAmount);
        order.setCouponCode(couponCode);
        order.setShippingFee(shippingFee);
        order.setFinalAmount(finalAmount);

        Order savedOrder = orderRepository.save(order);

        // Khởi tạo bản ghi thanh toán
        Payment payment = new Payment();
        payment.setOrder(savedOrder);
        payment.setPaymentMethod(savedOrder.getPaymentMethod());
        payment.setAmount(finalAmount);
        payment.setStatus("cod".equalsIgnoreCase(savedOrder.getPaymentMethod()) ? "PENDING" : "WAITING_PAYMENT");
        payment.setTransactionCode("TXN-" + System.currentTimeMillis());
        paymentRepository.save(payment);

        return savedOrder;
    }

    public Order getOrderById(String orderId) {
        return orderRepository.findWithItemsById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng với mã: " + orderId));
    }

    public List<Order> getOrdersByUser(Long userId) {
        return orderRepository.findWithItemsByUserId(userId);
    }

    public List<Order> getOrdersByEmail(String email) {
        return orderRepository.findWithItemsByEmail(email);
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAllWithItems();
    }

    @Transactional
    public Order updateOrderStatus(String orderId, String status) {
        if (status == null || !VALID_STATUSES.contains(status.trim().toLowerCase())) {
            throw new BadRequestException("Trạng thái đơn hàng không hợp lệ");
        }
        Order order = getOrderById(orderId);
        order.setStatus(status.trim().toLowerCase());
        return orderRepository.save(order);
    }

    @Transactional
    public Order cancelOrder(String orderId) {
        User currentUser = authService.getCurrentUserOrNull();
        if (currentUser == null) {
            throw new AccessDeniedException("Vui lòng đăng nhập để hủy đơn hàng");
        }

        Order order = getOrderById(orderId);
        boolean isAdmin = "ROLE_ADMIN".equals(currentUser.getRole());
        boolean isOwner = order.getUser() != null && order.getUser().getId().equals(currentUser.getId());

        if (!isAdmin && !isOwner) {
            throw new AccessDeniedException("Bạn không có quyền hủy đơn hàng này");
        }

        if (!"pending".equalsIgnoreCase(order.getStatus())) {
            throw new BadRequestException("Chỉ có thể hủy đơn hàng đang ở trạng thái chờ xác nhận");
        }

        order.setStatus("cancelled");
        return orderRepository.save(order);
    }
}
