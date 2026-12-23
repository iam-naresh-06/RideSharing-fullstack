package com.example.springapp.service.impl;

import com.example.springapp.dto.CreateDriverRequest;
import com.example.springapp.dto.DriverDto;
import com.example.springapp.dto.UpdateProfileRequest;
import com.example.springapp.entity.Driver;
import com.example.springapp.entity.User;
import com.example.springapp.enums.DriverAvailability;
import com.example.springapp.enums.UserRole;
import com.example.springapp.enums.VerificationStatus;
import com.example.springapp.repository.DriverRepository;
import com.example.springapp.repository.UserRepository;
import com.example.springapp.service.FileStorageService;
import com.example.springapp.service.RideAccessService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DriverServiceImplTest {

    @Mock
    private DriverRepository driverRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private FileStorageService fileStorageService;
    @Mock
    private RideAccessService rideAccessService;

    private DriverServiceImpl driverService;

    private Driver driver;
    private User linkedUser;

    @BeforeEach
    void setUp() {
        driverService = new DriverServiceImpl(
                driverRepository,
                userRepository,
                passwordEncoder,
                fileStorageService,
                rideAccessService
        );

        driver = new Driver();
        driver.setId("driver-1");
        driver.setName("Driver One");
        driver.setEmail("driver@example.com");
        driver.setPhone("9876543210");
        driver.setVehicleNumber("KA-01-1234");
        driver.setEnabled(true);
        driver.setAvailability(DriverAvailability.AVAILABLE);

        linkedUser = new User();
        linkedUser.setId("user-1");
        linkedUser.setName("Driver One");
        linkedUser.setEmail("driver@example.com");
        linkedUser.setPhone("9876543210");
        linkedUser.setRole(UserRole.DRIVER);
        linkedUser.setEnabled(true);
    }

    private CreateDriverRequest createDriverRequest(String email, String phone) {
        CreateDriverRequest request = new CreateDriverRequest();
        request.setName("New Driver");
        request.setEmail(email);
        request.setPassword("secret123");
        request.setPhone(phone);
        request.setVehicleNumber("KA-02-5678");
        return request;
    }

    @Test
    void registerDriverCreatesLinkedUserAndDriverProfile() {
        when(passwordEncoder.encode("secret123")).thenReturn("hashed");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(driverRepository.save(any(Driver.class))).thenAnswer(invocation -> {
            Driver saved = invocation.getArgument(0);
            saved.setId("driver-new");
            return saved;
        });

        DriverDto dto = driverService.registerDriver(
                createDriverRequest("new@example.com", "9111111111")
        );

        assertEquals("driver-new", dto.getId());
        assertEquals("new@example.com", dto.getEmail());
        assertEquals("9111111111", dto.getPhone());
        assertEquals(DriverAvailability.UNAVAILABLE, dto.getAvailability());
        assertTrue(dto.isEnabled());

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        User savedUser = userCaptor.getValue();
        assertEquals(UserRole.DRIVER, savedUser.getRole());
        assertEquals("hashed", savedUser.getPassword());
        assertTrue(savedUser.isEnabled());

        ArgumentCaptor<Driver> driverCaptor = ArgumentCaptor.forClass(Driver.class);
        verify(driverRepository).save(driverCaptor.capture());
        Driver savedDriver = driverCaptor.getValue();
        assertEquals("hashed", savedDriver.getPassword());
        assertEquals("KA-02-5678", savedDriver.getVehicleNumber());
        assertEquals(DriverAvailability.UNAVAILABLE, savedDriver.getAvailability());
    }

    @Test
    void registerDriverRejectsDuplicateEmailInDriverRepository() {
        when(driverRepository.existsByEmail("dup@example.com")).thenReturn(true);

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> driverService.registerDriver(createDriverRequest("dup@example.com", "9111111111"))
        );

        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
        assertEquals("Email already in use", ex.getReason());
        verify(userRepository, never()).save(any(User.class));
        verify(driverRepository, never()).save(any(Driver.class));
    }

    @Test
    void registerDriverRejectsDuplicatePhoneInDriverRepository() {
        when(driverRepository.existsByPhone("9222222222")).thenReturn(true);

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> driverService.registerDriver(createDriverRequest("new@example.com", "9222222222"))
        );

        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
        assertEquals("Phone number already in use", ex.getReason());
        verify(driverRepository, never()).save(any(Driver.class));
    }

    @Test
    void getDriverByIdReturnsNotFound() {
        when(driverRepository.findById("missing")).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> driverService.getDriverById("missing")
        );

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
    }

    @Test
    void getDriverByIdentifierSupportsPhoneOnlyDriver() {
        when(driverRepository.findByEmail("9876543210")).thenReturn(Optional.empty());
        when(driverRepository.findByPhone("9876543210")).thenReturn(Optional.of(driver));

        DriverDto dto = driverService.getDriverByIdentifier("9876543210");

        assertEquals("driver-1", dto.getId());
        assertEquals("9876543210", dto.getPhone());
    }

    @Test
    void toggleDriverStatusFlipsEnabledAndRejectsMissingDriver() {
        when(driverRepository.findById("driver-1")).thenReturn(Optional.of(driver));
        driverService.toggleDriverStatus("driver-1");
        assertFalse(driver.isEnabled());
        verify(driverRepository).save(driver);

        when(driverRepository.findById("missing")).thenReturn(Optional.empty());
        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> driverService.toggleDriverStatus("missing")
        );
        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
    }

    @Test
    void updateDriverProfileUpdatesDriverAndLinkedUser() {
        when(driverRepository.findByEmail("driver@example.com")).thenReturn(Optional.of(driver));
        when(userRepository.findByEmail("driver@example.com")).thenReturn(Optional.of(linkedUser));
        when(driverRepository.save(any(Driver.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        UpdateProfileRequest request = new UpdateProfileRequest(
                "Renamed Driver",
                "",
                "renamed@example.com",
                "pic.png",
                "KA-09-9999"
        );

        DriverDto dto = driverService.updateDriverProfile("driver@example.com", request);

        assertEquals("Renamed Driver", dto.getName());
        assertEquals("renamed@example.com", dto.getEmail());
        assertEquals("pic.png", dto.getProfilePicture());
        assertEquals("KA-09-9999", dto.getVehicleNumber());
        assertEquals("9876543210", dto.getPhone());

        assertEquals("Renamed Driver", linkedUser.getName());
        assertEquals("renamed@example.com", linkedUser.getEmail());
        assertEquals("pic.png", linkedUser.getProfilePicture());
        assertEquals("9876543210", linkedUser.getPhone());
        verify(userRepository).save(linkedUser);
    }

    @Test
    void updateDriverProfileRejectsDuplicateEmailWithoutSavingAnything() {
        when(driverRepository.findByEmail("driver@example.com")).thenReturn(Optional.of(driver));
        when(userRepository.findByEmail("driver@example.com")).thenReturn(Optional.of(linkedUser));
        when(driverRepository.existsByEmail("taken@example.com")).thenReturn(true);

        UpdateProfileRequest request = new UpdateProfileRequest(
                null, null, "taken@example.com", null, null
        );

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> driverService.updateDriverProfile("driver@example.com", request)
        );

        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
        assertEquals("Email already in use", ex.getReason());
        verify(driverRepository, never()).save(any(Driver.class));
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void updateDriverProfileRejectsDuplicatePhoneWithoutSavingAnything() {
        when(driverRepository.findByEmail("driver@example.com")).thenReturn(Optional.of(driver));
        when(userRepository.findByEmail("driver@example.com")).thenReturn(Optional.of(linkedUser));
        when(driverRepository.existsByPhone("9000000000")).thenReturn(true);

        UpdateProfileRequest request = new UpdateProfileRequest(
                null, "9000000000", null, null, null
        );

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> driverService.updateDriverProfile("driver@example.com", request)
        );

        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
        assertEquals("Phone number already in use", ex.getReason());
        verify(driverRepository, never()).save(any(Driver.class));
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void updateDriverProfileReturnsNotFoundForUnknownIdentifier() {
        when(driverRepository.findByEmail("ghost@example.com")).thenReturn(Optional.empty());
        when(driverRepository.findByPhone("ghost@example.com")).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> driverService.updateDriverProfile("ghost@example.com", new UpdateProfileRequest())
        );

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
    }

    @Test
    void submitRegistrationDetailsRejectsDuplicateEmail() {
        when(driverRepository.findByEmail("driver@example.com")).thenReturn(Optional.of(driver));
        when(driverRepository.existsByEmail("taken@example.com")).thenReturn(true);

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> driverService.submitRegistrationDetails(
                        "driver@example.com",
                        "Driver One",
                        "taken@example.com",
                        null, null, null, null, null, null,
                        null, null, null
                )
        );

        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
        verify(driverRepository, never()).save(any(Driver.class));
        verifyNoInteractions(fileStorageService);
    }

    @Test
    void submitRegistrationDetailsUpdatesEmailAndMarksVerificationPending() {
        when(driverRepository.findByEmail("driver@example.com")).thenReturn(Optional.of(driver));
        when(userRepository.findByEmail("driver@example.com")).thenReturn(Optional.of(linkedUser));
        when(driverRepository.save(any(Driver.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        DriverDto dto = driverService.submitRegistrationDetails(
                "driver@example.com",
                "Driver One",
                "updated@example.com",
                "KA-03-1111",
                "123456789012",
                "DL-123",
                "RC-123",
                "CAR",
                "Swift",
                null, null, null
        );

        assertEquals("updated@example.com", dto.getEmail());
        assertEquals("KA-03-1111", dto.getVehicleNumber());
        assertEquals("CAR", dto.getVehicleType());
        assertEquals("Swift", dto.getVehicleModel());
        assertEquals(VerificationStatus.PENDING, dto.getVerificationStatus());
        assertEquals("updated@example.com", linkedUser.getEmail());
        verify(userRepository).save(linkedUser);
    }

    @Test
    void updateDriverLocationRequiresRideOwnershipAndSavesCoordinates() {
        doThrow(new ResponseStatusException(HttpStatus.FORBIDDEN, "Not your ride"))
                .when(rideAccessService).assertDriverOwnsRide("ride-1", "driver@example.com");

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> driverService.updateDriverLocation("driver@example.com", "ride-1", 12.97, 77.59)
        );
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
        verify(driverRepository, never()).findByEmail(anyString());

        // Reset authorization for the successful path in a separate mock interaction
        DriverServiceImpl allowedService = new DriverServiceImpl(
                driverRepository,
                userRepository,
                passwordEncoder,
                fileStorageService,
                org.mockito.Mockito.mock(RideAccessService.class)
        );
        when(driverRepository.findByEmail("driver@example.com")).thenReturn(Optional.of(driver));

        allowedService.updateDriverLocation("driver@example.com", "ride-1", 12.97, 77.59);

        assertEquals(12.97, driver.getLatitude());
        assertEquals(77.59, driver.getLongitude());
        verify(driverRepository).save(driver);
    }
}
