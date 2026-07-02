package com.leavemanagement.backend.repository;

import com.leavemanagement.backend.entity.Employee;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    Optional<Employee> findByEmail(String email);

    boolean existsByEmail(String email);

    @Query("""
            SELECT e FROM Employee e
            WHERE (:search IS NULL OR :search = ''
                   OR LOWER(e.name)       LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(e.email)      LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(e.department) LIKE LOWER(CONCAT('%', :search, '%')))
            """)
    Page<Employee> searchEmployees(@Param("search") String search, Pageable pageable);
}
