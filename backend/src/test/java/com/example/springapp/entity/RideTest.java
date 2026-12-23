package com.example.springapp.entity;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

class RideTest {

    @Test
    void setUserStoresEmailAsAccountKeyWhenPresent() {
        User user = new User();
        user.setEmail("rider@example.com");
        user.setPhone("9876543210");

        Ride ride = new Ride();
        ride.setUser(user);

        assertEquals("rider@example.com", ride.getUserEmail());
    }

    @Test
    void setUserFallsBackToPhoneForOtpOnlyAccounts() {
        User user = new User();
        user.setPhone("9876543210");

        Ride ride = new Ride();
        ride.setUser(user);

        assertEquals("9876543210", ride.getUserEmail());
    }

    @Test
    void setDriverStoresEmailOrFallsBackToPhone() {
        Ride ride = new Ride();

        Driver emailDriver = new Driver();
        emailDriver.setEmail("driver@example.com");
        emailDriver.setPhone("9123456780");
        ride.setDriver(emailDriver);
        assertEquals("driver@example.com", ride.getDriverEmail());

        Driver phoneDriver = new Driver();
        phoneDriver.setPhone("9000000000");
        ride.setDriver(phoneDriver);
        assertEquals("9000000000", ride.getDriverEmail());
    }

    @Test
    void clearingDriverClearsDenormalizedIdentifier() {
        Driver driver = new Driver();
        driver.setEmail("driver@example.com");

        Ride ride = new Ride();
        ride.setDriver(driver);
        assertEquals("driver@example.com", ride.getDriverEmail());

        ride.setDriver(null);
        assertNull(ride.getDriver());
        assertNull(ride.getDriverEmail());
    }
}
