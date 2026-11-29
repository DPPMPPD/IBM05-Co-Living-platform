package com.trustay.community_service.community.dto.notification;

import java.time.LocalDateTime;

public record AdminNotificationListResDTO(
        Long num,
        String title,
        String recipient,
        Long readCount,
        Long recipientCount,
        String sendBy,
        LocalDateTime sentAt
) {
}
