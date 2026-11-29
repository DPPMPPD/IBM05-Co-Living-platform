package com.trustay.community_service.community_ai.dto;

import com.trustay.community_service.community_ai.pending.PendingAction;

import java.time.Instant;

public record PendingActionDTO(
        String actionId,
        String summary,
        Instant expiresAt
) {
    public static PendingActionDTO from(PendingAction pendingAction){
        if(pendingAction==null){
            return null;
        }
        return new PendingActionDTO(
                pendingAction.id(),
                pendingAction.summary(),
                pendingAction.expiresAt()
        );
    }

}
