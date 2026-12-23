package com.example.springapp.service.impl;

import com.example.springapp.entity.PricingSettings;
import com.example.springapp.repository.PricingRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PricingServiceImplTest {

    @Mock
    private PricingRepository pricingRepository;

    private PricingServiceImpl pricingService;

    @BeforeEach
    void setUp() {
        pricingService = new PricingServiceImpl(pricingRepository);
    }

    private PricingSettings carSettings() {
        PricingSettings settings = new PricingSettings("CAR", 50.0, 18.0, 80.0, 15.0);
        settings.setId("pricing-car");
        return settings;
    }

    @Test
    void initializeDefaultsSeedsAllMissingVehicleTypes() {
        when(pricingRepository.existsByVehicleType(anyString())).thenReturn(false);
        when(pricingRepository.save(any(PricingSettings.class))).thenAnswer(invocation -> invocation.getArgument(0));

        pricingService.initializeDefaults();

        ArgumentCaptor<PricingSettings> captor = ArgumentCaptor.forClass(PricingSettings.class);
        verify(pricingRepository, times(3)).save(captor.capture());
        List<PricingSettings> seeded = captor.getAllValues();

        assertEquals("BIKE", seeded.get(0).getVehicleType());
        assertEquals(20.0, seeded.get(0).getBaseFare());
        assertEquals(8.0, seeded.get(0).getPerKmRate());
        assertEquals(30.0, seeded.get(0).getMinFare());
        assertEquals(10.0, seeded.get(0).getPlatformCommission());

        assertEquals("AUTO", seeded.get(1).getVehicleType());
        assertEquals(30.0, seeded.get(1).getBaseFare());
        assertEquals(12.0, seeded.get(1).getPerKmRate());
        assertEquals(40.0, seeded.get(1).getMinFare());

        assertEquals("CAR", seeded.get(2).getVehicleType());
        assertEquals(50.0, seeded.get(2).getBaseFare());
        assertEquals(18.0, seeded.get(2).getPerKmRate());
        assertEquals(80.0, seeded.get(2).getMinFare());
        assertEquals(15.0, seeded.get(2).getPlatformCommission());
    }

    @Test
    void initializeDefaultsSkipsExistingTypes() {
        when(pricingRepository.existsByVehicleType(anyString())).thenReturn(true);

        pricingService.initializeDefaults();

        verify(pricingRepository, never()).save(any(PricingSettings.class));
    }

    @Test
    void calculateFareAddsBaseAndDistanceAndNormalizesType() {
        when(pricingRepository.findByVehicleType("CAR")).thenReturn(Optional.of(carSettings()));

        double fare = pricingService.calculateFare("car", 10.0);

        assertEquals(230.0, fare, 0.0001);
    }

    @Test
    void calculateFareAppliesMinimumFare() {
        PricingSettings settings = new PricingSettings("BIKE", 20.0, 8.0, 30.0, 10.0);
        when(pricingRepository.findByVehicleType("BIKE")).thenReturn(Optional.of(settings));

        double fare = pricingService.calculateFare("BIKE", 0.5);

        assertEquals(30.0, fare, 0.0001);
    }

    @Test
    void calculateFareReturnsNotFoundForUnknownVehicleType() {
        when(pricingRepository.findByVehicleType("TRUCK")).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> pricingService.calculateFare("truck", 5.0)
        );

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
    }

    @Test
    void calculateFareRejectsBlankVehicleType() {
        assertThrows(IllegalArgumentException.class, () -> pricingService.calculateFare("  ", 5.0));
        verifyNoInteractions(pricingRepository);
    }

    @Test
    void updateSettingsUpdatesExistingRecord() {
        PricingSettings existing = new PricingSettings("CAR", 50.0, 18.0, 80.0, 15.0);
        existing.setId("pricing-car");
        when(pricingRepository.findByVehicleType("CAR")).thenReturn(Optional.of(existing));
        when(pricingRepository.save(any(PricingSettings.class))).thenAnswer(invocation -> invocation.getArgument(0));

        PricingSettings updates = new PricingSettings("CAR", 60.0, 20.0, 90.0, 12.0);
        PricingSettings saved = pricingService.updateSettings("car", updates);

        assertEquals(60.0, saved.getBaseFare());
        assertEquals(20.0, saved.getPerKmRate());
        assertEquals(90.0, saved.getMinFare());
        assertEquals(12.0, saved.getPlatformCommission());
        assertEquals("pricing-car", saved.getId());
        verify(pricingRepository).save(existing);
    }

    @Test
    void updateSettingsReturnsNotFoundForMissingRecord() {
        when(pricingRepository.findByVehicleType("AUTO")).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> pricingService.updateSettings("auto", new PricingSettings("AUTO", 30, 12, 40, 10))
        );

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
        verify(pricingRepository, never()).save(any(PricingSettings.class));
    }

    @Test
    void updateSettingsRejectsInvalidValues() {
        assertThrows(IllegalArgumentException.class, () ->
                pricingService.updateSettings("CAR", new PricingSettings("CAR", -1.0, 18.0, 80.0, 10.0)));
        assertThrows(IllegalArgumentException.class, () ->
                pricingService.updateSettings("CAR", new PricingSettings("CAR", 50.0, 18.0, -5.0, 10.0)));
        assertThrows(IllegalArgumentException.class, () ->
                pricingService.updateSettings("CAR", new PricingSettings("CAR", 50.0, 18.0, 80.0, 150.0)));
        assertThrows(IllegalArgumentException.class, () ->
                pricingService.updateSettings("CAR", new PricingSettings("CAR", 50.0, 18.0, 80.0, Double.NaN)));
        verifyNoInteractions(pricingRepository);
    }
}
