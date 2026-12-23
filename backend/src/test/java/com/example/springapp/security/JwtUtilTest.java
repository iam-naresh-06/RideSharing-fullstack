package com.example.springapp.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class JwtUtilTest {

    private static final String SECRET = "unit-test-secret-key-unit-test-secret-key";

    private final JwtUtil jwtUtil = new JwtUtil(SECRET, 3_600_000L);

    @Test
    void generatesAndValidatesToken() {
        String token = jwtUtil.generateToken("rider@example.com", "USER");

        Claims claims = jwtUtil.validateToken(token);

        assertEquals("rider@example.com", claims.getSubject());
        assertEquals("USER", claims.get("role", String.class));
    }

    @Test
    void rejectsExpiredToken() {
        JwtUtil expiredJwtUtil = new JwtUtil(SECRET, -1_000L);
        String token = expiredJwtUtil.generateToken("rider@example.com", "USER");

        assertThrows(ExpiredJwtException.class, () -> jwtUtil.validateToken(token));
    }

    @Test
    void rejectsTamperedToken() {
        String token = jwtUtil.generateToken("rider@example.com", "USER");

        assertThrows(JwtException.class, () -> jwtUtil.validateToken(token + "tampered"));
    }
}
