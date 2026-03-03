package com.rideshare.app.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class DriverResponse {
    private Long id;
    private String fullName;
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String licenseNumber;
    private String vehicleDetails;
    private String status;

    // Address & Personal
    private String address;
    private String city;
    private String state;
    private String country;
    private String pincode;
    private String houseNumber;
    private String dob;
    private String gender;

    private java.util.Map<String, String> documents;
    private java.util.List<VehicleResponse> vehicles;
    private Double totalEarnings;
}
