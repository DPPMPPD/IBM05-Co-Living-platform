package com.trustay.community_service.community_ai.dto;

import com.trustay.community_service.community.enums.member.MemberStatus;

import java.time.LocalDate;

public record MemberInfoForAIDTO(
        String name,
        MemberStatus status,
        LocalDate createdAt
) {

}
