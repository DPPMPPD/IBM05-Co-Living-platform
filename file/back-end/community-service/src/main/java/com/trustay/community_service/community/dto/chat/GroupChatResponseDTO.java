package com.trustay.community_service.community.dto.chat;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GroupChatResponseDTO {
    String id;
    String name;
    String description;
    LocalDateTime createdAt;
    int memberCount;
}
