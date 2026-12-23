package com.example.springapp.config;

import com.example.springapp.security.JwtUtil;
import com.example.springapp.security.SecurityUtils;
import com.example.springapp.service.RideAccessService;
import io.jsonwebtoken.Claims;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessagingException;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

import java.util.Arrays;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    /** Matches /app/chat/{rideId}, /topic/chat/{rideId}, /topic/ride/{rideId} (with optional sub-paths). */
    private static final Pattern RIDE_DESTINATION =
            Pattern.compile("^/(?:app|topic)/(?:chat|ride)/([^/]+)(?:/.*)?$");
    /** Matches /app/ride/{rideId}/location. */
    private static final Pattern RIDE_LOCATION_DESTINATION =
            Pattern.compile("^/app/ride/([^/]+)/location$");

    private final JwtUtil jwtUtil;
    private final RideAccessService rideAccessService;
    private final String[] allowedOrigins;

    public WebSocketConfig(
            JwtUtil jwtUtil,
            RideAccessService rideAccessService,
            @Value("${app.cors.allowed-origins}") String allowedOrigins
    ) {
        this.jwtUtil = jwtUtil;
        this.rideAccessService = rideAccessService;
        this.allowedOrigins = Arrays.stream(allowedOrigins.split(","))
                .map(String::trim)
                .filter(origin -> !origin.isEmpty())
                .toArray(String[]::new);
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        // Enable a simple memory-based message broker to carry messages back to the client
        // on destinations prefixed with /topic
        config.enableSimpleBroker("/topic");

        // Designate the /app prefix for messages that are bound for methods in
        // @MessageMapping-annotated methods in controller classes
        config.setApplicationDestinationPrefixes("/app");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        // Register the /ws endpoint that clients will use to connect to the WebSocket server.
        // Handshake is origin-restricted; identity is verified on the STOMP CONNECT frame.
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns(allowedOrigins)
                .withSockJS();
    }

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        registration.interceptors(new ChannelInterceptor() {
            @Override
            public Message<?> preSend(Message<?> message, MessageChannel channel) {
                StompHeaderAccessor accessor =
                        MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
                if (accessor == null || accessor.getCommand() == null) {
                    return message;
                }

                StompCommand command = accessor.getCommand();
                if (command == StompCommand.CONNECT) {
                    // Requires a valid JWT in the STOMP CONNECT Authorization header.
                    accessor.setUser(authenticate(accessor));
                } else if (command == StompCommand.SEND || command == StompCommand.SUBSCRIBE) {
                    Authentication auth = (Authentication) accessor.getUser();
                    if (auth == null) {
                        throw new MessagingException("Authentication required");
                    }
                    authorizeDestination(accessor.getDestination(), auth);
                }
                return message;
            }
        });
    }

    private Authentication authenticate(StompHeaderAccessor accessor) {
        String header = accessor.getFirstNativeHeader("Authorization");
        if (header == null) {
            header = accessor.getFirstNativeHeader("authorization");
        }
        if (header == null || !header.startsWith("Bearer ")) {
            throw new MessagingException("Missing Authorization header");
        }
        try {
            Claims claims = jwtUtil.validateToken(header.substring(7).trim());
            String subject = claims.getSubject();
            String role = claims.get("role", String.class);
            if (subject == null || role == null) {
                throw new MessagingException("Invalid token claims");
            }
            return new UsernamePasswordAuthenticationToken(
                    subject,
                    null,
                    List.of(new SimpleGrantedAuthority("ROLE_" + role))
            );
        } catch (MessagingException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new MessagingException("Invalid or expired token");
        }
    }

    private void authorizeDestination(String destination, Authentication auth) {
        if (destination == null) {
            return;
        }
        try {
            Matcher locationMatcher = RIDE_LOCATION_DESTINATION.matcher(destination);
            if (locationMatcher.matches()) {
                // Only the ride's assigned driver may publish live location updates.
                rideAccessService.assertDriverOwnsRide(locationMatcher.group(1), auth.getName());
                return;
            }
            Matcher matcher = RIDE_DESTINATION.matcher(destination);
            if (matcher.matches()) {
                // Chat and ride topics are restricted to the ride's user, assigned driver or admin.
                rideAccessService.assertCanViewRide(
                        matcher.group(1),
                        auth.getName(),
                        SecurityUtils.isAdmin(auth)
                );
            }
        } catch (RuntimeException ex) {
            throw new MessagingException("You do not have access to this ride");
        }
    }
}
