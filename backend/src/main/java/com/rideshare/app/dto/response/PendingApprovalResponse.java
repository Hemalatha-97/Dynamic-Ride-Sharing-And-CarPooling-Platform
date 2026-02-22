package com.rideshare.app.dto.response;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class PendingApprovalResponse {
    private Long requestId;
    private String entityType; // "USER" or "DRIVER"
    private Long entityId;
    private String fullName;
    private String email;
    private String phone;
    private String licenseNumber;
    private String vehicleDetails;
    private LocalDateTime requestDate;
}
