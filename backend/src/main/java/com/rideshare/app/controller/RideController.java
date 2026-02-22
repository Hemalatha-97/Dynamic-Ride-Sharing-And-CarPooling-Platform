package com.rideshare.app.controller;

import com.rideshare.app.dto.request.RideRequest;
import com.rideshare.app.dto.response.RideResponse;
import com.rideshare.app.service.RideService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rides")
public class RideController {

    public RideController(RideService rideService, com.rideshare.app.service.DistanceService distanceService) {
        this.rideService = rideService;
        this.distanceService = distanceService;
        System.out.println("DEBUG_CONFIG: RideController initialized at " + new java.util.Date());
    }

    private final RideService rideService;
    private final com.rideshare.app.service.DistanceService distanceService;

    @PostMapping
    public ResponseEntity<RideResponse> createRide(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody RideRequest request) {
        return ResponseEntity.ok(rideService.createRide(userDetails.getUsername(), request));
    }

    @GetMapping("/driver")
    public ResponseEntity<List<RideResponse>> getDriverRides(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(rideService.getDriverRides(userDetails.getUsername()));
    }

    @GetMapping("/debug-search")
    public ResponseEntity<String> debugSearch(
            @RequestParam(name = "source", required = false) String source,
            @RequestParam(name = "destination", required = false) String destination) {
        System.out.println("DEBUG_DEBUG_ENDPOINT: source=[" + source + "], dest=[" + destination + "]");
        return ResponseEntity.ok("Received: source=" + source + ", destination=" + destination);
    }

    @GetMapping("/search")
    public ResponseEntity<List<RideResponse>> searchRides(
            @RequestParam(name = "source", required = false) String source,
            @RequestParam(name = "destination", required = false) String destination) {
        System.out.println(
                "DEBUG_CONTROLLER: search endpoint hit with source=[" + source + "], dest=[" + destination + "]");
        return ResponseEntity.ok(rideService.searchRides(source, destination));
    }

    @GetMapping("/calculate-fare")
    public ResponseEntity<RideResponse> calculateFare(
            @RequestParam(name = "sourceLat") Double sourceLat,
            @RequestParam(name = "sourceLng") Double sourceLng,
            @RequestParam(name = "destLat") Double destLat,
            @RequestParam(name = "destLng") Double destLng) {

        double dist = distanceService.calculateDistance(sourceLat, sourceLng, destLat, destLng);
        double price = distanceService.calculateFare(dist);
        double pricePerKm = distanceService.getBasePricePerKm();

        RideResponse response = RideResponse.builder()
                .distanceKm(Math.round(dist * 100.0) / 100.0)
                .pricePerKm(pricePerKm)
                .price(price)
                .build();

        return ResponseEntity.ok(response);
    }

    @PostMapping("/{rideId}/book")
    public ResponseEntity<Void> bookRide(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable(name = "rideId") Long rideId,
            @RequestParam(name = "seats") Integer seats) {
        rideService.bookRide(userDetails.getUsername(), rideId, seats);
        return ResponseEntity.ok().build();
    }
}
