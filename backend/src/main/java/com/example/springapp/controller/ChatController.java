package com.example.springapp.controller;

import com.example.springapp.entity.Chat;
import com.example.springapp.security.SecurityUtils;
import com.example.springapp.service.ChatService;
import com.example.springapp.service.RideAccessService;
import org.springframework.messaging.MessagingException;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.List;

@Controller
public class ChatController {

    private final ChatService chatService;
    private final RideAccessService rideAccessService;

    public ChatController(ChatService chatService, RideAccessService rideAccessService) {
        this.chatService = chatService;
        this.rideAccessService = rideAccessService;
    }

    // WebSocket endpoint to handle sending messages
    @MessageMapping("/chat/{rideId}")
    @SendTo("/topic/chat/{rideId}")
    public Chat sendMessage(
            @DestinationVariable String rideId,
            @Payload Chat chatMessage,
            Principal principal
    ) {
        if (principal == null) {
            throw new MessagingException("Authentication required");
        }
        // Never trust a client-supplied sender; bind it to the authenticated STOMP principal.
        chatMessage.setRideId(rideId);
        chatMessage.setSenderEmail(principal.getName());
        chatMessage.setTimestamp(LocalDateTime.now());
        return chatService.saveMessage(chatMessage);
    }

    // REST endpoint to fetch history — only ride participants (or admins) may read it
    @GetMapping("/api/chat/{rideId}")
    @ResponseBody
    public List<Chat> getChatHistory(@PathVariable String rideId, Authentication authentication) {
        rideAccessService.assertCanViewRide(
                rideId,
                authentication.getName(),
                SecurityUtils.isAdmin(authentication)
        );
        return chatService.getChatHistory(rideId);
    }
}
