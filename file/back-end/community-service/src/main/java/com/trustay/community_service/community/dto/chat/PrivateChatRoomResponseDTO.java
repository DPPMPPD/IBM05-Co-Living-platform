package com.trustay.community_service.community.dto.chat;

import com.trustay.community_service.community.enums.chat.ChatRoomType;

public record PrivateChatRoomResponseDTO(
        String id,
        String name,
        ChatRoomType type
) {
}
