package com.trustay.community_service.community.kafka;

import com.trustay.community_service.community.dto.notification.ContractNotificationEventDTO;
import com.trustay.community_service.community.repository.notification.NotificationRepository;
import com.trustay.community_service.community.service.notification.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

@Slf4j
@RequiredArgsConstructor
@Component
public class ContractNotificationConsumer {

    private final NotificationService notificationService;
    private final NotificationRepository notificationRepository;
    private final JsonMapper jsonMapper;

    // 계약 변경 Kafka 수신
    @KafkaListener(
            topics = "contract.status-changed",
            groupId = "community-contract-notification",
            containerFactory = "kafkaListener"
    )
    public void consumeContractNotification(String message) {

        log.info("[Kafka] 계약 상태 변경 메시지 수신");

        ContractNotificationEventDTO dto =
                jsonMapper.readValue(
                        message,
                        ContractNotificationEventDTO.class
                );

        try {

            notificationService.createContractNotification(dto);

        } catch (DuplicateKeyException e) {

            // 트랜잭션 롤백 이후 중복 이벤트 확인
            if (dto.eventId() != null
                    && !dto.eventId().isBlank()
                    && notificationRepository.existsByEventId(
                    dto.eventId()
            )) {

                log.info(
                        "이미 처리된 계약 이벤트 - eventId={}",
                        dto.eventId()
                );

                return;
            }

            throw e;

        } catch (RuntimeException e) {

            log.error(
                    "계약 상태 변경 이벤트 처리 실패 - eventId={}",
                    dto.eventId(),
                    e
            );

            throw e;
        }
    }
}