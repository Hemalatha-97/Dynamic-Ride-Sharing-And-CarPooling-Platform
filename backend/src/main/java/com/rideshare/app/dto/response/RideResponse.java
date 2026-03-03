package com.rideshare.app.dto.response;

import com.rideshare.app.model.RideStatus;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class RideResponse {
    private Long id;
    private String source;
    private String sourceCity;
    private String destination;
    private String destinationCity;
    private Double sourceLat;
    private Double sourceLng;
    private Double destLat;
    private Double destLng;
    private Double distanceKm;
    private LocalDateTime departureTime;
    private Double price;
    private Double basePrice;
    private Double farePricePerSeat;
    private Double pricePerKm;
    private Integer seats;
    private RideStatus status;
    private List<String> pickupLocations;
    private List<String> dropLocations;
    private String driverName;
    private String driverVehicle;
    private Long vehicleId;
    private String vehicleType;
    private String vehicleNumber;
}
