package com.rideshare.app.controller;

import com.rideshare.app.dto.response.ApiResponse;
import com.rideshare.app.dto.response.DriverResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.MediaType;

@RestController
@RequestMapping("/api/driver")
@RequiredArgsConstructor
@PreAuthorize("hasRole('DRIVER')")
public class DriverController {

    private final com.rideshare.app.service.DriverService driverService;

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse> getDriverProfile() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String email = authentication.getName();
            DriverResponse response = driverService.getDriverProfile(email);
            return ResponseEntity.ok(new ApiResponse(true, "Profile fetched successfully", response));
        } catch (Exception e) {
            return ResponseEntity.status(404).body(new ApiResponse(false, e.getMessage()));
        }
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse> updateDriverProfile(
            @RequestBody com.rideshare.app.dto.request.DriverUpdateRequest request) {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String email = authentication.getName();
            driverService.updateDriverProfile(email, request);
            return ResponseEntity.ok(new ApiResponse(true, "Profile updated successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(400)
                    .body(new ApiResponse(false, "Failed to update profile: " + e.getMessage()));
        }
    }

    @PostMapping(value = "/documents", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse> uploadDocuments(
            @RequestPart(value = "license", required = false) MultipartFile license,
            @RequestPart(value = "vehiclePhoto", required = false) MultipartFile vehiclePhoto) {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String email = authentication.getName();

            if (license == null && vehiclePhoto == null) {
                return ResponseEntity.badRequest().body(new ApiResponse(false, "No documents provided"));
            }

            driverService.uploadDocuments(email, license, vehiclePhoto);
            return ResponseEntity.ok(new ApiResponse(true, "Documents uploaded successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(400)
                    .body(new ApiResponse(false, "Failed to upload documents: " + e.getMessage()));
        }
    }
}
