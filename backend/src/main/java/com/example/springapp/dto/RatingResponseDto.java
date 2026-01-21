package com.example.springapp.dto;

import com.example.springapp.enums.RaterType;
import java.time.LocalDateTime;

public class RatingResponseDto {
    private String id;
    private String rideId;
    private String raterName;
    private RaterType raterType;
    private Integer rating;
    private String review;
    private LocalDateTime createdAt;

    public RatingResponseDto() {}

    public RatingResponseDto(String id, String rideId, String raterName, RaterType raterType, Integer rating, String review, LocalDateTime createdAt) {
        this.id = id;
        this.rideId = rideId;
        this.raterName = raterName;
        this.raterType = raterType;
        this.rating = rating;
        this.review = review;
        this.createdAt = createdAt;
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getRideId() {
        return rideId;
    }

    public void setRideId(String rideId) {
        this.rideId = rideId;
    }

    public String getRaterName() {
        return raterName;
    }

    public void setRaterName(String raterName) {
        this.raterName = raterName;
    }

    public RaterType getRaterType() {
        return raterType;
    }

    public void setRaterType(RaterType raterType) {
        this.raterType = raterType;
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

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
