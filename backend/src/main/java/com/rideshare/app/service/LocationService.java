package com.rideshare.app.service;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class LocationService {

    private final RestTemplate restTemplate;
    // Simple in-memory cache: Query -> JSON Response Body (String)
    private final Map<String, String> cache = new ConcurrentHashMap<>();

    private static final String NOMINATIM_API = "https://nominatim.openstreetmap.org/search";
    private static final String USER_AGENT = "RideShareApp/1.0 (hemalatha.project@student.com)";

    public LocationService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    public String searchLocation(String query) {
        if (!StringUtils.hasText(query)) {
            return "[]";
        }

        String cacheKey = query.toLowerCase().trim();
        if (cache.containsKey(cacheKey)) {
            System.out.println("Cache hit for: " + query);
            return cache.get(cacheKey);
        }

        try {
            String url = NOMINATIM_API + "?format=json&q=" + query + "&countrycodes=in&addressdetails=1&limit=5";

            HttpHeaders headers = new HttpHeaders();
            headers.set("User-Agent", USER_AGENT);
            HttpEntity<String> entity = new HttpEntity<>(headers);

            ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.GET, entity, String.class);

            if (response.getBody() != null) {
                cache.put(cacheKey, response.getBody());
                // Limit cache size to prevent memory leaks (simple eviction)
                if (cache.size() > 1000) {
                    cache.clear();
                }
                return response.getBody();
            }
        } catch (Exception e) {
            System.err.println("Error fetching location from Nominatim: " + e.getMessage());
            return "[]";
        }
        return "[]";
    }
}
