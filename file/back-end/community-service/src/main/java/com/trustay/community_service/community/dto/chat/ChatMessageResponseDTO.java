package com.trustay.community_service.community.dto.chat;

import com.trustay.community_service.community.enums.chat.ChatMessageStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChatMessageResponseDTO {

    private String id;
    private String chatRoomId;
    private Long memberId;
    private String memberName;
    private String content;
    private ChatMessageStatus status;
    private Instant sentAt;

}
