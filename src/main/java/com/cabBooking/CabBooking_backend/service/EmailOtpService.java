package com.cabBooking.CabBooking_backend.service;

import com.cabBooking.CabBooking_backend.repository.DriverRepository;
import com.cabBooking.CabBooking_backend.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class EmailOtpService {

    private static final long OTP_TTL_SECONDS = 300;        // 5 minutes
    private static final long RESEND_COOLDOWN_SECONDS = 30; // 30 seconds
    private static final long RESET_TOKEN_TTL_SECONDS = 600;// 10 minutes
    private static final int MAX_ATTEMPTS = 5;

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final HttpClient httpClient = HttpClient.newBuilder()
            .followRedirects(HttpClient.Redirect.NORMAL)
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    private final ConcurrentHashMap<String, OtpRecord> otpStore = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, ResetTokenRecord> resetTokenStore = new ConcurrentHashMap<>();

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DriverRepository driverRepository;

    @Autowired
    private EmailValidationService emailValidationService;

    @Autowired
    private ObjectMapper objectMapper;

    @Value("${gmail.webhook.url:}")
    private String gmailWebhookUrl;

    @Value("${gmail.webhook.secret:}")
    private String gmailWebhookSecret;

    public void sendForgotPasswordOtp(String rawEmail) {
        String email = emailValidationService.validateEmailOrThrow(rawEmail);

        boolean accountExists = userRepository.findByEmail(email).isPresent()
                || driverRepository.findByEmail(email).isPresent();
        if (!accountExists) {
            throw new IllegalArgumentException("No account found with this email.");
        }

        OtpRecord existing = otpStore.get(email);
        if (existing != null) {
            long elapsed = Duration.between(existing.sentAt(), Instant.now()).getSeconds();
            if (elapsed < RESEND_COOLDOWN_SECONDS && existing.expiresAt().isAfter(Instant.now())) {
                long wait = RESEND_COOLDOWN_SECONDS - elapsed;
                throw new IllegalArgumentException("Please wait " + wait + " seconds before requesting a new OTP.");
            }
        }

        String otp = String.format("%06d", SECURE_RANDOM.nextInt(1_000_000));
        sendEmailViaAppsScript(email, otp);

        Instant now = Instant.now();
        otpStore.put(email, new OtpRecord(otp, now, now.plusSeconds(OTP_TTL_SECONDS), 0));
    }

    public String verifyForgotPasswordOtp(String rawEmail, String rawOtp) {
        String email = emailValidationService.validateEmailOrThrow(rawEmail);
        if (rawOtp == null || !rawOtp.trim().matches("\\d{6}")) {
            throw new IllegalArgumentException("Enter the 6-digit OTP sent to your email.");
        }

        OtpRecord record = otpStore.get(email);
        if (record == null || record.expiresAt().isBefore(Instant.now())) {
            otpStore.remove(email);
            throw new IllegalArgumentException("OTP has expired or was not requested. Please request a new one.");
        }

        if (record.attempts() >= MAX_ATTEMPTS) {
            otpStore.remove(email);
            throw new IllegalArgumentException("Too many incorrect OTP attempts. Please request a new OTP.");
        }

        boolean matched = MessageDigest.isEqual(
                record.otp().getBytes(StandardCharsets.UTF_8),
                rawOtp.trim().getBytes(StandardCharsets.UTF_8)
        );

        if (!matched) {
            int nextAttempts = record.attempts() + 1;
            if (nextAttempts >= MAX_ATTEMPTS) {
                otpStore.remove(email);
                throw new IllegalArgumentException("Too many incorrect OTP attempts. Please request a new OTP.");
            }
            otpStore.put(email, new OtpRecord(record.otp(), record.sentAt(), record.expiresAt(), nextAttempts));
            throw new IllegalArgumentException("Invalid OTP. Please check your email and try again.");
        }

        otpStore.remove(email);
        String resetToken = UUID.randomUUID().toString();
        resetTokenStore.put(resetToken, new ResetTokenRecord(email, Instant.now().plusSeconds(RESET_TOKEN_TTL_SECONDS)));
        return resetToken;
    }

    public String consumeResetToken(String rawEmail, String resetToken) {
        String email = emailValidationService.validateEmailOrThrow(rawEmail);
        if (resetToken == null || resetToken.trim().isEmpty()) {
            throw new IllegalArgumentException("OTP verification token is missing. Please verify your OTP first.");
        }

        ResetTokenRecord record = resetTokenStore.remove(resetToken.trim());
        if (record == null || record.expiresAt().isBefore(Instant.now()) || !record.email().equals(email)) {
            throw new IllegalArgumentException("Verification session expired. Please request a new OTP.");
        }

        return email;
    }

    private void sendEmailViaAppsScript(String toEmail, String otp) {
        if (gmailWebhookUrl == null || gmailWebhookUrl.isBlank()
                || gmailWebhookSecret == null || gmailWebhookSecret.isBlank()) {
            throw new IllegalStateException("Email service is not configured on the server.");
        }

        String subject = "Book Easy — Your Password Reset OTP (" + otp + ")";
        String textBody = "Your Book Easy password reset OTP is: " + otp
                + "\n\nThis code is valid for 5 minutes. If you did not request a password reset, you can safely ignore this email.";
        String htmlBody = "<div style=\"font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e5e7eb;border-radius:12px;\">"
                + "<h2 style=\"margin:0 0 12px;color:#111827;\">Book Easy Password Reset</h2>"
                + "<p style=\"color:#4b5563;font-size:14px;line-height:1.5;\">Use the 6-digit verification code below to reset your password:</p>"
                + "<div style=\"margin:20px 0;padding:16px;background:#f3f4f6;border-radius:8px;text-align:center;font-size:32px;font-weight:700;letter-spacing:8px;color:#111827;\">"
                + otp
                + "</div>"
                + "<p style=\"color:#6b7280;font-size:13px;\">This OTP expires in <strong>5 minutes</strong>. Never share this code with anyone.</p>"
                + "</div>";

        try {
            String payload = objectMapper.writeValueAsString(Map.of(
                    "secret", gmailWebhookSecret.trim(),
                    "to", toEmail,
                    "subject", subject,
                    "text", textBody,
                    "html", htmlBody
            ));

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(gmailWebhookUrl.trim()))
                    .timeout(Duration.ofSeconds(15))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(payload, StandardCharsets.UTF_8))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 400) {
                throw new RuntimeException("Email gateway returned HTTP " + response.statusCode());
            }

            if (response.body() != null && !response.body().isBlank()) {
                JsonNode node = objectMapper.readTree(response.body());
                if (node.has("ok") && !node.get("ok").asBoolean()) {
                    String err = node.has("error") ? node.get("error").asText() : "Email delivery rejected";
                    throw new RuntimeException(err);
                }
            }
        } catch (RuntimeException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("Failed to send OTP email. Please try again in a moment.", e);
        }
    }

    private record OtpRecord(String otp, Instant sentAt, Instant expiresAt, int attempts) {}
    private record ResetTokenRecord(String email, Instant expiresAt) {}
}