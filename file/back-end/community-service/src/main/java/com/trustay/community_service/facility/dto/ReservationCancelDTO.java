package com.trustay.community_service.facility.dto;

import jakarta.validation.constraints.Size;

public record ReservationCancelDTO(
        @Size(max = 200)
        String cancelReason
) {
}
