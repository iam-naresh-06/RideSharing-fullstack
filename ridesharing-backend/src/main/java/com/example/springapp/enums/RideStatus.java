package com.example.springapp.enums;


public enum RideStatus {

    REQUESTED,   // User created ride, no driver yet

    ASSIGNED,    //Assigned to driver

    ACCEPTED,    // Driver accepted the ride

    STARTED,     // Driver started the ride

    COMPLETED,   // Ride finished

    CANCELLED    // (optional, future use)
}
