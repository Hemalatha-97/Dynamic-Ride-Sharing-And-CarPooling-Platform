package com.rideshare.app.controller;

import com.rideshare.app.dto.request.ApprovalActionRequest;
import com.rideshare.app.dto.response.ApiResponse;
import com.rideshare.app.dto.response.PendingApprovalResponse;
import com.rideshare.app.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/users")
    public ResponseEntity<List<com.rideshare.app.dto.response.UserResponse>> getUsers() {
        return ResponseEntity.ok(adminService.getUsers());
    }

    @PostMapping("/reset-data")
    public ResponseEntity<com.rideshare.app.dto.response.ApiResponse> resetData() {
        try {
            adminService.resetData();
            return ResponseEntity.ok(new com.rideshare.app.dto.response.ApiResponse(true,
                    "All application data (Users, Drivers) has been reset. Admin account preserved."));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest()
                    .body(new com.rideshare.app.dto.response.ApiResponse(false, "Reset failed: " + e.getMessage()));
        }
    }

    @GetMapping("/approvals/pending")
    public ResponseEntity<List<PendingApprovalResponse>> getPendingApprovals() {
        return ResponseEntity.ok(adminService.getPendingApprovals());
    }

    @PostMapping("/approve/{requestId}")
    public ResponseEntity<ApiResponse> processApproval(@PathVariable(name = "requestId") Long requestId,
            @RequestBody ApprovalActionRequest request) {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String adminEmail = authentication.getName();

            adminService.processApproval(requestId, request, adminEmail);
            return ResponseEntity.ok(new ApiResponse(true, "Request processed successfully."));
        } catch (Exception e) {
            e.printStackTrace(); // Print full error to console
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Failed to process request: " + e.getMessage()));
        }
    }

    @GetMapping("/debug/db-dump")
    public ResponseEntity<String> dumpDatabaseRecords() {
        adminService.logDatabaseRecords();
        return ResponseEntity.ok("Database records dumped to console.");
    }

    @GetMapping("/debug/check-orphans")
    public ResponseEntity<String> checkOrphanRecords() {
        adminService.logOrphanRecords();
        return ResponseEntity.ok("Orphan records check logged to console.");
    }

    @PostMapping("/debug/cleanup-orphans")
    public ResponseEntity<String> cleanupOrphans() {
        String result = adminService.cleanupOrphanRecords();
        return ResponseEntity.ok(result);
    }

    @PostMapping("/debug/reset-all-passwords")
    public ResponseEntity<String> resetAllPasswords(@RequestParam(name = "password") String password) {
        return ResponseEntity.ok(adminService.resetAllUserPasswords(password));
    }

    @GetMapping("/stats")
    public ResponseEntity<com.rideshare.app.dto.response.DashboardStatsResponse> getDashboardStats() {
        return ResponseEntity.ok(adminService.getDashboardStats());
    }

    // Temporary endpoint to reset admin password
    @PostMapping("/reset-password")
    @PreAuthorize("permitAll()") // Allow without login for recovery
    public ResponseEntity<ApiResponse> resetAdminPassword() {
        try {
            adminService.resetAdminPassword();
            return ResponseEntity.ok(new ApiResponse(true, "Admin password reset to 'admin123'."));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, "Failed: " + e.getMessage()));
        }
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<ApiResponse> updateUser(@PathVariable(name = "id") Long id,
            @RequestParam(name = "role") String role,
            @RequestBody com.rideshare.app.dto.request.UserUpdateRequest request) {
        try {
            adminService.updateUser(id, role, request);
            return ResponseEntity.ok(new ApiResponse(true, "User updated successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, "Update failed: " + e.getMessage()));
        }
    }

    @GetMapping("/activity")
    public ResponseEntity<List<com.rideshare.app.dto.response.ActivityResponse>> getRecentActivity() {
        return ResponseEntity.ok(adminService.getRecentActivity());
    }

    private final com.rideshare.app.service.DriverCleanupService driverCleanupService;

    @PostMapping("/fix-driver-roles")
    public ResponseEntity<ApiResponse> fixDriverRoles() {
        try {
            String result = driverCleanupService.fixDriverRoles();
            return ResponseEntity.ok(new ApiResponse(true, result));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, "Failed: " + e.getMessage()));
        }
    }
}
