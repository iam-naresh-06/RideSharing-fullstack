package com.example.springapp.config;

import com.example.springapp.security.JwtAuthFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {

        http
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth

                // PUBLIC
                .requestMatchers(
                        "/api/auth/**",
                        "/api/users/register",
                        "/api/drivers/register"
                ).permitAll()

                // USER ONLY
                .requestMatchers(
                        "/api/rides/request",
                        "/api/rides/user/**"
                ).hasRole("USER")

                // DRIVER ONLY
                .requestMatchers(
                        "/api/drivers/**",
                        "/api/rides/driver/**",
                        "/api/rides/*/status"
                ).hasRole("DRIVER")

                // EVERYTHING ELSE
                .anyRequest().authenticated()
            )
            .addFilterBefore(
                    new JwtAuthFilter(),
                    UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }
}
