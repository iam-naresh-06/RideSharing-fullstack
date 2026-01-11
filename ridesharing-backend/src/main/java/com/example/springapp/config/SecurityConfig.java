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
import java.util.List;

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
                
                // 🔓 PUBLIC
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/api/users/register").permitAll()
                .requestMatchers("/api/drivers/register").permitAll()
                
                // 🧑‍💼 ADMIN
                .requestMatchers("/api/admin/**").hasRole("ADMIN")

                // 👤 USER
                .requestMatchers(HttpMethod.POST, "/api/rides").hasRole("USER")
                .requestMatchers(HttpMethod.GET, "/api/rides/user").hasRole("USER")
                
                // 🚖 DRIVER
                .requestMatchers(HttpMethod.GET, "/api/rides/available").hasRole("DRIVER")
                .requestMatchers(HttpMethod.GET, "/api/rides/driver").hasRole("DRIVER")
                
                .requestMatchers(HttpMethod.POST, "/api/rides/*/accept").hasRole("DRIVER")
                .requestMatchers(HttpMethod.POST, "/api/rides/*/decline").hasRole("DRIVER")
                .requestMatchers(HttpMethod.POST, "/api/rides/*/start").hasRole("DRIVER")
                .requestMatchers(HttpMethod.POST, "/api/rides/*/complete").hasRole("DRIVER")
                
                .requestMatchers(HttpMethod.POST, "/api/drivers/availability/*").hasRole("DRIVER")
                .requestMatchers(HttpMethod.GET, "/api/drivers/me").hasRole("DRIVER")

                // 🔒 FALLBACK
                .anyRequest().authenticated()
            )

            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }
}
