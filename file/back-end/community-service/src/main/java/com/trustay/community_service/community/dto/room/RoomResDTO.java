package com.trustay.community_service.community.dto.room;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import org.springframework.ai.tool.annotation.ToolParam;

@JsonIgnoreProperties(ignoreUnknown = true)
public record RoomResDTO(
        Long roomId,
        Long buildingId,
        String buildingName,
        String region,
        String roomNumber,
        Long deposit,
        Integer monthlyRent,
        Integer managementFee,
        String roomStatus
) {


}
