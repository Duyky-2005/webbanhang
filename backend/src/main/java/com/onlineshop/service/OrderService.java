package com.onlineshop.service;

import com.onlineshop.dto.OrderItemRequest;
import com.onlineshop.dto.OrderRequest;
import com.onlineshop.entity.*;
import com.onlineshop.exception.BadRequestException;
import com.onlineshop.exception.ResourceNotFoundException;
import com.onlineshop.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class OrderService {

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

        double totalAmount = 0.0;

        for (OrderItemRequest itemReq : request.getItems()) {
            OrderDetail detail = new OrderDetail();
            detail.setOrder(order);
            detail.setProductName(itemReq.getProductName());
            detail.setProductImage(itemReq.getProductImage());
            detail.setPrice(itemReq.getPrice());
            detail.setQuantity(itemReq.getQuantity());

            double subtotal = itemReq.getPrice() * itemReq.getQuantity();
            detail.setSubtotal(subtotal);
            totalAmount += subtotal;

            if (itemReq.getProductId() != null) {
                Product product = productRepository.findById(itemReq.getProductId()).orElse(null);
                detail.setProduct(product);
            }

            order.addItem(detail);
        }

        // Tính phí ship: Miễn phí nếu >= 500,000 đ, ngược lại 30,000 đ
        double shippingFee = totalAmount >= 500000.0 ? 0.0 : 30000.0;
        double finalAmount = totalAmount + shippingFee;

        order.setTotalAmount(totalAmount);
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
        return orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng với mã: " + orderId));
    }

    public List<Order> getOrdersByUser(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<Order> getOrdersByEmail(String email) {
        return orderRepository.findByEmailOrderByCreatedAtDesc(email);
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc();
    }
}
