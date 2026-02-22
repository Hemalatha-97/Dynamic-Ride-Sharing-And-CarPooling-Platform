package com.rideshare.app.dto.request;

import lombok.Data;

@Data
public class DriverUpdateRequest {
    private String firstName;
    private String lastName;
    private String phone;
    private String licenseNumber;
    private String vehicleDetails;

    // Address fields
    private String address;
    private String city;
    private String state;
    private String country;
    private String pincode;
    private String houseNumber;

    // Personal fields
    private String dob;
    private String gender;
}
