package com.example.ridesharing.controller;

import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.CrossOrigin;

import java.util.Map;

@Controller
@CrossOrigin(origins = "*")
public class WebSocketController {

    // Driver sends location here: /app/ride/{rideId}/location
    // Subscribers listen here: /topic/ride/{rideId}
    @MessageMapping("/ride/{rideId}/location")
    @SendTo("/topic/ride/{rideId}")
    public Map<String, Object> updateLocation(@DestinationVariable String rideId, @Payload Map<String, Object> locationData) {
        // Just broadcast the data to subscribers
        // Data should contain: { lat: 12.34, lng: 80.12, heading: 90 }
        locationData.put("type", "LOCATION_UPDATE");
        return locationData;
    }
    
    // Status updates can also be sent via socket if needed
    @MessageMapping("/ride/{rideId}/status")
    @SendTo("/topic/ride/{rideId}")
    public Map<String, Object> updateStatus(@DestinationVariable String rideId, @Payload Map<String, Object> statusData) {
        statusData.put("type", "STATUS_UPDATE");
        return statusData;
    }
}
