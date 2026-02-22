package com.rideshare.app.dto.request;

import lombok.Data;

@Data
@lombok.NoArgsConstructor
@lombok.AllArgsConstructor
public class ApprovalActionRequest {
    private String action; // "APPROVE" or "REJECT"
    private String adminRemark;
}
