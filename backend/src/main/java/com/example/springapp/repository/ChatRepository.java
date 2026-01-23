package com.example.springapp.repository;

import com.example.springapp.entity.Chat;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface ChatRepository extends MongoRepository<Chat, String> {
    List<Chat> findByRideIdOrderByTimestampAsc(String rideId);
}
