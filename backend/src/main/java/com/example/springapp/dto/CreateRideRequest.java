package com.example.springapp.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;

public class CreateRideRequest {

    /* ================= PICKUP ================= */

    @NotBlank
    private String pickupLocation;

    @NotNull
    private Double pickupLat;

    @NotNull
    private Double pickupLng;

    @NotBlank
    private String pickupAddress;

    /* ================= DROP ================= */

    @NotBlank
    private String dropLocation;

    @NotNull
    private Double dropLat;

    @NotNull
    private Double dropLng;

    @NotBlank
    private String dropAddress;

    /* ================= META ================= */

    @NotNull
    @Positive
    private Double distance;

    @NotNull
    @Positive
    private Double fare;

    @NotNull
    private com.example.springapp.enums.VehicleType vehicleType;

    @NotBlank
    @Pattern(
            regexp = "(?i)^(CASH|WALLET|UPI)$",
            message = "Payment method must be CASH, WALLET or UPI"
    )
    private String paymentMethod; // CASH, WALLET, UPI

    /* ================= GETTERS & SETTERS ================= */

    public String getPickupLocation() { return pickupLocation; }
    public void setPickupLocation(String pickupLocation) { this.pickupLocation = pickupLocation; }

    public Double getPickupLat() { return pickupLat; }
    public void setPickupLat(Double pickupLat) { this.pickupLat = pickupLat; }

    public Double getPickupLng() { return pickupLng; }
    public void setPickupLng(Double pickupLng) { this.pickupLng = pickupLng; }

    public String getPickupAddress() { return pickupAddress; }
    public void setPickupAddress(String pickupAddress) { this.pickupAddress = pickupAddress; }

    public String getDropLocation() { return dropLocation; }
    public void setDropLocation(String dropLocation) { this.dropLocation = dropLocation; }

    public Double getDropLat() { return dropLat; }
    public void setDropLat(Double dropLat) { this.dropLat = dropLat; }

    public Double getDropLng() { return dropLng; }
    public void setDropLng(Double dropLng) { this.dropLng = dropLng; }

    public String getDropAddress() { return dropAddress; }
    public void setDropAddress(String dropAddress) { this.dropAddress = dropAddress; }

    public Double getDistance() { return distance; }
    public void setDistance(Double distance) { this.distance = distance; }

    public Double getFare() { return fare; }
    public void setFare(Double fare) { this.fare = fare; }

    public com.example.springapp.enums.VehicleType getVehicleType() { return vehicleType; }
    public void setVehicleType(com.example.springapp.enums.VehicleType vehicleType) { this.vehicleType = vehicleType; }

    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
}