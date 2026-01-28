package com.example.springapp.service;

import com.example.springapp.entity.PricingSettings;
import java.util.List;

public interface PricingService {
    void initializeDefaults();
    double calculateFare(String vehicleType, double distance);
    List<PricingSettings> getAllSettings();
    PricingSettings updateSettings(String vehicleType, PricingSettings settings);
}
