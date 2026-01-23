package com.example.springapp.dto;

import com.example.springapp.enums.RideStatus;

public class RideResponseDto {

    private String id;

    private String userName;
    private String userPhone;
    private Double userRating;

    private String userEmail;
    private String userProfilePicture;

    private String driverEmail;
    private String driverProfilePicture;

    private String driverName;
    private String driverPhone;
    private String vehicleNumber;

    private Double pickupLat;
    private Double pickupLng;
    private String pickupAddress;

    private Double dropLat;
    private Double dropLng;
    private String dropAddress;

    private Double distance;
    private Double fare;

    private RideStatus status;
    private com.example.springapp.enums.VehicleType vehicleType;
    private String otp;

    private Long createdAt;
    private Long startedAt;
    private Long completedAt;

    // ================= GETTERS =================

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }

    public String getUserPhone() { return userPhone; }
    public void setUserPhone(String userPhone) { this.userPhone = userPhone; }

    public Double getUserRating() { return userRating; }
    public void setUserRating(Double userRating) { this.userRating = userRating; }

    public String getUserEmail() {
        return userEmail;
    }

    public String getDriverEmail() {
        return driverEmail;
    }

    public String getUserProfilePicture() { return userProfilePicture; }
    public void setUserProfilePicture(String userProfilePicture) { this.userProfilePicture = userProfilePicture; }

    public String getDriverProfilePicture() { return driverProfilePicture; }
    public void setDriverProfilePicture(String driverProfilePicture) { this.driverProfilePicture = driverProfilePicture; }

    public Double getPickupLat() {
        return pickupLat;
    }

    public Double getPickupLng() {
        return pickupLng;
    }

    public String getPickupAddress() {
        return pickupAddress;
    }

    public Double getDropLat() {
        return dropLat;
    }

    public Double getDropLng() {
        return dropLng;
    }

    public String getDropAddress() {
        return dropAddress;
    }

    public Double getDistance() {
        return distance;
    }

    public Double getFare() {
        return fare;
    }

    public RideStatus getStatus() {
        return status;
    }

    public Long getCreatedAt() {
        return createdAt;
    }

    public Long getStartedAt() {
        return startedAt;
    }

    public Long getCompletedAt() {
        return completedAt;
    }

    // ================= SETTERS =================



    public void setUserEmail(String userEmail) {
        this.userEmail = userEmail;
    }

    public void setDriverEmail(String driverEmail) {
        this.driverEmail = driverEmail;
    }

    public void setPickupLat(Double pickupLat) {
        this.pickupLat = pickupLat;
    }

    public void setPickupLng(Double pickupLng) {
        this.pickupLng = pickupLng;
    }

    public void setPickupAddress(String pickupAddress) {
        this.pickupAddress = pickupAddress;
    }

    public void setDropLat(Double dropLat) {
        this.dropLat = dropLat;
    }

    public void setDropLng(Double dropLng) {
        this.dropLng = dropLng;
    }

    public void setDropAddress(String dropAddress) {
        this.dropAddress = dropAddress;
    }

    public void setDistance(Double distance) {
        this.distance = distance;
    }

    public void setFare(Double fare) {
        this.fare = fare;
    }

    public void setStatus(RideStatus status) {
        this.status = status;
    }

    public com.example.springapp.enums.VehicleType getVehicleType() { return vehicleType; }
    public void setVehicleType(com.example.springapp.enums.VehicleType vehicleType) { this.vehicleType = vehicleType; }

    public String getOtp() { return otp; }
    public void setOtp(String otp) { this.otp = otp; }

    public void setCreatedAt(Long createdAt) {
        this.createdAt = createdAt;
    }

    public void setStartedAt(Long startedAt) {
        this.startedAt = startedAt;
    }

    public void setCompletedAt(Long completedAt) {
        this.completedAt = completedAt;
    }

    public String getDriverName() { return driverName; }
    public void setDriverName(String driverName) { this.driverName = driverName; }

    public String getDriverPhone() { return driverPhone; }
    public void setDriverPhone(String driverPhone) { this.driverPhone = driverPhone; }

    public String getVehicleNumber() { return vehicleNumber; }
    public void setVehicleNumber(String vehicleNumber) { this.vehicleNumber = vehicleNumber; }
}