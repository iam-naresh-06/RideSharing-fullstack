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
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http
            .csrf(csrf -> csrf.disable())
            .sessionManagement(sm ->
                sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
            .authorizeHttpRequests(auth -> auth

                // PREFLIGHT
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                // PUBLIC
                .requestMatchers(
                        "/api/auth/**",
                        "/api/users/register",
                        "/api/drivers/register"
                ).permitAll()

                // USER RIDES
                .requestMatchers(HttpMethod.POST, "/api/rides").hasAuthority("ROLE_USER")
                .requestMatchers(HttpMethod.GET, "/api/rides/user").hasAuthority("ROLE_USER")

                // DRIVER RIDES
                .requestMatchers(HttpMethod.GET, "/api/rides/driver").hasAuthority("ROLE_DRIVER")

                .requestMatchers(HttpMethod.POST, "/api/rides/*/accept").hasAuthority("ROLE_DRIVER")
                .requestMatchers(HttpMethod.POST, "/api/rides/*/decline").hasAuthority("ROLE_DRIVER")
                .requestMatchers(HttpMethod.POST, "/api/rides/*/start").hasAuthority("ROLE_DRIVER")
                .requestMatchers(HttpMethod.POST, "/api/rides/*/complete").hasAuthority("ROLE_DRIVER")

                // USERS / DRIVERS
                .requestMatchers("/api/users/**").hasAuthority("ROLE_USER")
                .requestMatchers("/api/drivers/**").hasAuthority("ROLE_DRIVER")

                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class)
            .httpBasic(httpBasic -> httpBasic.disable())
            .formLogin(form -> form.disable());

        return http.build();
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration config
    ) throws Exception {
        return config.getAuthenticationManager();
    }
}
