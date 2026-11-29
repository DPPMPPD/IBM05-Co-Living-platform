package com.trustay.community_service.community.dto.notification;

import java.time.LocalDateTime;
import java.util.List;

public record AdminNotificationResponseDTO(
        int sentCount,
        String title,
        String content,
        LocalDateTime createdAt
) {
}
