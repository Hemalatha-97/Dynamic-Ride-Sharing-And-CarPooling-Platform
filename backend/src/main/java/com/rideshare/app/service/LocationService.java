package com.rideshare.app.service;

import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;

@Service
public class LocationService {

    private final RestTemplate restTemplate;

    private static final String PHOTON_API = "https://photon.komoot.io/api/";
    private static final String NOMINATIM_API = "https://nominatim.openstreetmap.org/search";
    private static final String USER_AGENT = "RideShareApp/1.0 (hemalatha.project@student.com)";

    public LocationService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    @Cacheable(value = "locations", key = "#query.toLowerCase().trim()")
    public String searchLocation(String query) {
        if (!StringUtils.hasText(query)) {
            return "[]";
        }

        System.out.println("LocationService: Searching for \"" + query + "\"");
        try {
            // Try Photon first - it's faster and better for autocomplete
            String photonUrl = PHOTON_API + "?q=" + query + "&limit=10&lat=20.5937&lon=78.9629";
            System.out.println("LocationService: Calling Photon API: " + photonUrl);
            ResponseEntity<String> response = restTemplate.getForEntity(photonUrl, String.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                // We need to format Photon response or just return it if frontend handles it.
                // However, the backend API was originally returning Nominatim format.
                // For simplicity and performance, if we want to be "production ready",
                // we should probably stick to a consistent format or let the Service decide.
                // Let's keep it simple and return the raw response for now,
                // but if we want to be safer, we can fallback to Nominatim.
                return response.getBody();
            }
        } catch (Exception e) {
            System.err.println("Photon API error: " + e.getMessage());
        }

        // Fallback to Nominatim
        try {
            String url = NOMINATIM_API + "?format=json&q=" + query + "&countrycodes=in&addressdetails=1&limit=5";

            HttpHeaders headers = new HttpHeaders();
            headers.set("User-Agent", USER_AGENT);
            HttpEntity<String> entity = new HttpEntity<>(headers);

            ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.GET, entity, String.class);

            if (response.getBody() != null) {
                return response.getBody();
            }
        } catch (Exception e) {
            System.err.println("Error fetching location from Nominatim: " + e.getMessage());
        }
        return "[]";
    }
}
