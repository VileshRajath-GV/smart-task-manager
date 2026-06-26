package com.taskmanager.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailNotificationService {

    private static final Logger log = LoggerFactory.getLogger(EmailNotificationService.class);
    
    private final JavaMailSender mailSender;

    @Autowired
    public EmailNotificationService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendEmail(String to, String subject, String text) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(to);
            message.setSubject(subject);
            message.setText(text);
            message.setFrom("noreply@smarttaskmanager.com");
            
            mailSender.send(message);
            log.info("Email notification successfully sent to: {}", to);
        } catch (Exception e) {
            log.warn("SMTP email dispatch failed (Reason: {}). Fallback to console mock logging.", e.getMessage());
            
            // Print a console representation of the email
            System.out.println("\n==========================================================================");
            System.out.println("📬 [SIMULATED EMAIL NOTIFICATION REMINDER]");
            System.out.println("To:      " + to);
            System.out.println("From:    noreply@smarttaskmanager.com");
            System.out.println("Subject: " + subject);
            System.out.println("--------------------------------------------------------------------------");
            System.out.println(text);
            System.out.println("==========================================================================");
        }
    }
}
