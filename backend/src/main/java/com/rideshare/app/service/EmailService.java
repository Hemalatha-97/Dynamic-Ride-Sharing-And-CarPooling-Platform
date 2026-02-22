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
