package com.rideshare.app.dto.request;

import lombok.Data;

@Data
@lombok.NoArgsConstructor
@lombok.AllArgsConstructor
public class AdminApprovalRequest {
    private String action; // "APPROVE" or "REJECT"
    private String adminRemark;
}
