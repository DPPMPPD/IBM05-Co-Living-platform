package com.trustay.community_service.community.kafka;

import com.trustay.community_service.community.dto.notification.ContractNotificationEventDTO;
import com.trustay.community_service.community.service.chat.ChatRoomMemberService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

@Slf4j
@RequiredArgsConstructor
@Component
public class ContractChatConsumer {

    private final ChatRoomMemberService chatRoomMemberService;
    private final JsonMapper jsonMapper;

    // 계약 변경 카프카 수신 - 공용 채팅방 자동 참여
    @KafkaListener(
            topics = "contract.status-changed",
            groupId = "community-contract-chatRoomMember",
            containerFactory = "kafkaListener"
    )
    public void consumeContractChatRoomMember(String message) {
        log.info("[Kafka] 계약 상태 변경 메시지 수신: {}", message);
        try {

            ContractNotificationEventDTO dto =
                jsonMapper.readValue(
                        message,
                        ContractNotificationEventDTO.class
                );
            chatRoomMemberService.handlePublicChat(dto);

        } catch (Exception e) {
            log.error("계약 상태 변경 이벤트 처리 실패 - message={}", message, e);
            throw new RuntimeException("공용 채팅방 자동 입장 실패", e);
        }
    }
}
