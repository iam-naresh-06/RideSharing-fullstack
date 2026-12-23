package com.example.springapp.service;

import com.example.springapp.entity.Driver;
import com.example.springapp.entity.Ride;
import com.example.springapp.entity.User;
import com.example.springapp.repository.DriverRepository;
import com.example.springapp.repository.RideRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class RideAccessServiceTest {

    @Mock
    private RideRepository rideRepository;

    @Mock
    private DriverRepository driverRepository;

    private RideAccessService rideAccessService;

    private Ride ride;
    private User rider;
    private Driver assignedDriver;

    @BeforeEach
    void setUp() {
        rideAccessService = new RideAccessService(rideRepository, driverRepository);

        rider = new User();
        rider.setId("user-1");
        rider.setName("Rider");
        rider.setPhone("9876543210");

        assignedDriver = new Driver();
        assignedDriver.setId("driver-1");
        assignedDriver.setName("Driver");
        assignedDriver.setPhone("9123456780");

        ride = new Ride();
        ride.setId("ride-1");
        ride.setUser(rider);
        ride.setDriver(assignedDriver);
    }

    @Test
    void assignedDriverMayAccessRide() {
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));
        when(driverRepository.findByEmail("9123456780")).thenReturn(Optional.empty());
        when(driverRepository.findByPhone("9123456780")).thenReturn(Optional.of(assignedDriver));

        assertDoesNotThrow(() -> rideAccessService.assertDriverOwnsRide("ride-1", "9123456780"));
    }

    @Test
    void otherDriverIsForbidden() {
        Driver otherDriver = new Driver();
        otherDriver.setId("driver-2");
        otherDriver.setEmail("other@example.com");

        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));
        when(driverRepository.findByEmail("other@example.com")).thenReturn(Optional.of(otherDriver));

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> rideAccessService.assertDriverOwnsRide("ride-1", "other@example.com")
        );
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
    }

    @Test
    void driverOfUnassignedRideIsForbidden() {
        Driver driver = new Driver();
        driver.setId("driver-2");
        driver.setEmail("other@example.com");
        ride.setDriver(null);

        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));
        when(driverRepository.findByEmail("other@example.com")).thenReturn(Optional.of(driver));

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> rideAccessService.assertDriverOwnsRide("ride-1", "other@example.com")
        );
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
    }

    @Test
    void unknownRideReturnsNotFound() {
        when(rideRepository.findById("missing")).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> rideAccessService.assertDriverOwnsRide("missing", "9123456780")
        );
        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
    }

    @Test
    void riderByPhoneAndAssignedDriverCanViewRide() {
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));

        assertDoesNotThrow(() -> rideAccessService.assertCanViewRide("ride-1", "9876543210", false));
        assertDoesNotThrow(() -> rideAccessService.assertCanViewRide("ride-1", "9123456780", false));
        assertDoesNotThrow(() -> rideAccessService.assertCanViewRide("ride-1", "admin@example.com", true));
    }

    @Test
    void strangerCannotViewRide() {
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> rideAccessService.assertCanViewRide("ride-1", "stranger@example.com", false)
        );
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
    }
}
