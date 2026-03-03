package com.rideshare.app.controller;

import com.rideshare.app.dto.response.ApiResponse;
import com.rideshare.app.model.Booking;
import com.rideshare.app.model.BookingStatus;
import com.rideshare.app.model.Payment;
import com.rideshare.app.model.Ride;
import com.rideshare.app.model.User;
import com.rideshare.app.repository.BookingRepository;
import com.rideshare.app.repository.LoginCredentialRepository;
import com.rideshare.app.repository.PaymentRepository;
import com.rideshare.app.repository.RideRepository;
import com.rideshare.app.repository.UserRepository;
import com.rideshare.app.service.RideService;
import com.rideshare.app.service.RazorpayService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final RideRepository rideRepository;
    private final UserRepository userRepository;
    private final LoginCredentialRepository loginCredentialRepository;
    private final PaymentRepository paymentRepository;
    private final RideService rideService;
    private final BookingRepository bookingRepository;
    private final RazorpayService razorpayService;

    @PostMapping("/demo/confirm")
    public ResponseEntity<ApiResponse> confirmDemoPayment(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam Long bookingId) {
        try {
            Booking booking = bookingRepository.findById(bookingId)
                    .orElseThrow(() -> new RuntimeException("Booking not found"));

            if (booking.getStatus() != BookingStatus.APPROVED) {
                return ResponseEntity.badRequest().body(new ApiResponse(false, "Booking is not approved by driver yet.", null));
            }

            Ride ride = booking.getRide();
            User user = booking.getUser();

            double totalAmount = (ride.getBasePrice() != null ? ride.getBasePrice() : 0.0)
                    + (ride.getFarePricePerSeat() != null ? ride.getFarePricePerSeat() : 0.0) * booking.getSeatsBooked();

            // Create success payment record instantly
            Payment payment = new Payment();
            payment.setGatewayOrderId("DEMO_BOOKING_" + bookingId); 
            payment.setPassenger(user);
            payment.setRide(ride);
            payment.setSeatsBooked(booking.getSeatsBooked());
            payment.setPricePerSeat(ride.getFarePricePerSeat());
            payment.setTotalAmount(totalAmount);
            payment.setStatus("SUCCESS");
            payment.setGatewayPaymentId("DEMO_TXN_" + System.currentTimeMillis());
            
            paymentRepository.save(payment);
            
            // Finalize booking
            rideService.finalizeBooking(payment);

            return ResponseEntity.ok(new ApiResponse(true, "Demo payment successful and booking confirmed", null));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(new ApiResponse(false, "Demo payment failed: " + e.getMessage(), null));
        }
    }

    @PostMapping("/razorpay/create-order")
    public ResponseEntity<ApiResponse> createRazorpayOrder(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam Long bookingId) {
        try {
            Booking booking = bookingRepository.findById(bookingId)
                    .orElseThrow(() -> new RuntimeException("Booking not found"));

            if (booking.getStatus() != BookingStatus.APPROVED) {
                return ResponseEntity.badRequest().body(new ApiResponse(false, "Booking is not approved by driver yet.", null));
            }

            Ride ride = booking.getRide();
            double totalAmount = (ride.getBasePrice() != null ? ride.getBasePrice() : 0.0)
                    + (ride.getFarePricePerSeat() != null ? ride.getFarePricePerSeat() : 0.0) * booking.getSeatsBooked();

            String orderId = razorpayService.createOrder(totalAmount, "ORDER_" + bookingId);

            Map<String, Object> response = new HashMap<>();
            response.put("orderId", orderId);
            response.put("amount", totalAmount * 100); // In paise
            response.put("currency", "INR");
            response.put("keyId", razorpayService.getKeyId());

            return ResponseEntity.ok(new ApiResponse(true, "Order created successfully", response));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(new ApiResponse(false, "Failed to create order: " + e.getMessage(), null));
        }
    }

    @PostMapping("/razorpay/verify")
    public ResponseEntity<ApiResponse> verifyRazorpayPayment(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody Map<String, String> data) {
        try {
            String orderId = data.get("razorpay_order_id");
            String paymentId = data.get("razorpay_payment_id");
            String signature = data.get("razorpay_signature");
            Long bookingId = Long.parseLong(data.get("bookingId"));

            boolean isValid = razorpayService.verifyPaymentSignature(orderId, paymentId, signature);

            if (isValid) {
                Booking booking = bookingRepository.findById(bookingId).get();
                Ride ride = booking.getRide();
                User user = booking.getUser();
                double totalAmount = (ride.getBasePrice() != null ? ride.getBasePrice() : 0.0)
                        + (ride.getFarePricePerSeat() != null ? ride.getFarePricePerSeat() : 0.0) * booking.getSeatsBooked();

                Payment payment = new Payment();
                payment.setGatewayOrderId(orderId);
                payment.setGatewayPaymentId(paymentId);
                payment.setGatewaySignature(signature);
                payment.setPassenger(user);
                payment.setRide(ride);
                payment.setSeatsBooked(booking.getSeatsBooked());
                payment.setPricePerSeat(ride.getFarePricePerSeat());
                payment.setTotalAmount(totalAmount);
                payment.setStatus("SUCCESS");

                paymentRepository.save(payment);
                rideService.finalizeBooking(payment);

                return ResponseEntity.ok(new ApiResponse(true, "Payment verified and booking confirmed", null));
            } else {
                return ResponseEntity.status(400).body(new ApiResponse(false, "Invalid payment signature", null));
            }
        } catch (Exception e) {
            return ResponseEntity.status(500).body(new ApiResponse(false, "Verification failed: " + e.getMessage(), null));
        }
    }
}
