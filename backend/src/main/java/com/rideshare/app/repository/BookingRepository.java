package com.rideshare.app.repository;

import com.rideshare.app.model.Booking;
import com.rideshare.app.model.Ride;
import com.rideshare.app.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByUserOrderByBookingTimeDesc(User user);

    List<Booking> findByUserAndRide(User user, Ride ride);

    List<Booking> findByRide(Ride ride);

    @org.springframework.data.jpa.repository.Query("SELECT b FROM Booking b WHERE b.ride.driver = :driver ORDER BY b.bookingTime DESC")
    List<Booking> findByRideDriverOrderByBookingTimeDesc(@org.springframework.data.repository.query.Param("driver") com.rideshare.app.model.Driver driver);

    @org.springframework.data.jpa.repository.Query("SELECT SUM(b.amount) FROM Booking b WHERE b.ride.driver.id = :driverId AND b.status = com.rideshare.app.model.BookingStatus.COMPLETED AND b.paymentStatus = 'PAID'")
    Double sumEarningsByDriverId(@org.springframework.data.repository.query.Param("driverId") Long driverId);
}
