package com.leavemanagement.backend.dto.response;

import com.leavemanagement.backend.enums.Role;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AuthResponse {
    private String token;
    private String type;
    private Long employeeId;
    private String name;
    private String email;
    private String department;
    private Role role;
}
