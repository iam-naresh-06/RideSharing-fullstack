package com.example.springapp.security;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Verifies the URL-level security rules and JSON error responses without
 * touching the database (requests are rejected before any controller/service runs,
 * or handled by validation/feature-flag checks).
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SecurityRulesIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtUtil jwtUtil;

    private String bearer(String subject, String role) {
        return "Bearer " + jwtUtil.generateToken(subject, role);
    }

    @Test
    void unauthenticatedRequestToProtectedApiReturns401Json() throws Exception {
        mockMvc.perform(get("/api/rides/user"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message").value("Authentication required"));
    }

    @Test
    void invalidJwtReturns401Json() throws Exception {
        mockMvc.perform(get("/api/rides/user")
                        .header("Authorization", "Bearer not-a-real-token"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message").value("Invalid or expired token"));
    }

    @Test
    void userCannotAccessAdminEndpoints() throws Exception {
        mockMvc.perform(get("/api/admin/analytics")
                        .header("Authorization", bearer("user@example.com", "USER")))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.message").value("You do not have permission to access this resource"));
    }

    @Test
    void userCannotAccessDriverSelfService() throws Exception {
        mockMvc.perform(get("/api/drivers/me")
                        .header("Authorization", bearer("user@example.com", "USER")))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));
    }

    @Test
    void adminCannotUseDriverSelfService() throws Exception {
        mockMvc.perform(get("/api/drivers/me")
                        .header("Authorization", bearer("admin@example.com", "ADMIN")))
                .andExpect(status().isForbidden());
    }

    @Test
    void driverCannotCreateRide() throws Exception {
        mockMvc.perform(post("/api/rides")
                        .header("Authorization", bearer("driver@example.com", "DRIVER"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"pickupLocation\":\"A\",\"dropLocation\":\"B\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void driverCannotListDriversByAvailability() throws Exception {
        mockMvc.perform(get("/api/drivers/availability/AVAILABLE")
                        .header("Authorization", bearer("driver@example.com", "DRIVER")))
                .andExpect(status().isForbidden());
    }

    @Test
    void userCannotPostDriverLocation() throws Exception {
        mockMvc.perform(post("/api/driver-location/ride-1")
                        .header("Authorization", bearer("user@example.com", "USER"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"latitude\":12.9,\"longitude\":77.6}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void uploadPhotoRequiresAuthentication() throws Exception {
        mockMvc.perform(multipart("/api/users/upload-photo"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void sendOtpValidatesPhoneNumberAndReturnsJson() throws Exception {
        mockMvc.perform(post("/api/auth/send-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"phone\":\"123\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message")
                        .value("Validation failed: Phone number must be exactly 10 digits"));
    }

    @Test
    void walletTopUpIsDisabledByDefault() throws Exception {
        mockMvc.perform(post("/api/wallet/add")
                        .header("Authorization", bearer("user@example.com", "USER"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amount\": 10}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message")
                        .value("Wallet top-up is disabled. This is a demo-only endpoint."));
    }
}
