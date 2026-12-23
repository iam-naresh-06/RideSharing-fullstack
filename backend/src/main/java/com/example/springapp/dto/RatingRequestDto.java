package com.example.springapp.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class RatingRequestDto {
    @NotBlank(message = "Ride ID is required")
    private String rideId;

    @NotNull(message = "Rating is required")
    @Min(value = 1, message = "Rating must be between 1 and 5")
    @Max(value = 5, message = "Rating must be between 1 and 5")
    private Integer rating;  // 1-5

    @Size(max = 1000, message = "Review must be at most 1000 characters")
    private String review;   // Optional

    public RatingRequestDto() {}

    public RatingRequestDto(String rideId, Integer rating, String review) {
        this.rideId = rideId;
        this.rating = rating;
        this.review = review;
    }

    // Getters and Setters
    public String getRideId() {
        return rideId;
    }

    public void setRideId(String rideId) {
        this.rideId = rideId;
    }

    public Integer getRating() {
        return rating;
    }

    public void setRating(Integer rating) {
        this.rating = rating;
    }

    public String getReview() {
        return review;
    }

    public void setReview(String review) {
        this.review = review;
    }
}
