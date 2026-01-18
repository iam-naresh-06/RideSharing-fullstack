package com.example.springapp.controller;

import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

@RestController
@RequestMapping("/api/geocode")
@CrossOrigin(origins = "http://localhost:3000")
public class GeocodeController {

    private final RestTemplate restTemplate = new RestTemplate();

    @GetMapping("/reverse")
    public ResponseEntity<String> reverseGeocode(
            @RequestParam double lat,
            @RequestParam double lon
    ) {

        HttpHeaders headers = new HttpHeaders();
        headers.set("User-Agent", "SpringApp/1.0 (contact@example.com)");
        headers.setAccept(MediaType.parseMediaTypes("application/json"));

        HttpEntity<Void> entity = new HttpEntity<>(headers);

        String url =
                "https://nominatim.openstreetmap.org/reverse" +
                "?format=json" +
                "&lat=" + lat +
                "&lon=" + lon +
                "&addressdetails=1";

        return restTemplate.exchange(
                url,
                HttpMethod.GET,
                entity,
                String.class
        );
    }
}