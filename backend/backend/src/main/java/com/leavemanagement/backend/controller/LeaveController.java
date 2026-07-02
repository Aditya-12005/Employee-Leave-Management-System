package com.leavemanagement.backend.controller;

import com.leavemanagement.backend.dto.request.LeaveActionRequest;
import com.leavemanagement.backend.dto.request.LeaveRequest;
import com.leavemanagement.backend.dto.response.LeaveResponse;
import com.leavemanagement.backend.enums.LeaveStatus;
import com.leavemanagement.backend.enums.LeaveType;
import com.leavemanagement.backend.service.LeaveService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/leaves")
@RequiredArgsConstructor
@SecurityRequirement(name = "Bearer Authentication")
@Tag(name = "Leave Management", description = "Leave request CRUD and manager approval endpoints")
public class LeaveController {

    private final LeaveService leaveService;

    // ── Employee endpoints ─────────────────────────────────────────────

    @PostMapping
    @Operation(summary = "Apply for leave")
    public ResponseEntity<LeaveResponse> apply(
            @Valid @RequestBody LeaveRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(leaveService.apply(request, userDetails.getUsername()));
    }

    @GetMapping
    @Operation(summary = "Get my leaves", description = "Returns paginated leave history for logged-in employee")
    public ResponseEntity<Page<LeaveResponse>> getMyLeaves(
            @RequestParam(required = false) LeaveStatus status,
            @RequestParam(required = false) LeaveType type,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(
                leaveService.getMyLeaves(userDetails.getUsername(), status, type, pageable));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get leave by ID")
    public ResponseEntity<LeaveResponse> getById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(leaveService.getLeave(id, userDetails.getUsername()));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Edit a pending leave request")
    public ResponseEntity<LeaveResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody LeaveRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(leaveService.update(id, request, userDetails.getUsername()));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Cancel a pending leave request")
    public ResponseEntity<Void> cancel(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        leaveService.cancel(id, userDetails.getUsername());
        return ResponseEntity.noContent().build();
    }

    // ── Manager endpoints ──────────────────────────────────────────────

    @GetMapping("/pending")
    @PreAuthorize("hasRole('MANAGER')")
    @Operation(summary = "Get all pending leaves", description = "Manager only. Supports employee name search.")
    public ResponseEntity<Page<LeaveResponse>> getPending(
            @RequestParam(required = false) String search,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.ASC) Pageable pageable) {
        return ResponseEntity.ok(leaveService.getPendingLeaves(search, pageable));
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasRole('MANAGER')")
    @Operation(summary = "Approve a leave request", description = "Manager only")
    public ResponseEntity<LeaveResponse> approve(
            @PathVariable Long id,
            @RequestBody(required = false) LeaveActionRequest request) {
        return ResponseEntity.ok(leaveService.approve(id, request));
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasRole('MANAGER')")
    @Operation(summary = "Reject a leave request", description = "Manager only. Comments are required.")
    public ResponseEntity<LeaveResponse> reject(
            @PathVariable Long id,
            @RequestBody LeaveActionRequest request) {
        return ResponseEntity.ok(leaveService.reject(id, request));
    }
}
