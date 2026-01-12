package com.example.springapp.dto;

import com.example.springapp.enums.UserRole;

public class UserDto {

    private Long id;
    private String name;
    private String email;
    private String phone;
    private UserRole role;
    private boolean enabled;

    public UserDto() {}

    public UserDto(Long id, String name, String email, String phone, UserRole role, boolean enabled) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.role = role;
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

    public UserRole getRole() { return role; }
    public void setRole(UserRole role) { this.role = role; }

    public boolean isEnabled() {return enabled;}
}
