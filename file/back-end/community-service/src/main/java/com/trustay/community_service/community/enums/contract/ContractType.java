package com.trustay.community_service.community.enums.contract;

/** 계약 구분 (contract.contract_type) */
// 연장은 원계약을 고치지 않고 RENEWAL인 새 계약으로 저장함 (ContractRenewalService.apply)
public enum ContractType {
    NEW,      // 신규
    RENEWAL   // 연장(갱신)
}
