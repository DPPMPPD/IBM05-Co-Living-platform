package com.trustay.community_service.facility.dto;

import com.trustay.community_service.facility.entity.ReservationStatus;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

import java.time.LocalDate;

public record ReservationRequestDTO(
        @NotNull
        @FutureOrPresent
        LocalDate reservationDate,
        @NotBlank
        @Pattern(regexp = "^([01]\\d|2[0-3]):00$")
        String startTime
) {
}
