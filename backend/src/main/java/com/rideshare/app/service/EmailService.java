package com.rideshare.app.service;

import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    // @Async
    public void sendEmail(String to, String subject, String text) {
        try {
            System.out.println("=== EMAIL DEBUG ===");
            System.out.println("To: " + to);
            System.out.println("Subject: " + subject);
            System.out.println("Body:\n" + text);
            System.out.println("=== EMAIL DEBUG END ===");

            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(to);
            message.setSubject(subject);
            message.setText(text);
            mailSender.send(message);
            System.out.println("Email sent to " + to);
        } catch (Exception e) {
            System.err.println("Failed to send email to " + to + ": " + e.getMessage());
            // Fallback already printed above
        }
    }

    public void sendBookingConfirmation(String to, String rideDetails) {
        sendEmail(to, "Ride Booking Confirmed", "Your ride has been confirmed. Details: " + rideDetails);
    }

    public void sendNewBookingRequestToDriver(String to, Long bookingId, String passengerName, String source, String destination, String time, int seats) {
        String subject = "New Ride Booking Request - #" + bookingId;
        String body = String.format(
                "You have a new ride booking request!\n\n" +
                        "Booking ID: %d\n" +
                        "Passenger: %s\n" +
                        "From: %s\n" +
                        "To: %s\n" +
                        "Time: %s\n" +
                        "Seats Requested: %d\n\n" +
                        "Please login to your dashboard to approve or reject this request.",
                bookingId, passengerName, source, destination, time, seats);
        sendEmail(to, subject, body);
    }

    public void sendBookingCancellationToDriver(String to, Long bookingId, String passengerName, String source, String destination) {
        String subject = "Ride Booking Cancelled - #" + bookingId;
        String body = String.format(
                "The ride booking request from %s for your ride from %s to %s has been cancelled by the passenger.",
                passengerName, source, destination);
        sendEmail(to, subject, body);
    }

    public void sendBookingApprovalToPassenger(String to, Long bookingId, String driverName, String source, String destination, String time, double amount) {
        String subject = "Ride Request Approved - #" + bookingId;
        String body = String.format(
                "Great news! Your ride request from %s to %s has been approved by the driver %s.\n\n" +
                        "Departure Time: %s\n" +
                        "Total Amount: %.2f\n\n" +
                        "You can now proceed with the payment in the My Rides section to confirm your booking.",
                source, destination, driverName, time, amount);
        sendEmail(to, subject, body);
    }

    public void sendBookingRejectionToPassenger(String to, Long bookingId, String source, String destination) {
        String subject = "Ride Request Update - #" + bookingId;
        String body = String.format(
                "We're sorry, but your ride request from %s to %s has been rejected by the driver.\n\n" +
                        "You can search for other available rides in the app.",
                source, destination);
        sendEmail(to, subject, body);
    }

    public void sendApprovalNotification(String to, String tempPassword) {
        String subject = "Account Approved - Ride Share App";
        String body = "Congratulations! Your account has been approved.\n\n" +
                "Your temporary password is: " + tempPassword + "\n\n" +
                "Please login and change your password immediately.";
        sendEmail(to, subject, body);
    }

    public void sendRejectionNotification(String to, String reason) {
        String subject = "Account Application Update";
        String body = "Your account application has been reviewed and rejected.\n\n" +
                "Reason: " + reason;
        sendEmail(to, subject, body);
    }
}
