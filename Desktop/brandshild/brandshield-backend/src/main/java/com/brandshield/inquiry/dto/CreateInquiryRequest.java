package com.brandshield.inquiry.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateInquiryRequest(
    @NotBlank(message = "Full name is required")
    @Size(max = 150, message = "Name must not exceed 150 characters")
    String fullName,

    @NotBlank(message = "Email address is required")
    @Email(message = "Invalid email format")
    @Size(max = 150, message = "Email must not exceed 150 characters")
    String email,

    @NotBlank(message = "Mobile / phone number is required")
    @Size(max = 50, message = "Phone number must not exceed 50 characters")
    String phoneNumber,

    @NotBlank(message = "Company name is required")
    @Size(max = 150, message = "Company name must not exceed 150 characters")
    String companyName,

    @Size(max = 255, message = "Company website must not exceed 255 characters")
    String companyWebsite,

    String message
) {}
