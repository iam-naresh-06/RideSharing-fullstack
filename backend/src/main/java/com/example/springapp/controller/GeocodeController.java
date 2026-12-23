package com.example.springapp.controller;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

@RestController
@RequestMapping("/api/geocode")
public class GeocodeController {

    private final RestClient restClient = RestClient.create();

    @GetMapping("/reverse")
    public ResponseEntity<String> reverseGeocode(
            @RequestParam double lat,
            @RequestParam double lon
    ) {
        System.out.println("Processing geocode request for: " + lat + ", " + lon);

        try {
            String url = String.format(
                    java.util.Locale.US,
                    "https://nominatim.openstreetmap.org/reverse?format=json&lat=%f&lon=%f&addressdetails=1",
                    lat, lon
            );

            String body = restClient.get()
                    .uri(url)
                    .header("User-Agent", "SkcetRideSharing/1.0")
                    .accept(MediaType.APPLICATION_JSON)
                    .retrieve()
                    .body(String.class);

            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body);
        } catch (RestClientResponseException e) {
            System.err.println("Geocoding HTTP Error: " + e.getStatusCode() + " - " + e.getResponseBodyAsString());
            return ResponseEntity.status(e.getStatusCode())
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(e.getResponseBodyAsString());
        } catch (Exception e) {
            System.err.println("Geocoding failed: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body("{\"error\": \"" + e.getMessage() + "\"}");
        }
    }
}
