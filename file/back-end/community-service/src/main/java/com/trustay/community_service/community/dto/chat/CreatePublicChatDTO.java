package com.trustay.community_service.community.dto.chat;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreatePublicChatDTO {
    Long buildingId;
    String buildingName;
}
