package com.brandshield.admin.dto;

import com.brandshield.inquiry.entity.InquiryStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateInquiryStatusRequest(
    @NotNull(message = "Status is required")
    InquiryStatus status
) {}
