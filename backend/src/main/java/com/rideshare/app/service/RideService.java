package com.rideshare.app.service;

import com.rideshare.app.dto.request.RideRequest;
import com.rideshare.app.dto.response.RideResponse;
import com.rideshare.app.model.Driver;
import com.rideshare.app.model.LoginCredential;
import com.rideshare.app.model.Ride;
import com.rideshare.app.model.RideStatus;
import com.rideshare.app.repository.DriverRepository;
import com.rideshare.app.repository.LoginCredentialRepository;
import com.rideshare.app.repository.RideRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RideService {

        private final RideRepository rideRepository;
        private final DriverRepository driverRepository;
        private final LoginCredentialRepository loginCredentialRepository;
        private final DistanceService distanceService;
        private final com.rideshare.app.repository.UserRepository userRepository;
        private final com.rideshare.app.repository.BookingRepository bookingRepository;

        @Transactional
        public RideResponse createRide(String email, RideRequest request) {
                LoginCredential cred = loginCredentialRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("User not found"));

                Driver driver = driverRepository.findByLoginCredential(cred)
                                .orElseThrow(() -> new RuntimeException("Driver profile not found"));

                Ride ride = new Ride();
                ride.setDriver(driver);
                ride.setSource(request.getSource());
                ride.setSourceCity(request.getSourceCity());
                ride.setSourceLat(request.getSourceLat());
                ride.setSourceLng(request.getSourceLng());
                ride.setDestination(request.getDestination());
                ride.setDestinationCity(request.getDestinationCity());
                ride.setDestLat(request.getDestLat());
                ride.setDestLng(request.getDestLng());
                ride.setDepartureTime(request.getDepartureTime());
                ride.setAvailableSeats(request.getSeats());
                ride.setPickupLocations(request.getPickupLocations());
                ride.setDropLocations(request.getDropLocations());
                ride.setStatus(RideStatus.CREATED);

                // Calculate distance and price on backend to ensure validity
                if (ride.getSourceLat() != null && ride.getSourceLng() != null &&
                                ride.getDestLat() != null && ride.getDestLng() != null) {
                        double dist = distanceService.calculateDistance(
                                        ride.getSourceLat(), ride.getSourceLng(),
                                        ride.getDestLat(), ride.getDestLng());
                        ride.setDistanceKm(Math.round(dist * 100.0) / 100.0);
                        ride.setPrice(distanceService.calculateFare(dist));
                } else {
                        // Fallback if coordinates are missing (should not happen with properly
                        // validated frontend)
                        // Or if user provided explicit price (optional logic, but we enforce
                        // distance-based now)
                        if (request.getPrice() != null) {
                                ride.setPrice(request.getPrice());
                        } else {
                                throw new RuntimeException("Unable to calculate price: Missing coordinates");
                        }
                }

                Ride savedRide = rideRepository.save(ride);
                return mapToResponse(savedRide);
        }

        @Transactional(readOnly = true)
        public List<RideResponse> getDriverRides(String email) {
                LoginCredential cred = loginCredentialRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("User not found"));

                Driver driver = driverRepository.findByLoginCredential(cred)
                                .orElseThrow(() -> new RuntimeException("Driver profile not found"));

                return rideRepository.findByDriverOrderByDepartureTimeDesc(driver).stream()
                                .map(this::mapToResponse)
                                .collect(Collectors.toList());
        }

        public RideResponse mapToResponse(Ride ride) {
                return RideResponse.builder()
                                .id(ride.getId())
                                .source(ride.getSource())
                                .sourceCity(ride.getSourceCity())
                                .sourceLat(ride.getSourceLat())
                                .sourceLng(ride.getSourceLng())
                                .destination(ride.getDestination())
                                .destinationCity(ride.getDestinationCity())
                                .destLat(ride.getDestLat())
                                .destLng(ride.getDestLng())
                                .distanceKm(ride.getDistanceKm())
                                .departureTime(ride.getDepartureTime())
                                .price(ride.getPrice())
                                .seats(ride.getAvailableSeats())
                                .status(ride.getStatus())
                                .pickupLocations(new ArrayList<>(ride.getPickupLocations()))
                                .dropLocations(new ArrayList<>(ride.getDropLocations()))
                                .driverName(ride.getDriver().getFirstName() + " " + ride.getDriver().getLastName())
                                .driverVehicle(ride.getDriver().getVehicleDetails())
                                .build();
        }

        @Transactional(readOnly = true)
        public List<RideResponse> searchRides(String sourceCity, String destinationCity) {
                String src = (sourceCity != null) ? sourceCity.trim() : "";
                String dest = (destinationCity != null) ? destinationCity.trim() : "";
                System.out.println("DEBUG: searchRides called with [" + src + "] and [" + dest + "]");

                List<Ride> rides = rideRepository.findRidesFlexible(src, dest, RideStatus.CREATED);
                System.out.println("DEBUG: Found " + rides.size() + " matches.");

                if (rides.isEmpty()) {
                        List<Ride> allCreated = rideRepository.findAll().stream()
                                        .filter(r -> r.getStatus() == RideStatus.CREATED)
                                        .collect(Collectors.toList());
                        System.out.println("DEBUG: No matches found. Total CREATED rides in DB: " + allCreated.size());
                        for (Ride r : allCreated) {
                                System.out.println("DEBUG: Ride ID " + r.getId() + " - City: [" + r.getSourceCity()
                                                + "] -> [" + r.getDestinationCity() + "]");
                                System.out.println("DEBUG: Ride ID " + r.getId() + " - Full: [" + r.getSource()
                                                + "] -> [" + r.getDestination() + "]");
                        }
                }

                return rides.stream()
                                .map(this::mapToResponse)
                                .collect(Collectors.toList());
        }

        @Transactional
        public void bookRide(String email, Long rideId, Integer seats) {
                LoginCredential cred = loginCredentialRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("User not found"));

                com.rideshare.app.model.User user = userRepository.findByLoginCredential(cred)
                                .orElseThrow(() -> new RuntimeException("User profile not found"));

                Ride ride = rideRepository.findById(rideId)
                                .orElseThrow(() -> new RuntimeException("Ride not found"));

                if (ride.getAvailableSeats() < seats) {
                        throw new RuntimeException("Not enough seats available");
                }

                ride.setAvailableSeats(ride.getAvailableSeats() - seats);
                rideRepository.save(ride);

                com.rideshare.app.model.Booking booking = new com.rideshare.app.model.Booking();
                booking.setRide(ride);
                booking.setUser(user);
                booking.setSeatsBooked(seats);
                booking.setTotalAmount(ride.getPrice() * seats);
                bookingRepository.save(booking);
        }
}
