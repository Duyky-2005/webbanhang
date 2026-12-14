package com.onlineshop.controller;

import com.onlineshop.dto.ApiResponse;
import com.onlineshop.dto.UserDto;
import com.onlineshop.entity.User;
import com.onlineshop.exception.BadRequestException;
import com.onlineshop.exception.ResourceNotFoundException;
import com.onlineshop.repository.UserRepository;
import com.onlineshop.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@PreAuthorize("hasRole('ADMIN')")
public class UserController {

    private final UserRepository userRepository;
    private final AuthService authService;

    public UserController(UserRepository userRepository, AuthService authService) {
        this.userRepository = userRepository;
        this.authService = authService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<UserDto>>> getAllUsers() {
        List<UserDto> users = userRepository.findAll()
                .stream()
                .map(authService::toUserDto)
                .toList();
        return ResponseEntity.ok(ApiResponse.ok(users));
    }

    @PatchMapping("/{id}/role")
    public ResponseEntity<ApiResponse<UserDto>> updateUserRole(
            @PathVariable Long id,
            @RequestBody Map<String, String> payload) {
        String newRole = payload.get("role");
        if (!"ROLE_ADMIN".equals(newRole) && !"ROLE_USER".equals(newRole)) {
            throw new BadRequestException("Vai trò không hợp lệ (chỉ chấp nhận ROLE_USER hoặc ROLE_ADMIN)");
        }

        User target = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng ID: " + id));

        User current = authService.getCurrentUserOrNull();
        if (current != null && current.getId().equals(target.getId()) && !"ROLE_ADMIN".equals(newRole)) {
            throw new BadRequestException("Không thể tự hạ quyền tài khoản Quản trị viên đang đăng nhập");
        }

        target.setRole(newRole);
        User saved = userRepository.save(target);
        return ResponseEntity.ok(ApiResponse.ok("Cập nhật phân quyền thành công!", authService.toUserDto(saved)));
    }
}
