package com.example.springapp.service;

import com.example.springapp.entity.Chat;
import com.example.springapp.repository.ChatRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ChatService {

    private final ChatRepository chatRepository;

    public ChatService(ChatRepository chatRepository) {
        this.chatRepository = chatRepository;
    }

    public Chat saveMessage(Chat chat) {
        return chatRepository.save(chat);
    }

    public List<Chat> getChatHistory(String rideId) {
        return chatRepository.findByRideIdOrderByTimestampAsc(rideId);
    }
}
