package com.example.springapp.dto;

public class AuthResponse {
    private String token;
    private boolean isNewUser;

    public AuthResponse(String token) {
        this.token = token;
        this.isNewUser = false;
    }

    public AuthResponse(String token, boolean isNewUser) {
        this.token = token;
        this.isNewUser = isNewUser;
    }

    public String getToken() {
        return token;
    }

    public boolean isNewUser() {
        return isNewUser;
    }
}
