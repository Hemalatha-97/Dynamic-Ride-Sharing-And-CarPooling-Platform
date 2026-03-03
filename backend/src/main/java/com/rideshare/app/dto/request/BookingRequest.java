package com.rideshare.app.dto.request;

import lombok.Data;

@Data
public class BookingRequest {
    private Integer seats;
    private String pickupLocation;
    private String dropLocation;
    private String paymentMode;
}
