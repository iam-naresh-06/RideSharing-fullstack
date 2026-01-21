package com.example.springapp.entity;

import com.example.springapp.enums.RaterType;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.LocalDateTime;

@Document(collection = "ratings")
@CompoundIndex(name = "ride_rater_idx", def = "{'rideId': 1, 'raterType': 1}", unique = true)
public class Rating {

    @Id
    private String id;

    @Field
    private String rideId;

    @Field
    private String raterId;  // ID of the person giving the rating (user or driver)

    @Field
    private RaterType raterType;  // USER or DRIVER

    @Field
    private String rateeId;  // ID of the person being rated

    @Field
    private RaterType rateeType;  // USER or DRIVER

    @Field
    private Integer rating;  // 1-5 stars

    @Field
    private String review;  // Optional review text

    @Field
    private LocalDateTime createdAt;

    public Rating() {
        this.createdAt = LocalDateTime.now();
    }

    public Rating(String rideId, String raterId, RaterType raterType, String rateeId, RaterType rateeType, Integer rating, String review) {
        this.rideId = rideId;
        this.raterId = raterId;
        this.raterType = raterType;
        this.rateeId = rateeId;
        this.rateeType = rateeType;
        this.rating = rating;
        this.review = review;
        this.createdAt = LocalDateTime.now();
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

    public String getRaterId() {
        return raterId;
    }

    public void setRaterId(String raterId) {
        this.raterId = raterId;
    }

    public RaterType getRaterType() {
        return raterType;
    }

    public void setRaterType(RaterType raterType) {
        this.raterType = raterType;
    }

    public String getRateeId() {
        return rateeId;
    }

    public void setRateeId(String rateeId) {
        this.rateeId = rateeId;
    }

    public RaterType getRateeType() {
        return rateeType;
    }

    public void setRateeType(RaterType rateeType) {
        this.rateeType = rateeType;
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
