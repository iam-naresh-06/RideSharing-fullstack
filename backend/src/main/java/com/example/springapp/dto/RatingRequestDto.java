package com.example.springapp.dto;

public class RatingRequestDto {
    private String rideId;
    private Integer rating;  // 1-5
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
