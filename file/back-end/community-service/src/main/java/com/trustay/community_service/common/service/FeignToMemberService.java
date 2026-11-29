package com.trustay.community_service.common.service;

import com.trustay.community_service.community.dto.member.MemberInfoResponseDTO;
import com.trustay.community_service.community.entity.member.MemberClient;
import feign.FeignException;
import feign.RetryableException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.retry.annotation.Backoff;
import org.springframework.retry.annotation.Retryable;
import org.springframework.stereotype.Service;

import java.util.List;

@RequiredArgsConstructor
@Service
@Slf4j
public class FeignToMemberService {

    private final MemberClient memberClient;

    // 회원 정보 공통 조회
    public MemberInfoResponseDTO getMemberInfo(Long memberId) {

        try {
            return memberClient.getMemberInfo(memberId);

        } catch (FeignException.NotFound e) {
            throw new IllegalStateException("회원 정보를 찾을 수 없습니다.", e);

        } catch (RetryableException e) {
            log.error("member-service 연결 실패", e);
            throw new IllegalStateException(
                    "회원 정보 조회 서비스에 연결할 수 없습니다.", e
            );

        } catch (FeignException e) {
            log.error("member-service 호출 실패, status={}", e.status(), e);
            throw new IllegalStateException(
                    "회원 정보 조회 서비스에 문제가 발생했습니다.", e
            );
        }
    }

    // 건물별 사용자 리스트 조회
    public List<MemberInfoResponseDTO> getMemberListByBuilding(Long buildingId) {
        try {
            return memberClient.getMemberListByBuilding(buildingId);

        } catch (FeignException.NotFound e) {
            throw new IllegalStateException("회원 정보를 찾을 수 없습니다.", e);

        } catch (RetryableException e) {
            log.error("member-service 연결 실패", e);
            throw new IllegalStateException(
                    "회원 정보 조회 서비스에 연결할 수 없습니다.", e
            );

        } catch (FeignException e) {
            log.error("member-service 호출 실패, status={}", e.status(), e);
            throw new IllegalStateException(
                    "회원 정보 조회 서비스에 문제가 발생했습니다.", e
            );
        }
    }

    // 건물별 사용자 리스트 조회
    public List<MemberInfoResponseDTO> getAllActiveMember(String role) {
        try {
            return memberClient.getAllActiveMember(role);

        } catch (FeignException.NotFound e) {
            throw new IllegalStateException("회원 정보를 찾을 수 없습니다.", e);

        } catch (RetryableException e) {
            log.error("member-service 연결 실패", e);
            throw new IllegalStateException(
                    "회원 정보 조회 서비스에 연결할 수 없습니다.", e
            );

        } catch (FeignException e) {
            log.error("member-service 호출 실패, status={}", e.status(), e);
            throw new IllegalStateException(
                    "회원 정보 조회 서비스에 문제가 발생했습니다.", e
            );
        }
    }

    // 회원의 buildingId 공통 조회
    public Long getBuildingId(Long memberId) {
        MemberInfoResponseDTO memberInfo = getMemberInfo(memberId);

        if(memberInfo == null) {
            throw new IllegalStateException("입주민이 아닙니다.");
        }

        return memberInfo.buildingId();
    }

    // 회원 정보 조회 - 장애 발생 시 재시도
    @Retryable(
            retryFor = {
                    RetryableException.class,
                    FeignException.FeignServerException.class
            },
            maxAttempts = 10,
            backoff = @Backoff(
                    delay = 5000,
                    multiplier = 2.0,
                    maxDelay = 30000
            )
    )
    public MemberInfoResponseDTO getMemberInfoWithRetry(Long memberId) {

        log.info("회원 정보 조회(Retry) - memberId={}", memberId);

        return memberClient.getMemberInfo(memberId);
    }



}
