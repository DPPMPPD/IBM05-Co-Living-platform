package com.trustay.community_service.community.entity.housing;

import com.trustay.community_service.community.dto.housing.BuildingResDTO;
import com.trustay.community_service.community.dto.room.RoomResDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

@FeignClient(name = "trustay-housing", path = "/api/housing")
public interface HousingClient {
    @GetMapping("/rooms/latest")
    public List<RoomResDTO> getRoomsByAIChat(@RequestParam String region);

    // 건물 목록 조회
    @GetMapping("/admin/buildings/names")
    public List<BuildingResDTO> getAllBuildings(
            @RequestHeader("X-MEMBER-ROLE") String role
    );


}
