package com.trustay.community_service.community.kafka;

import com.trustay.community_service.community.dto.notification.PaymentCompletedEvent;
import com.trustay.community_service.community.repository.notification.NotificationRepository;
import com.trustay.community_service.community.service.notification.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

@Slf4j
@Component
@RequiredArgsConstructor
public class PaymentNotificationConsumer {

    private final NotificationService notificationService;
    private final NotificationRepository notificationRepository;
    private final JsonMapper jsonMapper;

    @KafkaListener(
            topics = "payment.completed",
            groupId = "community-payment-notification",
            containerFactory = "kafkaListener"
    )
    public void consumePaymentNotification(String message) {

        log.info("[Kafka] 결제 완료 메시지 수신");

        PaymentCompletedEvent dto =
                jsonMapper.readValue(
                        message,
                        PaymentCompletedEvent.class
                );

        try {

            notificationService.createPaymentNotification(dto);

        } catch (DuplicateKeyException e) {

            if (dto.eventId() != null
                    && !dto.eventId().isBlank()
                    && notificationRepository.existsByEventId(
                    dto.eventId()
            )) {

                log.info(
                        "이미 처리된 결제 이벤트 - eventId={}",
                        dto.eventId()
                );

                return;
            }

            throw e;

        } catch (RuntimeException e) {

            log.error(
                    "결제 완료 이벤트 처리 실패 - eventId={}",
                    dto.eventId(),
                    e
            );

            throw e;
        }
    }
}