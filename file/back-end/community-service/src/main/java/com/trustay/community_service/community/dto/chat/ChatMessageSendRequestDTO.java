package com.trustay.community_service.community.dto.chat;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class ChatMessageSendRequestDTO {

    private String chatRoomId;

    private String content;
}
