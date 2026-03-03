package com.rideshare.app.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "payments")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String gatewayOrderId;

    private String gatewayPaymentId;
    private String gatewaySignature;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User passenger;

    @ManyToOne
    @JoinColumn(name = "ride_id", nullable = false)
    private Ride ride;

    private Integer seatsBooked;
    private Double pricePerSeat;
    private Double totalAmount;

    @Column(nullable = false)
    private String status; // CREATED, SUCCESS, FAILED

    private String pickupLocation;
    private String dropLocation;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}
