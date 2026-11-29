package com.trustay.community_service.community.entity.member;

import com.trustay.community_service.community.dto.member.MemberInfoResponseDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;

import java.util.List;

@FeignClient(
        name = "member-service",
        path = "/api/members"
)

public interface MemberClient {
    @GetMapping("/me")
    MemberInfoResponseDTO getMemberInfo(
            @RequestHeader("X-MEMBER-ID") Long memberId
    );

    // 관리자 계정 조회 - 미구현
    @GetMapping("/admin")
    MemberInfoResponseDTO getAdminInfo();

    // 건물별 사용자 검색
    @GetMapping("/building/{buildingId}")
    List<MemberInfoResponseDTO> getMemberListByBuilding(
            @PathVariable("buildingId") Long buildingId
    );

    // 활동중인 모든 사용자 조회
    @GetMapping("/all/list")
    List<MemberInfoResponseDTO> getAllActiveMember(
            @RequestHeader("X-MEMBER-ROLE") String role
    );
}
