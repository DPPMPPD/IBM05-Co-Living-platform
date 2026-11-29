package com.trustay.community_service.community.enums.contract;

/** 청구 유형 (bill.bill_type) */
// INITIAL을 결제하면 계약이 REVIEWING으로 바뀜 (PaymentService.pay)
public enum BillType {
    INITIAL,  // 최초 입금 (보증금 포함, 입주 월)
    MONTHLY   // 정기 청구 (입주 다음 달부터)
}
