package com.rideshare.app.controller;

import com.rideshare.app.dto.response.ApiResponse;
import com.rideshare.app.dto.request.RideRequest;
import com.rideshare.app.dto.response.RideResponse;
import com.rideshare.app.service.RideService;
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
    public ResponseEntity<ApiResponse> getDriverRides(
            @AuthenticationPrincipal UserDetails userDetails) {
        List<RideResponse> rides = rideService.getUpcomingDriverRides(userDetails.getUsername());
        return ResponseEntity.ok(new ApiResponse(true, "Driver rides fetched", rides));
    }

    @GetMapping("/upcoming")
    public ResponseEntity<ApiResponse> getUpcomingRides(
            @AuthenticationPrincipal UserDetails userDetails) {
        List<RideResponse> rides = rideService.getUpcomingDriverRides(userDetails.getUsername());
        return ResponseEntity.ok(new ApiResponse(true, "Upcoming rides fetched", rides));
    }

    @GetMapping("/completed")
    public ResponseEntity<ApiResponse> getCompletedRides(
            @AuthenticationPrincipal UserDetails userDetails) {
        List<RideResponse> rides = rideService.getCompletedDriverRides(userDetails.getUsername());
        return ResponseEntity.ok(new ApiResponse(true, "Completed rides fetched", rides));
    }

    @GetMapping("/driver/completed")
    public ResponseEntity<ApiResponse> getCompletedDriverRides(
            @AuthenticationPrincipal UserDetails userDetails) {
        List<RideResponse> rides = rideService.getCompletedDriverRides(userDetails.getUsername());
        return ResponseEntity.ok(new ApiResponse(true, "Completed driver rides fetched", rides));
    }

    @GetMapping("/debug-search")
    public ResponseEntity<String> debugSearch(
            @RequestParam(name = "source", required = false) String source,
            @RequestParam(name = "destination", required = false) String destination) {
        System.out.println("DEBUG_DEBUG_ENDPOINT: source=[" + source + "], dest=[" + destination + "]");
        return ResponseEntity.ok("Received: source=" + source + ", destination=" + destination);
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse> searchRides(
            @RequestParam(name = "source", required = false) String source,
            @RequestParam(name = "destination", required = false) String destination) {
        try {
            System.out.println(
                    "DEBUG_CONTROLLER: search endpoint hit with source=[" + source + "], dest=[" + destination + "]");
            List<RideResponse> rides = rideService.searchRides(source, destination);
            return ResponseEntity.ok(new ApiResponse(true, "Rides searched successfully", rides));
        } catch (Exception e) {
            System.err.println("ERROR_CONTROLLER: Search failed: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body(new ApiResponse(false, "Search failed: " + e.getMessage(), null));
        }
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
            @RequestBody com.rideshare.app.dto.request.BookingRequest request) {
        rideService.bookRide(userDetails.getUsername(), rideId, request);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/bookings/history")
    public ResponseEntity<ApiResponse> getBookingHistory(
            @AuthenticationPrincipal UserDetails userDetails) {
        List<com.rideshare.app.dto.response.BookingResponse> history = rideService
                .getUserBookingHistory(userDetails.getUsername());
        return ResponseEntity.ok(new ApiResponse(true, "Booking history fetched", history));
    }

    @GetMapping("/bookings/driver")
    public ResponseEntity<ApiResponse> getDriverBookings(
            @AuthenticationPrincipal UserDetails userDetails) {
        System.out.println("DEBUG_CONTROLLER: getDriverBookings hit by user: [" + userDetails.getUsername() + "]");
        List<com.rideshare.app.dto.response.BookingResponse> bookings = rideService
                .getDriverBookings(userDetails.getUsername());
        System.out.println("DEBUG_CONTROLLER: Returning [" + (bookings != null ? bookings.size() : 0) + "] bookings");
        return ResponseEntity.ok(new ApiResponse(true, "Driver bookings fetched", bookings));
    }

    @PatchMapping("/bookings/{bookingId}/approve")
    public ResponseEntity<ApiResponse> approveBooking(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable(name = "bookingId") Long bookingId) {
        rideService.updateBookingStatus(userDetails.getUsername(), bookingId,
                com.rideshare.app.model.BookingStatus.APPROVED);
        return ResponseEntity.ok(new ApiResponse(true, "Booking approved", null));
    }

    @PatchMapping("/bookings/{bookingId}/reject")
    public ResponseEntity<ApiResponse> rejectBooking(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable(name = "bookingId") Long bookingId) {
        rideService.updateBookingStatus(userDetails.getUsername(), bookingId,
                com.rideshare.app.model.BookingStatus.REJECTED);
        return ResponseEntity.ok(new ApiResponse(true, "Booking rejected", null));
    }


    @DeleteMapping("/bookings/{bookingId}/cancel")
    public ResponseEntity<ApiResponse> cancelBooking(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable(name = "bookingId") Long bookingId) {
        rideService.cancelBooking(userDetails.getUsername(), bookingId);
        return ResponseEntity.ok(new ApiResponse(true, "Booking cancelled successfully", null));
    }

    @DeleteMapping("/{rideId}/cancel")
    public ResponseEntity<ApiResponse> cancelRide(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable(name = "rideId") Long rideId) {
        rideService.cancelRide(userDetails.getUsername(), rideId);
        return ResponseEntity.ok(new ApiResponse(true, "Ride cancelled successfully", null));
    }
}
