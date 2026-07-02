package com.leavemanagement.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class LeaveActionRequest {

    // Comments are optional for approval but required for rejection
    // Validation is enforced at the service layer for rejection
    @Size(max = 500, message = "Comments must not exceed 500 characters")
    private String comments;
}
