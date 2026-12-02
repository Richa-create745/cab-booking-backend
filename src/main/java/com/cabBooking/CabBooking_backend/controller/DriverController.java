package com.cabBooking.CabBooking_backend.controller;

import com.cabBooking.CabBooking_backend.entity.Driver;
import com.cabBooking.CabBooking_backend.entity.Ride;
import com.cabBooking.CabBooking_backend.service.DriverService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/drivers")
public class DriverController {

    @Autowired
    private DriverService driverService;

    // 1. Get driver profile by ID
    @GetMapping("/{driverId}")
    public ResponseEntity<Driver> getDriverById(@PathVariable Long driverId) {
        Driver driver = driverService.getDriverById(driverId);
        return ResponseEntity.ok(driver);
    }

    // 2. Update driver profile & vehicle info
    @PutMapping("/{driverId}")
    public ResponseEntity<Driver> updateDriver(@PathVariable Long driverId, @RequestBody Driver updatedDetails) {
        Driver driver = driverService.updateDriver(driverId, updatedDetails);
        return ResponseEntity.ok(driver);
    }

    // 3. Toggle driver availability (Online/Offline)
    @PutMapping("/{driverId}/toggle-availability")
    public ResponseEntity<Driver> toggleAvailability(@PathVariable Long driverId) {
        Driver driver = driverService.toggleAvailability(driverId);
        return ResponseEntity.ok(driver);
    }

    // 4. Get all available drivers ready for rides
    @GetMapping("/available")
    public ResponseEntity<List<Driver>> getAvailableDrivers() {
        List<Driver> drivers = driverService.getAvailableDrivers();
        return ResponseEntity.ok(drivers);
    }

    // 5. Get all rides assigned to a specific driver
    @GetMapping("/{driverId}/rides")
    public ResponseEntity<List<Ride>> getDriverRides(@PathVariable Long driverId) {
        List<Ride> rides = driverService.getDriverRides(driverId);
        return ResponseEntity.ok(rides);
    }

    // 6. Permanently delete driver account
    @DeleteMapping("/{driverId}")
    public ResponseEntity<Void> deleteDriver(@PathVariable Long driverId) {
        driverService.deleteDriver(driverId);
        return ResponseEntity.noContent().build();
    }
}