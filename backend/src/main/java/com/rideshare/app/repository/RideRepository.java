package com.rideshare.app.repository;

import com.rideshare.app.model.Driver;
import com.rideshare.app.model.Ride;
import com.rideshare.app.model.RideStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RideRepository extends JpaRepository<Ride, Long> {
        List<Ride> findByVehicleId(Long vehicleId);

        @Query("SELECT r FROM Ride r WHERE r.driver.id = :driverId AND r.status IN :statuses AND r.departureTime > :dateTime ORDER BY r.departureTime ASC")
        List<Ride> findUpcomingDriverRides(@Param("driverId") Long driverId,
                        @Param("statuses") List<RideStatus> statuses,
                        @Param("dateTime") java.time.LocalDateTime dateTime);

        @Query("SELECT r FROM Ride r WHERE r.driver.id = :driverId AND r.status = :status AND r.departureTime < :dateTime ORDER BY r.departureTime DESC")
        List<Ride> findCompletedDriverRides(@Param("driverId") Long driverId, @Param("status") RideStatus status,
                        @Param("dateTime") java.time.LocalDateTime dateTime);

        List<Ride> findByDriverAndStatusInAndDepartureTimeBefore(Driver driver, List<RideStatus> statuses,
                        java.time.LocalDateTime dateTime);

        List<Ride> findByDriverAndStatusAndDepartureTimeBefore(Driver driver, RideStatus status,
                        java.time.LocalDateTime dateTime);

        List<Ride> findByStatus(RideStatus status);

        @Query("SELECT r FROM Ride r WHERE " +
                        "TRIM(LOWER(r.sourceCity)) = TRIM(LOWER(:sourceCity)) AND " +
                        "TRIM(LOWER(r.destinationCity)) = TRIM(LOWER(:destinationCity)) AND " +
                        "r.status IN :statuses AND r.availableSeats > 0 AND r.departureTime > :dateTime " +
                        "ORDER BY r.departureTime ASC")
        List<Ride> findRidesExactGrouped(@Param("sourceCity") String sourceCity,
                        @Param("destinationCity") String destinationCity,
                        @Param("statuses") List<RideStatus> statuses,
                        @Param("dateTime") java.time.LocalDateTime dateTime);

        @Query("SELECT r FROM Ride r WHERE " +
                        "(LOWER(TRIM(COALESCE(r.sourceCity, ''))) LIKE LOWER(CONCAT('%', :source, '%')) OR LOWER(TRIM(COALESCE(r.source, ''))) LIKE LOWER(CONCAT('%', :source, '%'))) AND "
                        +
                        "(LOWER(TRIM(COALESCE(r.destinationCity, ''))) LIKE LOWER(CONCAT('%', :dest, '%')) OR LOWER(TRIM(COALESCE(r.destination, ''))) LIKE LOWER(CONCAT('%', :dest, '%'))) AND "
                        +
                        "r.status IN :statuses AND r.availableSeats > 0 AND r.departureTime > :dateTime " +
                        "ORDER BY r.departureTime ASC")
        List<Ride> findRidesFlexibleGrouped(@Param("source") String source, @Param("dest") String dest,
                        @Param("statuses") List<RideStatus> statuses,
                        @Param("dateTime") java.time.LocalDateTime dateTime);
}
