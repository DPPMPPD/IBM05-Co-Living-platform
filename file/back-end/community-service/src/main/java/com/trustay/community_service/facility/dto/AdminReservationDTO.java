package com.trustay.community_service.facility.dto;

import com.trustay.community_service.facility.entity.FacilityReservation;
import com.trustay.community_service.facility.entity.ReservationStatus;

import java.time.LocalDate;

public record AdminReservationDTO(
        String id,
        LocalDate reservationDate,
        String startTime,
        String endTime,
        ReservationStatus status,
        String memberName,
        String phone
) {
    public static AdminReservationDTO from(FacilityReservation r, String memberName) {
        return new AdminReservationDTO(
                r.getId(), r.getReservationDate(), r.getStartTime(), r.getEndTime(),
                r.getStatus(), memberName, null);   // phone은 A안이라 null
    }
}
