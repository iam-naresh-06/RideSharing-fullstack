package com.example.springapp.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class OtpSendResponse {

    private String message;

    /**
     * Only populated when app.otp.expose-code=true (local/demo environments
     * without an SMS provider). Never enabled in production.
     */
    private String devCode;

    public OtpSendResponse(String message, String devCode) {
        this.message = message;
        this.devCode = devCode;
    }

    public String getMessage() {
        return message;
    }

    public String getDevCode() {
        return devCode;
    }
}
