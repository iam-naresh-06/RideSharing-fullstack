package com.example.springapp.dto;

import com.example.springapp.enums.UserRole;

public class UserDto {

    private String id;
    private String name;
    private String email;
    private String phone;
    private UserRole role;
    private boolean enabled;
    private Double averageRating;
    private Integer totalRatings;
    private String profilePicture;

    public UserDto() {}

    public UserDto(String id, String name, String email, String phone, UserRole role, boolean enabled, Double averageRating, Integer totalRatings, String profilePicture) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.role = role;
        this.enabled = enabled;
        this.averageRating = averageRating;
        this.totalRatings = totalRatings;
        this.profilePicture = profilePicture;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public UserRole getRole() { return role; }
    public void setRole(UserRole role) { this.role = role; }

    public boolean isEnabled() {return enabled;}
    public void setEnabled(boolean enabled) {this.enabled = enabled;}

    public Double getAverageRating() { return averageRating; }
    public void setAverageRating(Double averageRating) { this.averageRating = averageRating; }

    public Integer getTotalRatings() { return totalRatings; }
    public void setTotalRatings(Integer totalRatings) { this.totalRatings = totalRatings; }

    public String getProfilePicture() { return profilePicture; }
    public void setProfilePicture(String profilePicture) { this.profilePicture = profilePicture; }
}
