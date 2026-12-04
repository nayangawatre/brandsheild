package com.brandshield.inquiry.controller;

import com.brandshield.inquiry.dto.CreateInquiryRequest;
import com.brandshield.inquiry.dto.InquiryResponse;
import com.brandshield.inquiry.service.InquiryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/inquiries")
public class InquiryController {

    private final InquiryService inquiryService;

    public InquiryController(InquiryService inquiryService) {
        this.inquiryService = inquiryService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public InquiryResponse submitInquiry(@Valid @RequestBody CreateInquiryRequest request) {
        return inquiryService.createInquiry(request);
    }
}
