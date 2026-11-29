package com.trustay.community_service.common.service;

import com.trustay.community_service.community.dto.housing.BuildingResDTO;
import com.trustay.community_service.community.dto.member.MemberInfoResponseDTO;
import com.trustay.community_service.community.entity.housing.HousingClient;
import feign.FeignException;
import feign.RetryableException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;

@RequiredArgsConstructor
@Service
@Slf4j
public class FeignToHousingService {

    private final HousingClient housingClient;

    // 전체 건물 목록 조회
    public List<BuildingResDTO> getAllBuildingList() {
        try {
            return housingClient.getAllBuildings("ADMIN");

        } catch (FeignException.NotFound e) {
            throw new IllegalStateException("건물 정보를 찾을 수 없습니다.", e);

        } catch (RetryableException e) {
            log.error("housing-serice 연결 실패", e);
            throw new IllegalStateException(
                    "건물 정보 조회 서비스에 연결할 수 없습니다.", e
            );

        } catch (FeignException e) {
            log.error("housing-service 호출 실패, status={}", e.status(), e);
            throw new IllegalStateException(
                    "건물 정보 조회 서비스에 문제가 발생했습니다.", e
            );
        }
    }
}
