package com.example.springapp.controller;

import com.example.springapp.entity.PricingSettings;
import com.example.springapp.service.PricingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin/pricing")
@CrossOrigin("http://localhost:3000")
public class PricingController {

    private final PricingService pricingService;

    public PricingController(PricingService pricingService) {
        this.pricingService = pricingService;
    }

    @GetMapping
    public ResponseEntity<List<PricingSettings>> getAllSettings() {
        return ResponseEntity.ok(pricingService.getAllSettings());
    }

    @PutMapping("/{vehicleType}")
    public ResponseEntity<PricingSettings> updateSettings(
            @PathVariable String vehicleType,
            @RequestBody PricingSettings settings) {
        return ResponseEntity.ok(pricingService.updateSettings(vehicleType, settings));
    }
}
