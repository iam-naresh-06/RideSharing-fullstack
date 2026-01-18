package com.example.springapp.controller;

import com.example.springapp.dto.AuthResponse;
import com.example.springapp.dto.LoginRequest;
import com.example.springapp.enums.DriverAvailability;
import com.example.springapp.security.JwtUtil;
import com.example.springapp.service.DriverService;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin("http://localhost:3000")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final DriverService driverService;

    public AuthController(
            AuthenticationManager authenticationManager,
            DriverService driverService
    ) {
        this.authenticationManager = authenticationManager;
        this.driverService = driverService;
    }

    @PostMapping("/login")
    public AuthResponse login(@RequestBody LoginRequest request) {

        Authentication authentication =
                authenticationManager.authenticate(
                        new UsernamePasswordAuthenticationToken(
                                request.getEmail(),
                                request.getPassword()
                        )
                );

        String role = authentication.getAuthorities()
                .iterator()
                .next()
                .getAuthority()
                .replace("ROLE_", "");

        String email = authentication.getName();

        // ✅ DRIVER AUTO AVAILABLE
        if ("DRIVER".equals(role)) {
            driverService.updateAvailabilityByEmail(
                    email,
                    DriverAvailability.AVAILABLE
            );
        }

        // ✅ NEW JWT FORMAT (FIX)
        String token = JwtUtil.generateToken(email, role);

        return new AuthResponse(token);
    }
}