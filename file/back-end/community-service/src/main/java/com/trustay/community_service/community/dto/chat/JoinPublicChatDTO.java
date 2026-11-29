package com.trustay.community_service.community.dto.chat;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JoinPublicChatDTO {

    Long memberId;
    Long buildingId;
}
