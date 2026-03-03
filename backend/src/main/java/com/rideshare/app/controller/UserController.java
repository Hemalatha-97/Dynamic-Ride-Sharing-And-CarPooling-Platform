package com.rideshare.app.controller;

import com.rideshare.app.dto.response.ApiResponse;
import com.rideshare.app.dto.response.UserResponse;
import com.rideshare.app.repository.UserRepository;
import com.rideshare.app.model.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
@PreAuthorize("hasRole('USER')")
public class UserController {

    private final UserRepository userRepository;

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse> getUserProfile() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();

        return userRepository.findByLoginCredential_Email(email)
                .map(user -> {
                    UserResponse response = UserResponse.builder()
                            .id(user.getId())
                            .firstName(user.getFirstName())
                            .lastName(user.getLastName())
                            .fullName(user.getFirstName() + " " + user.getLastName())
                            .email(user.getLoginCredential().getEmail())
                            .phone(user.getPhone())
                            .address(user.getAddress())
                            .city(user.getCity())
                            .state(user.getState())
                            .country(user.getCountry())
                            .pincode(user.getPincode())
                            .status(user.getStatus().name())
                            .role("PASSENGER")
                            .build();
                    return ResponseEntity.ok(new ApiResponse(true, "Profile fetched successfully", response));
                })
                .orElseGet(() -> ResponseEntity.badRequest().body(new ApiResponse(false, "User not found")));
    }

    @org.springframework.web.bind.annotation.PutMapping("/profile")
    public ResponseEntity<ApiResponse> updateUserProfile(
            @org.springframework.web.bind.annotation.RequestBody com.rideshare.app.dto.request.UserUpdateRequest request) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();

        return userRepository.findByLoginCredential_Email(email)
                .map(user -> {
                    if (request.getFirstName() != null)
                        user.setFirstName(request.getFirstName());
                    if (request.getLastName() != null)
                        user.setLastName(request.getLastName());
                    if (request.getPhone() != null)
                        user.setPhone(request.getPhone());

                    if (request.getAddress() != null)
                        user.setAddress(request.getAddress());
                    if (request.getCity() != null)
                        user.setCity(request.getCity());
                    if (request.getState() != null)
                        user.setState(request.getState());
                    if (request.getCountry() != null)
                        user.setCountry(request.getCountry());
                    if (request.getPincode() != null)
                        user.setPincode(request.getPincode());

                    if (request.getDob() != null)
                        user.setDob(request.getDob());
                    if (request.getGender() != null)
                        user.setGender(request.getGender());

                    userRepository.save(user);
                    return ResponseEntity.ok(new ApiResponse(true, "Profile updated successfully"));
                })
                .orElseGet(() -> ResponseEntity.badRequest().body(new ApiResponse(false, "User not found")));
    }
}
