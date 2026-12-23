package com.example.springapp.controller;

import com.example.springapp.dto.AuthResponse;
import com.example.springapp.dto.LoginRequest;
import com.example.springapp.dto.OtpSendResponse;
import com.example.springapp.dto.SendOtpRequest;
import com.example.springapp.dto.VerifyOtpRequest;
import com.example.springapp.enums.DriverAvailability;
import com.example.springapp.enums.UserRole;
import com.example.springapp.security.JwtUtil;
import com.example.springapp.service.DriverService;
import com.example.springapp.entity.User;
import com.example.springapp.entity.Driver;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final DriverService driverService;
    private final com.example.springapp.service.OtpService otpService;
    private final com.example.springapp.repository.UserRepository userRepository;
    private final com.example.springapp.repository.DriverRepository driverRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final boolean exposeOtpCode;

    public AuthController(
            AuthenticationManager authenticationManager,
            DriverService driverService,
            com.example.springapp.service.OtpService otpService,
            com.example.springapp.repository.UserRepository userRepository,
            com.example.springapp.repository.DriverRepository driverRepository,
            PasswordEncoder passwordEncoder,
            JwtUtil jwtUtil,
            @Value("${app.otp.expose-code:false}") boolean exposeOtpCode
    ) {
        this.authenticationManager = authenticationManager;
        this.driverService = driverService;
        this.otpService = otpService;
        this.userRepository = userRepository;
        this.driverRepository = driverRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.exposeOtpCode = exposeOtpCode;
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {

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
            // driverService.updateAvailabilityByIdentifier(
            //         email,
            //         DriverAvailability.AVAILABLE
            // );
        }

        // ✅ NEW JWT FORMAT (FIX)
        String token = jwtUtil.generateToken(email, role);

        return new AuthResponse(token);
    }

    // ================= PHONE OTP ENDPOINTS =================

    @PostMapping("/send-otp")
    public OtpSendResponse sendOtp(@Valid @RequestBody SendOtpRequest request) {
        String code = otpService.generateOtp(request.getPhone());
        // Expose the code in the response ONLY when explicitly enabled for local/demo use.
        return new OtpSendResponse(
                "OTP sent successfully",
                exposeOtpCode ? code : null
        );
    }

    @PostMapping("/verify-otp")
    public AuthResponse verifyOtp(@Valid @RequestBody VerifyOtpRequest request) {
        String phone = request.getPhone();
        String otp = request.getOtp();
        String roleParam = request.getRole() == null ? "USER" : request.getRole();

        boolean isValid = otpService.validateOtp(phone, otp);
        if (!isValid) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid or expired OTP");
        }

        boolean isNewUser = false;
        String tokenSubject = phone; // JWT uses Phone
        String role = roleParam;

        // ================= USER LOGIC =================
        if ("USER".equalsIgnoreCase(roleParam)) {
            Optional<User> userOpt = userRepository.findByPhone(phone);
            User user;

            if (userOpt.isPresent()) {
                user = userOpt.get();
                if (!user.isEnabled()) {
                    throw new ResponseStatusException(HttpStatus.FORBIDDEN, "User account disabled");
                }
            } else {
                // AUTO REGISTER NEW USER
                user = new User();
                user.setName("New User"); // Placeholder
                user.setPhone(phone);
                user.setRole(UserRole.USER);
                user.setEnabled(true);
                // No password needed for phone only, but maybe set a random one or leave null if handled
                user.setPassword(passwordEncoder.encode("PHONE_AUTH_USER")); 
                user = userRepository.save(user);
                isNewUser = true;
            }
            role = "USER";
        } 
        
        // ================= DRIVER LOGIC =================
        else if ("DRIVER".equalsIgnoreCase(roleParam)) {
            Optional<Driver> driverOpt = driverRepository.findByPhone(phone);
            Optional<User> linkedUserOpt = userRepository.findByPhone(phone);
            Driver driver;

            // Disabled accounts must not be able to obtain a fresh token via OTP.
            if (driverOpt.isPresent() && !driverOpt.get().isEnabled()) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Driver account disabled");
            }
            if (linkedUserOpt.isPresent() && !linkedUserOpt.get().isEnabled()) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Driver account disabled");
            }

            if (driverOpt.isPresent()) {
                driver = driverOpt.get();
                // Update availability
                // driverService.updateAvailabilityByIdentifier(phone, DriverAvailability.AVAILABLE); // Don't auto-available on login anymore
            } else {
                // AUTO REGISTER NEW DRIVER
                driver = new Driver();
                driver.setName("New Driver"); // Placeholder
                driver.setPhone(phone);
                driver.setVehicleNumber("Pending");
                driver.setAvailability(DriverAvailability.UNAVAILABLE);
                driver.setVerificationStatus(com.example.springapp.enums.VerificationStatus.INCOMPLETE);
                driver.setEnabled(true);
                driver.setPassword(passwordEncoder.encode("PHONE_AUTH_DRIVER"));
                driver = driverRepository.save(driver);
                isNewUser = true;
            }

            // Ensure User entity exists for this Driver (Needed for UserService)
            if (linkedUserOpt.isEmpty()) {
                User userDriver = new User();
                userDriver.setName(driver.getName());
                userDriver.setPhone(phone);
                userDriver.setRole(UserRole.DRIVER);
                userDriver.setEnabled(true);
                userDriver.setPassword(passwordEncoder.encode("PHONE_AUTH_DRIVER"));
                userRepository.save(userDriver);
            }
            role = "DRIVER";
            
            // Determine status string
            String status = driver.getVerificationStatus() != null ? driver.getVerificationStatus().name() : "INCOMPLETE";
            
            // Fix for users stuck in PENDING without documents
            if ("PENDING".equals(status) && (driver.getDrivingLicenseUrl() == null || driver.getDrivingLicenseUrl().isEmpty())) {
                status = "INCOMPLETE";
            }
            
             String token = jwtUtil.generateToken(tokenSubject, role);
             return new AuthResponse(token, isNewUser, status);
        }

        String token = jwtUtil.generateToken(tokenSubject, role);
        return new AuthResponse(token, isNewUser);
    }
}