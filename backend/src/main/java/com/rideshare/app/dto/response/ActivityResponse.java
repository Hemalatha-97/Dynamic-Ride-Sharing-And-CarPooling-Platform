package com.rideshare.app.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ActivityResponse {
    private String type; // "USER_REGISTRATION", "DRIVER_REGISTRATION"
    private String description;
    private LocalDateTime timestamp;
    private String status; // PENDING, APPROVED, REJECTED
}
