package com.leavemanagement.backend.service;

import com.leavemanagement.backend.dto.request.LeaveActionRequest;
import com.leavemanagement.backend.dto.request.LeaveRequest;
import com.leavemanagement.backend.dto.response.LeaveResponse;
import com.leavemanagement.backend.entity.Employee;
import com.leavemanagement.backend.entity.Leave;
import com.leavemanagement.backend.enums.LeaveStatus;
import com.leavemanagement.backend.enums.LeaveType;
import com.leavemanagement.backend.exception.BadRequestException;
import com.leavemanagement.backend.exception.ResourceNotFoundException;
import com.leavemanagement.backend.exception.UnauthorizedException;
import com.leavemanagement.backend.repository.EmployeeRepository;
import com.leavemanagement.backend.repository.LeaveRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class LeaveService {

    private final LeaveRepository leaveRepository;
    private final EmployeeRepository employeeRepository;

    // ── Apply for leave ───────────────────────────────────────────────
    public LeaveResponse apply(LeaveRequest req, String email) {
        Employee employee = findEmployeeByEmail(email);
        validateLeaveDates(req.getStartDate(), req.getEndDate());

        Leave leave = Leave.builder()
                .employee(employee)
                .leaveType(req.getLeaveType())
                .startDate(req.getStartDate())
                .endDate(req.getEndDate())
                .reason(req.getReason())
                .status(LeaveStatus.PENDING)
                .build();

        Leave saved = leaveRepository.save(leave);
        log.info("Leave applied: ID={} by {}", saved.getLeaveId(), email);
        return mapToResponse(saved);
    }

    // ── Get employee's own leaves (with filters) ──────────────────────
    @Transactional(readOnly = true)
    public Page<LeaveResponse> getMyLeaves(String email,
                                           LeaveStatus status,
                                           LeaveType type,
                                           Pageable pageable) {
        Employee emp = findEmployeeByEmail(email);
        return leaveRepository
                .findByEmployeeWithFilters(emp.getEmployeeId(), status, type, pageable)
                .map(this::mapToResponse);
    }

    // ── Get a single leave by ID ──────────────────────────────────────
    @Transactional(readOnly = true)
    public LeaveResponse getLeave(Long leaveId, String email) {
        Leave leave = findLeaveById(leaveId);
        Employee emp = findEmployeeByEmail(email);

        // Employee can only see their own; manager can see all
        boolean isOwner = leave.getEmployee().getEmployeeId().equals(emp.getEmployeeId());
        boolean isManager = emp.getRole().name().equals("MANAGER");

        if (!isOwner && !isManager) {
            throw new UnauthorizedException("You can only view your own leave requests");
        }
        return mapToResponse(leave);
    }

    // ── Update a pending leave ────────────────────────────────────────
    public LeaveResponse update(Long leaveId, LeaveRequest req, String email) {
        Leave leave = findLeaveById(leaveId);
        ensureOwnership(leave, email);
        ensurePendingStatus(leave, "edit");
        validateLeaveDates(req.getStartDate(), req.getEndDate());

        leave.setLeaveType(req.getLeaveType());
        leave.setStartDate(req.getStartDate());
        leave.setEndDate(req.getEndDate());
        leave.setReason(req.getReason());

        log.info("Leave updated: ID={} by {}", leaveId, email);
        return mapToResponse(leaveRepository.save(leave));
    }

    // ── Cancel a pending leave ────────────────────────────────────────
    public void cancel(Long leaveId, String email) {
        Leave leave = findLeaveById(leaveId);
        ensureOwnership(leave, email);
        ensurePendingStatus(leave, "cancel");

        leave.setStatus(LeaveStatus.CANCELLED);
        leaveRepository.save(leave);
        log.info("Leave cancelled: ID={} by {}", leaveId, email);
    }

    // ── Manager: Get all pending leaves with search ────────────────────
    @Transactional(readOnly = true)
    public Page<LeaveResponse> getPendingLeaves(String search, Pageable pageable) {
        return leaveRepository.findPendingWithSearch(search, pageable)
                .map(this::mapToResponse);
    }

    // ── Manager: Approve a leave ──────────────────────────────────────
    public LeaveResponse approve(Long leaveId, LeaveActionRequest req) {
        Leave leave = findLeaveById(leaveId);
        ensurePendingStatus(leave, "approve");

        leave.setStatus(LeaveStatus.APPROVED);
        if (req != null && req.getComments() != null) {
            leave.setManagerComments(req.getComments());
        }

        log.info("Leave approved: ID={}", leaveId);
        return mapToResponse(leaveRepository.save(leave));
    }

    // ── Manager: Reject a leave ───────────────────────────────────────
    public LeaveResponse reject(Long leaveId, LeaveActionRequest req) {
        Leave leave = findLeaveById(leaveId);
        ensurePendingStatus(leave, "reject");

        if (req == null || req.getComments() == null || req.getComments().isBlank()) {
            throw new BadRequestException("Manager comments are required when rejecting a leave");
        }

        leave.setStatus(LeaveStatus.REJECTED);
        leave.setManagerComments(req.getComments());

        log.info("Leave rejected: ID={}", leaveId);
        return mapToResponse(leaveRepository.save(leave));
    }

    // ── Mapping ───────────────────────────────────────────────────────
    public LeaveResponse mapToResponse(Leave leave) {
        long days = ChronoUnit.DAYS.between(leave.getStartDate(), leave.getEndDate()) + 1;
        return LeaveResponse.builder()
                .leaveId(leave.getLeaveId())
                .employeeId(leave.getEmployee().getEmployeeId())
                .employeeName(leave.getEmployee().getName())
                .employeeDepartment(leave.getEmployee().getDepartment())
                .leaveType(leave.getLeaveType())
                .startDate(leave.getStartDate())
                .endDate(leave.getEndDate())
                .totalDays(days)
                .reason(leave.getReason())
                .status(leave.getStatus())
                .managerComments(leave.getManagerComments())
                .createdAt(leave.getCreatedAt())
                .updatedAt(leave.getUpdatedAt())
                .build();
    }

    // ── Private helpers ────────────────────────────────────────────────
    private Leave findLeaveById(Long id) {
        return leaveRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Leave not found with id: " + id));
    }

    private Employee findEmployeeByEmail(String email) {
        return employeeRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Employee not found: " + email));
    }

    private void ensureOwnership(Leave leave, String email) {
        if (!leave.getEmployee().getEmail().equals(email)) {
            throw new UnauthorizedException(
                    "You are not authorized to modify this leave request");
        }
    }

    private void ensurePendingStatus(Leave leave, String action) {
        if (leave.getStatus() != LeaveStatus.PENDING) {
            throw new BadRequestException(
                    "Only PENDING leaves can be " + action + "d. " +
                            "Current status: " + leave.getStatus());
        }
    }

    private void validateLeaveDates(LocalDate startDate, LocalDate endDate) {
        if (startDate.isBefore(LocalDate.now())) {
            throw new BadRequestException("Start date cannot be in the past");
        }
        if (endDate.isBefore(startDate)) {
            throw new BadRequestException("End date must be on or after start date");
        }
    }
}
