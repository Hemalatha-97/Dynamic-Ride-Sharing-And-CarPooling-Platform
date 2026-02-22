package com.rideshare.app.repository;

import com.rideshare.app.model.Booking;
import com.rideshare.app.model.Ride;
import com.rideshare.app.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByUser(User user);

    List<Booking> findByRide(Ride ride);
}
