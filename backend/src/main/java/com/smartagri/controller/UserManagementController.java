package com.smartagri.controller;

import com.smartagri.dto.response.ApiResponse;
import com.smartagri.dto.response.UserSummaryResponse;
import com.smartagri.entity.User;
import com.smartagri.enums.UserRole;
import com.smartagri.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1")
public class UserManagementController {

    private final UserRepository userRepository;

    public UserManagementController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    private UserSummaryResponse toSummary(User u) {
        UserSummaryResponse r = new UserSummaryResponse();
        r.setId(u.getId());
        r.setFullName(u.getFullName());
        r.setEmail(u.getEmail());
        r.setPhone(u.getPhone());
        r.setRole(u.getRole());
        r.setActive(u.isActive());
        r.setCreatedAt(u.getCreatedAt());
        return r;
    }

    @GetMapping("/users/workers")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<UserSummaryResponse>>> getWorkers() {
        List<UserSummaryResponse> workers = userRepository.findByRole(UserRole.FARM_WORKER)
                .stream()
                .filter(User::isActive)
                .map(this::toSummary)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.ok("Farm workers retrieved", workers));
    }

    @GetMapping("/admin/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<UserSummaryResponse>>> getAllUsers() {
        List<UserSummaryResponse> users = userRepository.findAll()
                .stream()
                .map(this::toSummary)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.ok("All users retrieved", users));
    }

    @PatchMapping("/admin/users/{id}/toggle-status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<UserSummaryResponse>> toggleUserStatus(@PathVariable Long id, Authentication auth) {
        User target = userRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("User not found"));
        if (target.getEmail().equals(auth.getName())) {
            throw new IllegalArgumentException("You cannot deactivate your own admin account.");
        }
        target.setActive(!target.isActive());
        return ResponseEntity.ok(ApiResponse.ok("User status updated", toSummary(userRepository.save(target))));
    }

    @DeleteMapping("/admin/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteUser(@PathVariable Long id, Authentication auth) {
        User target = userRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("User not found"));
        if (target.getEmail().equals(auth.getName())) {
            throw new IllegalArgumentException("You cannot delete your own admin account.");
        }
        userRepository.delete(target);
        return ResponseEntity.ok(ApiResponse.ok("User deleted", null));
    }
}
