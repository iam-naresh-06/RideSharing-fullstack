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
    private final org.springframework.web.cors.CorsConfigurationSource corsConfigurationSource;

    public SecurityConfig(JwtAuthFilter jwtAuthFilter, org.springframework.web.cors.CorsConfigurationSource corsConfigurationSource) {
        this.jwtAuthFilter = jwtAuthFilter;
        this.corsConfigurationSource = corsConfigurationSource;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {

        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.configurationSource(corsConfigurationSource))
            .sessionManagement(session ->
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint((request, response, authException) -> {
                    response.setStatus(401);
                    response.setContentType("application/json");
                    response.getWriter().write("{\"status\":401,\"error\":\"Unauthorized\",\"message\":\"Authentication required\"}");
                })
                .accessDeniedHandler((request, response, accessDeniedException) -> {
                    response.setStatus(403);
                    response.setContentType("application/json");
                    response.getWriter().write("{\"status\":403,\"error\":\"Forbidden\",\"message\":\"You do not have permission to access this resource\"}");
                })
            )
            .authorizeHttpRequests(auth -> auth
                // ---- Public endpoints ----
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/api/users/register").permitAll()
                .requestMatchers("/api/drivers/register").permitAll()
                .requestMatchers("/api/geocode/**").permitAll()
                .requestMatchers("/uploads/**").permitAll()
                // STOMP handshake is open; the WebSocket channel interceptor authenticates CONNECT frames.
                .requestMatchers("/ws/**").permitAll()
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                .requestMatchers("/error").permitAll()

                // ---- Admin ----
                .requestMatchers("/api/admin/**").hasRole("ADMIN")

                // ---- Driver self-service ----
                .requestMatchers("/api/drivers/me").hasRole("DRIVER")
                .requestMatchers(HttpMethod.POST, "/api/drivers/submit-registration").hasRole("DRIVER")
                .requestMatchers(HttpMethod.POST, "/api/drivers/logout").hasRole("DRIVER")
                .requestMatchers(HttpMethod.POST, "/api/drivers/availability/*").hasRole("DRIVER")
                .requestMatchers(HttpMethod.GET, "/api/drivers/availability/*").hasRole("ADMIN")
                .requestMatchers(HttpMethod.POST, "/api/drivers/location/*").hasRole("DRIVER")

                // ---- Driver location (service also checks ride ownership) ----
                .requestMatchers(HttpMethod.POST, "/api/driver-location/*").hasRole("DRIVER")
                .requestMatchers(HttpMethod.GET, "/api/driver-location/*").hasAnyRole("USER", "DRIVER", "ADMIN")

                // ---- Rides: user ----
                .requestMatchers(HttpMethod.POST, "/api/rides").hasRole("USER")
                .requestMatchers(HttpMethod.GET, "/api/rides/user").hasRole("USER")
                .requestMatchers(HttpMethod.POST, "/api/rides/*/cancel").hasRole("USER")

                // ---- Rides: driver ----
                .requestMatchers(HttpMethod.GET, "/api/rides/available").hasRole("DRIVER")
                .requestMatchers(HttpMethod.GET, "/api/rides/driver").hasRole("DRIVER")
                .requestMatchers(HttpMethod.POST, "/api/rides/*/assign").hasRole("DRIVER")
                .requestMatchers(HttpMethod.POST, "/api/rides/*/accept").hasRole("DRIVER")
                .requestMatchers(HttpMethod.POST, "/api/rides/*/decline").hasRole("DRIVER")
                .requestMatchers(HttpMethod.POST, "/api/rides/*/start").hasRole("DRIVER")
                .requestMatchers(HttpMethod.POST, "/api/rides/*/complete").hasRole("DRIVER")

                // ---- Rides: either participant ----
                .requestMatchers(HttpMethod.POST, "/api/rides/*/sos").hasAnyRole("USER", "DRIVER", "ADMIN")

                // ---- Wallet ----
                .requestMatchers(HttpMethod.POST, "/api/wallet/add").hasAnyRole("USER", "DRIVER")
                .requestMatchers("/api/wallet/**").authenticated()

                // ---- Saved places / chat / ratings: authenticated (ownership enforced in service/controller) ----
                .requestMatchers("/api/saved-places/**").authenticated()
                .requestMatchers("/api/chat/**").authenticated()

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
