package com.brandshield.inquiry.dto;

import com.brandshield.inquiry.entity.InquiryStatus;
import java.time.LocalDateTime;
import java.util.UUID;

public record InquiryResponse(
    UUID id,
    String fullName,
    String email,
    String phoneNumber,
    String companyName,
    String companyWebsite,
    String message,
    InquiryStatus status,
    LocalDateTime createdAt
) {}
