package com.trustay.community_service.community.dto.member;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.trustay.community_service.community.enums.member.MemberStatus;

import java.time.Instant;

@JsonIgnoreProperties(ignoreUnknown = true)
public record MemberInfoResponseDTO(
        Long memberId,
        Long buildingId,
        String name,
        MemberStatus memberStatus,
        Instant createdAt
) {
}
