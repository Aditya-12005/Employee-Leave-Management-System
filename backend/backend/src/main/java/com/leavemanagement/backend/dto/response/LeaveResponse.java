package com.leavemanagement.backend.dto.response;

import com.leavemanagement.backend.enums.LeaveStatus;
import com.leavemanagement.backend.enums.LeaveType;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class LeaveResponse {
    private Long leaveId;
    private Long employeeId;
    private String employeeName;
    private String employeeDepartment;
    private LeaveType leaveType;
    private LocalDate startDate;
    private LocalDate endDate;
    private long totalDays;
    private String reason;
    private LeaveStatus status;
    private String managerComments;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
