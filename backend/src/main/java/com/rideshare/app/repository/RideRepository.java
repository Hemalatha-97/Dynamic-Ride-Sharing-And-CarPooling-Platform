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
        List<Ride> findByDriverOrderByDepartureTimeDesc(Driver driver);

        List<Ride> findByStatus(RideStatus status);

        @Query("SELECT r FROM Ride r WHERE " +
                        "(LOWER(COALESCE(r.sourceCity, '')) LIKE LOWER(CONCAT('%', ?1, '%')) OR LOWER(COALESCE(r.source, '')) LIKE LOWER(CONCAT('%', ?1, '%'))) AND "
                        +
                        "(LOWER(COALESCE(r.destinationCity, '')) LIKE LOWER(CONCAT('%', ?2, '%')) OR LOWER(COALESCE(r.destination, '')) LIKE LOWER(CONCAT('%', ?2, '%'))) AND "
                        +
                        "r.status = ?3 AND r.availableSeats > 0 " +
                        "ORDER BY r.departureTime ASC")
        List<Ride> findRidesFlexible(String source, String dest, RideStatus status);
}
