package com.example.springapp.controller;

import com.example.springapp.dto.RatingRequestDto;
import com.example.springapp.dto.RatingResponseDto;
import com.example.springapp.service.RatingService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ratings")
public class RatingController {

    private final RatingService ratingService;

    public RatingController(RatingService ratingService) {
        this.ratingService = ratingService;
    }

    // User rates driver
    @PostMapping("/user/{rideId}")
    public RatingResponseDto submitUserRating(
            @PathVariable String rideId,
            @Valid @RequestBody RatingRequestDto request,
            Authentication authentication
    ) {
        String userEmail = authentication.getName();
        return ratingService.submitUserRating(rideId, request, userEmail);
    }

    // Driver rates user
    @PostMapping("/driver/{rideId}")
    public RatingResponseDto submitDriverRating(
            @PathVariable String rideId,
            @Valid @RequestBody RatingRequestDto request,
            Authentication authentication
    ) {
        String driverEmail = authentication.getName();
        return ratingService.submitDriverRating(rideId, request, driverEmail);
    }

    // Get ratings for a user
    @GetMapping("/user/{userId}")
    public List<RatingResponseDto> getUserRatings(@PathVariable String userId) {
        return ratingService.getRatingsForUser(userId);
    }

    // Get ratings for a driver
    @GetMapping("/driver/{driverId}")
    public List<RatingResponseDto> getDriverRatings(@PathVariable String driverId) {
        return ratingService.getRatingsForDriver(driverId);
    }

    // Check if ride has been rated
    @GetMapping("/ride/{rideId}/check")
    public Map<String, Boolean> checkRideRatingStatus(
            @PathVariable String rideId,
            Authentication authentication
    ) {
        String email = authentication.getName();
        Map<String, Boolean> status = new HashMap<>();
        
        // Try to determine if user or driver based on email
        // This is a simplified check - you might want to improve this
        boolean userRated = ratingService.hasUserRatedRide(rideId, email);
        boolean driverRated = ratingService.hasDriverRatedRide(rideId, email);
        
        status.put("userRated", userRated);
        status.put("driverRated", driverRated);
        
        return status;
    }
}
