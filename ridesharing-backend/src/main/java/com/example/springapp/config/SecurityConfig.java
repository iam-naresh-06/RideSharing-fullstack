package com.example.springapp.config;

import com.example.springapp.security.JwtAuthFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configuration.WebSecurityCustomizer;

@EnableWebSecurity
@Configuration
public class SecurityConfig {


    private final JwtAuthFilter jwtAuthFilter;

    // ✅ constructor injection (CORRECT PLACE)
    public SecurityConfig(JwtAuthFilter jwtAuthFilter) {
        this.jwtAuthFilter = jwtAuthFilter;
    }

    // @Bean
    // public WebSecurityCustomizer webSecurityCustomizer() {
    //         return (web) -> web.ignoring().requestMatchers(
    //             "/api/users/register",
    //             "/api/drivers/register",
    //             "/api/auth/**",
    //             "/actuator/**"
    //         );
    // }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }


    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {

        http
            .csrf(csrf -> csrf.disable())

            // 🔴 Disable default Spring Security auth
            .httpBasic(basic -> basic.disable())
            .formLogin(form -> form.disable())
            .sessionManagement(session ->
                session.sessionCreationPolicy(
                    org.springframework.security.config.http.SessionCreationPolicy.STATELESS
                )
            )

            .authorizeHttpRequests(auth -> auth

                // allow preflight
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                // public endpoints
                .requestMatchers(
                    "/api/auth/**",
                    "/api/users/register",
                    "/api/drivers/register",
                    "/actuator/**"
                ).permitAll()

                // USER APIs
                .requestMatchers(
                    "/api/rides/request",
                    "/api/rides/user/**"
                ).hasRole("USER")

                // DRIVER APIs
                .requestMatchers(
                    "/api/drivers/**",
                    "/api/rides/driver/**",
                    "/api/rides/*/assign",
                    "/api/rides/*/start",
                    "/api/rides/*/complete"
                ).hasRole("DRIVER")

                .anyRequest().authenticated()
            )

            // ✅ add JWT filter correctly
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
