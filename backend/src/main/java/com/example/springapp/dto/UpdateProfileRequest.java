package com.example.springapp.dto;

public class UpdateProfileRequest {
    private String name;
    private String phone;
    private String profilePicture;

    private String vehicleNumber;

    public UpdateProfileRequest() {}

    public UpdateProfileRequest(String name, String phone, String profilePicture, String vehicleNumber) {
        this.name = name;
        this.phone = phone;
        this.profilePicture = profilePicture;
        this.vehicleNumber = vehicleNumber;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getProfilePicture() { return profilePicture; }
    public void setProfilePicture(String profilePicture) { this.profilePicture = profilePicture; }

    public String getVehicleNumber() { return vehicleNumber; }
    public void setVehicleNumber(String vehicleNumber) { this.vehicleNumber = vehicleNumber; }
}
