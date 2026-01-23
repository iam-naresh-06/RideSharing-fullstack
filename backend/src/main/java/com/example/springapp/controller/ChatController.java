package com.example.springapp.controller;

import com.example.springapp.entity.Chat;
import com.example.springapp.service.ChatService;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@Controller
@CrossOrigin("http://localhost:3000")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    // WebSocket Endpoint to Handle Sending Messages
    @MessageMapping("/chat/{rideId}")
    @SendTo("/topic/chat/{rideId}")
    public Chat sendMessage(@DestinationVariable String rideId, @Payload Chat chatMessage) {
        chatMessage.setRideId(rideId);
        chatMessage.setTimestamp(LocalDateTime.now());
        return chatService.saveMessage(chatMessage);
    }

    // REST Endpoint to fetch history
    @GetMapping("/api/chat/{rideId}")
    @ResponseBody
    public List<Chat> getChatHistory(@PathVariable String rideId) {
        return chatService.getChatHistory(rideId);
    }
}
