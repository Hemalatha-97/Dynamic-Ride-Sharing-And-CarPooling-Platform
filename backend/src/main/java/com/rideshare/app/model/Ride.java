package com.rideshare.app.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "rides")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Ride {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "driver_id", nullable = false)
    private Driver driver;

    @ManyToOne
    @JoinColumn(name = "vehicle_id")
    private Vehicle vehicle;

    @Column(nullable = false)
    private String source;

    @Column(nullable = false)
    private String sourceCity;

    @Column(nullable = false)
    private String destination;

    @Column(nullable = false)
    private String destinationCity;

    private Double sourceLat;
    private Double sourceLng;
    private Double destLat;
    private Double destLng;

    @Column(nullable = false)
    private LocalDateTime departureTime;

    @Column(nullable = false)
    private Double price;

    @Column(nullable = false)
    private Double basePrice;

    @Column(nullable = false)
    private Double farePricePerSeat;

    @Column(nullable = true)
    private Double distanceKm;

    @Column(nullable = false)
    private Integer availableSeats;

    @Enumerated(EnumType.STRING)
    private RideStatus status; // CREATED, COMPLETED, CANCELLED

    // ElementCollection ensures these are stored in a separate joined table
    // automatically
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "ride_pickup_locations", joinColumns = @JoinColumn(name = "ride_id"))
    @Column(name = "location")
    private List<String> pickupLocations = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "ride_drop_locations", joinColumns = @JoinColumn(name = "ride_id"))
    @Column(name = "location")
    private List<String> dropLocations = new ArrayList<>();

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (status == null) {
            status = RideStatus.CREATED;
        }
    }
}
