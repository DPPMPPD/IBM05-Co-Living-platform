package com.trustay.community_service.common.config;

import com.trustay.community_service.common.service.FeignToHousingService;
import com.trustay.community_service.community.dto.housing.BuildingResDTO;
import com.trustay.community_service.community.service.chat.ChatRoomService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class InitialDataLoader {

    private final FeignToHousingService housingService;
    private final ChatRoomService chatRoomService;

    // Community-service 실행 시 PUBLIC CHAT 자동생성
    @EventListener(ApplicationReadyEvent.class)
    public void loadPublicChatRooms() {


        try {
            log.info("건물별 PUBLIC 채팅방 존재 여부 확인");

            List<BuildingResDTO> buildings =
                    housingService.getAllBuildingList();

            for (BuildingResDTO building : buildings) {

                chatRoomService.initializePublicChatRoom(
                        building.buildingId(),
                        building.buildingName()
                );
            }

            log.info("건물별 PUBLIC 채팅방 확인 완료");
        } catch (Exception e){
            log.error("PUBLIC 채팅방 자동 생성 실패", e);
        }

    }
}
