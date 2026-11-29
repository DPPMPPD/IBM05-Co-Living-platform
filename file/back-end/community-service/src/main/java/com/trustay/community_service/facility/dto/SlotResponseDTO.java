package com.trustay.community_service.facility.dto;

import java.time.LocalDate;

public record SlotResponseDTO(
        String startTime,
        String endTime,
        boolean available
) {
}
