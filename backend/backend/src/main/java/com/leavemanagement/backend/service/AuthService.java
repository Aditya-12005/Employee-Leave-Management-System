package com.leavemanagement.backend.service;

import com.leavemanagement.backend.dto.request.LoginRequest;
import com.leavemanagement.backend.dto.response.AuthResponse;
import com.leavemanagement.backend.entity.Employee;
import com.leavemanagement.backend.repository.EmployeeRepository;
import com.leavemanagement.backend.security.JwtService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final EmployeeRepository employeeRepository;
    private final JwtService jwtService;

    public AuthResponse login(LoginRequest request) {
        // Throws BadCredentialsException if invalid → handled by GlobalExceptionHandler
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail().trim(),
                        request.getPassword()
                )
        );

        Employee employee = (Employee) auth.getPrincipal();
        String token = jwtService.generateToken(employee);

        log.info("User logged in: {} [{}]", employee.getEmail(), employee.getRole());

        return AuthResponse.builder()
                .token(token)
                .type("Bearer")
                .employeeId(employee.getEmployeeId())
                .name(employee.getName())
                .email(employee.getEmail())
                .department(employee.getDepartment())
                .role(employee.getRole())
                .build();
    }
}
