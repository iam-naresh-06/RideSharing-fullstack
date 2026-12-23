package com.example.springapp.controller;

import com.example.springapp.dto.CreateRideRequest;
import com.example.springapp.dto.RideResponseDto;
import com.example.springapp.security.SecurityUtils;
import com.example.springapp.service.RideService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;


import java.util.List;

@RestController
@RequestMapping("/api/rides")
public class RideController {

    private final RideService rideService;

    public RideController(RideService rideService) {
        this.rideService = rideService;
    }

    // ===== USER =====

    @PostMapping
    public RideResponseDto requestRide(
            @Valid @RequestBody CreateRideRequest request,
            Authentication authentication
    ) {
        String email = authentication.getName();
        return rideService.requestRide(request, email);
    }
    
    @GetMapping("/estimate")
    public double getFareEstimate(@RequestParam String type, @RequestParam double distance) {
        return rideService.estimateFare(type, distance);
    }

    @GetMapping("/user")
    public List<RideResponseDto> getUserRides(Authentication authentication) {
        return rideService.getUserRidesByEmail(authentication.getName());
    }

    @PostMapping("/{rideId}/cancel")
    public RideResponseDto cancelRide(
            @PathVariable String rideId,
            Authentication authentication
    ) {
        return rideService.cancelRide(rideId, authentication.getName());
    }

    // ===== DRIVER =====

    @GetMapping("/driver")
    public List<RideResponseDto> getDriverRides(Authentication authentication) {
        return rideService.getDriverRidesByEmail(authentication.getName());
    }

    @GetMapping("/available")
    public List<RideResponseDto> getAvailableRides() {
        return rideService.getAvailableRides();
    }

    @PostMapping("/{rideId}/assign")
    public RideResponseDto assignRide(
            @PathVariable String rideId,
            Authentication authentication
    ) {
        return rideService.assignDriverByEmail(rideId, authentication.getName());
    }

    @PostMapping("/{rideId}/accept")
    public RideResponseDto acceptRide(
            @PathVariable String rideId,
            Authentication authentication
    ) {
        return rideService.acceptRide(rideId, authentication.getName());
    }

    @PostMapping("/{rideId}/decline")
    public RideResponseDto declineRide(
            @PathVariable String rideId,
            Authentication authentication
    ) {
        return rideService.declineRide(rideId, authentication.getName());
    }

    @PostMapping("/{rideId}/start")
    public RideResponseDto startRide(
            @PathVariable String rideId,
            @RequestParam String otp,
            Authentication authentication
    ) {
        return rideService.startRide(rideId, authentication.getName(), otp);
    }

    @PostMapping("/{rideId}/complete")
    public RideResponseDto completeRide(@PathVariable String rideId, Authentication authentication) {
        return rideService.completeRide(rideId, authentication.getName());
    }

    @PostMapping("/{rideId}/sos")
    public void triggerSos(@PathVariable String rideId, Authentication authentication) {
        rideService.triggerSos(rideId, authentication.getName(), SecurityUtils.isAdmin(authentication));
    }
}