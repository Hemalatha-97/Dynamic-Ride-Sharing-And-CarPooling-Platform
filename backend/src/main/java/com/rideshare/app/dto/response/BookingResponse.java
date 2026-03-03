package com.rideshare.app.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookingResponse {
    private Long id;
    private Long rideId;
    private String driverName;
    private String source;
    private String destination;
    private String pickupLocation;
    private String dropLocation;
    private Integer seatsBooked;
    private Double amount;
    private LocalDateTime rideTime;
    private String status; // BOOKED, COMPLETED, CANCELLED
    private String driverContact;
    private String passengerName;
    private String passengerPhone;
    private String passengerEmail;
    private String vehicleType;
    private String vehicleNumber;
    private String paymentStatus;
    private String paymentMode;
    private String transactionId;
    private Double distanceKm;
}
