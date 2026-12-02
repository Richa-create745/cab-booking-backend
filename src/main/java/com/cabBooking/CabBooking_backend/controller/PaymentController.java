package com.cabBooking.CabBooking_backend.controller;

import com.cabBooking.CabBooking_backend.dto.PaymentRequest;
import com.cabBooking.CabBooking_backend.entity.Payment;
import com.cabBooking.CabBooking_backend.service.PaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @PostMapping("/process")
    public ResponseEntity<Payment> processPayment(
            @RequestBody(required = false) PaymentRequest bodyRequest,
            @RequestParam(required = false) Long rideId,
            @RequestParam(required = false) String paymentMethod) {

        Long effectiveRideId = (bodyRequest != null && bodyRequest.getRideId() != null)
                ? bodyRequest.getRideId() : rideId;
        String effectiveMethod = (bodyRequest != null && bodyRequest.getPaymentMethod() != null)
                ? bodyRequest.getPaymentMethod() : paymentMethod;

        if (effectiveRideId == null) {
            throw new RuntimeException("rideId is required to process payment (in JSON body or query param)");
        }

        if (effectiveMethod == null || effectiveMethod.trim().isEmpty()) {
            effectiveMethod = "CASH";
        }

        Payment payment = paymentService.processPayment(effectiveRideId, effectiveMethod);
        return new ResponseEntity<>(payment, HttpStatus.CREATED);
    }

    @GetMapping("/ride/{rideId}")
    public ResponseEntity<Payment> getPaymentByRideId(@PathVariable Long rideId) {
        Payment payment = paymentService.getPaymentByRideId(rideId);
        return ResponseEntity.ok(payment);
    }
}