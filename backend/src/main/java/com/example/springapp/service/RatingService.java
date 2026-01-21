package com.example.springapp.service;

import com.example.springapp.dto.RatingRequestDto;
import com.example.springapp.dto.RatingResponseDto;

import java.util.List;

public interface RatingService {

    RatingResponseDto submitUserRating(String rideId, RatingRequestDto request, String userEmail);

    RatingResponseDto submitDriverRating(String rideId, RatingRequestDto request, String driverEmail);

    List<RatingResponseDto> getRatingsForUser(String userId);

    List<RatingResponseDto> getRatingsForDriver(String driverId);

    boolean hasUserRatedRide(String rideId, String userEmail);

    boolean hasDriverRatedRide(String rideId, String driverEmail);
}
