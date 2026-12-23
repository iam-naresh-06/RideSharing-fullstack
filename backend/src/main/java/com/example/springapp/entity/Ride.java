package com.example.springapp.entity;

import com.example.springapp.enums.RideStatus;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.DBRef;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.LocalDateTime;

@Document(collection = "rides")
public class Ride {

    @Id
    private String id;

    /* ================= RELATIONS ================= */

    @DBRef
    @Field("user")
    private User user;

    @DBRef
    @Field("driver")
    private Driver driver;

    /* ================= LOCATIONS ================= */

    @Field("pickup_location")
    private String pickupLocation;

    @Field("drop_location")
    private String dropLocation;

    @Field("pickup_address")
    private String pickupAddress;

    @Field("drop_address")
    private String dropAddress;

    @Field
    private Double pickupLat;

    @Field
    private Double pickupLng;

    @Field
    private Double dropLat;

    @Field
    private Double dropLng;

    /* ================= META ================= */

    @Field
    private Double distance;

    @Field
    private Double fare;

    @Field
    private RideStatus status;
    
    @Field
    private com.example.springapp.enums.VehicleType vehicleType;

    @Field
    private String otp;

    @Field("payment_method")
    private String paymentMethod;

    @Field("sos_triggered")
    private boolean sosTriggered;

    /* ================= DENORMALIZED EMAILS ================= */

    @Field("user_email")
    private String userEmail;

    @Field("driver_email")
    private String driverEmail;

    /* ================= TIMESTAMPS ================= */

    private LocalDateTime createdAt;
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;

    public Ride() {
        this.createdAt = LocalDateTime.now();
        this.status = RideStatus.REQUESTED;
    }

    /* ================= GETTERS & SETTERS ================= */

    public String getId() {
        return id;
    }
    public void setId(String id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
        this.userEmail = accountIdentifier(user != null ? user.getEmail() : null,
                user != null ? user.getPhone() : null);
    }

    public Driver getDriver() {
        return driver;
    }

    public void setDriver(Driver driver) {
        this.driver = driver;
        this.driverEmail = accountIdentifier(driver != null ? driver.getEmail() : null,
                driver != null ? driver.getPhone() : null);
    }

    /**
     * Denormalized account key used for ride lookups. Matches the JWT subject:
     * email for password accounts, phone for OTP-only accounts.
     */
    private static String accountIdentifier(String email, String phone) {
        if (email != null && !email.isBlank()) {
            return email;
        }
        if (phone != null && !phone.isBlank()) {
            return phone;
        }
        return null;
    }

    public String getPickupLocation() {
        return pickupLocation;
    }

    public void setPickupLocation(String pickupLocation) {
        this.pickupLocation = pickupLocation;
    }

    public String getDropLocation() {
        return dropLocation;
    }

    public void setDropLocation(String dropLocation) {
        this.dropLocation = dropLocation;
    }

    public String getPickupAddress() {
        return pickupAddress;
    }

    public void setPickupAddress(String pickupAddress) {
        this.pickupAddress = pickupAddress;
    }

    public String getDropAddress() {
        return dropAddress;
    }

    public void setDropAddress(String dropAddress) {
        this.dropAddress = dropAddress;
    }

    public Double getPickupLat() {
        return pickupLat;
    }

    public void setPickupLat(Double pickupLat) {
        this.pickupLat = pickupLat;
    }

    public Double getPickupLng() {
        return pickupLng;
    }

    public void setPickupLng(Double pickupLng) {
        this.pickupLng = pickupLng;
    }

    public Double getDropLat() {
        return dropLat;
    }

    public void setDropLat(Double dropLat) {
        this.dropLat = dropLat;
    }

    public Double getDropLng() {
        return dropLng;
    }

    public void setDropLng(Double dropLng) {
        this.dropLng = dropLng;
    }

    public Double getDistance() {
        return distance;
    }

    public void setDistance(Double distance) {
        this.distance = distance;
    }

    public Double getFare() {
        return fare;
    }

    public void setFare(Double fare) {
        this.fare = fare;
    }

    public RideStatus getStatus() {
        return status;
    }

    public void setStatus(RideStatus status) {
        this.status = status;
    }

    public com.example.springapp.enums.VehicleType getVehicleType() {
        return vehicleType;
    }

    public void setVehicleType(com.example.springapp.enums.VehicleType vehicleType) {
        this.vehicleType = vehicleType;
    }

    public String getOtp() { return otp; }
    public void setOtp(String otp) { this.otp = otp; }

    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }

    public boolean isSosTriggered() { return sosTriggered; }
    public void setSosTriggered(boolean sosTriggered) { this.sosTriggered = sosTriggered; }

    public String getUserEmail() {
        return userEmail;
    }

    public void setUserEmail(String userEmail) {
        this.userEmail = userEmail;
    }

    public String getDriverEmail() {
        return driverEmail;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getStartedAt() {
        return startedAt;
    }

    public void setStartedAt(LocalDateTime startedAt) {
        this.startedAt = startedAt;
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
    }
}