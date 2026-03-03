package com.rideshare.app.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.util.List;

@Entity
@Table(name = "driver_profiles")
@Data
@NoArgsConstructor
public class Driver {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "credential_id", referencedColumnName = "id")
    @ToString.Exclude
    private LoginCredential loginCredential;

    @Column(name = "first_name")
    private String firstName;

    @Column(name = "last_name")
    private String lastName;

    @Column(name = "phone")
    private String phone;

    // Address Details
    @Column(name = "house_number")
    private String houseNumber;

    private String address;
    private String city;
    private String state; // Added State
    private String country; // Added Country
    private String pincode;

    private String contactNumber; // Added Contact Number
    private String dob; // Added DOB
    private String gender; // Added Gender

    @OneToOne(cascade = CascadeType.ALL)
    @JoinColumn(name = "education_id", referencedColumnName = "id")
    private EducationDetails education;

    @Column(name = "license_number")
    private String licenseNumber;

    @Column(name = "vehicle_details")
    private String vehicleDetails;

    @OneToMany(mappedBy = "driver", cascade = CascadeType.ALL, orphanRemoval = true)
    @ToString.Exclude
    private List<Vehicle> vehicles;

    @Enumerated(EnumType.STRING)
    private ApprovalStatus status = ApprovalStatus.PENDING;

    @OneToMany(mappedBy = "driver", cascade = CascadeType.ALL, orphanRemoval = true)
    @ToString.Exclude
    private List<DriverDocument> documents;

    public String getFullName() {
        return (firstName != null ? firstName : "") + " " + (lastName != null ? lastName : "");
    }
}
