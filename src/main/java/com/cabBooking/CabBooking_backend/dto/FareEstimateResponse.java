package com.cabBooking.CabBooking_backend.dto;

import java.util.Map;

public class FareEstimateResponse {

    private double distanceKm;
    private int estimatedMinutes;
    private double surgeMultiplier;
    private Map<String, Double> fares;

    public FareEstimateResponse() {
    }

    public FareEstimateResponse(double distanceKm, int estimatedMinutes, double surgeMultiplier, Map<String, Double> fares) {
        this.distanceKm = distanceKm;
        this.estimatedMinutes = estimatedMinutes;
        this.surgeMultiplier = surgeMultiplier;
        this.fares = fares;
    }

    public double getDistanceKm() { return distanceKm; }
    public void setDistanceKm(double distanceKm) { this.distanceKm = distanceKm; }

    public int getEstimatedMinutes() { return estimatedMinutes; }
    public void setEstimatedMinutes(int estimatedMinutes) { this.estimatedMinutes = estimatedMinutes; }

    public double getSurgeMultiplier() { return surgeMultiplier; }
    public void setSurgeMultiplier(double surgeMultiplier) { this.surgeMultiplier = surgeMultiplier; }

    public Map<String, Double> getFares() { return fares; }
    public void setFares(Map<String, Double> fares) { this.fares = fares; }
}