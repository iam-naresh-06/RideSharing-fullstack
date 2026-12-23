package com.example.springapp.service;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class OtpServiceTest {

    private static final String PHONE = "9876543210";

    @Test
    void generatesRandomSixDigitCode() {
        OtpService otpService = new OtpService(300_000, 5, 30_000);

        String code = otpService.generateOtp(PHONE);

        assertTrue(code.matches("\\d{6}"), "Expected a 6-digit OTP, got: " + code);
    }

    @Test
    void validatesCorrectCodeOnce() {
        OtpService otpService = new OtpService(300_000, 5, 30_000);
        String code = otpService.generateOtp(PHONE);

        assertTrue(otpService.validateOtp(PHONE, code));
        // Single-use: second validation fails
        assertFalse(otpService.validateOtp(PHONE, code));
    }

    @Test
    void rejectsWrongCodeAndLocksOutAfterMaxAttempts() {
        OtpService otpService = new OtpService(300_000, 3, 30_000);
        String code = otpService.generateOtp(PHONE);
        String wrong = code.equals("000000") ? "111111" : "000000";

        assertFalse(otpService.validateOtp(PHONE, wrong));
        assertFalse(otpService.validateOtp(PHONE, wrong));
        assertFalse(otpService.validateOtp(PHONE, wrong));
        // Locked out: even the correct code is now rejected
        assertFalse(otpService.validateOtp(PHONE, code));
    }

    @Test
    void rejectsExpiredCode() throws InterruptedException {
        OtpService otpService = new OtpService(30, 5, 0);
        String code = otpService.generateOtp(PHONE);

        Thread.sleep(80);

        assertFalse(otpService.validateOtp(PHONE, code));
    }

    @Test
    void enforcesResendCooldownPerPhone() {
        OtpService otpService = new OtpService(300_000, 5, 30_000);
        otpService.generateOtp(PHONE);

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> otpService.generateOtp(PHONE)
        );
        assertEquals(HttpStatus.TOO_MANY_REQUESTS, ex.getStatusCode());
    }

    @Test
    void cooldownIsPerPhoneNumber() {
        OtpService otpService = new OtpService(300_000, 5, 30_000);
        String first = otpService.generateOtp("9876543210");
        String second = otpService.generateOtp("9123456780");

        assertTrue(first.matches("\\d{6}"));
        assertTrue(second.matches("\\d{6}"));
    }
}
