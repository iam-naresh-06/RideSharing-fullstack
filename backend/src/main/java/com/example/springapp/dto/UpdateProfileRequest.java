package com.example.springapp.dto;

public class UpdateProfileRequest {
    private String name;
    private String phone;
    private String profilePicture;

    public UpdateProfileRequest() {}

    public UpdateProfileRequest(String name, String phone, String profilePicture) {
        this.name = name;
        this.phone = phone;
        this.profilePicture = profilePicture;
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
}
