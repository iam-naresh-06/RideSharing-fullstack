package com.example.springapp.config;

import com.example.springapp.security.JwtAuthFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;


@Configuration
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;

    public SecurityConfig(JwtAuthFilter jwtAuthFilter) {
        this.jwtAuthFilter = jwtAuthFilter;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {

        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> {})
            .sessionManagement(session ->
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
            .authorizeHttpRequests(auth -> auth

                // ===== PUBLIC =====
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/users/register").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/drivers/register").permitAll()
                .requestMatchers("/api/geocode/**").permitAll()

                // ===== ADMIN =====
                .requestMatchers("/api/admin/**").hasRole("ADMIN")

                // ===== USER =====
                .requestMatchers(HttpMethod.POST, "/api/rides").hasRole("USER")
                .requestMatchers(HttpMethod.POST, "/api/rides").hasRole("USER")
                .requestMatchers("/api/rides/user/**").hasRole("USER")
                .requestMatchers("/api/rides/*/cancel").hasRole("USER")

                // ===== DRIVER =====
                .requestMatchers("/api/rides/available").hasRole("DRIVER")
                .requestMatchers("/api/rides/driver/**").hasRole("DRIVER")
                .requestMatchers("/api/rides/*/assign").hasRole("DRIVER")
                .requestMatchers("/api/rides/*/accept").hasRole("DRIVER")
                .requestMatchers("/api/rides/*/decline").hasRole("DRIVER")
                .requestMatchers("/api/rides/*/start").hasRole("DRIVER")
                .requestMatchers("/api/rides/*/complete").hasRole("DRIVER")
                
                // ===== WEBSOCKET =====
                .requestMatchers("/ws/**").permitAll()

                // ===== SAVED PLACES =====
                .requestMatchers("/api/saved-places/**").authenticated()

                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration config
    ) throws Exception {
        return config.getAuthenticationManager();
    }
}