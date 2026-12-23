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
import com.example.springapp.service.RatingService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class RatingServiceImpl implements RatingService {

    private final RatingRepository ratingRepository;
    private final RideRepository rideRepository;
    private final UserRepository userRepository;
    private final DriverRepository driverRepository;

    public RatingServiceImpl(RatingRepository ratingRepository,
                             RideRepository rideRepository,
                             UserRepository userRepository,
                             DriverRepository driverRepository) {
        this.ratingRepository = ratingRepository;
        this.rideRepository = rideRepository;
        this.userRepository = userRepository;
        this.driverRepository = driverRepository;
    }

    @Override
    @Transactional
    public RatingResponseDto submitUserRating(String rideId, RatingRequestDto request, String userEmail) {
        Ride ride = getRide(rideId);

        if (ride.getStatus() != RideStatus.COMPLETED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Can only rate completed rides");
        }

        // Validate caller is the ride's rider
        User user = userRepository.findByEmail(userEmail)
                .or(() -> userRepository.findByPhone(userEmail))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        if (ride.getUser() == null || ride.getUser().getId() == null
                || !Objects.equals(ride.getUser().getId(), user.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only rate your own rides");
        }

        if (ride.getDriver() == null || ride.getDriver().getId() == null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ride has no assigned driver");
        }

        validateRating(request);

        // Check if already rated
        if (ratingRepository.findByRideIdAndRaterType(rideId, RaterType.USER).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You have already rated this ride");
        }

        // Create rating
        Rating rating = new Rating();
        rating.setRideId(rideId);
        rating.setRaterId(user.getId());
        rating.setRaterType(RaterType.USER);
        rating.setRateeId(ride.getDriver().getId());
        rating.setRateeType(RaterType.DRIVER);
        rating.setRating(request.getRating());
        rating.setReview(request.getReview());

        Rating savedRating = ratingRepository.save(rating);

        // Update driver's average rating
        updateDriverRating(ride.getDriver().getId(), request.getRating());

        return mapToDto(savedRating, user.getName());
    }

    @Override
    @Transactional
    public RatingResponseDto submitDriverRating(String rideId, RatingRequestDto request, String driverEmail) {
        Ride ride = getRide(rideId);

        if (ride.getStatus() != RideStatus.COMPLETED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Can only rate completed rides");
        }

        // Validate caller is the ride's driver
        Driver driver = driverRepository.findByEmail(driverEmail)
                .or(() -> driverRepository.findByPhone(driverEmail))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Driver not found"));

        if (ride.getDriver() == null || ride.getDriver().getId() == null
                || !Objects.equals(ride.getDriver().getId(), driver.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only rate your own rides");
        }

        if (ride.getUser() == null || ride.getUser().getId() == null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ride has no rider");
        }

        validateRating(request);

        // Check if already rated
        if (ratingRepository.findByRideIdAndRaterType(rideId, RaterType.DRIVER).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You have already rated this ride");
        }

        // Create rating
        Rating rating = new Rating();
        rating.setRideId(rideId);
        rating.setRaterId(driver.getId());
        rating.setRaterType(RaterType.DRIVER);
        rating.setRateeId(ride.getUser().getId());
        rating.setRateeType(RaterType.USER);
        rating.setRating(request.getRating());
        rating.setReview(request.getReview());

        Rating savedRating = ratingRepository.save(rating);

        // Update user's average rating
        updateUserRating(ride.getUser().getId(), request.getRating());

        return mapToDto(savedRating, driver.getName());
    }

    @Override
    public List<RatingResponseDto> getRatingsForUser(String userId) {
        List<Rating> ratings = ratingRepository.findByRateeIdOrderByCreatedAtDesc(userId);
        return ratings.stream()
                .map(rating -> {
                    String raterName = getRaterName(rating.getRaterId(), rating.getRaterType());
                    return mapToDto(rating, raterName);
                })
                .collect(Collectors.toList());
    }

    @Override
    public List<RatingResponseDto> getRatingsForDriver(String driverId) {
        List<Rating> ratings = ratingRepository.findByRateeIdOrderByCreatedAtDesc(driverId);
        return ratings.stream()
                .map(rating -> {
                    String raterName = getRaterName(rating.getRaterId(), rating.getRaterType());
                    return mapToDto(rating, raterName);
                })
                .collect(Collectors.toList());
    }

    @Override
    public boolean hasUserRatedRide(String rideId, String userEmail) {
        return callerIsRideUser(rideId, userEmail)
                && ratingRepository.findByRideIdAndRaterType(rideId, RaterType.USER).isPresent();
    }

    @Override
    public boolean hasDriverRatedRide(String rideId, String driverEmail) {
        return callerIsAssignedDriver(rideId, driverEmail)
                && ratingRepository.findByRideIdAndRaterType(rideId, RaterType.DRIVER).isPresent();
    }

    // Helper methods
    private Ride getRide(String rideId) {
        return rideRepository.findById(rideId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ride not found"));
    }

    private void validateRating(RatingRequestDto request) {
        if (request == null || request.getRating() == null
                || request.getRating() < 1 || request.getRating() > 5) {
            throw new IllegalArgumentException("Rating must be between 1 and 5");
        }
    }

    private void updateDriverRating(String driverId, Integer newRating) {
        Driver driver = driverRepository.findById(driverId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Driver not found"));

        double currentTotal = driver.getTotalRatingScore() != null ? driver.getTotalRatingScore() : 0.0;
        int currentCount = driver.getTotalRatings() != null ? driver.getTotalRatings() : 0;

        double updatedTotal = currentTotal + newRating;
        int updatedCount = currentCount + 1;
        driver.setTotalRatingScore(updatedTotal);
        driver.setTotalRatings(updatedCount);
        driver.setAverageRating(updatedTotal / updatedCount);

        driverRepository.save(driver);
    }

    private void updateUserRating(String userId, Integer newRating) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        double currentTotal = user.getTotalRatingScore() != null ? user.getTotalRatingScore() : 0.0;
        int currentCount = user.getTotalRatings() != null ? user.getTotalRatings() : 0;

        double updatedTotal = currentTotal + newRating;
        int updatedCount = currentCount + 1;
        user.setTotalRatingScore(updatedTotal);
        user.setTotalRatings(updatedCount);
        user.setAverageRating(updatedTotal / updatedCount);

        userRepository.save(user);
    }

    private boolean callerIsRideUser(String rideId, String identifier) {
        if (identifier == null) {
            return false;
        }
        Optional<Ride> rideOpt = findRide(rideId);
        if (rideOpt.isEmpty()) {
            return false;
        }
        Ride ride = rideOpt.get();
        Optional<User> userOpt = userRepository.findByEmail(identifier)
                .or(() -> userRepository.findByPhone(identifier));
        if (userOpt.isPresent() && ride.getUser() != null) {
            return userOpt.get().getId() != null
                    && userOpt.get().getId().equals(ride.getUser().getId());
        }
        return ride.getUserEmail() != null && ride.getUserEmail().equalsIgnoreCase(identifier);
    }

    private boolean callerIsAssignedDriver(String rideId, String identifier) {
        if (identifier == null) {
            return false;
        }
        Optional<Ride> rideOpt = findRide(rideId);
        if (rideOpt.isEmpty()) {
            return false;
        }
        Ride ride = rideOpt.get();
        Optional<Driver> driverOpt = driverRepository.findByEmail(identifier)
                .or(() -> driverRepository.findByPhone(identifier));
        if (driverOpt.isPresent() && ride.getDriver() != null) {
            return driverOpt.get().getId() != null
                    && driverOpt.get().getId().equals(ride.getDriver().getId());
        }
        return ride.getDriverEmail() != null && ride.getDriverEmail().equalsIgnoreCase(identifier);
    }

    private Optional<Ride> findRide(String rideId) {
        if (rideId == null) {
            return Optional.empty();
        }
        return rideRepository.findById(rideId);
    }

    private String getRaterName(String raterId, RaterType raterType) {
        if (raterType == RaterType.USER) {
            return userRepository.findById(raterId)
                    .map(User::getName)
                    .orElse("Unknown User");
        } else {
            return driverRepository.findById(raterId)
                    .map(Driver::getName)
                    .orElse("Unknown Driver");
        }
    }

    private RatingResponseDto mapToDto(Rating rating, String raterName) {
        return new RatingResponseDto(
                rating.getId(),
                rating.getRideId(),
                raterName,
                rating.getRaterType(),
                rating.getRating(),
                rating.getReview(),
                rating.getCreatedAt()
        );
    }
}
