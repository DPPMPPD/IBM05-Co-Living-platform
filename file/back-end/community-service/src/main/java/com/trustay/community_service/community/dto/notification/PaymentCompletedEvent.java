package com.trustay.community_service.community.dto.notification;

import com.trustay.community_service.community.enums.contract.BillType;

import java.math.BigDecimal;
import java.time.LocalDateTime;

// 8단계 Kafka 메시지 내용 (토픽: payment.completed) - Payment.approve에서 만들어짐
public record PaymentCompletedEvent(
        // 결제 완료 시 다른 서비스로 보내는 이벤트
        String eventId,
        Long paymentId,
        Long billId,
        Long contractId,
        Long memberId,
        BillType billType,
        String billingPeriod, // 2026-11
        BigDecimal amount,
        LocalDateTime paidAt
) {
}