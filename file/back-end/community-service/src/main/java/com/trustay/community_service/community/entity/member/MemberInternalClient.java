package com.trustay.community_service.community.entity.member;

import com.trustay.community_service.facility.dto.MemberNameResponseDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

@FeignClient(name = "member-service",contextId = "memberInternalClient", path = "/internal/members")
public interface MemberInternalClient {

    @GetMapping("/bulk")
    List<MemberNameResponseDTO> getMemberNames(@RequestParam("ids") List<Long> ids);
}
