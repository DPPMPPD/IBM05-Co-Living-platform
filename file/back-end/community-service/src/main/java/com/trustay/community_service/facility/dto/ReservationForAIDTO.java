package com.trustay.community_service.facility.dto;

import java.time.LocalDate;

public record ReservationForAIDTO(
        String facilityName,
        String reservationId,
        LocalDate date,
        String startTime,
        String endTime
) {
}
