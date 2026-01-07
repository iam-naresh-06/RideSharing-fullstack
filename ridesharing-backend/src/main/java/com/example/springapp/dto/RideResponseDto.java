package com.example.springapp.dto;

import com.example.springapp.enums.RideStatus;

public class RideResponseDto {

    private Long id;
    private Long userId;
    private Long driverId;
    private String pickupLocation;
    private String dropLocation;
    private RideStatus status;

    public RideResponseDto() {
    }

    public RideResponseDto(
            Long id,
            Long userId,
            Long driverId,
            String pickupLocation,
            String dropLocation,
            RideStatus status
    ) {
        this.id = id;
        this.userId = userId;
        this.driverId = driverId;
        this.pickupLocation = pickupLocation;
        this.dropLocation = dropLocation;
        this.status = status;
    }

    public Long getId() {
        return id;
    }

    public Long getUserId() {
        return userId;
    }

    public Long getDriverId() {
        return driverId;
    }

    public String getPickupLocation() {
        return pickupLocation;
    }

    public String getDropLocation() {
        return dropLocation;
    }

    public RideStatus getStatus() {
        return status;
    }
}
