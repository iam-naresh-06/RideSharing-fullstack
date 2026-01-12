package com.example.springapp.dto;

import com.example.springapp.enums.DriverAvailability;

public class DriverDto {

    private Long id;
    private String name;
    private String email;
    private String phone;
    private String vehicleNumber;
    private DriverAvailability availability;
    private boolean enabled;

    public DriverDto() {}

    public DriverDto(Long id, String name, String email, String phone,
                     String vehicleNumber, DriverAvailability availability, boolean enabled) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.vehicleNumber = vehicleNumber;
        this.availability = availability;
        this.enabled = enabled;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getVehicleNumber() { return vehicleNumber; }
    public void setVehicleNumber(String vehicleNumber) {
        this.vehicleNumber = vehicleNumber;
    }

    public DriverAvailability getAvailability() { return availability; }
    public void setAvailability(DriverAvailability availability) {
        this.availability = availability;
    }

    public boolean isEnabled() {return enabled;}
}
