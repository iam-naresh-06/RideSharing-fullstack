package com.example.springapp.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

@Document(collection = "saved_places")
public class SavedPlace {
    
    @Id
    private String id;

    @Field
    private String userId; // The user who owns this place

    @Field
    private String name; // e.g., "Home", "Work", "Gym"

    @Field
    private String address; // Full human-readable address

    @Field
    private double lat;

    @Field
    private double lng;

    public SavedPlace() {}

    public SavedPlace(String userId, String name, String address, double lat, double lng) {
        this.userId = userId;
        this.name = name;
        this.address = address;
        this.lat = lat;
        this.lng = lng;
    }

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public double getLat() { return lat; }
    public void setLat(double lat) { this.lat = lat; }

    public double getLng() { return lng; }
    public void setLng(double lng) { this.lng = lng; }
}
