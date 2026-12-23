package com.example.springapp.service.impl;

import com.example.springapp.entity.PricingSettings;
import com.example.springapp.enums.VehicleType;
import com.example.springapp.repository.PricingRepository;
import com.example.springapp.service.PricingService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class PricingServiceImpl implements PricingService {

    private static final Logger log = LoggerFactory.getLogger(PricingServiceImpl.class);

    private final PricingRepository pricingRepository;

    public PricingServiceImpl(PricingRepository pricingRepository) {
        this.pricingRepository = pricingRepository;
    }

    @Override
    public void initializeDefaults() {
        // Ensure all types exist
        for (VehicleType type : VehicleType.values()) {
            if (!pricingRepository.existsByVehicleType(type.name())) {
                double base = 0;
                double perKm = 0;
                double min = 0;
                double comm = 10.0;

                switch (type) {
                    case BIKE:
                        base = 20.0; perKm = 8.0; min = 30.0;
                        break;
                    case AUTO:
                        base = 30.0; perKm = 12.0; min = 40.0;
                        break;
                    case CAR:
                        base = 50.0; perKm = 18.0; min = 80.0; comm = 15.0;
                        break;
                }
                
                log.info("Seeding default pricing for: {}", type.name());
                pricingRepository.save(new PricingSettings(type.name(), base, perKm, min, comm));
            }
        }
    }

    @Override
    public double calculateFare(String vehicleType, double distance) {
        PricingSettings settings = pricingRepository.findByVehicleType(vehicleType)
                .orElseThrow(() -> new RuntimeException("Pricing not configured for vehicle type: " + vehicleType));

        double fare = settings.getBaseFare() + (distance * settings.getPerKmRate());
        return Math.max(fare, settings.getMinFare());
    }
    
    @Override
    public List<PricingSettings> getAllSettings() {
        return pricingRepository.findAll();
    }

    @Override
    public PricingSettings updateSettings(String vehicleType, PricingSettings newSettings) {
        PricingSettings settings = pricingRepository.findByVehicleType(vehicleType)
                .orElseThrow(() -> new RuntimeException("Pricing not found for: " + vehicleType));
        
        settings.setBaseFare(newSettings.getBaseFare());
        settings.setPerKmRate(newSettings.getPerKmRate());
        settings.setMinFare(newSettings.getMinFare());
        settings.setPlatformCommission(newSettings.getPlatformCommission());
        
        return pricingRepository.save(settings);
    }
}
