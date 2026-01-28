package com.example.springapp.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "pricing_settings")
public class PricingSettings {
    @Id
    private String id;
    
    // We store as String for flexibility, but it should match VehicleType enum
    private String vehicleType; 
    
    private double baseFare;
    private double perKmRate;
    private double platformFee; // Commission percentage or fixed fee? Plan said 'Platform Commission %' but let's stick to simple first or add it. Plan said "Platform Commission %". Let's add platformCommission.
    
    private double platformCommission; // Percentage, e.g., 10.0 for 10%
    private double minFare;

    public PricingSettings() {
    }

    public PricingSettings(String vehicleType, double baseFare, double perKmRate, double minFare, double platformCommission) {
        this.vehicleType = vehicleType;
        this.baseFare = baseFare;
        this.perKmRate = perKmRate;
        this.minFare = minFare;
        this.platformCommission = platformCommission;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getVehicleType() {
        return vehicleType;
    }

    public void setVehicleType(String vehicleType) {
        this.vehicleType = vehicleType;
    }

    public double getBaseFare() {
        return baseFare;
    }

    public void setBaseFare(double baseFare) {
        this.baseFare = baseFare;
    }

    public double getPerKmRate() {
        return perKmRate;
    }

    public void setPerKmRate(double perKmRate) {
        this.perKmRate = perKmRate;
    }

    public double getMinFare() {
        return minFare;
    }

    public void setMinFare(double minFare) {
        this.minFare = minFare;
    }

    public double getPlatformCommission() {
        return platformCommission;
    }

    public void setPlatformCommission(double platformCommission) {
        this.platformCommission = platformCommission;
    }
}
