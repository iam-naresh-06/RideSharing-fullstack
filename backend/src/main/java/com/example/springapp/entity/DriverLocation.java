package com.example.springapp.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import java.time.LocalDateTime;

@Document(collection = "driver_locations")
public class DriverLocation {

    @Id
    private String id;

    @Field("ride_id")
    private String rideId;

    @Field("latitude")
    private Double latitude;

    @Field("longitude")
    private Double longitude;

    @Field("updated_at")
    private LocalDateTime updatedAt;

    // ===== GETTERS =====

    public String getId() {
        return id;
    }

    public String getRideId() {
        return rideId;
    }

    public Double getLatitude() {
        return latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    // ===== SETTERS =====

    public void setId(String id) {
        this.id = id;
    }

    public void setRideId(String rideId) {
        this.rideId = rideId;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}