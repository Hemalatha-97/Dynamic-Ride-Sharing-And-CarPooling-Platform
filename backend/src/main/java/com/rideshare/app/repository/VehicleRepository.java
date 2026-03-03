package com.rideshare.app.repository;

import com.rideshare.app.model.Driver;
import com.rideshare.app.model.Vehicle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VehicleRepository extends JpaRepository<Vehicle, Long> {
    List<Vehicle> findByDriver(Driver driver);
}
