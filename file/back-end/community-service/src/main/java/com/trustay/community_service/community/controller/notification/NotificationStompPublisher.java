package com.trustay.community_service.community.controller.notification;

import com.trustay.community_service.community.dto.notification.NotificationsResponseDTO;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class NotificationStompPublisher {

    private final SimpMessagingTemplate messagingTemplate;

    public void sendNotification(
            Long memberId,
            NotificationsResponseDTO notification
    ) {

        messagingTemplate.convertAndSendToUser(
                String.valueOf(memberId),
                "/queue/notifications",
                notification
        );

        log.info(
                "실시간 알림 전송 - memberId={}",
                memberId
        );
    }
}