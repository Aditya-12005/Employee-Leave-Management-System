package com.leavemanagement.backend.dto.response;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class DashboardResponse {

    // ─── Employee Dashboard ───────────────────────────────────────────
    private Long totalRequests;
    private Long approved;
    private Long pending;
    private Long rejected;

    // ─── Manager Dashboard ────────────────────────────────────────────
    private Long totalEmployees;
    private Long pendingApprovals;

    // ─── Shared ───────────────────────────────────────────────────────
    private List<LeaveResponse> recentActivities;
}
