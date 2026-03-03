package com.rideshare.app.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class DistanceService {

    private static final double EARTH_RADIUS_KM = 6371;

    @Value("${ride.base-price-per-km:10.0}")
    private double basePricePerKm;

    public double getBasePricePerKm() {
        return basePricePerKm;
    }

    /**
     * Calculates the distance between two points using the Haversine formula.
     * 
     * @param lat1 Latitude of point 1
     * @param lon1 Longitude of point 1
     * @param lat2 Latitude of point 2
     * @param lon2 Longitude of point 2
     * @return Distance in kilometers
     */
    public double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);

        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) *
                        Math.sin(dLon / 2) * Math.sin(dLon / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        double haversineDistance = EARTH_RADIUS_KM * c;
        // Apply road circuitry factor (1.35x) for real-world road distance
        return Math.round(haversineDistance * 1.35 * 100.0) / 100.0;
    }

    /**
     * Calculates the estimated fare based on distance.
     * 
     * @param distanceKm Distance in kilometers
     * @return Estimated fare
     */
    public double calculateFare(double distanceKm) {
        // Simple linear pricing model for now
        // Minimum fare could be added here (e.g., max(50, distance * rate))
        return Math.round(distanceKm * basePricePerKm * 100.0) / 100.0; // Round to 2 decimals
    }
}
