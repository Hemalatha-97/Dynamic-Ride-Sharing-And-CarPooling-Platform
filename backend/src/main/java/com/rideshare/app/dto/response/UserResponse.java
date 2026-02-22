package com.rideshare.app.dto.response;

import lombok.Data;
import lombok.Builder;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserResponse {
    private Long id;
    private String fullName;
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String address;
    private String houseNumber;
    private String street;
    private String city;
    private String state;
    private String country;
    private String pincode;
    private String status;
    private String role; // "PASSENGER" or "DRIVER"
}
