package com.example.springapp.service.impl;

import com.example.springapp.dto.RatingRequestDto;
import com.example.springapp.dto.RatingResponseDto;
import com.example.springapp.entity.Driver;
import com.example.springapp.entity.Rating;
import com.example.springapp.entity.Ride;
import com.example.springapp.entity.User;
import com.example.springapp.enums.RaterType;
import com.example.springapp.enums.RideStatus;
import com.example.springapp.repository.DriverRepository;
import com.example.springapp.repository.RatingRepository;
import com.example.springapp.repository.RideRepository;
import com.example.springapp.repository.UserRepository;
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
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class RatingServiceImplTest {

    @Mock
    private RatingRepository ratingRepository;
    @Mock
    private RideRepository rideRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private DriverRepository driverRepository;

    private RatingServiceImpl ratingService;

    private User rider;
    private Driver driver;

    @BeforeEach
    void setUp() {
        ratingService = new RatingServiceImpl(
                ratingRepository, rideRepository, userRepository, driverRepository
        );

        rider = user("user-1", "Rider", "rider@example.com", "9876543210");
        driver = driver("driver-1", "Driver", "driver@example.com", "9123456780");
    }

    private User user(String id, String name, String email, String phone) {
        User user = new User();
        user.setId(id);
        user.setName(name);
        user.setEmail(email);
        user.setPhone(phone);
        return user;
    }

    private Driver driver(String id, String name, String email, String phone) {
        Driver driver = new Driver();
        driver.setId(id);
        driver.setName(name);
        driver.setEmail(email);
        driver.setPhone(phone);
        return driver;
    }

    private Ride ride(User user, Driver driver, RideStatus status) {
        Ride ride = new Ride();
        ride.setId("ride-1");
        ride.setUser(user);
        ride.setDriver(driver);
        ride.setStatus(status);
        return ride;
    }

    private RatingRequestDto ratingRequest(Integer rating) {
        return new RatingRequestDto("ride-1", rating, "Great ride");
    }

    private void stubRatingSave() {
        when(ratingRepository.save(any(Rating.class))).thenAnswer(invocation -> {
            Rating saved = invocation.getArgument(0);
            saved.setId("rating-1");
            return saved;
        });
    }

    @Test
    void submitUserRatingRecordsRatingAndUpdatesDriverStats() {
        Ride ride = ride(rider, driver, RideStatus.COMPLETED);
        driver.setTotalRatingScore(8.0);
        driver.setTotalRatings(2);
        driver.setAverageRating(4.0);

        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));
        when(userRepository.findByEmail("rider@example.com")).thenReturn(Optional.of(rider));
        when(ratingRepository.findByRideIdAndRaterType("ride-1", RaterType.USER))
                .thenReturn(Optional.empty());
        stubRatingSave();
        when(driverRepository.findById("driver-1")).thenReturn(Optional.of(driver));

        RatingResponseDto dto = ratingService.submitUserRating(
                "ride-1", ratingRequest(4), "rider@example.com"
        );

        assertEquals("rating-1", dto.getId());
        assertEquals("ride-1", dto.getRideId());
        assertEquals("Rider", dto.getRaterName());
        assertEquals(RaterType.USER, dto.getRaterType());
        assertEquals(4, dto.getRating());
        assertEquals("Great ride", dto.getReview());

        assertEquals(12.0, driver.getTotalRatingScore());
        assertEquals(3, driver.getTotalRatings());
        assertEquals(4.0, driver.getAverageRating(), 0.0001);
        verify(driverRepository).save(driver);

        ArgumentCaptor<Rating> captor = ArgumentCaptor.forClass(Rating.class);
        verify(ratingRepository).save(captor.capture());
        Rating saved = captor.getValue();
        assertEquals("ride-1", saved.getRideId());
        assertEquals("user-1", saved.getRaterId());
        assertEquals(RaterType.USER, saved.getRaterType());
        assertEquals("driver-1", saved.getRateeId());
        assertEquals(RaterType.DRIVER, saved.getRateeType());
        assertEquals(4, saved.getRating());
    }

    @Test
    void submitUserRatingRejectsNonCompletedRide() {
        Ride ride = ride(rider, driver, RideStatus.ACCEPTED);
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> ratingService.submitUserRating("ride-1", ratingRequest(5), "rider@example.com")
        );

        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
        assertEquals("Can only rate completed rides", ex.getReason());
        verifyNoInteractions(ratingRepository);
    }

    @Test
    void submitUserRatingRejectsNonOwner() {
        Ride ride = ride(rider, driver, RideStatus.COMPLETED);
        User intruder = user("user-2", "Intruder", "intruder@example.com", "9000000000");
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));
        when(userRepository.findByEmail("intruder@example.com")).thenReturn(Optional.of(intruder));

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> ratingService.submitUserRating("ride-1", ratingRequest(5), "intruder@example.com")
        );

        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
        assertEquals("You can only rate your own rides", ex.getReason());
        verifyNoInteractions(ratingRepository);
    }

    @Test
    void submitUserRatingRejectsDuplicateRating() {
        Ride ride = ride(rider, driver, RideStatus.COMPLETED);
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));
        when(userRepository.findByEmail("rider@example.com")).thenReturn(Optional.of(rider));
        when(ratingRepository.findByRideIdAndRaterType("ride-1", RaterType.USER))
                .thenReturn(Optional.of(new Rating()));

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> ratingService.submitUserRating("ride-1", ratingRequest(5), "rider@example.com")
        );

        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
        assertEquals("You have already rated this ride", ex.getReason());
        verify(ratingRepository, never()).save(any(Rating.class));
    }

    @Test
    void submitUserRatingRejectsOutOfRangeOrMissingRating() {
        Ride ride = ride(rider, driver, RideStatus.COMPLETED);
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));
        when(userRepository.findByEmail("rider@example.com")).thenReturn(Optional.of(rider));

        IllegalArgumentException zero = assertThrows(
                IllegalArgumentException.class,
                () -> ratingService.submitUserRating("ride-1", ratingRequest(0), "rider@example.com")
        );
        assertEquals("Rating must be between 1 and 5", zero.getMessage());

        assertThrows(IllegalArgumentException.class,
                () -> ratingService.submitUserRating("ride-1", ratingRequest(6), "rider@example.com"));
        assertThrows(IllegalArgumentException.class,
                () -> ratingService.submitUserRating("ride-1", ratingRequest(null), "rider@example.com"));
        assertThrows(IllegalArgumentException.class,
                () -> ratingService.submitUserRating("ride-1", null, "rider@example.com"));
        verifyNoInteractions(ratingRepository);
    }

    @Test
    void submitUserRatingReturnsNotFoundForMissingRide() {
        when(rideRepository.findById("missing")).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> ratingService.submitUserRating("missing", ratingRequest(5), "rider@example.com")
        );

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
        verifyNoInteractions(ratingRepository, userRepository, driverRepository);
    }

    @Test
    void submitUserRatingRejectsCompletedRideWithoutDriver() {
        Ride ride = ride(rider, null, RideStatus.COMPLETED);
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));
        when(userRepository.findByEmail("rider@example.com")).thenReturn(Optional.of(rider));

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> ratingService.submitUserRating("ride-1", ratingRequest(5), "rider@example.com")
        );

        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
        assertEquals("Ride has no assigned driver", ex.getReason());
        verifyNoInteractions(ratingRepository);
    }

    @Test
    void submitDriverRatingRecordsRatingAndUpdatesUserStatsNullSafely() {
        Ride ride = ride(rider, driver, RideStatus.COMPLETED);
        rider.setTotalRatingScore(null);
        rider.setTotalRatings(null);
        rider.setAverageRating(null);

        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));
        when(driverRepository.findByEmail("driver@example.com")).thenReturn(Optional.of(driver));
        when(ratingRepository.findByRideIdAndRaterType("ride-1", RaterType.DRIVER))
                .thenReturn(Optional.empty());
        stubRatingSave();
        when(userRepository.findById("user-1")).thenReturn(Optional.of(rider));

        RatingResponseDto dto = ratingService.submitDriverRating(
                "ride-1", ratingRequest(5), "driver@example.com"
        );

        assertEquals("rating-1", dto.getId());
        assertEquals("Driver", dto.getRaterName());
        assertEquals(RaterType.DRIVER, dto.getRaterType());
        assertEquals(5, dto.getRating());

        assertEquals(5.0, rider.getTotalRatingScore());
        assertEquals(1, rider.getTotalRatings());
        assertEquals(5.0, rider.getAverageRating(), 0.0001);
        verify(userRepository).save(rider);

        ArgumentCaptor<Rating> captor = ArgumentCaptor.forClass(Rating.class);
        verify(ratingRepository).save(captor.capture());
        Rating saved = captor.getValue();
        assertEquals("driver-1", saved.getRaterId());
        assertEquals(RaterType.DRIVER, saved.getRaterType());
        assertEquals("user-1", saved.getRateeId());
        assertEquals(RaterType.USER, saved.getRateeType());
    }

    @Test
    void submitDriverRatingRejectsDifferentDriver() {
        Ride ride = ride(rider, driver, RideStatus.COMPLETED);
        Driver other = driver("driver-2", "Other", "other@example.com", "9000000002");
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));
        when(driverRepository.findByEmail("other@example.com")).thenReturn(Optional.of(other));

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> ratingService.submitDriverRating("ride-1", ratingRequest(5), "other@example.com")
        );

        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
        assertEquals("You can only rate your own rides", ex.getReason());
        verifyNoInteractions(ratingRepository);
    }

    @Test
    void submitDriverRatingRejectsDuplicateRating() {
        Ride ride = ride(rider, driver, RideStatus.COMPLETED);
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));
        when(driverRepository.findByEmail("driver@example.com")).thenReturn(Optional.of(driver));
        when(ratingRepository.findByRideIdAndRaterType("ride-1", RaterType.DRIVER))
                .thenReturn(Optional.of(new Rating()));

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> ratingService.submitDriverRating("ride-1", ratingRequest(5), "driver@example.com")
        );

        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
        assertEquals("You have already rated this ride", ex.getReason());
        verify(ratingRepository, never()).save(any(Rating.class));
    }

    @Test
    void hasUserRatedRideIsTrueForOwner() {
        Ride ride = ride(rider, driver, RideStatus.COMPLETED);
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));
        when(userRepository.findByEmail("rider@example.com")).thenReturn(Optional.of(rider));
        when(ratingRepository.findByRideIdAndRaterType("ride-1", RaterType.USER))
                .thenReturn(Optional.of(new Rating()));

        assertTrue(ratingService.hasUserRatedRide("ride-1", "rider@example.com"));
    }

    @Test
    void hasUserRatedRideIsFalseForStrangerEvenWhenRatingExists() {
        Ride ride = ride(rider, driver, RideStatus.COMPLETED);
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));
        when(userRepository.findByEmail("stranger@example.com")).thenReturn(Optional.empty());
        when(userRepository.findByPhone("stranger@example.com")).thenReturn(Optional.empty());

        assertFalse(ratingService.hasUserRatedRide("ride-1", "stranger@example.com"));
        verify(ratingRepository, never()).findByRideIdAndRaterType(anyString(), any());
    }

    @Test
    void hasUserRatedRideSupportsPhoneOnlyOwner() {
        User phoneRider = user("user-3", "Phone Rider", null, "9000000001");
        Ride ride = ride(phoneRider, driver, RideStatus.COMPLETED);
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));
        when(userRepository.findByEmail("9000000001")).thenReturn(Optional.empty());
        when(userRepository.findByPhone("9000000001")).thenReturn(Optional.of(phoneRider));
        when(ratingRepository.findByRideIdAndRaterType("ride-1", RaterType.USER))
                .thenReturn(Optional.of(new Rating()));

        assertTrue(ratingService.hasUserRatedRide("ride-1", "9000000001"));
    }

    @Test
    void hasDriverRatedRideRequiresAssignedDriver() {
        Ride ride = ride(rider, driver, RideStatus.COMPLETED);
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));
        when(driverRepository.findByEmail("driver@example.com")).thenReturn(Optional.of(driver));
        when(ratingRepository.findByRideIdAndRaterType("ride-1", RaterType.DRIVER))
                .thenReturn(Optional.of(new Rating()));

        assertTrue(ratingService.hasDriverRatedRide("ride-1", "driver@example.com"));
    }

    @Test
    void hasDriverRatedRideIsFalseForUnrelatedDriver() {
        Ride ride = ride(rider, driver, RideStatus.COMPLETED);
        Driver other = driver("driver-2", "Other", "other@example.com", "9000000002");
        when(rideRepository.findById("ride-1")).thenReturn(Optional.of(ride));
        when(driverRepository.findByEmail("other@example.com")).thenReturn(Optional.of(other));

        assertFalse(ratingService.hasDriverRatedRide("ride-1", "other@example.com"));
        verifyNoInteractions(ratingRepository);
    }

    @Test
    void hasDriverRatedRideIsFalseForMissingRide() {
        when(rideRepository.findById("missing")).thenReturn(Optional.empty());

        assertFalse(ratingService.hasDriverRatedRide("missing", "driver@example.com"));
        verifyNoInteractions(ratingRepository);
    }

    @Test
    void getRatingsForUserResolvesRaterNamesWithFallbacks() {
        Rating fromDriver = new Rating("ride-1", "driver-1", RaterType.DRIVER, "user-1", RaterType.USER, 5, "Good");
        fromDriver.setId("rating-1");
        Rating fromGhost = new Rating("ride-2", "ghost", RaterType.USER, "user-1", RaterType.USER, 4, null);
        fromGhost.setId("rating-2");

        when(ratingRepository.findByRateeIdOrderByCreatedAtDesc("user-1"))
                .thenReturn(List.of(fromDriver, fromGhost));
        when(driverRepository.findById("driver-1")).thenReturn(Optional.of(driver));
        when(userRepository.findById("ghost")).thenReturn(Optional.empty());

        List<RatingResponseDto> ratings = ratingService.getRatingsForUser("user-1");

        assertEquals(2, ratings.size());
        assertEquals("Driver", ratings.get(0).getRaterName());
        assertEquals(RaterType.DRIVER, ratings.get(0).getRaterType());
        assertEquals("Unknown User", ratings.get(1).getRaterName());
        assertNull(ratings.get(1).getReview());
    }

    @Test
    void getRatingsForDriverResolvesUserRaterNames() {
        Rating fromUser = new Rating("ride-1", "user-1", RaterType.USER, "driver-1", RaterType.DRIVER, 5, "Great");
        fromUser.setId("rating-1");

        when(ratingRepository.findByRateeIdOrderByCreatedAtDesc("driver-1"))
                .thenReturn(List.of(fromUser));
        when(userRepository.findById("user-1")).thenReturn(Optional.of(rider));

        List<RatingResponseDto> ratings = ratingService.getRatingsForDriver("driver-1");

        assertEquals(1, ratings.size());
        assertEquals("Rider", ratings.get(0).getRaterName());
        assertEquals(5, ratings.get(0).getRating());
    }
}
