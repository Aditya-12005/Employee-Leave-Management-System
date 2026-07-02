package com.leavemanagement.backend.service;

import com.leavemanagement.backend.dto.response.DashboardResponse;
import com.leavemanagement.backend.dto.response.EmployeeResponse;
import com.leavemanagement.backend.dto.response.LeaveResponse;
import com.leavemanagement.backend.entity.Employee;
import com.leavemanagement.backend.enums.LeaveStatus;
import com.leavemanagement.backend.enums.Role;
import com.leavemanagement.backend.exception.ResourceNotFoundException;
import com.leavemanagement.backend.repository.EmployeeRepository;
import com.leavemanagement.backend.repository.LeaveRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final LeaveRepository leaveRepository;
    private final LeaveService leaveService;

    // ── Get all employees (Manager only) ──────────────────────────────
    public Page<EmployeeResponse> getAll(String search, Pageable pageable) {
        return employeeRepository.searchEmployees(search, pageable)
                .map(this::mapToResponse);
    }

    // ── Get by ID ─────────────────────────────────────────────────────
    public EmployeeResponse getById(Long id) {
        return mapToResponse(findById(id));
    }

    // ── Get by email (for logged-in user profile) ─────────────────────
    public EmployeeResponse getByEmail(String email) {
        return mapToResponse(findByEmail(email));
    }

    // ── Get leave history for an employee (Manager use) ───────────────
    public Page<LeaveResponse> getLeaveHistory(Long employeeId, Pageable pageable) {
        findById(employeeId); // ensure employee exists
        return leaveRepository
                .findByEmployee_EmployeeIdOrderByCreatedAtDesc(employeeId, pageable)
                .map(leaveService::mapToResponse);
    }

    // ── Dashboard stats ────────────────────────────────────────────────
    public DashboardResponse getDashboard(String email) {
        Employee emp = findByEmail(email);

        if (emp.getRole() == Role.MANAGER) {
            return buildManagerDashboard();
        } else {
            return buildEmployeeDashboard(emp);
        }
    }

    // ── Private helpers ────────────────────────────────────────────────

    private DashboardResponse buildEmployeeDashboard(Employee emp) {
        Long id = emp.getEmployeeId();
        List<LeaveResponse> recent = leaveRepository
                .findTop5ByEmployee_EmployeeIdOrderByUpdatedAtDesc(id)
                .stream().map(leaveService::mapToResponse).toList();

        return DashboardResponse.builder()
                .totalRequests(leaveRepository.countByEmployee_EmployeeId(id))
                .approved(leaveRepository.countByEmployee_EmployeeIdAndStatus(id, LeaveStatus.APPROVED))
                .pending(leaveRepository.countByEmployee_EmployeeIdAndStatus(id, LeaveStatus.PENDING))
                .rejected(leaveRepository.countByEmployee_EmployeeIdAndStatus(id, LeaveStatus.REJECTED))
                .recentActivities(recent)
                .build();
    }

    private DashboardResponse buildManagerDashboard() {
        List<LeaveResponse> recent = leaveRepository
                .findTop5ByOrderByUpdatedAtDesc()
                .stream().map(leaveService::mapToResponse).toList();

        return DashboardResponse.builder()
                .totalEmployees(employeeRepository.count())
                .pendingApprovals(leaveRepository.countByStatus(LeaveStatus.PENDING))
                .approved(leaveRepository.countByStatus(LeaveStatus.APPROVED))
                .rejected(leaveRepository.countByStatus(LeaveStatus.REJECTED))
                .recentActivities(recent)
                .build();
    }

    private Employee findById(Long id) {
        return employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Employee not found with id: " + id));
    }

    private Employee findByEmail(String email) {
        return employeeRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Employee not found with email: " + email));
    }

    public EmployeeResponse mapToResponse(Employee emp) {
        return EmployeeResponse.builder()
                .employeeId(emp.getEmployeeId())
                .name(emp.getName())
                .email(emp.getEmail())
                .department(emp.getDepartment())
                .role(emp.getRole())
                .createdAt(emp.getCreatedAt())
                .build();
    }
}
