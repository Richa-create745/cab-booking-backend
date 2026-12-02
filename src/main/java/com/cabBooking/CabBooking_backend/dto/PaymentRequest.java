package com.cabBooking.CabBooking_backend.dto;

public class PaymentRequest {

    private Long rideId;
    private String paymentMethod; // CASH, UPI, CREDIT_CARD, DEBIT_CARD

    public PaymentRequest() {
    }

    public PaymentRequest(Long rideId, String paymentMethod) {
        this.rideId = rideId;
        this.paymentMethod = paymentMethod;
    }

    public Long getRideId() {
        return rideId;
    }

    public void setRideId(Long rideId) {
        this.rideId = rideId;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }
}