package com.example.springapp.dto;

import com.example.springapp.enums.RideStatus;

public class RideDto {

    private Long id;
    private String pickupLocation;
    private String dropLocation;
    private RideStatus status;
    private Long userId;
    private Long driverId;

    public RideDto() {}

    public RideDto(Long id, String pickupLocation, String dropLocation,
                   RideStatus status, Long userId, Long driverId) {
        this.id = id;
        this.pickupLocation = pickupLocation;
        this.dropLocation = dropLocation;
        this.status = status;
        this.userId = userId;
        this.driverId = driverId;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getPickupLocation() { return pickupLocation; }
    public void setPickupLocation(String pickupLocation) {
        this.pickupLocation = pickupLocation;
    }

    public String getDropLocation() { return dropLocation; }
    public void setDropLocation(String dropLocation) {
        this.dropLocation = dropLocation;
    }

    public RideStatus getStatus() { return status; }
    public void setStatus(RideStatus status) { this.status = status; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public Long getDriverId() { return driverId; }
    public void setDriverId(Long driverId) { this.driverId = driverId; }
}

