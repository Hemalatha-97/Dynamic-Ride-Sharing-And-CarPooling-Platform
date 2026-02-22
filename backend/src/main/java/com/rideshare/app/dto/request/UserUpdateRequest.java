package com.rideshare.app.dto.request;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserUpdateRequest {
    private String firstName;
    private String lastName;
    private String phone;
    private String status;
    private String password;

    // Profile Update Fields
    private String address;
    private String city;
    private String state;
    private String country;
    private String pincode;

    // Personal fields
    private String dob;
    private String gender;
}
