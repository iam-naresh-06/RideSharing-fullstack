package com.example.springapp.controller;

import com.example.springapp.dto.RideResponseDto;
import com.example.springapp.exception.GlobalExceptionHandler;
import com.example.springapp.service.RideService;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class RideControllerTest {

    private final RideService rideService = mock(RideService.class);

    private final UsernamePasswordAuthenticationToken userAuth = new UsernamePasswordAuthenticationToken(
            "9000000001",
            null,
            List.of(new SimpleGrantedAuthority("ROLE_USER"))
    );

    private final UsernamePasswordAuthenticationToken driverAuth = new UsernamePasswordAuthenticationToken(
            "9333333333",
            null,
            List.of(new SimpleGrantedAuthority("ROLE_DRIVER"))
    );

    private MockMvc mvc() {
        RideController controller = new RideController(rideService);
        return MockMvcBuilders.standaloneSetup(controller)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    private String validRideJson(String paymentMethod) {
        return """
                {
                  "pickupLocation": "Pickup point",
                  "pickupLat": 12.97,
                  "pickupLng": 77.59,
                  "pickupAddress": "12 Main St",
                  "dropLocation": "Drop point",
                  "dropLat": 12.99,
                  "dropLng": 77.61,
                  "dropAddress": "34 Second St",
                  "distance": 8.5,
                  "fare": 100.0,
                  "vehicleType": "CAR",
                  "paymentMethod": "%s"
                }
                """.formatted(paymentMethod);
    }

    @Test
    void requestRideRejectsUnsupportedPaymentMethod() throws Exception {
        mvc().perform(post("/api/rides")
                        .principal(userAuth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validRideJson("BITCOIN")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message")
                        .value("Validation failed: Payment method must be CASH, WALLET or UPI"));

        verifyNoInteractions(rideService);
    }

    @Test
    void requestRideUsesAuthenticatedPrincipalAndReturnsOtpToRider() throws Exception {
        RideResponseDto response = new RideResponseDto();
        response.setId("ride-1");
        response.setStatus(com.example.springapp.enums.RideStatus.REQUESTED);
        response.setOtp("1234");
        response.setFare(250.0);

        when(rideService.requestRide(any(com.example.springapp.dto.CreateRideRequest.class), eq("9000000001")))
                .thenReturn(response);

        mvc().perform(post("/api/rides")
                        .principal(userAuth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validRideJson("CASH")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("ride-1"))
                .andExpect(jsonPath("$.otp").value("1234"))
                .andExpect(jsonPath("$.fare").value(250.0));

        verify(rideService).requestRide(any(com.example.springapp.dto.CreateRideRequest.class), eq("9000000001"));
    }

    @Test
    void startRidePassesOtpQueryParameterAndPrincipal() throws Exception {
        RideResponseDto response = new RideResponseDto();
        response.setId("ride-1");
        response.setStatus(com.example.springapp.enums.RideStatus.STARTED);

        when(rideService.startRide("ride-1", "9333333333", "1234")).thenReturn(response);

        mvc().perform(post("/api/rides/ride-1/start")
                        .param("otp", "1234")
                        .principal(driverAuth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("STARTED"))
                .andExpect(jsonPath("$.otp").doesNotExist());

        verify(rideService).startRide("ride-1", "9333333333", "1234");
    }
}
