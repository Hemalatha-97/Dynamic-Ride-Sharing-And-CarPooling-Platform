package com.rideshare.app.controller;

import com.rideshare.app.dto.response.ApiResponse;
import com.rideshare.app.dto.response.VehicleResponse;
import com.rideshare.app.service.VehicleService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/vehicles")
@RequiredArgsConstructor
public class VehicleController {

    private final VehicleService vehicleService;

    @PostMapping
    public ResponseEntity<ApiResponse> addVehicle(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(name = "type") String type,
            @RequestParam(name = "model") String model,
            @RequestParam(name = "number") String number) {
        VehicleResponse response = vehicleService.addVehicle(userDetails.getUsername(), type, model, number);
        return ResponseEntity.ok(new ApiResponse(true, "Vehicle added successfully", response));
    }

    @PostMapping("/{id}/documents")
    public ResponseEntity<ApiResponse> uploadDocuments(
            @PathVariable(name = "id") Long id,
            @RequestParam(name = "rc", required = false) MultipartFile rc,
            @RequestParam(name = "insurance", required = false) MultipartFile insurance,
            @RequestParam(name = "license", required = false) MultipartFile license) {
        vehicleService.uploadVehicleDocuments(id, rc, insurance, license);
        return ResponseEntity.ok(new ApiResponse(true, "Documents uploaded successfully"));
    }

    @GetMapping
    public ResponseEntity<ApiResponse> getMyVehicles(@AuthenticationPrincipal UserDetails userDetails) {
        List<VehicleResponse> vehicles = vehicleService.getDriverVehicles(userDetails.getUsername());
        return ResponseEntity.ok(new ApiResponse(true, "Vehicles fetched successfully", vehicles));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse> deleteVehicle(@PathVariable(name = "id") Long id) {
        vehicleService.deleteVehicle(id);
        return ResponseEntity.ok(new ApiResponse(true, "Vehicle deleted successfully"));
    }
}
