package com.trustay.community_service.community.dto.notification;

import com.trustay.community_service.community.entity.notification.Notifications;
import com.trustay.community_service.community.enums.notification.NotificationStatus;
import com.trustay.community_service.community.enums.notification.NotificationType;

import java.time.LocalDateTime;

public record NotificationsResponseDTO(
        String id,
        String title,
        String content,
        NotificationStatus status,
        NotificationType type,
        String refId,
        LocalDateTime createdAt
) {

    public static NotificationsResponseDTO from(Notifications notification) {
        return new NotificationsResponseDTO(
                notification.getId().toHexString(),
                notification.getTitle(),
                notification.getContent(),
                notification.getStatus(),
                notification.getType(),
                notification.getRefId(),
                notification.getCreatedAt()
        );
    }
}
