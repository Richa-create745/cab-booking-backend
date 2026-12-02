package com.cabBooking.CabBooking_backend.service;

import com.cabBooking.CabBooking_backend.entity.Payment;
import com.cabBooking.CabBooking_backend.entity.Ride;
import com.cabBooking.CabBooking_backend.repository.PaymentRepository;
import com.cabBooking.CabBooking_backend.repository.RideRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class PaymentService {

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private RideRepository rideRepository;

    @Transactional
    public Payment processPayment(Long rideId, String paymentMethod) {
        if (rideId == null) {
            throw new RuntimeException("Ride ID is required for payment processing!");
        }

        if (paymentMethod == null || paymentMethod.trim().isEmpty()) {
            paymentMethod = "CASH";
        }

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RuntimeException("Ride not found with id: " + rideId));

        if (!"COMPLETED".equalsIgnoreCase(ride.getStatus())) {
            throw new RuntimeException("Payment can only be processed for completed rides! Current ride status: " + ride.getStatus());
        }

        // Prevent Duplicate Payments
        if (paymentRepository.findByRideId(rideId).isPresent()) {
            throw new RuntimeException("Payment has already been processed for ride id: " + rideId);
        }

        Payment payment = new Payment();
        payment.setRide(ride);
        payment.setAmount(ride.getFare());
        payment.setPaymentMethod(paymentMethod.trim().toUpperCase());
        payment.setStatus("SUCCESS");
        payment.setTransactionId("TXN-" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        payment.setCreatedAt(LocalDateTime.now());

        return paymentRepository.save(payment);
    }

    public Payment getPaymentByRideId(Long rideId) {
        return paymentRepository.findByRideId(rideId)
                .orElseThrow(() -> new RuntimeException("Payment not found for ride id: " + rideId));
    }
}