package com.trustay.community_service.community.dto.chat;

public record ChatTypingRequestDTO(
        String chatRoomId,
        boolean typing
) {
}
