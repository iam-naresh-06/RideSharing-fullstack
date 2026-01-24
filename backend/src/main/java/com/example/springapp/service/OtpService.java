package com.example.springapp.service;

import org.springframework.stereotype.Service;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class OtpService {

    // In-memory storage: Phone -> OTP
    // For production, use Redis with expiration.
    private final Map<String, String> otpStorage = new ConcurrentHashMap<>();

    private static final String MOCK_OTP = "1234";

    /**
     * Generates an OTP for the given phone number.
     * In this Dev/Demo mode, it always uses "1234".
     */
    public String generateOtp(String phone) {
        // In a real app, generate a random 4-6 digit code here.
        // String code = String.valueOf(new Random().nextInt(9000) + 1000);
        String code = MOCK_OTP;
        
        otpStorage.put(phone, code);
        
        System.out.println(">>> OTP Generated for " + phone + ": " + code);
        return code;
    }

    /**
     * Validates the OTP for the given phone number.
     */
    public boolean validateOtp(String phone, String otp) {
        String storedOtp = otpStorage.get(phone);
        if (storedOtp == null) return false;
        
        // Check if matches
        if (storedOtp.equals(otp)) {
            otpStorage.remove(phone); // One-time use
            return true;
        }
        return false;
    }
}
