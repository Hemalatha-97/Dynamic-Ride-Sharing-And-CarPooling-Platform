package com.rideshare.app.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class DashboardStatsResponse {
    private long totalUsers;
    private long activeDrivers;
    private long pendingApprovals;
    private double totalRevenue;
}
