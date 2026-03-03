package com.rideshare.app.service;

import com.rideshare.app.dto.response.VehicleResponse;
import com.rideshare.app.model.Driver;
import com.rideshare.app.model.LoginCredential;
import com.rideshare.app.model.Vehicle;
import com.rideshare.app.model.VehicleDocument;
import com.rideshare.app.repository.DriverRepository;
import com.rideshare.app.repository.LoginCredentialRepository;
import com.rideshare.app.repository.RideRepository;
import com.rideshare.app.repository.VehicleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class VehicleService {

    private final VehicleRepository vehicleRepository;
    private final DriverRepository driverRepository;
    private final LoginCredentialRepository loginCredentialRepository;
    private final RideRepository rideRepository;
    private final FileStorageService fileStorageService;

    @Transactional
    public VehicleResponse addVehicle(String email, String type, String model, String number) {
        LoginCredential cred = loginCredentialRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Driver not found"));
        Driver driver = driverRepository.findByLoginCredential(cred)
                .orElseThrow(() -> new RuntimeException("Driver profile not found"));

        Vehicle vehicle = new Vehicle();
        vehicle.setDriver(driver);
        vehicle.setVehicleType(type);
        vehicle.setVehicleModel(model);
        vehicle.setVehicleNumber(number);
        vehicle.setDocuments(new ArrayList<>());

        vehicle = vehicleRepository.save(vehicle);
        return mapToResponse(vehicle);
    }

    @Transactional
    public void uploadVehicleDocuments(Long vehicleId, MultipartFile rc, MultipartFile insurance,
            MultipartFile license) {
        Vehicle vehicle = vehicleRepository.findById(vehicleId)
                .orElseThrow(() -> new RuntimeException("Vehicle not found"));

        if (rc != null && !rc.isEmpty()) {
            String path = fileStorageService.storeFile(rc, vehicle.getDriver().getId(), "VEHICLE_" + vehicleId + "_RC");
            addOrUpdateDoc(vehicle, "RC", path);
        }
        if (insurance != null && !insurance.isEmpty()) {
            String path = fileStorageService.storeFile(insurance, vehicle.getDriver().getId(),
                    "VEHICLE_" + vehicleId + "_INSURANCE");
            addOrUpdateDoc(vehicle, "INSURANCE", path);
        }
        if (license != null && !license.isEmpty()) {
            String path = fileStorageService.storeFile(license, vehicle.getDriver().getId(),
                    "VEHICLE_" + vehicleId + "_LICENSE");
            addOrUpdateDoc(vehicle, "LICENSE", path);
        }

        vehicleRepository.save(vehicle);
    }

    private void addOrUpdateDoc(Vehicle vehicle, String type, String path) {
        vehicle.getDocuments().stream()
                .filter(d -> d.getDocType().equals(type))
                .findFirst()
                .ifPresentOrElse(
                        d -> d.setFilePath(path),
                        () -> {
                            VehicleDocument doc = new VehicleDocument();
                            doc.setVehicle(vehicle);
                            doc.setDocType(type);
                            doc.setFilePath(path);
                            vehicle.getDocuments().add(doc);
                        });
    }

    public List<VehicleResponse> getDriverVehicles(String email) {
        LoginCredential cred = loginCredentialRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Driver not found"));
        Driver driver = driverRepository.findByLoginCredential(cred)
                .orElseThrow(() -> new RuntimeException("Driver profile not found"));

        return vehicleRepository.findByDriver(driver).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteVehicle(Long id) {
        // Find rides associated with this vehicle and unlink them
        rideRepository.findByVehicleId(id).forEach(ride -> {
            ride.setVehicle(null);
            rideRepository.save(ride);
        });
        
        vehicleRepository.deleteById(id);
    }

    private VehicleResponse mapToResponse(Vehicle v) {
        return VehicleResponse.builder()
                .id(v.getId())
                .vehicleType(v.getVehicleType())
                .vehicleModel(v.getVehicleModel())
                .vehicleNumber(v.getVehicleNumber())
                .documents(v.getDocuments() != null ? v.getDocuments().stream().collect(
                        Collectors.toMap(VehicleDocument::getDocType, VehicleDocument::getFilePath))
                        : new java.util.HashMap<>())
                .build();
    }
}
