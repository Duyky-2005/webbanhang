package com.onlineshop.controller;

import com.onlineshop.dto.ApiResponse;
import com.onlineshop.dto.OrderRequest;
import com.onlineshop.entity.Order;
import com.onlineshop.entity.User;
import com.onlineshop.service.AuthService;
import com.onlineshop.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;
    private final AuthService authService;

    public OrderController(OrderService orderService, AuthService authService) {
        this.orderService = orderService;
        this.authService = authService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Order>> createOrder(@Valid @RequestBody OrderRequest request) {
        Order order = orderService.createOrder(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Đặt hàng thành công!", order));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Order>> getOrderById(@PathVariable String id) {
        Order order = orderService.getOrderById(id);
        return ResponseEntity.ok(ApiResponse.ok(order));
    }

    @GetMapping("/my-orders")
    public ResponseEntity<ApiResponse<List<Order>>> getMyOrders(@RequestParam(required = false) String email) {
        User user = authService.getCurrentUserOrNull();
        if (user != null) {
            List<Order> orders = orderService.getOrdersByUser(user.getId());
            return ResponseEntity.ok(ApiResponse.ok(orders));
        }

        if (email != null && !email.trim().isEmpty()) {
            List<Order> orders = orderService.getOrdersByEmail(email.trim());
            return ResponseEntity.ok(ApiResponse.ok(orders));
        }

        return ResponseEntity.ok(ApiResponse.ok(Collections.emptyList()));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Order>>> getAllOrders() {
        List<Order> orders = orderService.getAllOrders();
        return ResponseEntity.ok(ApiResponse.ok(orders));
    }
}
