package com.example.springapp.dto;

import com.example.springapp.enums.DriverAvailability;

public class DriverDto {

    private String id;
    private String name;
    private String email;
    private String phone;
    private String vehicleNumber;
    private DriverAvailability availability;
    private boolean enabled;
    private Double averageRating;
    private Integer totalRatings;

    private String profilePicture;
    private double latitude;
    private double longitude;
    
    // Verification fields
    private com.example.springapp.enums.VerificationStatus verificationStatus;
    private String drivingLicenseUrl;
    private String vehicleRcUrl;

    public DriverDto() {}

    public DriverDto(String id, String name, String email, String phone,
                     String vehicleNumber, DriverAvailability availability, boolean enabled,
                     Double averageRating, Integer totalRatings, String profilePicture,
                     double latitude, double longitude,
                     com.example.springapp.enums.VerificationStatus verificationStatus,
                     String drivingLicenseUrl, String vehicleRcUrl) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.vehicleNumber = vehicleNumber;
        this.availability = availability;
        this.enabled = enabled;
        this.averageRating = averageRating;
        this.totalRatings = totalRatings;
        this.profilePicture = profilePicture;
        this.latitude = latitude;
        this.longitude = longitude;
        this.verificationStatus = verificationStatus;
        this.drivingLicenseUrl = drivingLicenseUrl;
        this.vehicleRcUrl = vehicleRcUrl;
    }
    
    // Constructor for backward compatibility if needed (but better to just update callers)
    public DriverDto(String id, String name, String email, String phone,
                     String vehicleNumber, DriverAvailability availability, boolean enabled,
                     Double averageRating, Integer totalRatings, String profilePicture,
                     double latitude, double longitude) {
        this(id, name, email, phone, vehicleNumber, availability, enabled, averageRating, totalRatings, profilePicture, latitude, longitude, null, null, null);
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getVehicleNumber() { return vehicleNumber; }
    public void setVehicleNumber(String vehicleNumber) {
        this.vehicleNumber = vehicleNumber;
    }

    public DriverAvailability getAvailability() { return availability; }
    public void setAvailability(DriverAvailability availability) {
        this.availability = availability;
    }

    public boolean isEnabled() {return enabled;}
    public void setEnabled(boolean enabled) {this.enabled = enabled;}

    public Double getAverageRating() { return averageRating; }
    public void setAverageRating(Double averageRating) { this.averageRating = averageRating; }

    public Integer getTotalRatings() { return totalRatings; }
    public void setTotalRatings(Integer totalRatings) { this.totalRatings = totalRatings; }

    public String getProfilePicture() { return profilePicture; }
    public void setProfilePicture(String profilePicture) { this.profilePicture = profilePicture; }

    public double getLatitude() { return latitude; }
    public void setLatitude(double latitude) { this.latitude = latitude; }

    public double getLongitude() { return longitude; }
    public void setLongitude(double longitude) { this.longitude = longitude; }
    
    public com.example.springapp.enums.VerificationStatus getVerificationStatus() { return verificationStatus; }
    public void setVerificationStatus(com.example.springapp.enums.VerificationStatus verificationStatus) { this.verificationStatus = verificationStatus; }

    public String getDrivingLicenseUrl() { return drivingLicenseUrl; }
    public void setDrivingLicenseUrl(String drivingLicenseUrl) { this.drivingLicenseUrl = drivingLicenseUrl; }

    public String getVehicleRcUrl() { return vehicleRcUrl; }
    public void setVehicleRcUrl(String vehicleRcUrl) { this.vehicleRcUrl = vehicleRcUrl; }
}
