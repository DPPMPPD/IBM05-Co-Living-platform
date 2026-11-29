package com.trustay.community_service.community.dto.chat;

import com.trustay.community_service.community.enums.chat.ChatRoomMemberRole;
import com.trustay.community_service.community.enums.chat.ChatRoomType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JoinedMyChatRoomResponseDTO {
    private String id;
    private String name;
    private ChatRoomType type;

    private int countMembers;
    private ChatRoomMemberRole role;

    // 가장 최근 메시지
    private String lastMessage;

    // 최근 메시지 전송시간
    private Instant lastMessageAt;

    // 읽지 않은 메시지 수
    private long unreadCount;
}
