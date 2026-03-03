package com.rideshare.app.service;

import com.rideshare.app.dto.request.BookingRequest;
import com.rideshare.app.dto.request.RideRequest;
import com.rideshare.app.dto.response.BookingResponse;
import com.rideshare.app.dto.response.RideResponse;
import com.rideshare.app.model.*;
import com.rideshare.app.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RideService {

        private final RideRepository rideRepository;
        private final DriverRepository driverRepository;
        private final LoginCredentialRepository loginCredentialRepository;
        private final UserRepository userRepository;
        private final BookingRepository bookingRepository;
        private final VehicleRepository vehicleRepository;
        private final EmailService emailService;

        @Transactional
        public RideResponse createRide(String email, RideRequest request) {
                LoginCredential cred = loginCredentialRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("Driver credentials not found"));

                Driver driver = driverRepository.findByLoginCredential(cred)
                                .orElseThrow(() -> new RuntimeException("Driver profile not found"));

                // Validate date
                if (request.getDepartureTime().isBefore(LocalDateTime.now())) {
                        throw new RuntimeException("Cannot post ride for past date");
                }

                Ride ride = new Ride();
                ride.setDriver(driver);
                if (request.getVehicleId() != null) {
                        Vehicle vehicle = vehicleRepository.findById(request.getVehicleId())
                                        .orElseThrow(() -> new RuntimeException("Vehicle not found"));
                        if (!vehicle.getDriver().getId().equals(driver.getId())) {
                                throw new RuntimeException("Vehicle does not belong to this driver");
                        }
                        ride.setVehicle(vehicle);
                }
                ride.setSource(request.getSource());
                ride.setSourceCity(request.getSourceCity());
                ride.setDestination(request.getDestination());
                ride.setDestinationCity(request.getDestinationCity());
                ride.setSourceLat(request.getSourceLat());
                ride.setSourceLng(request.getSourceLng());
                ride.setDestLat(request.getDestLat());
                ride.setDestLng(request.getDestLng());
                ride.setDepartureTime(request.getDepartureTime());
                ride.setPrice(request.getPrice());
                ride.setBasePrice(request.getBasePrice());
                ride.setFarePricePerSeat(request.getFarePricePerSeat());
                ride.setDistanceKm(request.getDistanceKm());
                ride.setAvailableSeats(request.getSeats());
                ride.setPickupLocations(request.getPickupLocations());
                ride.setDropLocations(request.getDropLocations());
                ride.setStatus(RideStatus.CREATED);

                ride = rideRepository.save(ride);
                return mapToResponse(ride);
        }

        @Transactional
        public List<RideResponse> getDriverRides(String email) {
                return getUpcomingDriverRides(email);
        }

        @Transactional
        public List<RideResponse> getUpcomingDriverRides(String email) {
                LoginCredential cred = loginCredentialRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("Driver not found"));

                Driver driver = driverRepository.findByLoginCredential(cred)
                                .orElseThrow(() -> new RuntimeException("Driver profile not found"));

                LocalDateTime now = LocalDateTime.now();

                // 1. Auto-complete past rides (CREATED or ACTIVE)
                markPastRidesAsCompleted(driver, now);

                // 2. Fetch only upcoming rides (future and CREATED/ACTIVE)
                List<RideStatus> upcomingStatuses = List.of(RideStatus.CREATED, RideStatus.ACTIVE);
                System.out.println("DEBUG_RIDES: Fetching upcoming for driver ID: " + driver.getId() + " at " + now);
                List<Ride> rides = rideRepository.findUpcomingDriverRides(driver.getId(), upcomingStatuses, now);
                System.out.println("DEBUG_RIDES: Found " + (rides != null ? rides.size() : 0) + " upcoming rides");

                return rides.stream()
                                .map(this::mapToResponse)
                                .collect(Collectors.toList());
        }

        @Transactional
        public List<RideResponse> getCompletedDriverRides(String email) {
                LoginCredential cred = loginCredentialRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("Driver not found"));

                Driver driver = driverRepository.findByLoginCredential(cred)
                                .orElseThrow(() -> new RuntimeException("Driver profile not found"));

                LocalDateTime now = LocalDateTime.now();

                // 1. Auto-complete past rides (CREATED or ACTIVE)
                markPastRidesAsCompleted(driver, now);

                // 2. Fetch only completed rides (past and COMPLETED)
                System.out.println("DEBUG_RIDES: Fetching completed for driver ID: " + driver.getId() + " at " + now);
                List<Ride> rides = rideRepository.findCompletedDriverRides(driver.getId(), RideStatus.COMPLETED, now);
                System.out.println("DEBUG_RIDES: Found " + (rides != null ? rides.size() : 0) + " completed rides");

                return rides.stream()
                                .map(this::mapToResponse)
                                .collect(Collectors.toList());
        }

        private void markPastRidesAsCompleted(Driver driver, LocalDateTime now) {
                List<RideStatus> statusesToComplete = List.of(RideStatus.CREATED, RideStatus.ACTIVE);
                List<Ride> pastRides = rideRepository.findByDriverAndStatusInAndDepartureTimeBefore(driver,
                                statusesToComplete,
                                now);
                if (!pastRides.isEmpty()) {
                                System.out.println("DEBUG_RIDES: Marking " + pastRides.size() + " past rides as COMPLETED");
                                for (Ride ride : pastRides) {
                                        ride.setStatus(RideStatus.COMPLETED);
                                        // Also complete all associated bookings
                                        List<com.rideshare.app.model.Booking> bookings = bookingRepository.findByRide(ride);
                                        for (com.rideshare.app.model.Booking b : bookings) {
                                                // Ensure totalAmount is synchronized for legacy data
                                                if (b.getTotalAmount() == null) {
                                                    b.setTotalAmount(b.getAmount() != null ? b.getAmount() : 0.0);
                                                }
                                                // Only allow ride completion if CASH or PAID
                                                if ("CASH".equalsIgnoreCase(b.getPaymentMode())
                                                                || "PAID".equalsIgnoreCase(b.getPaymentStatus())) {
                                                        b.setStatus(BookingStatus.COMPLETED);
                                                        if ("CASH".equalsIgnoreCase(b.getPaymentMode())) {
                                                                b.setPaymentStatus("PAID");
                                                        }
                                                } else {
                                                        b.setStatus(BookingStatus.CANCELLED);
                                                        b.setPaymentStatus("FAILED");
                                                }
                                        }
                                        bookingRepository.saveAll(bookings);
                                }
                                rideRepository.saveAll(pastRides);
                }
        }

        public List<RideResponse> searchRides(String src, String dest) {
                if (src == null || dest == null || src.isEmpty() || dest.isEmpty()) {
                        return new ArrayList<>();
                }

                LocalDateTime now = LocalDateTime.now();
                List<RideStatus> searchStatuses = List.of(RideStatus.CREATED, RideStatus.ACTIVE);
                
                System.out.println("DEBUG_SEARCH: Searching for source=[" + src + "], destination=[" + dest + "] at " + now);
                
                // Use flexible grouping to catch partial matches or missing city fields
                List<Ride> rides = rideRepository.findRidesFlexibleGrouped(src, dest, searchStatuses, now);
                
                System.out.println("DEBUG_SEARCH: Found " + (rides != null ? rides.size() : 0) + " results");
                
                return rides.stream()
                                .map(this::mapToResponse)
                                .collect(Collectors.toList());
        }

        private RideResponse mapToResponse(Ride ride) {
                RideResponse.RideResponseBuilder builder = RideResponse.builder()
                                .id(ride.getId())
                                .source(ride.getSource())
                                .sourceCity(ride.getSourceCity())
                                .destination(ride.getDestination())
                                .destinationCity(ride.getDestinationCity())
                                .sourceLat(ride.getSourceLat())
                                .sourceLng(ride.getSourceLng())
                                .destLat(ride.getDestLat())
                                .destLng(ride.getDestLng())
                                .distanceKm(ride.getDistanceKm())
                                .departureTime(ride.getDepartureTime())
                                .price(ride.getPrice())
                                .basePrice(ride.getBasePrice())
                                .farePricePerSeat(ride.getFarePricePerSeat())
                                .seats(ride.getAvailableSeats())
                                .status(ride.getStatus())
                                .pickupLocations(ride.getPickupLocations())
                                .dropLocations(ride.getDropLocations())
                                .driverName(ride.getDriver().getFullName());

                if (ride.getVehicle() != null) {
                        builder.vehicleId(ride.getVehicle().getId())
                                        .vehicleType(ride.getVehicle().getVehicleType())
                                        .vehicleNumber(ride.getVehicle().getVehicleNumber())
                                        .driverVehicle(ride.getVehicle().getVehicleModel());
                } else {
                        builder.driverVehicle(ride.getDriver().getVehicleDetails());
                }

                return builder.build();
        }

        @Transactional
        public com.rideshare.app.model.Booking finalizeBooking(com.rideshare.app.model.Payment payment) {
                Ride ride = payment.getRide();
                if (ride.getAvailableSeats() < payment.getSeatsBooked()) {
                        throw new RuntimeException("Not enough seats available");
                }

                // For payments that happen after approval, we find the existing booking
                com.rideshare.app.model.Booking booking = bookingRepository.findByUserAndRide(payment.getPassenger(), ride)
                        .stream()
                        .filter(b -> b.getStatus() == BookingStatus.APPROVED)
                        .findFirst()
                        .orElse(null);

                if (booking == null) {
                    // Fallback for direct bookings (if any exist)
                    booking = new com.rideshare.app.model.Booking();
                    booking.setRide(ride);
                    booking.setUser(payment.getPassenger());
                    booking.setSeatsBooked(payment.getSeatsBooked());
                    booking.setPickupLocation(payment.getPickupLocation());
                    booking.setDropLocation(payment.getDropLocation());
                    booking.setAmount(payment.getTotalAmount());
                    booking.setTotalAmount(payment.getTotalAmount());
                }

                booking.setStatus(BookingStatus.PAYMENT_SUCCESS);
                booking.setPaymentStatus("PAID");
                booking.setPaymentMode("ONLINE");
                booking.setTransactionId(payment.getGatewayPaymentId());

                // Deduct seats only on payment success
                ride.setAvailableSeats(ride.getAvailableSeats() - payment.getSeatsBooked());
                rideRepository.save(ride);

                return bookingRepository.save(booking);
        }

        @Transactional
        public void bookRide(String email, Long rideId, BookingRequest request) {
                LoginCredential cred = loginCredentialRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("User not found"));

                com.rideshare.app.model.User user = userRepository.findByLoginCredential(cred)
                                .orElseThrow(() -> new RuntimeException("User profile not found"));

                Ride ride = rideRepository.findById(rideId)
                                .orElseThrow(() -> new RuntimeException("Ride not found"));

                if (ride.getAvailableSeats() < request.getSeats()) {
                        throw new RuntimeException("Not enough seats available");
                }

                com.rideshare.app.model.Booking booking = new com.rideshare.app.model.Booking();
                booking.setRide(ride);
                booking.setUser(user);
                booking.setSeatsBooked(request.getSeats());
                booking.setPickupLocation(request.getPickupLocation());
                booking.setDropLocation(request.getDropLocation());
                // Calculate total based on base price + (fare per seat * seats)
                double basePrice = ride.getBasePrice() != null ? ride.getBasePrice() : 0.0;
                double farePerSeat = ride.getFarePricePerSeat() != null ? ride.getFarePricePerSeat() : 0.0;
                double totalAmount = basePrice + (farePerSeat * request.getSeats());
                booking.setAmount(totalAmount);
                booking.setTotalAmount(totalAmount);
                booking.setStatus(BookingStatus.PENDING_APPROVAL);
                booking.setPaymentStatus("PENDING");
                booking.setPaymentMode(request.getPaymentMode() != null ? request.getPaymentMode() : "CASH");
                com.rideshare.app.model.Booking savedBooking = bookingRepository.save(booking);

                // Notify Driver
                try {
                    emailService.sendNewBookingRequestToDriver(
                        ride.getDriver().getLoginCredential().getEmail(),
                        savedBooking.getId(),
                        user.getFullName(),
                        ride.getSource(),
                        ride.getDestination(),
                        ride.getDepartureTime().format(java.time.format.DateTimeFormatter.ofPattern("MMM dd, yyyy HH:mm")),
                        request.getSeats()
                    );
                } catch (Exception e) {
                    System.err.println("Failed to notify driver: " + e.getMessage());
                }
        }

        @Transactional
        public void updateBookingStatus(String driverEmail, Long bookingId, BookingStatus newStatus) {
                LoginCredential cred = loginCredentialRepository.findByEmail(driverEmail)
                                .orElseThrow(() -> new RuntimeException("Driver not found"));

                Driver driver = driverRepository.findByLoginCredential(cred)
                                .orElseThrow(() -> new RuntimeException("Driver profile not found"));

                com.rideshare.app.model.Booking booking = bookingRepository.findById(bookingId)
                                .orElseThrow(() -> new RuntimeException("Booking not found"));

                // Security: Only the driver of the ride can approve/reject
                if (!booking.getRide().getDriver().getId().equals(driver.getId())) {
                        throw new RuntimeException("Unauthorized: This booking does not belong to your ride");
                }

                // Logic: Prevent double approval/rejection
                if (booking.getStatus() != BookingStatus.PENDING_APPROVAL && 
                    booking.getStatus() != BookingStatus.PENDING_DRIVER_APPROVAL) {
                        throw new RuntimeException("Booking is already " + booking.getStatus());
                }

                booking.setStatus(newStatus);
                com.rideshare.app.model.Booking savedBooking = bookingRepository.save(booking);

                // Send Email Notification to Passenger
                try {
                        String passengerEmail = savedBooking.getUser().getLoginCredential().getEmail();
                        String source = savedBooking.getRide().getSource();
                        String destination = savedBooking.getRide().getDestination();
                        String time = savedBooking.getRide().getDepartureTime()
                                        .format(java.time.format.DateTimeFormatter.ofPattern("MMM dd, yyyy HH:mm"));

                        if (newStatus == BookingStatus.APPROVED) {
                            emailService.sendBookingApprovalToPassenger(
                                passengerEmail, 
                                savedBooking.getId(),
                                savedBooking.getRide().getDriver().getFullName(),
                                source, 
                                destination, 
                                time, 
                                savedBooking.getAmount()
                            );
                        } else if (newStatus == BookingStatus.REJECTED) {
                            emailService.sendBookingRejectionToPassenger(
                                passengerEmail, 
                                savedBooking.getId(),
                                source, 
                                destination
                            );
                        }
                } catch (Exception e) {
                        System.err.println("Failed to send booking notification email: " + e.getMessage());
                }
        }


        @Transactional
        public void cancelBooking(String userEmail, Long bookingId) {
                LoginCredential cred = loginCredentialRepository.findByEmail(userEmail)
                                .orElseThrow(() -> new RuntimeException("User not found"));

                com.rideshare.app.model.User user = userRepository.findByLoginCredential(cred)
                                .orElseThrow(() -> new RuntimeException("User profile not found"));

                com.rideshare.app.model.Booking booking = bookingRepository.findById(bookingId)
                                .orElseThrow(() -> new RuntimeException("Booking not found"));

                // Security: Only the owner of the booking can cancel
                if (!booking.getUser().getId().equals(user.getId())) {
                        throw new RuntimeException("Unauthorized: This is not your booking");
                }

                if (booking.getStatus() == BookingStatus.CANCELLED || booking.getStatus() == BookingStatus.COMPLETED 
                        || booking.getStatus() == BookingStatus.PAYMENT_SUCCESS) {
                        throw new RuntimeException("Booking is already in a final state: " + booking.getStatus());
                }

                // Revert seats only if it was already confirmed/paid (PAYMENT_SUCCESS usually final, but let's be safe)
                // In this flow, payment success is final. If approved but not paid, seats aren't deducted yet.

                booking.setStatus(BookingStatus.CANCELLED);
                bookingRepository.save(booking);

                // Notify Driver
                try {
                    emailService.sendBookingCancellationToDriver(
                        booking.getRide().getDriver().getLoginCredential().getEmail(),
                        booking.getId(),
                        user.getFullName(),
                        booking.getRide().getSource(),
                        booking.getRide().getDestination()
                    );
                } catch (Exception e) {
                    System.err.println("Failed to notify driver of cancellation: " + e.getMessage());
                }
        }

        @Transactional
        public void cancelRide(String driverEmail, Long rideId) {
                LoginCredential cred = loginCredentialRepository.findByEmail(driverEmail)
                                .orElseThrow(() -> new RuntimeException("Driver not found"));

                Driver driver = driverRepository.findByLoginCredential(cred)
                                .orElseThrow(() -> new RuntimeException("Driver profile not found"));

                Ride ride = rideRepository.findById(rideId)
                                .orElseThrow(() -> new RuntimeException("Ride not found"));

                // Security: Only the driver of the ride can cancel
                if (!ride.getDriver().getId().equals(driver.getId())) {
                        throw new RuntimeException("Unauthorized: This ride does not belong to you");
                }

                if (ride.getStatus() == RideStatus.CANCELLED || ride.getStatus() == RideStatus.COMPLETED) {
                        throw new RuntimeException("Ride is already in a final state: " + ride.getStatus());
                }

                ride.setStatus(RideStatus.CANCELLED);
                rideRepository.save(ride);

                // Cancel all associated bookings and notify (implicit)
                List<com.rideshare.app.model.Booking> bookings = bookingRepository.findByRide(ride);
                for (com.rideshare.app.model.Booking b : bookings) {
                        if (b.getStatus() != BookingStatus.CANCELLED && b.getStatus() != BookingStatus.COMPLETED) {
                                b.setStatus(BookingStatus.CANCELLED);
                        }
                }
                bookingRepository.saveAll(bookings);
        }

        public List<BookingResponse> getUserBookingHistory(String email) {
                LoginCredential cred = loginCredentialRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("User not found"));

                com.rideshare.app.model.User user = userRepository.findByLoginCredential(cred)
                                .orElseThrow(() -> new RuntimeException("User profile not found"));

                List<com.rideshare.app.model.Booking> found = bookingRepository.findByUserOrderByBookingTimeDesc(user);

                return found.stream()
                                .map(this::mapToBookingResponse)
                                .collect(Collectors.toList());
        }

        @Transactional(readOnly = true)
        public List<BookingResponse> getDriverBookings(String email) {
                System.out.println("DEBUG_BOOKINGS: Fetching bookings for driver email: [" + email + "]");
                LoginCredential cred = loginCredentialRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("Driver not found"));

                Driver driver = driverRepository.findByLoginCredential(cred)
                                .orElseThrow(() -> new RuntimeException("Driver profile not found"));
                System.out.println(
                                "DEBUG_BOOKINGS: Found Driver ID: [" + driver.getId() + "] for email: [" + email + "]");

                List<com.rideshare.app.model.Booking> found;
                try {
                    found = bookingRepository.findByRideDriverOrderByBookingTimeDesc(driver);
                    System.out.println("DEBUG_BOOKINGS: Repository returned [" + (found != null ? found.size() : 0)
                                    + "] bookings for driver ID: [" + driver.getId() + "]");
                } catch (Exception e) {
                    System.err.println("DEBUG_BOOKINGS: Repository query failed due to orphaned data: " + e.getMessage());
                    // If the repository query fails, fallback to an empty list to keep the dashboard working
                    return java.util.Collections.emptyList();
                }

                if (found == null || found.isEmpty()) {
                    System.out.println("DEBUG_BOOKINGS: No bookings found via repository query. Checking ALL bookings for mismatch...");
                    List<com.rideshare.app.model.Booking> allBookings = bookingRepository.findAll();
                    int matchCount = 0;
                    for (com.rideshare.app.model.Booking b : allBookings) {
                        if (b.getRide() != null && b.getRide().getDriver() != null && 
                            b.getRide().getDriver().getId().equals(driver.getId())) {
                            matchCount++;
                            System.out.println("DEBUG_BOOKINGS: Found mismatching booking ID: [" + b.getId() + "] with status: [" + b.getStatus() + "]");
                        }
                    }
                    System.out.println("DEBUG_BOOKINGS: Manual scan found [" + matchCount + "] matches for driver ID: [" + driver.getId() + "]");
                }

                if (found == null) {
                        return java.util.Collections.emptyList();
                }

                return found.stream()
                                .map(b -> {
                                    try {
                                        return mapToBookingResponse(b);
                                    } catch (Exception e) {
                                        System.err.println("DEBUG_BOOKINGS: Skipping orphan/broken booking ID: " + b.getId() + " - Error: " + e.getMessage());
                                        return null;
                                    }
                                })
                                .filter(java.util.Objects::nonNull)
                                .collect(Collectors.toList());
        }

        private BookingResponse mapToBookingResponse(com.rideshare.app.model.Booking booking) {
                String status = "PENDING_APPROVAL";
                if (booking.getStatus() != null) {
                    if (booking.getStatus() == BookingStatus.PENDING_DRIVER_APPROVAL) {
                        status = "PENDING_APPROVAL";
                    } else {
                        status = booking.getStatus().name();
                    }
                }

                BookingResponse.BookingResponseBuilder builder = BookingResponse.builder()
                                .id(booking.getId())
                                .rideId(booking.getRide().getId())
                                .driverName(booking.getRide().getDriver().getFullName())
                                .source(booking.getRide().getSource())
                                .destination(booking.getRide().getDestination())
                                .pickupLocation(booking.getPickupLocation())
                                .dropLocation(booking.getDropLocation())
                                .seatsBooked(booking.getSeatsBooked())
                                .amount(booking.getAmount())
                                .rideTime(booking.getRide().getDepartureTime())
                                .status(status)
                                .paymentStatus(booking.getPaymentStatus())
                                .driverContact(booking.getRide().getDriver().getPhone())
                                .passengerName(booking.getUser().getFullName())
                                .passengerEmail(booking.getUser().getLoginCredential().getEmail())
                                .passengerPhone(booking.getUser().getPhone())
                                .paymentMode(booking.getPaymentMode())
                                .transactionId(booking.getTransactionId());

                builder.vehicleType(booking.getRide().getVehicle().getVehicleType())
                                 .vehicleNumber(booking.getRide().getVehicle().getVehicleNumber());

                builder.distanceKm(booking.getRide().getDistanceKm());

                return builder.build();
        }

        public Double calculateDriverEarnings(Driver driver) {
                Double earnings = bookingRepository.sumEarningsByDriverId(driver.getId());
                return earnings != null ? earnings : 0.0;
        }
}
