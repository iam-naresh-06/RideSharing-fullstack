package com.example.springapp.controller;

import com.example.springapp.dto.CreateRideRequest;
import com.example.springapp.dto.RideResponseDto;
import com.example.springapp.service.RideService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rides")
@CrossOrigin("http://localhost:3000")
public class RideController {

    private final RideService rideService;

    public RideController(RideService rideService) {
        this.rideService = rideService;
    }

    // ================= USER =================

    // REQUEST RIDE
    @PostMapping
    public RideResponseDto requestRide(
            @RequestBody CreateRideRequest request,
            Authentication authentication
    ) {
        String email = authentication.getName(); // ✅ already email
        return rideService.requestRide(request, email);
    }

    // VIEW USER RIDES
    @GetMapping("/user")
    public List<RideResponseDto> getUserRides(Authentication authentication) {
        String email = authentication.getName();
        return rideService.getUserRidesByEmail(email);
    }

    // ================= DRIVER =================

    // VIEW DRIVER RIDES
    @GetMapping("/driver")
    public List<RideResponseDto> getDriverRides(Authentication authentication) {
        String email = authentication.getName();
        return rideService.getDriverRidesByEmail(email);
    }

    // VIEW AVAILABLE RIDES
    @GetMapping("/available")
    public List<RideResponseDto> getAvailableRides(Authentication authentication) {
        return rideService.getAvailableRides();
    }


    // ASSIGN RIDE
    @PostMapping("/{rideId}/assign")
    public RideResponseDto assignRide(
            @PathVariable Long rideId,
            Authentication authentication
    ) {
        String email = authentication.getName();
        return rideService.assignDriverByEmail(rideId, email);
    }

    @PostMapping("/{rideId}/start")
    public RideResponseDto startRide(@PathVariable Long rideId,
        Authentication authentication) {
        String email = authentication.getName();
        return rideService.startRide(rideId, email);
    }

    @PostMapping("/{rideId}/complete")
    public RideResponseDto completeRide(@PathVariable Long rideId) {
        return rideService.completeRide(rideId);
    }

    // DRIVER ACCEPT RIDE
    @PostMapping("/{rideId}/accept")
    public RideResponseDto acceptRide(
            @PathVariable Long rideId,
            Authentication authentication
    ) {
        String email = authentication.getName();
        return rideService.acceptRide(rideId, email);
    }

    // DRIVER DECLINE RIDE
    @PostMapping("/{rideId}/decline")
    public RideResponseDto declineRide(
            @PathVariable Long rideId,
            Authentication authentication
    ) {
        String email = authentication.getName();
        return rideService.declineRide(rideId, email);
    }


}
