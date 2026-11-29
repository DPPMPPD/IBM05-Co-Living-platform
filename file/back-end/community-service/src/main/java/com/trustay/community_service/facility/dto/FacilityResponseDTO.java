package com.trustay.community_service.facility.dto;

import com.trustay.community_service.facility.entity.Facility;

import java.time.LocalDateTime;

public record FacilityResponseDTO(
        String id,
        String name,
        String description,
        Long buildingId,
        String operatingStartTime,
        String operatingEndTime,
        LocalDateTime createdAt
) {
    public static FacilityResponseDTO from(Facility facility){
        return new FacilityResponseDTO(
                facility.getId(),
                facility.getName(),
                facility.getDescription(),
                facility.getBuildingId(),
                facility.getOperatingStartTime(),
                facility.getOperatingEndTime(),
                facility.getCreatedAt()
        );

    }

}
