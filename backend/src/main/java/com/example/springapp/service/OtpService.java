package com.example.springapp.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * In-memory OTP store with random 6-digit codes, expiry, attempt limits and a
 * per-phone resend cooldown.
 *
 * <p>For production use a shared store (e.g. Redis) and wire a real SMS
 * provider. Without SMS, set app.otp.expose-code=true only in local/demo
 * environments so the code is returned in the API response for the UI.</p>
 */
@Service
public class OtpService {

    private static final Logger log = LoggerFactory.getLogger(OtpService.class);
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final int OTP_DIGITS = 6;
    private static final int OTP_BOUND = 1_000_000;

    private final Map<String, OtpEntry> otpStorage = new ConcurrentHashMap<>();
    private final long ttlMillis;
    private final int maxAttempts;
    private final long resendCooldownMillis;

    public OtpService(
            @Value("${app.otp.ttl-ms:300000}") long ttlMillis,
            @Value("${app.otp.max-attempts:5}") int maxAttempts,
            @Value("${app.otp.resend-cooldown-ms:30000}") long resendCooldownMillis
    ) {
        this.ttlMillis = ttlMillis;
        this.maxAttempts = Math.max(1, maxAttempts);
        this.resendCooldownMillis = resendCooldownMillis;
    }

    /**
     * Generates a fresh random OTP for the phone number, replacing any
     * previous code. Enforces a resend cooldown per phone number.
     */
    public synchronized String generateOtp(String phone) {
        long now = System.currentTimeMillis();
        OtpEntry existing = otpStorage.get(phone);

        if (existing != null && resendCooldownMillis > 0) {
            long elapsed = now - existing.sentAt;
            if (elapsed < resendCooldownMillis) {
                long waitSeconds = Math.max(1, (resendCooldownMillis - elapsed + 999) / 1000);
                throw new ResponseStatusException(
                        HttpStatus.TOO_MANY_REQUESTS,
                        "Please wait " + waitSeconds + "s before requesting another OTP"
                );
            }
        }

        String code = String.format("%0" + OTP_DIGITS + "d", RANDOM.nextInt(OTP_BOUND));
        otpStorage.put(phone, new OtpEntry(code, now, now + ttlMillis));

        log.debug("Generated OTP for {} (expires in {}s)", maskPhone(phone), ttlMillis / 1000);
        return code;
    }

    /**
     * Validates the OTP for the given phone number. The code is single-use,
     * expires after the configured TTL and is invalidated after too many
     * failed attempts.
     */
    public synchronized boolean validateOtp(String phone, String otp) {
        if (phone == null || otp == null) {
            return false;
        }

        OtpEntry entry = otpStorage.get(phone);
        if (entry == null) {
            return false;
        }

        long now = System.currentTimeMillis();
        if (now > entry.expiresAt) {
            otpStorage.remove(phone);
            log.debug("OTP expired for {}", maskPhone(phone));
            return false;
        }

        entry.attempts++;
        boolean matches = constantTimeEquals(entry.code, otp);

        if (matches) {
            otpStorage.remove(phone);
            return true;
        }

        if (entry.attempts >= maxAttempts) {
            otpStorage.remove(phone);
            log.warn("OTP for {} invalidated after {} failed attempts", maskPhone(phone), entry.attempts);
        }
        return false;
    }

    private static boolean constantTimeEquals(String expected, String provided) {
        return MessageDigest.isEqual(
                expected.getBytes(StandardCharsets.UTF_8),
                provided.getBytes(StandardCharsets.UTF_8)
        );
    }

    private static String maskPhone(String phone) {
        if (phone == null || phone.length() < 4) {
            return "****";
        }
        return "******" + phone.substring(phone.length() - 4);
    }

    private static final class OtpEntry {
        private final String code;
        private final long sentAt;
        private final long expiresAt;
        private int attempts;

        private OtpEntry(String code, long sentAt, long expiresAt) {
            this.code = code;
            this.sentAt = sentAt;
            this.expiresAt = expiresAt;
        }
    }
}
