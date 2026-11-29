package com.trustay.community_service.facility.dto;


import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public record FacilityRequestDTO(
        @NotBlank
        String name,
        @NotBlank
        String description,
        @NotNull
        Long buildingId,
        @NotBlank
        @Pattern(regexp = "^([01]\\d|2[0-3]):00$")
        String operatingStartTime,
        @NotBlank
        @Pattern(regexp = "^([01]\\d|2[0-3]):00$")
        String operatingEndTime
) {
}
