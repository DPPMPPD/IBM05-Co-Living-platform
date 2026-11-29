package com.trustay.community_service.community.enums.contract;

/** 계약 상태 (contract.contract_status, contract_status_history.contract_status) */
// enum = 정해진 값만 쓸 수 있는 목록. 오타(예: "APLIED")를 컴파일 단계에서 막아 줌
// DB에는 이름 글자 그대로 저장됨 (Entity의 @Enumerated(EnumType.STRING))
// 흐름: APPLIED → (첫 청구서 결제) REVIEWING → (관리자 승인) ACTIVE
//       APPLIED → (사용자 취소) CANCELED / ACTIVE → TERMINATED·EXPIRED (10단계)
// 상태를 바꾸는 곳: Contract.java의 cancel / startReview / activate
public enum ContractStatus {
    APPLIED,     // 신청
    REVIEWING,   // 관리자 승인 처리 중
    ACTIVE,      // 계약 완료 / 거주 중
    CANCELED,    // 취소
    TERMINATED,  // 중도 해지
    EXPIRED      // 계약 종료
}
