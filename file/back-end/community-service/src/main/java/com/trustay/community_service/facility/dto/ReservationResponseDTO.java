package com.trustay.community_service.facility.dto;

import com.trustay.community_service.facility.entity.FacilityReservation;
import com.trustay.community_service.facility.entity.ReservationStatus;

import java.time.LocalDate;

public record ReservationResponseDTO(
        String id,
        String facilityId,
        LocalDate reservationDate,
        String startTime,
        String endTime,
        ReservationStatus status
) {
    public static ReservationResponseDTO from(FacilityReservation reservation){
        return new ReservationResponseDTO(
                reservation.getId(),
                reservation.getFacilityId(),
                reservation.getReservationDate(),
                reservation.getStartTime(),
                reservation.getEndTime(),
                reservation.getStatus()
        );
    }
}
