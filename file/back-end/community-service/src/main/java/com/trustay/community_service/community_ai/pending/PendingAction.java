package com.trustay.community_service.community_ai.pending;

import lombok.Getter;

import java.time.Instant;
import java.time.LocalDate;


public record PendingAction(
        String id,
        String facilityId,
        Long memberId,
        PendingActionType type,
        String reservationId,
        LocalDate date,
        String startTime,
        String summary,
        Instant expiresAt
) {
    public boolean isExpired(){
        return Instant.now().isAfter(expiresAt);
    }
}
