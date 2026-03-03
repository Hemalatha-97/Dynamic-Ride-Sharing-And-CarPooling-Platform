package com.rideshare.app.service;

import com.rideshare.app.dto.request.DriverUpdateRequest;
import com.rideshare.app.dto.response.DriverResponse;
import com.rideshare.app.dto.response.VehicleResponse;
import com.rideshare.app.model.Driver;
import com.rideshare.app.model.DriverDocument;
import com.rideshare.app.model.LoginCredential;
import com.rideshare.app.repository.DriverRepository;
import com.rideshare.app.repository.LoginCredentialRepository;
import java.util.ArrayList;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class DriverService {

    private final DriverRepository driverRepository;
    private final LoginCredentialRepository loginCredentialRepository;
    private final FileStorageService fileStorageService;
    private final RideService rideService;

    @Transactional(readOnly = true)
    public DriverResponse getDriverProfile(String email) {
        LoginCredential credential = loginCredentialRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User account not found."));

        Driver driver = driverRepository.findByLoginCredential(credential)
                .orElseThrow(() -> new RuntimeException("Driver profile data missing."));

        return mapToDriverResponse(driver);
    }

    @Transactional
    public void updateDriverProfile(String email, DriverUpdateRequest request) {
        LoginCredential credential = loginCredentialRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User account not found."));

        Driver driver = driverRepository.findByLoginCredential(credential)
                .orElseThrow(() -> new RuntimeException("Driver profile not found"));

        if (request.getFirstName() != null)
            driver.setFirstName(request.getFirstName());
        if (request.getLastName() != null)
            driver.setLastName(request.getLastName());
        if (request.getPhone() != null)
            driver.setPhone(request.getPhone());
        if (request.getLicenseNumber() != null)
            driver.setLicenseNumber(request.getLicenseNumber());
        if (request.getVehicleDetails() != null)
            driver.setVehicleDetails(request.getVehicleDetails());
        if (request.getAddress() != null)
            driver.setAddress(request.getAddress());
        if (request.getCity() != null)
            driver.setCity(request.getCity());
        if (request.getState() != null)
            driver.setState(request.getState());
        if (request.getCountry() != null)
            driver.setCountry(request.getCountry());
        if (request.getPincode() != null)
            driver.setPincode(request.getPincode());
        if (request.getHouseNumber() != null)
            driver.setHouseNumber(request.getHouseNumber());
        if (request.getDob() != null)
            driver.setDob(request.getDob());
        if (request.getGender() != null)
            driver.setGender(request.getGender());

        driverRepository.save(driver);
    }

    @Transactional
    public void uploadDocuments(String email, MultipartFile licenseFile, MultipartFile vehiclePhotoFile) {
        LoginCredential credential = loginCredentialRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User account not found."));

        Driver driver = driverRepository.findByLoginCredential(credential)
                .orElseThrow(() -> new RuntimeException("Driver profile not found"));

        if (driver.getDocuments() == null) {
            driver.setDocuments(new ArrayList<>());
        }

        if (licenseFile != null && !licenseFile.isEmpty()) {
            String path = fileStorageService.storeFile(licenseFile, driver.getId(), "LICENSE");
            updateOrAddDocument(driver, "LICENSE", path);
        }

        if (vehiclePhotoFile != null && !vehiclePhotoFile.isEmpty()) {
            String path = fileStorageService.storeFile(vehiclePhotoFile, driver.getId(), "VEHICLE");
            updateOrAddDocument(driver, "VEHICLE", path);
        }

        driverRepository.save(driver);
    }

    private void updateOrAddDocument(Driver driver, String docType, String filePath) {
        Optional<DriverDocument> existingDoc = driver.getDocuments().stream()
                .filter(d -> d.getDocType().equals(docType))
                .findFirst();

        if (existingDoc.isPresent()) {
            existingDoc.get().setFilePath(filePath);
        } else {
            DriverDocument newDoc = new DriverDocument();
            newDoc.setDriver(driver);
            newDoc.setDocType(docType);
            newDoc.setFilePath(filePath);
            driver.getDocuments().add(newDoc);
        }
    }

    private DriverResponse mapToDriverResponse(Driver driver) {
        return DriverResponse.builder()
                .id(driver.getId())
                .fullName(driver.getFirstName() + " " + driver.getLastName())
                .firstName(driver.getFirstName())
                .lastName(driver.getLastName())
                .email(driver.getLoginCredential().getEmail())
                .phone(driver.getPhone())
                .licenseNumber(driver.getLicenseNumber())
                .vehicleDetails(driver.getVehicleDetails())
                .status(driver.getStatus().name())
                .address(driver.getAddress())
                .city(driver.getCity())
                .state(driver.getState())
                .country(driver.getCountry())
                .pincode(driver.getPincode())
                .houseNumber(driver.getHouseNumber())
                .dob(driver.getDob())
                .gender(driver.getGender())
                .documents(driver.getDocuments() != null ? driver.getDocuments().stream().collect(
                        java.util.stream.Collectors.toMap(
                                com.rideshare.app.model.DriverDocument::getDocType,
                                com.rideshare.app.model.DriverDocument::getFilePath))
                        : new java.util.HashMap<>())
                .vehicles(driver.getVehicles() != null ? driver.getVehicles().stream()
                        .map(v -> VehicleResponse.builder()
                                .id(v.getId())
                                .vehicleType(v.getVehicleType())
                                .vehicleModel(v.getVehicleModel())
                                .vehicleNumber(v.getVehicleNumber())
                                .documents(v.getDocuments() != null ? v.getDocuments().stream().collect(
                                        java.util.stream.Collectors.toMap(
                                                com.rideshare.app.model.VehicleDocument::getDocType,
                                                com.rideshare.app.model.VehicleDocument::getFilePath))
                                        : new java.util.HashMap<>())
                                .build())
                        .collect(java.util.stream.Collectors.toList()) : new java.util.ArrayList<>())
                .totalEarnings(rideService.calculateDriverEarnings(driver))
                .build();
    }
}
