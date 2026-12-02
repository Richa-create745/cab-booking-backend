package com.cabBooking.CabBooking_backend.controller;

import com.cabBooking.CabBooking_backend.dto.FareEstimateResponse;
import com.cabBooking.CabBooking_backend.dto.RideBookingRequest;
import com.cabBooking.CabBooking_backend.entity.Ride;
import com.cabBooking.CabBooking_backend.service.FareService;
import com.cabBooking.CabBooking_backend.service.RideService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rides")
public class RideController {

    @Autowired
    private RideService rideService;

    @Autowired
    private FareService fareService;

    // 0. Public fare estimate for BIKE, AUTO, CAB
    // 0. Public dynamic fare estimate based on pickup & drop coordinates
    @GetMapping("/estimate")
    public ResponseEntity<FareEstimateResponse> estimate(
            @RequestParam Double pickupLat,
            @RequestParam Double pickupLng,
            @RequestParam Double dropLat,
            @RequestParam Double dropLng) {
        return ResponseEntity.ok(fareService.estimateAll(pickupLat, pickupLng, dropLat, dropLng));
    }

    // 1. Request a ride (Rider)
    @PostMapping("/request")
    public ResponseEntity<Ride> requestRide(
            @RequestBody(required = false) RideBookingRequest bodyRequest,
            @RequestParam(required = false) Long riderId,
            @RequestParam(required = false) String pickupLocation,
            @RequestParam(required = false) String dropLocation,
            @RequestParam(required = false) String vehicleType,
            @RequestParam(required = false) Double pickupLat,
            @RequestParam(required = false) Double pickupLng,
            @RequestParam(required = false) Double dropLat,
            @RequestParam(required = false) Double dropLng) {

        Long effectiveRiderId = (bodyRequest != null && bodyRequest.getRiderId() != null)
                ? bodyRequest.getRiderId() : riderId;
        String effectivePickup = (bodyRequest != null && bodyRequest.getPickupLocation() != null)
                ? bodyRequest.getPickupLocation() : pickupLocation;
        String effectiveDrop = (bodyRequest != null && bodyRequest.getDropOffLocation() != null)
                ? bodyRequest.getDropOffLocation() : dropLocation;
        String effectiveVehicle = (bodyRequest != null && bodyRequest.getVehicleType() != null)
                ? bodyRequest.getVehicleType() : vehicleType;
        Double effPickupLat = (bodyRequest != null && bodyRequest.getPickupLat() != null)
                ? bodyRequest.getPickupLat() : pickupLat;
        Double effPickupLng = (bodyRequest != null && bodyRequest.getPickupLng() != null)
                ? bodyRequest.getPickupLng() : pickupLng;
        Double effDropLat = (bodyRequest != null && bodyRequest.getDropLat() != null)
                ? bodyRequest.getDropLat() : dropLat;
        Double effDropLng = (bodyRequest != null && bodyRequest.getDropLng() != null)
                ? bodyRequest.getDropLng() : dropLng;

        if (effectivePickup == null || effectiveDrop == null || effectiveVehicle == null) {
            throw new RuntimeException("Missing required booking fields: pickupLocation, dropOffLocation, vehicleType");
        }

        Ride ride = rideService.requestRide(
                effectiveRiderId, effectivePickup, effectiveDrop, effectiveVehicle,
                effPickupLat, effPickupLng, effDropLat, effDropLng
        );
        return new ResponseEntity<>(ride, HttpStatus.CREATED);
    }
    // 2. Accept a ride (Driver - driverId optional when using JWT)
    @PutMapping("/{rideId}/accept")
    public ResponseEntity<Ride> acceptRide(
            @PathVariable Long rideId,
            @RequestParam(required = false) Long driverId,
            @RequestBody(required = false) Map<String, Object> body) {

        Long effectiveDriverId = driverId;
        if (effectiveDriverId == null && body != null && body.get("driverId") != null) {
            effectiveDriverId = Long.valueOf(body.get("driverId").toString());
        }

        Ride ride = rideService.acceptRide(rideId, effectiveDriverId);
        return ResponseEntity.ok(ride);
    }

    // 3. Start a ride (requires 4-digit OTP in JSON body {"otp":"1234"} or ?otp=1234)
    @PutMapping("/{rideId}/start")
    public ResponseEntity<Ride> startRide(
            @PathVariable Long rideId,
            @RequestParam(required = false) String otp,
            @RequestBody(required = false) Map<String, String> body) {

        String effectiveOtp = otp;
        if (effectiveOtp == null && body != null) {
            effectiveOtp = body.get("otp");
        }

        Ride ride = rideService.startRide(rideId, effectiveOtp);
        return ResponseEntity.ok(ride);
    }

    // 4. Complete a ride
    @PutMapping("/{rideId}/complete")
    public ResponseEntity<Ride> completeRide(@PathVariable Long rideId) {
        Ride ride = rideService.completeRide(rideId);
        return ResponseEntity.ok(ride);
    }

    // 5. Cancel a ride (optional reason in JSON body {"reason":"..."} or ?reason=...)
    @PutMapping("/{rideId}/cancel")
    public ResponseEntity<Ride> cancelRide(
            @PathVariable Long rideId,
            @RequestParam(required = false) String reason,
            @RequestBody(required = false) Map<String, String> body) {

        String effectiveReason = reason;
        if (effectiveReason == null && body != null) {
            effectiveReason = body.get("reason");
        }

        Ride ride = rideService.cancelRide(rideId, effectiveReason);
        return ResponseEntity.ok(ride);
    }

    // 6. Get ride details by ID
    @GetMapping("/{rideId}")
    public ResponseEntity<Ride> getRideById(@PathVariable Long rideId) {
        return ResponseEntity.ok(rideService.getRideById(rideId));
    }

    // 7. Get all available requested rides waiting for a driver
    @GetMapping("/available")
    public ResponseEntity<List<Ride>> getAvailableRides() {
        return ResponseEntity.ok(rideService.getAvailableRides());
    }

    // 8. Get rides by status (REQUESTED, ACCEPTED, ONGOING, COMPLETED, CANCELLED)
    @GetMapping("/status/{status}")
    public ResponseEntity<List<Ride>> getRidesByStatus(@PathVariable String status) {
        return ResponseEntity.ok(rideService.getRidesByStatus(status));
    }

    // 9. Get all rides
    @GetMapping
    public ResponseEntity<List<Ride>> getAllRides() {
        return ResponseEntity.ok(rideService.getAllRides());
    }
}