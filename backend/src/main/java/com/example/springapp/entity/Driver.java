package com.example.springapp.entity;

import com.example.springapp.enums.DriverAvailability;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

@Document(collection = "drivers")
public class Driver {

    @Id
    private String id;

    @Field
    private String name;

    @Indexed(unique = true, sparse = true)
    @Field
    private String email;

    @Field
    private String password;

    @Indexed(unique = true)
    @Field
    private String phone;

    @Field
    private String vehicleNumber;

    @Field
    private boolean enabled = true;

    @Field
    private DriverAvailability availability = DriverAvailability.UNAVAILABLE;

    @Field
    private com.example.springapp.enums.VerificationStatus verificationStatus = com.example.springapp.enums.VerificationStatus.PENDING;

    @Field
    private String drivingLicenseUrl;

    @Field
    private String vehicleRcUrl;

    @Field
    private String aadharNumber;

    @Field
    private String licenseNumber;

    @Field
    private String rcNumber;

    @Field
    private String aadharUrl;
    
    @Field
    private String vehicleType; // e.g., Car, Bike, Auto

    @Field
    private String vehicleModel; // e.g., Swift Dzire, Honda City

    @Field
    private double latitude;
    @Field
    private double longitude;

    // Rating fields
    @Field
    private Double averageRating = 0.0;

    @Field
    private Integer totalRatings = 0;

    @Field
    private Double totalRatingScore = 0.0;

    @Field
    private String profilePicture;

    public Driver() {}

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getVehicleNumber() { return vehicleNumber; }
    public void setVehicleNumber(String vehicleNumber) { this.vehicleNumber = vehicleNumber; }

    public DriverAvailability getAvailability() { return availability; }
    public void setAvailability(DriverAvailability availability) { this.availability = availability; }

    public boolean isEnabled() {return enabled;}
    public void setEnabled(boolean enabled) {this.enabled = enabled;}

    public double getLatitude() { return latitude; }
    public void setLatitude(double latitude) { this.latitude = latitude; }
    public double getLongitude() { return longitude; }
    public void setLongitude(double longitude) { this.longitude = longitude; }

    public Double getAverageRating() { return averageRating; }
    public void setAverageRating(Double averageRating) { this.averageRating = averageRating; }

    public Integer getTotalRatings() { return totalRatings; }
    public void setTotalRatings(Integer totalRatings) { this.totalRatings = totalRatings; }

    public Double getTotalRatingScore() { return totalRatingScore; }
    public void setTotalRatingScore(Double totalRatingScore) { this.totalRatingScore = totalRatingScore; }

    public String getProfilePicture() { return profilePicture; }
    public void setProfilePicture(String profilePicture) { this.profilePicture = profilePicture; }

    public com.example.springapp.enums.VerificationStatus getVerificationStatus() { return verificationStatus; }
    public void setVerificationStatus(com.example.springapp.enums.VerificationStatus verificationStatus) { this.verificationStatus = verificationStatus; }

    public String getDrivingLicenseUrl() { return drivingLicenseUrl; }
    public void setDrivingLicenseUrl(String drivingLicenseUrl) { this.drivingLicenseUrl = drivingLicenseUrl; }

    public String getVehicleRcUrl() { return vehicleRcUrl; }
    public void setVehicleRcUrl(String vehicleRcUrl) { this.vehicleRcUrl = vehicleRcUrl; }

    public String getAadharNumber() { return aadharNumber; }
    public void setAadharNumber(String aadharNumber) { this.aadharNumber = aadharNumber; }

    public String getLicenseNumber() { return licenseNumber; }
    public void setLicenseNumber(String licenseNumber) { this.licenseNumber = licenseNumber; }

    public String getRcNumber() { return rcNumber; }
    public void setRcNumber(String rcNumber) { this.rcNumber = rcNumber; }

    public String getAadharUrl() { return aadharUrl; }
    public void setAadharUrl(String aadharUrl) { this.aadharUrl = aadharUrl; }

    public String getVehicleType() { return vehicleType; }
    public void setVehicleType(String vehicleType) { this.vehicleType = vehicleType; }

    public String getVehicleModel() { return vehicleModel; }
    public void setVehicleModel(String vehicleModel) { this.vehicleModel = vehicleModel; }
}
