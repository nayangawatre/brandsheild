package com.brandshield.alert.service;

import com.brandshield.admin.service.AuditLogService;
import com.brandshield.alert.entity.Alert;
import com.brandshield.threat.entity.Threat;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class EmailNotificationService {

    private static final Logger log = LoggerFactory.getLogger(EmailNotificationService.class);

    private final AuditLogService auditLogService;
    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    @Value("${spring.mail.password:}")
    private String mailPassword;

    @Value("${app.mail.from:}")
    private String fromAddress;

    @Value("${app.inquiry.notification-email:nayangawatre17@gmail.com}")
    private String inquiryNotificationEmail;

    private boolean hasSmtpCredentials() {
        return mailSender != null
                && mailUsername != null && !mailUsername.isBlank()
                && mailPassword != null && !mailPassword.isBlank();
    }

    private String resolveFromAddress() {
        if (fromAddress != null && !fromAddress.isBlank() && !"alerts@brandshield.security".equalsIgnoreCase(fromAddress)) {
            return fromAddress;
        }
        return mailUsername;
    }

    public EmailNotificationService(
            AuditLogService auditLogService,
            @Autowired(required = false) JavaMailSender mailSender) {
        this.auditLogService = auditLogService;
        this.mailSender = mailSender;
    }

    /**
     * Step 5: Send email through queued worker.
     * Step 6: Record delivery or retry failure.
     */
    @Async("emailTaskExecutor")
    public void sendThreatAlertEmail(Threat threat, Alert alert) {
        if (threat == null || threat.getBrand() == null || threat.getBrand().getUser() == null) {
            log.warn("Cannot send threat alert email: Missing threat, brand, or user information");
            return;
        }

        String recipientEmail = threat.getBrand().getUser().getEmail();
        String brandName = threat.getBrand().getName();
        String subject = String.format("BrandShield alert: A new domain matching %s was detected", brandName);

        String detectionReason = switch (threat.getThreatType()) {
            case TYPOSQUATTING -> "Similar spelling / Typosquatting";
            case PHISHING -> "Phishing signature detected";
            case COUNTERFEIT -> "Counterfeit goods / Brand impersonation";
            case SUSPICIOUS_DOMAIN -> "Suspicious TLD permutation";
            default -> threat.getThreatType().name();
        };

        String body = String.format("""
            ================================================================================
            BRANDSHIELD EMAIL NOTIFICATION DISPATCH
            ================================================================================
            SUBJECT: %s
            TO:      %s

            A potential domain match was discovered for your monitored brand.

            Domain:          %s
            Detection:       %s
            Website status:  Not yet verified
            Risk:            %s (Threat Score: %d/100)

            Evidence & Findings:
            %s

            --------------------------------------------------------------------------------
            This is an automated notification from BrandShield.
            Production settings: Verified sender domain with SPF, DKIM, and DMARC enforcement.
            Log in to your BrandShield dashboard to review and triage this finding.
            ================================================================================
            """,
                subject,
                recipientEmail,
                threat.getTargetValue(),
                detectionReason,
                threat.getSeverity(),
                threat.getThreatScore(),
                threat.getDetails() != null ? threat.getDetails() : "Identified by automated brand monitoring engine"
        );

        boolean sentViaSmtp = false;
        try {
            // If real SMTP credentials are provided, transmit real email over the internet
            if (hasSmtpCredentials()) {
                SimpleMailMessage mailMessage = new SimpleMailMessage();
                mailMessage.setFrom(resolveFromAddress());
                mailMessage.setTo(recipientEmail);
                mailMessage.setSubject(subject);
                mailMessage.setText(body);

                mailSender.send(mailMessage);
                sentViaSmtp = true;
                log.info("Live SMTP email successfully dispatched to {} for domain '{}'", recipientEmail, threat.getTargetValue());
            } else {
                log.info("Simulated SMTP dispatch (configure spring.mail.username and spring.mail.password in application.properties to send real emails to your inbox)");
            }

            // Log formatted email body
            log.info("\n{}", body);

            // Record delivery in audit log
            String alertIdStr = (alert != null && alert.getId() != null) ? alert.getId().toString() : "N/A";
            auditLogService.logAction(
                    threat.getBrand().getUser().getId(),
                    "EMAIL_ALERT_DELIVERED",
                    "ALERT",
                    alertIdStr,
                    String.format("Dispatched email alert (%s) to %s for domain '%s' (Severity: %s)",
                            sentViaSmtp ? "REAL_SMTP" : "SIMULATED_LOG",
                            recipientEmail,
                            threat.getTargetValue(),
                            threat.getSeverity()),
                    "127.0.0.1"
            );

        } catch (Exception ex) {
            log.error("Failed to transmit alert email to {}: {}", recipientEmail, ex.getMessage());

            String alertIdStr = (alert != null && alert.getId() != null) ? alert.getId().toString() : "N/A";
            auditLogService.logAction(
                    threat.getBrand().getUser().getId(),
                    "EMAIL_ALERT_FAILED",
                    "ALERT",
                    alertIdStr,
                    String.format("Failed email delivery to %s: %s", recipientEmail, ex.getMessage()),
                    "127.0.0.1"
            );
        }
    }

    /**
     * Sends a 6-digit registration verification OTP to the user's email address.
     */
    public void sendRegistrationOtpEmail(String recipientEmail, String otpCode) {
        String subject = "BrandShield: Your Account Verification Code is " + otpCode;
        String body = String.format("""
            ================================================================================
            BRANDSHIELD ACCOUNT VERIFICATION
            ================================================================================
            Welcome to BrandShield.

            Your 6-digit email verification code is:

                                  %s

            This code expires in 10 minutes.
            Enter this code on the registration verification screen to complete your registration.

            If you did not register for BrandShield, please ignore this email.
            ================================================================================
            """, otpCode);

        log.info("================================================================================");
        log.info("[OTP VERIFICATION DISPATCH] Target: {}", recipientEmail);
        log.info("[OTP CODE]: >>> {} <<<", otpCode);
        log.info("================================================================================");

        try {
            if (hasSmtpCredentials()) {
                SimpleMailMessage mailMessage = new SimpleMailMessage();
                mailMessage.setFrom(resolveFromAddress());
                mailMessage.setTo(recipientEmail);
                mailMessage.setSubject(subject);
                mailMessage.setText(body);
                mailSender.send(mailMessage);
                log.info("Registration OTP email successfully transmitted via SMTP to {}", recipientEmail);
            } else {
                log.info("SMTP credentials not configured. OTP printed to server log for local testing: {}", otpCode);
            }
        } catch (Exception e) {
            log.warn("SMTP delivery attempt failed for {} (OTP code is still valid: {}): {}", recipientEmail, otpCode, e.getMessage());
        }
    }

    /**
     * Dispatches an email notification for a new enterprise access inquiry.
     */
    public void sendAccessInquiryNotification(
            String applicantName,
            String applicantEmail,
            String phoneNumber,
            String companyName,
            String companyWebsite,
            String message) {

        String targetAdminEmail = (inquiryNotificationEmail != null && !inquiryNotificationEmail.isBlank())
                ? inquiryNotificationEmail
                : "nayangawatre17@gmail.com";
        String subject = String.format("BrandShield: New Access Inquiry from %s (%s)", applicantName, companyName);
        String body = String.format("""
            ================================================================================
            BRANDSHIELD NEW ACCESS INQUIRY
            ================================================================================
            A new person has requested access to the BrandShield platform.

            APPLICANT DETAILS:
            - Full Name:        %s
            - Email Address:    %s
            - Mobile / Phone:   %s

            COMPANY DETAILS:
            - Company Name:     %s
            - Official Website: %s

            INQUIRY MESSAGE / REQUIREMENTS:
            %s

            --------------------------------------------------------------------------------
            Next Step: Review the inquiry and connect with the applicant.
            Once approved, provision an account in the BrandShield Admin Console.
            ================================================================================
            """,
            applicantName,
            applicantEmail,
            phoneNumber,
            companyName,
            (companyWebsite != null && !companyWebsite.isBlank()) ? companyWebsite : "N/A",
            (message != null && !message.isBlank()) ? message : "None provided"
        );

        log.info("================================================================================");
        log.info("[ACCESS INQUIRY DISPATCH] Forwarding to: {}", targetAdminEmail);
        log.info("[APPLICANT]: {} | Email: {} | Phone: {}", applicantName, applicantEmail, phoneNumber);
        log.info("[COMPANY]: {} | Website: {}", companyName, companyWebsite);
        log.info("================================================================================");

        try {
            if (hasSmtpCredentials()) {
                SimpleMailMessage mailMessage = new SimpleMailMessage();
                mailMessage.setFrom(resolveFromAddress());
                mailMessage.setTo(targetAdminEmail);
                if (applicantEmail != null && !applicantEmail.isBlank()) {
                    mailMessage.setReplyTo(applicantEmail);
                }
                mailMessage.setSubject(subject);
                mailMessage.setText(body);
                mailSender.send(mailMessage);
                log.info("Access inquiry successfully dispatched via SMTP to {}", targetAdminEmail);
            } else {
                log.warn("REAL EMAIL NOT SENT: spring.mail.username or spring.mail.password (Gmail App Password) is empty! Inquiry saved to DB and logged only. Configure SMTP credentials to deliver email to {}", targetAdminEmail);
            }
        } catch (Exception e) {
            log.error("Failed to transmit access inquiry email to {}: {}", targetAdminEmail, e.getMessage(), e);
        }
    }
}
