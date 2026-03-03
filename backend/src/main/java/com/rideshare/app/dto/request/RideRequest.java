package com.rideshare.app.dto.request;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class RideRequest {
    private String source;
    private String sourceCity;
    private String destination;
    private String destinationCity;
    private Double sourceLat;
    private Double sourceLng;
    private Double destLat;
    private Double destLng;
    private Double distanceKm; // Optional, can be calculated on backend if missing
    private LocalDateTime departureTime;
    private Double price;
    private Double basePrice;
    private Double farePricePerSeat;
    private Integer seats;
    private Long vehicleId;
    private List<String> pickupLocations; // Up to 4
    private List<String> dropLocations; // Up to 4
}
