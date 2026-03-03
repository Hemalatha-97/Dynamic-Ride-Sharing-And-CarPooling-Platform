package com.rideshare.app.controller;

import com.rideshare.app.dto.request.LoginRequest;
import com.rideshare.app.dto.request.PasswordChangeRequest;
import com.rideshare.app.dto.request.RegistrationRequest;
import com.rideshare.app.dto.response.ApiResponse;
import com.rideshare.app.dto.response.JwtResponse;
import com.rideshare.app.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register/user")
    public ResponseEntity<ApiResponse> registerPassenger(@Valid @RequestBody RegistrationRequest request) {
        // Enforce role to USER for this endpoint to avoid spoofing
        request.setRole("USER");
        authService.registerPassenger(request);
        return ResponseEntity
                .ok(new ApiResponse(true, "Passenger registered successfully. Please wait for admin approval."));
    }

    @PostMapping("/register/driver")
    public ResponseEntity<ApiResponse> registerDriver(@Valid @RequestBody RegistrationRequest request) {
        // Enforce role to DRIVER for this endpoint
        request.setRole("DRIVER");
        authService.registerDriver(request);
        return ResponseEntity
                .ok(new ApiResponse(true, "Driver registered successfully. Please wait for admin approval."));
    }

    @PostMapping("/login")
    public ResponseEntity<JwtResponse> authenticateUser(@RequestBody LoginRequest loginRequest) {
        return ResponseEntity.ok(authService.login(loginRequest));
    }

    @DeleteMapping("/cleanup")
    public ResponseEntity<ApiResponse> cleanupAccount(@RequestParam(name = "email") String email) {
        authService.cleanupAccount(email);
        return ResponseEntity.ok(new ApiResponse(true, "Account cleaned up for: " + email));
    }

    @PostMapping("/change-password")
    public ResponseEntity<ApiResponse> changePassword(@RequestBody PasswordChangeRequest request) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String currentPrincipalName = authentication.getName(); // email

        authService.changePassword(currentPrincipalName, request);
        return ResponseEntity.ok(new ApiResponse(true, "Password changed successfully."));
    }

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse> getProfile() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();

        JwtResponse profile = authService.getProfile(email);
        return ResponseEntity.ok(new ApiResponse(true, "Profile fetched successfully", profile));
    }
}
