package com.trustay.community_service.community_ai.dto;

import com.trustay.community_service.community.dto.room.RoomResDTO;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.List;

public record AIResponseDTO(
        @Size(max = 5000)
        String answer,
        @Pattern(
                regexp = "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$",
                message = "올바르지 않은 세션 ID입니다.")
        String sessionId,
        PendingActionDTO pendingAction,
        List<RoomResDTO> rooms
) {
        public AIResponseDTO(String answer,String sessionId){
               this(answer,sessionId,null,null);
        }
        public AIResponseDTO(String answer,String sessionId,PendingActionDTO pendingActionDTO){
            this(answer, sessionId,pendingActionDTO,null);
        }

}
