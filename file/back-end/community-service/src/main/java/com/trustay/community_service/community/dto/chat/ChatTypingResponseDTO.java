package com.trustay.community_service.community.dto.chat;

public record ChatTypingResponseDTO(
        String chatRoomId,
        Long memberId,
        boolean typing
) {
}
