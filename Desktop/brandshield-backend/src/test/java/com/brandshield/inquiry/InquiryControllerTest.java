package com.brandshield.inquiry;

import com.brandshield.inquiry.dto.CreateInquiryRequest;
import com.brandshield.inquiry.entity.InquiryStatus;
import com.brandshield.inquiry.repository.InquiryRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
class InquiryControllerTest {

    private MockMvc mockMvc;

    @Autowired
    private WebApplicationContext context;

    @Autowired
    private InquiryRepository inquiryRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders
                .webAppContextSetup(context)
                .apply(springSecurity())
                .build();
    }

    @Test
    void testPublicSubmitInquiry() throws Exception {
        CreateInquiryRequest request = new CreateInquiryRequest(
                "Nayan Gawatre",
                "nayan@cyberonix.com",
                "+91 9876543210",
                "Cyberonix Solutions",
                "https://cyberonixsolutions.com",
                "Interested in brand impersonation monitoring"
        );

        mockMvc.perform(post("/api/v1/inquiries")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andExpect(jsonPath("$.fullName").value("Nayan Gawatre"))
                .andExpect(jsonPath("$.email").value("nayan@cyberonix.com"))
                .andExpect(jsonPath("$.phoneNumber").value("+91 9876543210"))
                .andExpect(jsonPath("$.companyName").value("Cyberonix Solutions"))
                .andExpect(jsonPath("$.status").value("PENDING"));

        var saved = inquiryRepository.findAll().stream()
                .filter(i -> "nayan@cyberonix.com".equals(i.getEmail()))
                .findFirst();

        assertThat(saved).isPresent();
        assertThat(saved.get().getStatus()).isEqualTo(InquiryStatus.PENDING);
    }
}
