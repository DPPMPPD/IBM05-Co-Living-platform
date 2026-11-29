package com.trustay.community_service.community_ai.tool;

import com.trustay.community_service.community.dto.member.MemberInfoResponseDTO;
import com.trustay.community_service.community.entity.member.MemberClient;
import com.trustay.community_service.community_ai.dto.MemberInfoForAIDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.ZoneId;

@RequiredArgsConstructor
public class MemberTools {
    private final MemberClient memberClient;
    private final Long memberId;
    @Tool(description = "현재 로그인한 회원 본인의 이름, 계정 상태, 가입일을 조회한다. "
            + "사용자가 자신의 이름, 가입일, 계정 상태 등 본인 정보를 물을 때 사용한다. "
            + "다른 사람의 정보나 계약, 매물 정보는 조회할 수 없다.")
    public MemberInfoForAIDTO getProfile(){
        MemberInfoResponseDTO info = memberClient.getMemberInfo(memberId);
        return new MemberInfoForAIDTO(
                info.name(),
                info.memberStatus(),
                LocalDate.ofInstant(info.createdAt(), ZoneId.of("Asia/Seoul"))
        );
    }
}
