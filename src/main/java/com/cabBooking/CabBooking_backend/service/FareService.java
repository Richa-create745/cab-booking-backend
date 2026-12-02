package com.cabBooking.CabBooking_backend.service;

import com.cabBooking.CabBooking_backend.dto.FareEstimateResponse;
import com.cabBooking.CabBooking_backend.repository.DriverRepository;
import com.cabBooking.CabBooking_backend.repository.RideRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class FareService {

    private static final double EARTH_RADIUS_KM = 6371.0;
    private static final double ROAD_WINDING_FACTOR = 1.25;

    @Autowired
    private RideRepository rideRepository;

    @Autowired
    private DriverRepository driverRepository;

    public double calculateDistanceKm(Double pickupLat, Double pickupLng, Double dropLat, Double dropLng) {
        validateCoordinates(pickupLat, pickupLng, dropLat, dropLng);

        double dLat = Math.toRadians(dropLat - pickupLat);
        double dLng = Math.toRadians(dropLng - pickupLng);

        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(pickupLat)) * Math.cos(Math.toRadians(dropLat))
                * Math.sin(dLng / 2) * Math.sin(dLng / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        double straightKm = EARTH_RADIUS_KM * c;
        double roadKm = Math.max(0.5, straightKm * ROAD_WINDING_FACTOR);

        return Math.round(roadKm * 100.0) / 100.0;
    }

    public int estimateDurationMinutes(double distanceKm) {
        return Math.max(3, (int) Math.round((distanceKm / 25.0) * 60.0));
    }

    public double getDynamicSurgeMultiplier() {
        int activeRequests = rideRepository.findByStatus("REQUESTED").size();
        int availableDrivers = driverRepository.findByIsAvailable(true).size();

        if (availableDrivers == 0 && activeRequests > 0) {
            return 1.3;
        }
        if (availableDrivers > 0 && activeRequests > availableDrivers * 2) {
            return 1.2;
        }
        return 1.0;
    }

    public FareEstimateResponse estimateAll(Double pickupLat, Double pickupLng, Double dropLat, Double dropLng) {
        double distanceKm = calculateDistanceKm(pickupLat, pickupLng, dropLat, dropLng);
        int estimatedMinutes = estimateDurationMinutes(distanceKm);
        double surge = getDynamicSurgeMultiplier();

        Map<String, Double> fares = new LinkedHashMap<>();
        fares.put("BIKE", computeVehicleFare("BIKE", distanceKm, surge));
        fares.put("AUTO", computeVehicleFare("AUTO", distanceKm, surge));
        fares.put("CAB", computeVehicleFare("CAB", distanceKm, surge));

        return new FareEstimateResponse(distanceKm, estimatedMinutes, surge, fares);
    }

    public double calculate(String vehicleType, Double pickupLat, Double pickupLng, Double dropLat, Double dropLng) {
        if (vehicleType == null || vehicleType.trim().isEmpty()) {
            throw new RuntimeException("vehicleType is required (BIKE, AUTO or CAB)");
        }
        double distanceKm = calculateDistanceKm(pickupLat, pickupLng, dropLat, dropLng);
        double surge = getDynamicSurgeMultiplier();
        return computeVehicleFare(vehicleType.trim().toUpperCase(), distanceKm, surge);
    }

    private double computeVehicleFare(String type, double distanceKm, double surge) {
        double raw;
        switch (type) {
            case "BIKE":
                raw = Math.max(40.0, (25.0 + 8.0 * distanceKm) * surge);
                break;
            case "AUTO":
                raw = Math.max(60.0, (35.0 + 12.0 * distanceKm) * surge);
                break;
            case "CAB":
                raw = Math.max(100.0, (50.0 + 18.0 * distanceKm) * surge);
                break;
            default:
                throw new RuntimeException("Invalid vehicleType. Use BIKE, AUTO or CAB");
        }
        return Math.round(raw);
    }

    private void validateCoordinates(Double pickupLat, Double pickupLng, Double dropLat, Double dropLng) {
        if (pickupLat == null || pickupLng == null || dropLat == null || dropLng == null) {
            throw new RuntimeException("Pickup and drop coordinates (lat/lng) are required to calculate fare.");
        }
        if (pickupLat < -90 || pickupLat > 90 || dropLat < -90 || dropLat > 90
                || pickupLng < -180 || pickupLng > 180 || dropLng < -180 || dropLng > 180) {
            throw new RuntimeException("Invalid latitude or longitude coordinates.");
        }
    }
}