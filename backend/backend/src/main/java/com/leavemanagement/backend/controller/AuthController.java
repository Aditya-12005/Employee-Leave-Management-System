package com.leavemanagement.backend.controller;

import com.leavemanagement.backend.dto.request.LoginRequest;
import com.leavemanagement.backend.dto.response.AuthResponse;
import com.leavemanagement.backend.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Login and logout endpoints")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    @Operation(summary = "Login", description = "Authenticate with email and password, returns a JWT token")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/logout")
    @Operation(summary = "Logout", description = "Client-side logout — clear the JWT token from storage")
    public ResponseEntity<Void> logout() {
        // JWT is stateless: logout is handled on the client by deleting the token
        return ResponseEntity.noContent().build();
    }
}
