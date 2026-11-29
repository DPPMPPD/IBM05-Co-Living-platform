package com.trustay.community_service.community.dto.notification;

import com.trustay.community_service.community.enums.contract.ContractStatus;
import com.trustay.community_service.community.enums.contract.ContractType;

import java.time.LocalDateTime;

public record ContractNotificationEventDTO(
        String eventId,     // 받는 쪽이 같은 메시지를 두 번 받았는지 구분
        Long contractId,
        Long memberId,
        Long buildingId,
        Long roomId,
        ContractType contractType,
        ContractStatus status,     // 바뀐 뒤 상태
        Long changedBy,            // 관리자 ID (본인·시스템이면 null)
        String note,    // 상태 변경 사유
        LocalDateTime occurredAt    // 시간 이슈
) {
}
