package com.leavemanagement.backend.repository;

import com.leavemanagement.backend.entity.Leave;
import com.leavemanagement.backend.enums.LeaveStatus;
import com.leavemanagement.backend.enums.LeaveType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface LeaveRepository extends JpaRepository<Leave, Long> {

    // Employee's own leaves (with optional filters)
    @Query("""
            SELECT l FROM Leave l
            WHERE l.employee.employeeId = :empId
              AND (:status IS NULL OR l.status = :status)
              AND (:type   IS NULL OR l.leaveType = :type)
            ORDER BY l.createdAt DESC
            """)
    Page<Leave> findByEmployeeWithFilters(
            @Param("empId")  Long empId,
            @Param("status") LeaveStatus status,
            @Param("type")   LeaveType type,
            Pageable pageable);

    // Manager: all pending leaves with optional employee name search
    @Query("""
            SELECT l FROM Leave l
            WHERE l.status = 'PENDING'
              AND (:search IS NULL OR :search = ''
                   OR LOWER(l.employee.name) LIKE LOWER(CONCAT('%', :search, '%')))
            ORDER BY l.createdAt ASC
            """)
    Page<Leave> findPendingWithSearch(@Param("search") String search, Pageable pageable);

    // Manager: all leaves for a specific employee
    Page<Leave> findByEmployee_EmployeeIdOrderByCreatedAtDesc(Long employeeId, Pageable pageable);

    // Dashboard stats counts
    long countByEmployee_EmployeeIdAndStatus(Long employeeId, LeaveStatus status);
    long countByEmployee_EmployeeId(Long employeeId);

    // Manager dashboard: total counts by status
    long countByStatus(LeaveStatus status);

    // Recent activities for employee dashboard
    List<Leave> findTop5ByEmployee_EmployeeIdOrderByUpdatedAtDesc(Long employeeId);

    // Recent activities for manager dashboard
    List<Leave> findTop5ByOrderByUpdatedAtDesc();
}
