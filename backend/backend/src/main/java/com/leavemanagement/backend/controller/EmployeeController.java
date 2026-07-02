package com.leavemanagement.backend.controller;

import com.leavemanagement.backend.dto.response.DashboardResponse;
import com.leavemanagement.backend.dto.response.EmployeeResponse;
import com.leavemanagement.backend.dto.response.LeaveResponse;
import com.leavemanagement.backend.service.EmployeeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/employees")
@RequiredArgsConstructor
@SecurityRequirement(name = "Bearer Authentication")
@Tag(name = "Employees", description = "Employee management endpoints")
public class EmployeeController {

    private final EmployeeService employeeService;

    @GetMapping
    @PreAuthorize("hasRole('MANAGER')")
    @Operation(summary = "Get all employees", description = "Manager only. Supports search and pagination.")
    public ResponseEntity<Page<EmployeeResponse>> getAll(
            @RequestParam(required = false) String search,
            @PageableDefault(size = 10, sort = "name", direction = Sort.Direction.ASC) Pageable pageable) {
        return ResponseEntity.ok(employeeService.getAll(search, pageable));
    }

    @GetMapping("/me")
    @Operation(summary = "Get current user profile")
    public ResponseEntity<EmployeeResponse> getMe(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(employeeService.getByEmail(userDetails.getUsername()));
    }

    @GetMapping("/dashboard")
    @Operation(summary = "Get dashboard stats", description = "Returns role-specific dashboard data")
    public ResponseEntity<DashboardResponse> getDashboard(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(employeeService.getDashboard(userDetails.getUsername()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get employee by ID")
    public ResponseEntity<EmployeeResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(employeeService.getById(id));
    }

    @GetMapping("/{id}/leaves")
    @PreAuthorize("hasRole('MANAGER')")
    @Operation(summary = "Get leave history for an employee", description = "Manager only")
    public ResponseEntity<Page<LeaveResponse>> getLeaveHistory(
            @PathVariable Long id,
            @PageableDefault(size = 10) Pageable pageable) {
        return ResponseEntity.ok(employeeService.getLeaveHistory(id, pageable));
    }
}
