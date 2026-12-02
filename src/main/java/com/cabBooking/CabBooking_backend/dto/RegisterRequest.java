package com.cabBooking.CabBooking_backend.dto;

import com.cabBooking.CabBooking_backend.entity.Role;
import com.fasterxml.jackson.annotation.JsonAlias;

public class RegisterRequest {

    private String name;
    private String email;
    private String password;

    @JsonAlias({"phnNumber", "phnNo"})
    private String phoneNumber;

    private Role role; // ROLE_RIDER or ROLE_DRIVER
    private String vehicleDetails; // Required if role is ROLE_DRIVER

    public RegisterRequest() {
    }

    public RegisterRequest(String name, String email, String password, String phoneNumber, Role role, String vehicleDetails) {
        this.name = name;
        this.email = email;
        this.password = password;
        this.phoneNumber = phoneNumber;
        this.role = role;
        this.vehicleDetails = vehicleDetails;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public String getVehicleDetails() {
        return vehicleDetails;
    }

    public void setVehicleDetails(String vehicleDetails) {
        this.vehicleDetails = vehicleDetails;
    }
}