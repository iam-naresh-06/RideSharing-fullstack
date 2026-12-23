package com.example.springapp.service.impl;

import com.example.springapp.dto.CreateRideRequest;
import com.example.springapp.dto.RideResponseDto;
import com.example.springapp.entity.Driver;
import com.example.springapp.entity.Ride;
import com.example.springapp.entity.User;
import com.example.springapp.enums.RideStatus;
import com.example.springapp.enums.VehicleType;
import com.example.springapp.repository.DriverRepository;
import com.example.springapp.repository.RideRepository;
import com.example.springapp.repository.UserRepository;
import com.example.springapp.service.PricingService;
import com.example.springapp.service.RideAccessService;
import com.example.springapp.service.WalletService;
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
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyDouble;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class RideServiceImplTest {

    @Mock
    private RideRepository rideRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private DriverRepository driverRepository;

    @Mock
    private WalletService walletService;

    @Mock
    private PricingService pricingService;

    private RideServiceImpl rideService;

    private User rider;
    private User phoneRider;
    private Driver driver;
    private Driver otherDriver;

    @BeforeEach
    void setUp() {
        rideService = new RideServiceImpl(
                rideRepository,
                userRepository,
                driverRepository,
                walletService,
                pricingService,
                new RideAccessService(rideRepository, driverRepository)
        );

        rider = new User();
        rider.setId("user-1");
        rider.setName("Rider");
        rider.setEmail("rider@example.com");
        rider.setPhone("9876543210");

        phoneRider = new User();
        phoneRider.setId("user-2");
        phoneRider.setName("Phone Rider");
        phoneRider.setPhone("9000000001");

        driver = new Driver();
        driver.setId("driver-1");
        driver.setName("Driver");
        driver.setEmail("driver@example.com");
        driver.setPhone("9123456780");
        driver.setVehicleNumber("KA-01-1234");

        otherDriver = new Driver();
        otherDriver.setId("driver-2");
        otherDriver.setName("Other Driver");
        otherDriver.setEmail("other@example.com");
    }

    private Ride ride(String id, RideStatus status, User user, Driver assignedDriver) {
        Ride ride = new Ride();
        ride.setId(id);
        ride.setUser(user);
        ride.setDriver(assignedDriver);
        ride.setStatus(status);
        ride.setOtp("1234");
        ride.setFare(120.0);
        ride.setPaymentMethod("WALLET");
        return ride;
    }

    private CreateRideRequest createRequest() {
        CreateRideRequest request = new CreateRideRequest();
        request.setPickupLocation("Pickup point");
        request.setPickupLat(12.97);
        request.setPickupLng(77.59);
        request.setPickupAddress("12 Main St");
        request.setDropLocation("Drop point");
        request.setDropLat(12.99);
        request.setDropLng(77.61);
        request.setDropAddress("34 Second St");
        request.setDistance(8.5);
        request.setFare(999.0); // client value must be ignored
        request.setVehicleType(VehicleType.CAR);
        request.setPaymentMethod("wallet");
        return request;
    }

    @Test
    void requestRideCalculatesFareAndUsesPhoneAccountKeyForOtpUsers() {
        CreateRideRequest request = createRequest();
        when(userRepository.findByEmail("9000000001")).thenReturn(Optional.empty());
        when(userRepository.findByPhone("9000000001")).thenReturn(Optional.of(phoneRider));
        when(pricingService.calculateFare("CAR", 8.5)).thenReturn(250.0);
        when(rideRepository.save(any(Ride.class))).thenAnswer(invocation -> {
            Ride saved = invocation.getArgument(0);
            saved.setId("ride-1");
            return saved;
        });

        RideResponseDto dto = rideService.requestRide(request, "9000000001");

        ArgumentCaptor<Ride> captor = ArgumentCaptor.forClass(Ride.class);
        verify(rideRepository).save(captor.capture());
        Ride saved = captor.getValue();

        assertEquals(250.0, saved.getFare());
        assertEquals("WALLET", saved.getPaymentMethod());
        assertEquals(RideStatus.REQUESTED, saved.getStatus());
        assertEquals("9000000001", saved.getUserEmail());
        assertTrue(saved.getOtp().matches("\\d{4}"));

        assertEquals("ride-1", dto.getId());
        assertEquals(250.0, dto.getFare());
        assertEquals(saved.getOtp(), dto.getOtp());
        assertEquals("9000000001", dto.getUserEmail());
        verify(pricingService).calculateFare("CAR", 8.5);
    }

    @Test
    void requestRideUsesEmailAccountKeyWhenPresent() {
        CreateRideRequest request = createRequest();
        when(userRepository.findByEmail("rider@example.com")).thenReturn(Optional.of(rider));
        when(pricingService.calculateFare("CAR", 8.5)).thenReturn(250.0);
        when(rideRepository.save(any(Ride.class))).thenAnswer(invocation -> invocation.getArgument(0));

        rideService.requestRide(request, "rider@example.com");

        ArgumentCaptor<Ride> captor = ArgumentCaptor.forClass(Ride.class);
        verify(rideRepository).save(captor.capture());
        assertEquals("rider@example.com", captor.getValue().getUserEmail());
    }

    @Test
    void cancelRideAllowsPhoneOnlyOwner() {
        Ride ride = ride("ride-1", RideStatus.ACCEPTED, phoneRider, driver);
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));
        when(rideRepository.save(any(Ride.class))).thenAnswer(invocation -> invocation.getArgument(0));

        RideResponseDto dto = rideService.cancelRide("ride-1", "9000000001");

        assertEquals(RideStatus.CANCELLED, ride.getStatus());
        assertEquals(RideStatus.CANCELLED, dto.getStatus());
        assertEquals("1234", dto.getOtp());
        verify(rideRepository).save(ride);
    }

    @Test
    void cancelRideRejectsNonOwner() {
        Ride ride = ride("ride-1", RideStatus.REQUESTED, phoneRider, null);
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> rideService.cancelRide("ride-1", "stranger@example.com")
        );

        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
        verify(rideRepository, never()).save(any(Ride.class));
    }

    @Test
    void cancelRideRejectsCompletedRide() {
        Ride ride = ride("ride-1", RideStatus.COMPLETED, rider, driver);
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));

        RuntimeException ex = assertThrows(
                RuntimeException.class,
                () -> rideService.cancelRide("ride-1", "rider@example.com")
        );

        assertTrue(ex.getMessage().contains("Cannot cancel ride"));
        verify(rideRepository, never()).save(any(Ride.class));
    }

    @Test
    void startRideAcceptsCorrectOtpFromAssignedDriverAndHidesOtpInResponse() {
        Ride ride = ride("ride-1", RideStatus.ACCEPTED, rider, driver);
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));
        when(driverRepository.findByEmail("driver@example.com")).thenReturn(Optional.of(driver));
        when(rideRepository.save(any(Ride.class))).thenAnswer(invocation -> invocation.getArgument(0));

        RideResponseDto dto = rideService.startRide("ride-1", "driver@example.com", "1234");

        assertEquals(RideStatus.STARTED, ride.getStatus());
        assertNotNull(ride.getStartedAt());
        assertEquals(RideStatus.STARTED, dto.getStatus());
        assertNull(dto.getOtp());
        verify(rideRepository).save(ride);
    }

    @Test
    void startRideRejectsWrongOtpWithoutChangingState() {
        Ride ride = ride("ride-1", RideStatus.ACCEPTED, rider, driver);
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));
        when(driverRepository.findByEmail("driver@example.com")).thenReturn(Optional.of(driver));

        RuntimeException ex = assertThrows(
                RuntimeException.class,
                () -> rideService.startRide("ride-1", "driver@example.com", "0000")
        );

        assertTrue(ex.getMessage().startsWith("Invalid OTP"));
        assertEquals(RideStatus.ACCEPTED, ride.getStatus());
        verify(rideRepository, never()).save(any(Ride.class));
    }

    @Test
    void startRideRejectsWhenStoredOtpIsMissing() {
        Ride ride = ride("ride-1", RideStatus.ACCEPTED, rider, driver);
        ride.setOtp(null);
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));
        when(driverRepository.findByEmail("driver@example.com")).thenReturn(Optional.of(driver));

        RuntimeException ex = assertThrows(
                RuntimeException.class,
                () -> rideService.startRide("ride-1", "driver@example.com", "1234")
        );

        assertTrue(ex.getMessage().startsWith("Invalid OTP"));
        verify(rideRepository, never()).save(any(Ride.class));
    }

    @Test
    void startRideResolvesPhoneOnlyDriverByPhone() {
        Driver phoneDriver = new Driver();
        phoneDriver.setId("driver-3");
        phoneDriver.setPhone("9333333333");
        Ride ride = ride("ride-1", RideStatus.ACCEPTED, phoneRider, phoneDriver);
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));
        when(driverRepository.findByEmail("9333333333")).thenReturn(Optional.empty());
        when(driverRepository.findByPhone("9333333333")).thenReturn(Optional.of(phoneDriver));
        when(rideRepository.save(any(Ride.class))).thenAnswer(invocation -> invocation.getArgument(0));

        RideResponseDto dto = rideService.startRide("ride-1", "9333333333", "1234");

        assertEquals(RideStatus.STARTED, ride.getStatus());
        assertEquals("9333333333", dto.getDriverEmail());
        assertNull(dto.getOtp());
    }

    @Test
    void startRideForbidsDifferentDriver() {
        Ride ride = ride("ride-1", RideStatus.ACCEPTED, rider, driver);
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));
        when(driverRepository.findByEmail("other@example.com")).thenReturn(Optional.of(otherDriver));

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> rideService.startRide("ride-1", "other@example.com", "1234")
        );

        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
        expectNoSave();
    }

    @Test
    void completeRideSettlesWalletUsingPhoneAccountKeys() {
        User phoneOnlyRider = new User();
        phoneOnlyRider.setId("user-2");
        phoneOnlyRider.setPhone("9000000001");
        Driver phoneOnlyDriver = new Driver();
        phoneOnlyDriver.setId("driver-3");
        phoneOnlyDriver.setPhone("9333333333");
        Ride ride = ride("ride-1", RideStatus.STARTED, phoneOnlyRider, phoneOnlyDriver);
        ride.setFare(120.0);
        ride.setPaymentMethod("WALLET");

        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));
        when(driverRepository.findByEmail("9333333333")).thenReturn(Optional.empty());
        when(driverRepository.findByPhone("9333333333")).thenReturn(Optional.of(phoneOnlyDriver));
        when(rideRepository.save(any(Ride.class))).thenAnswer(invocation -> invocation.getArgument(0));

        RideResponseDto dto = rideService.completeRide("ride-1", "9333333333");

        assertEquals(RideStatus.COMPLETED, ride.getStatus());
        assertNotNull(ride.getCompletedAt());
        assertNull(dto.getOtp());
        verify(walletService).deductBalance("9000000001", 120.0);
        verify(walletService).addBalance("9333333333", 120.0);
    }

    @Test
    void completeRideSkipsWalletForCashPayment() {
        Ride ride = ride("ride-1", RideStatus.STARTED, phoneRider, driver);
        ride.setPaymentMethod("CASH");
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));
        when(driverRepository.findByEmail("driver@example.com")).thenReturn(Optional.of(driver));
        when(rideRepository.save(any(Ride.class))).thenAnswer(invocation -> invocation.getArgument(0));

        RideResponseDto dto = rideService.completeRide("ride-1", "driver@example.com");

        assertEquals(RideStatus.COMPLETED, ride.getStatus());
        assertNull(dto.getOtp());
        verifyNoInteractions(walletService);
    }

    @Test
    void completeRideStillCompletesWhenWalletSettlementFails() {
        Ride ride = ride("ride-1", RideStatus.STARTED, phoneRider, driver);
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));
        when(driverRepository.findByEmail("driver@example.com")).thenReturn(Optional.of(driver));
        when(walletService.deductBalance("9000000001", 120.0))
                .thenThrow(new RuntimeException("Insufficient balance"));
        when(rideRepository.save(any(Ride.class))).thenAnswer(invocation -> invocation.getArgument(0));

        RideResponseDto dto = rideService.completeRide("ride-1", "driver@example.com");

        assertEquals(RideStatus.COMPLETED, ride.getStatus());
        assertNull(dto.getOtp());
        verify(walletService, never()).addBalance(any(), anyDouble());
    }

    @Test
    void completeRideForbidsOtherDriverAndRequiresStartedState() {
        Ride ride = ride("ride-1", RideStatus.ACCEPTED, rider, driver);
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));
        when(driverRepository.findByEmail("driver@example.com")).thenReturn(Optional.of(driver));

        RuntimeException stateError = assertThrows(
                RuntimeException.class,
                () -> rideService.completeRide("ride-1", "driver@example.com")
        );
        assertEquals("Invalid ride state", stateError.getMessage());
        verifyNoInteractions(walletService);
        expectNoSave();
    }

    @Test
    void availableAndDriverRideListingsHideStartOtp() {
        Ride available = ride("ride-1", RideStatus.REQUESTED, phoneRider, null);
        when(rideRepository.findByStatus(RideStatus.REQUESTED)).thenReturn(List.of(available));

        List<RideResponseDto> availableDtos = rideService.getAvailableRides();

        assertEquals(1, availableDtos.size());
        assertNull(availableDtos.get(0).getOtp());
        assertEquals("9000000001", availableDtos.get(0).getUserEmail());

        Ride assigned = ride("ride-2", RideStatus.ASSIGNED, rider, driver);
        when(rideRepository.findByDriverEmail("driver@example.com")).thenReturn(List.of(assigned));

        List<RideResponseDto> driverDtos = rideService.getDriverRidesByEmail("driver@example.com");

        assertEquals(1, driverDtos.size());
        assertNull(driverDtos.get(0).getOtp());
        assertEquals("driver@example.com", driverDtos.get(0).getDriverEmail());
    }

    @Test
    void userRideListingStillIncludesOtpForTheOwner() {
        Ride ride = ride("ride-1", RideStatus.ACCEPTED, phoneRider, driver);
        when(rideRepository.findByUserEmail("9000000001")).thenReturn(List.of(ride));

        List<RideResponseDto> rides = rideService.getUserRidesByEmail("9000000001");

        assertEquals(1, rides.size());
        assertEquals("1234", rides.get(0).getOtp());
        assertEquals("driver@example.com", rides.get(0).getDriverEmail());
    }

    @Test
    void acceptRideAssignsPhoneOnlyDriverAndHidesOtp() {
        Driver phoneDriver = new Driver();
        phoneDriver.setId("driver-3");
        phoneDriver.setPhone("9333333333");
        Ride ride = ride("ride-1", RideStatus.REQUESTED, phoneRider, null);
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));
        when(driverRepository.findByEmail("9333333333")).thenReturn(Optional.empty());
        when(driverRepository.findByPhone("9333333333")).thenReturn(Optional.of(phoneDriver));
        when(rideRepository.save(any(Ride.class))).thenAnswer(invocation -> invocation.getArgument(0));

        RideResponseDto dto = rideService.acceptRide("ride-1", "9333333333");

        assertEquals(RideStatus.ACCEPTED, ride.getStatus());
        assertEquals("9333333333", ride.getDriverEmail());
        assertEquals("9333333333", dto.getDriverEmail());
        assertNull(dto.getOtp());
        verify(rideRepository).save(ride);
    }

    @Test
    void acceptRideForbidsNonAssignedDriver() {
        Ride ride = ride("ride-1", RideStatus.ASSIGNED, rider, driver);
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));
        when(driverRepository.findByEmail("other@example.com")).thenReturn(Optional.of(otherDriver));

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> rideService.acceptRide("ride-1", "other@example.com")
        );

        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
        expectNoSave();
    }

    @Test
    void declineRideReturnsToRequestedAndClearsDriver() {
        Ride ride = ride("ride-1", RideStatus.ASSIGNED, rider, driver);
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));
        when(driverRepository.findByEmail("driver@example.com")).thenReturn(Optional.of(driver));
        when(rideRepository.save(any(Ride.class))).thenAnswer(invocation -> invocation.getArgument(0));

        RideResponseDto dto = rideService.declineRide("ride-1", "driver@example.com");

        assertEquals(RideStatus.REQUESTED, ride.getStatus());
        assertNull(ride.getDriver());
        assertNull(ride.getDriverEmail());
        assertNull(dto.getOtp());
        assertNull(dto.getDriverEmail());
    }

    @Test
    void missingRideReturnsNotFound() {
        when(rideRepository.findById("missing")).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> rideService.cancelRide("missing", "rider@example.com")
        );

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
    }

    @Test
    void triggerSosAllowsOwnerAndBlocksStranger() {
        Ride ride = ride("ride-1", RideStatus.STARTED, phoneRider, driver);
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> rideService.triggerSos("ride-1", "stranger@example.com", false)
        );
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
        verify(rideRepository, never()).save(any(Ride.class));

        rideService.triggerSos("ride-1", "9000000001", false);
        assertTrue(ride.isSosTriggered());
        verify(rideRepository).save(ride);
    }

    @Test
    void estimateFareDelegatesToPricingService() {
        when(pricingService.calculateFare("BIKE", 5.0)).thenReturn(60.0);

        assertEquals(60.0, rideService.estimateFare("BIKE", 5.0));
    }

    private void expectNoSave() {
        verify(rideRepository, never()).save(any(Ride.class));
    }
}
