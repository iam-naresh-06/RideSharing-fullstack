package com.example.springapp.controller;

import com.example.springapp.dto.AuthResponse;
import com.example.springapp.dto.VerifyOtpRequest;
import com.example.springapp.entity.Driver;
import com.example.springapp.entity.User;
import com.example.springapp.enums.UserRole;
import com.example.springapp.repository.DriverRepository;
import com.example.springapp.repository.UserRepository;
import com.example.springapp.security.JwtUtil;
import com.example.springapp.service.DriverService;
import com.example.springapp.service.OtpService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthControllerTest {

    @Mock
    private AuthenticationManager authenticationManager;
    @Mock
    private DriverService driverService;
    @Mock
    private OtpService otpService;
    @Mock
    private UserRepository userRepository;
    @Mock
    private DriverRepository driverRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private JwtUtil jwtUtil;

    private AuthController authController;

    private static final String PHONE = "9876543210";
    private static final String OTP = "123456";

    @BeforeEach
    void setUp() {
        authController = new AuthController(
                authenticationManager,
                driverService,
                otpService,
                userRepository,
                driverRepository,
                passwordEncoder,
                jwtUtil,
                false
        );
    }

    private User user(boolean enabled) {
        User user = new User();
        user.setId("user-1");
        user.setName("Rider");
        user.setPhone(PHONE);
        user.setRole(UserRole.USER);
        user.setEnabled(enabled);
        return user;
    }

    private Driver driver(boolean enabled) {
        Driver driver = new Driver();
        driver.setId("driver-1");
        driver.setName("Driver");
        driver.setPhone(PHONE);
        driver.setEnabled(enabled);
        return driver;
    }

    @Test
    void verifyOtpReturnsTokenForExistingEnabledUser() {
        when(otpService.validateOtp(PHONE, OTP)).thenReturn(true);
        when(userRepository.findByPhone(PHONE)).thenReturn(Optional.of(user(true)));
        when(jwtUtil.generateToken(PHONE, "USER")).thenReturn("jwt-token");

        AuthResponse response = authController.verifyOtp(new VerifyOtpRequest(PHONE, OTP, "USER"));

        assertEquals("jwt-token", response.getToken());
        assertFalse(response.isNewUser());
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void verifyOtpRejectsDisabledUser() {
        when(otpService.validateOtp(PHONE, OTP)).thenReturn(true);
        when(userRepository.findByPhone(PHONE)).thenReturn(Optional.of(user(false)));

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> authController.verifyOtp(new VerifyOtpRequest(PHONE, OTP, "USER"))
        );

        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
        assertEquals("User account disabled", ex.getReason());
        verify(userRepository, never()).save(any(User.class));
        verifyNoInteractions(jwtUtil);
    }

    @Test
    void verifyOtpAutoRegistersNewUser() {
        when(otpService.validateOtp(PHONE, OTP)).thenReturn(true);
        when(userRepository.findByPhone(PHONE)).thenReturn(Optional.empty());
        when(passwordEncoder.encode("PHONE_AUTH_USER")).thenReturn("encoded");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User saved = invocation.getArgument(0);
            saved.setId("new-user");
            return saved;
        });
        when(jwtUtil.generateToken(PHONE, "USER")).thenReturn("new-jwt");

        AuthResponse response = authController.verifyOtp(new VerifyOtpRequest(PHONE, OTP, "USER"));

        assertEquals("new-jwt", response.getToken());
        assertTrue(response.isNewUser());

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(captor.capture());
        User saved = captor.getValue();
        assertEquals("New User", saved.getName());
        assertEquals(PHONE, saved.getPhone());
        assertEquals(UserRole.USER, saved.getRole());
        assertEquals("encoded", saved.getPassword());
        assertTrue(saved.isEnabled());
    }

    @Test
    void verifyOtpRejectsDisabledDriver() {
        when(otpService.validateOtp(PHONE, OTP)).thenReturn(true);
        when(driverRepository.findByPhone(PHONE)).thenReturn(Optional.of(driver(false)));
        when(userRepository.findByPhone(PHONE)).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> authController.verifyOtp(new VerifyOtpRequest(PHONE, OTP, "DRIVER"))
        );

        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
        assertEquals("Driver account disabled", ex.getReason());
        verify(driverRepository, never()).save(any(Driver.class));
        verify(userRepository, never()).save(any(User.class));
        verifyNoInteractions(jwtUtil);
    }

    @Test
    void verifyOtpRejectsEnabledDriverWithDisabledLinkedUser() {
        when(otpService.validateOtp(PHONE, OTP)).thenReturn(true);
        when(driverRepository.findByPhone(PHONE)).thenReturn(Optional.of(driver(true)));
        when(userRepository.findByPhone(PHONE)).thenReturn(Optional.of(user(false)));

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> authController.verifyOtp(new VerifyOtpRequest(PHONE, OTP, "DRIVER"))
        );

        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
        assertEquals("Driver account disabled", ex.getReason());
        verifyNoInteractions(jwtUtil);
    }

    @Test
    void verifyOtpDriverLoginCreatesMissingLinkedUser() {
        Driver existingDriver = driver(true);
        when(otpService.validateOtp(PHONE, OTP)).thenReturn(true);
        when(driverRepository.findByPhone(PHONE)).thenReturn(Optional.of(existingDriver));
        when(userRepository.findByPhone(PHONE)).thenReturn(Optional.empty());
        when(passwordEncoder.encode("PHONE_AUTH_DRIVER")).thenReturn("encoded");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(jwtUtil.generateToken(PHONE, "DRIVER")).thenReturn("driver-jwt");

        AuthResponse response = authController.verifyOtp(new VerifyOtpRequest(PHONE, OTP, "DRIVER"));

        assertEquals("driver-jwt", response.getToken());
        assertFalse(response.isNewUser());
        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(captor.capture());
        assertEquals(UserRole.DRIVER, captor.getValue().getRole());
        assertEquals(PHONE, captor.getValue().getPhone());
    }

    @Test
    void verifyOtpRejectsInvalidOtpWithoutTouchingAccounts() {
        when(otpService.validateOtp(PHONE, OTP)).thenReturn(false);

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> authController.verifyOtp(new VerifyOtpRequest(PHONE, OTP, "USER"))
        );

        assertEquals(HttpStatus.UNAUTHORIZED, ex.getStatusCode());
        verifyNoInteractions(userRepository, driverRepository, jwtUtil);
    }
}
