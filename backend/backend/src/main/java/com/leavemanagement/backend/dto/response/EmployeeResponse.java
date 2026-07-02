package com.leavemanagement.backend.dto.response;

import com.leavemanagement.backend.enums.Role;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class EmployeeResponse {
    private Long employeeId;
    private String name;
    private String email;
    private String department;
    private Role role;
    private LocalDateTime createdAt;
}
