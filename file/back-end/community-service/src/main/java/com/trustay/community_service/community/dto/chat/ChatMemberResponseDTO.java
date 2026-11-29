package com.trustay.community_service.community.dto.chat;

import com.trustay.community_service.community.enums.chat.ChatRoomMemberRole;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChatMemberResponseDTO {

    Long memberId;
    String memberName;
    ChatRoomMemberRole role;

}
