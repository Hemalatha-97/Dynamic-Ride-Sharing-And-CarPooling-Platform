package com.rideshare.app.dto.response;

import lombok.Builder;
import lombok.Data;
import java.util.Map;

@Data
@Builder
public class VehicleResponse {
    private Long id;
    private String vehicleType;
    private String vehicleModel;
    private String vehicleNumber;
    private Map<String, String> documents;
}
