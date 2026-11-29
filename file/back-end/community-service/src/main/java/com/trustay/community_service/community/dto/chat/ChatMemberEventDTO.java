package com.trustay.community_service.community.dto.chat;

public record ChatMemberEventDTO(
        String type,
        String chatRoomId,
        Long memberId,
        String memberName
) {
}
