package com.example.springapp.service.impl;

import com.example.springapp.dto.AdminDriverDetailDto;
import com.example.springapp.dto.AdminUserDetailDto;
import com.example.springapp.dto.RideResponseDto;
import com.example.springapp.entity.Driver;
import com.example.springapp.entity.Ride;
import com.example.springapp.entity.User;
import com.example.springapp.enums.DriverAvailability;
import com.example.springapp.enums.RideStatus;
import com.example.springapp.repository.DriverRepository;
import com.example.springapp.repository.RideRepository;
import com.example.springapp.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminServiceImplTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private DriverRepository driverRepository;

    @Mock
    private RideRepository rideRepository;

    private AdminServiceImpl adminService;

    @BeforeEach
    void setUp() {
        adminService = new AdminServiceImpl(userRepository, driverRepository, rideRepository);
    }

    private Ride completedRide(String id, User user, Driver driver, double fare) {
        Ride ride = new Ride();
        ride.setId(id);
        ride.setStatus(RideStatus.COMPLETED);
        ride.setFare(fare);
        ride.setUser(user);
        ride.setDriver(driver);
        return ride;
    }

    @Test
    void userDetailsIncludePhoneOnlyAccountsAndExposePhoneAsAccountKey() {
        User phoneUser = new User();
        phoneUser.setId("user-1");
        phoneUser.setName("Phone User");
        phoneUser.setPhone("9000000001");

        Driver driver = new Driver();
        driver.setId("driver-1");
        driver.setEmail("driver@example.com");

        Ride ride = completedRide("ride-1", phoneUser, driver, 150.0);
        when(userRepository.findById("user-1")).thenReturn(Optional.of(phoneUser));
        when(rideRepository.findByUserEmail("9000000001")).thenReturn(List.of(ride));

        AdminUserDetailDto details = adminService.getUserDetails("user-1");

        assertEquals(1, details.getRides().size());
        assertEquals(150.0, details.getTotalSpent());
        assertEquals(1, details.getTotalRides());

        RideResponseDto rideDto = details.getRides().get(0);
        assertEquals("9000000001", rideDto.getUserEmail());
        assertEquals("driver@example.com", rideDto.getDriverEmail());
    }

    @Test
    void userDetailsCombineEmailAndPhoneRidesWithoutDuplicates() {
        User user = new User();
        user.setId("user-2");
        user.setName("Both Keys");
        user.setEmail("user@example.com");
        user.setPhone("9000000002");

        Ride emailRide = completedRide("ride-1", user, null, 100.0);
        Ride legacyPhoneRide = completedRide("ride-2", user, null, 50.0);
        when(userRepository.findById("user-2")).thenReturn(Optional.of(user));
        when(rideRepository.findByUserEmail("user@example.com")).thenReturn(List.of(emailRide));
        when(rideRepository.findByUserEmail("9000000002"))
                .thenReturn(List.of(emailRide, legacyPhoneRide));

        AdminUserDetailDto details = adminService.getUserDetails("user-2");

        assertEquals(2, details.getRides().size());
        assertEquals(150.0, details.getTotalSpent());
        assertEquals("user@example.com", details.getRides().get(0).getUserEmail());
    }

    @Test
    void driverDetailsFindPhoneOnlyDriverRidesAndExposePhoneAsAccountKey() {
        Driver phoneDriver = new Driver();
        phoneDriver.setId("driver-2");
        phoneDriver.setName("Phone Driver");
        phoneDriver.setPhone("9333333333");
        phoneDriver.setAvailability(DriverAvailability.AVAILABLE);

        User rider = new User();
        rider.setId("user-2");
        rider.setName("Rider");
        rider.setEmail("rider@example.com");

        Ride ride = completedRide("ride-1", rider, phoneDriver, 200.0);
        when(driverRepository.findById("driver-2")).thenReturn(Optional.of(phoneDriver));
        when(rideRepository.findByDriverEmail("9333333333")).thenReturn(List.of(ride));

        AdminDriverDetailDto details = adminService.getDriverDetails("driver-2");

        assertEquals(1, details.getRides().size());
        assertEquals(200.0, details.getTotalEarned());
        assertEquals(1, details.getTotalRides());
        assertEquals("9333333333", details.getRides().get(0).getDriverEmail());
        assertEquals("rider@example.com", details.getRides().get(0).getUserEmail());
    }

    @Test
    void userDetailsReturnNotFoundForUnknownUser() {
        when(userRepository.findById("missing")).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> adminService.getUserDetails("missing")
        );

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
        assertEquals("User not found", ex.getReason());
    }

    @Test
    void driverDetailsReturnNotFoundForUnknownDriver() {
        when(driverRepository.findById("missing")).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> adminService.getDriverDetails("missing")
        );

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
        assertEquals("Driver not found", ex.getReason());
    }

    @Test
    void detailRidesAreSortedNewestFirstWithLegacyNullTimestampsLast() {
        User user = new User();
        user.setId("user-3");
        user.setName("Rider");
        user.setEmail("rider@example.com");

        Ride older = completedRide("older", user, null, 10.0);
        older.setCreatedAt(LocalDateTime.of(2026, 1, 1, 10, 0));
        Ride newer = completedRide("newer", user, null, 20.0);
        newer.setCreatedAt(LocalDateTime.of(2026, 2, 1, 10, 0));
        Ride legacy = completedRide("legacy", user, null, 30.0);
        legacy.setCreatedAt(null);

        when(userRepository.findById("user-3")).thenReturn(Optional.of(user));
        when(rideRepository.findByUserEmail("rider@example.com"))
                .thenReturn(List.of(older, legacy, newer));

        AdminUserDetailDto details = adminService.getUserDetails("user-3");

        assertEquals("newer", details.getRides().get(0).getId());
        assertEquals("older", details.getRides().get(1).getId());
        assertEquals("legacy", details.getRides().get(2).getId());
    }
}
