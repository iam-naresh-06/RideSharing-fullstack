package com.example.springapp.enums;

public enum RideStatus {

    REQUESTED,   // User created ride, no driver yet

    ACCEPTED,    // Driver accepted the ride

    ONGOING,     // Driver started the ride

    COMPLETED,   // Ride finished

    CANCELLED    // (optional, future use)
}
