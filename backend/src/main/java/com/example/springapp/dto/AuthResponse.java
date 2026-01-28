package com.example.springapp.dto;

public class AuthResponse {
    private String token;
    private boolean isNewUser;

    public AuthResponse(String token) {
        this.token = token;
        this.isNewUser = false;
    }

    private String verificationStatus;



    public AuthResponse(String token, boolean isNewUser) {
        this.token = token;
        this.isNewUser = isNewUser;
    }

    public AuthResponse(String token, boolean isNewUser, String verificationStatus) {
        this.token = token;
        this.isNewUser = isNewUser;
        this.verificationStatus = verificationStatus;
    }

    public String getToken() {
        return token;
    }

    public boolean isNewUser() {
        return isNewUser;
    }

    public String getVerificationStatus() {
        return verificationStatus;
    }
}
