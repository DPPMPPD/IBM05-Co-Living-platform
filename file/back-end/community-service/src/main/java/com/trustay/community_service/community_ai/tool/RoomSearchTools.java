package com.trustay.community_service.community_ai.tool;

import com.trustay.community_service.community.dto.room.RoomResDTO;
import com.trustay.community_service.community.entity.housing.HousingClient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@RequiredArgsConstructor
public class RoomSearchTools {
    private final HousingClient housingClient;
    private List<RoomResDTO> foundRooms =List.of();
    public List<RoomResDTO> getFoundRooms(){
        return foundRooms;
    }
    @Tool(description = "로그인 하지 않은 입주 희망자가 조건에 맞는 입주 정보를 요청할 때 사용합니다. " +
            " 사용자의 입주 희망 지역, 보증금 상한 , 월세 상한, 관리비 상한 등의 조건을 듣고, 해당 조건에 맞는 입주 정보를 반환합니다.")
    public String searchRoomByOption(@ToolParam(description = "사용자의 입주 희망 지역(예:서울특별시,인천광역시) ",required = false)String region,
                                     @ToolParam(description = "사용자의 보증금 상한. 단위는 원 (예: 3천만원 -> 30000000) ",required = false)Long deposit,
                                     @ToolParam(description = "사용자의 월세 상한. 단위는 원(예: 50만원 -> 500000) ",required = false)Integer monthlyRent,
                                     @ToolParam(description = "사용자의 관리비 상한. 단위는 원(예: 15만원 -> 150000) ",required = false)Integer managementFee){
        List<RoomResDTO> roomList;
        if(region==null || region.isBlank()){
            return "희망 지역을 먼저 알려주세요(예: 서울시,서울특별시)";
        }
        try {
            roomList = housingClient.getRoomsByAIChat(region);
        } catch (Exception e) {
            log.error("event=AI_ERROR tool=roomSearch reason=HOUSING_UNAVAILABLE", e);
            return "지금은 매물을 조회할 수 없어요. 잠시 후 다시 시도해주세요.";
        }
        List<RoomResDTO> matched = roomList.stream()
                .filter(r -> "VACANT".equals(r.roomStatus()))
                .filter(r -> region == null || (r.region() != null && r.region().contains(region)))
                .filter(r -> deposit == null || (r.deposit() != null && r.deposit() <= deposit))
                .filter(r -> monthlyRent == null || (r.monthlyRent() != null && r.monthlyRent() <= monthlyRent))
                .filter(r -> (managementFee == null || (r.managementFee() != null && r.managementFee() <= managementFee)))
                .toList();

        List<RoomResDTO> filtered = matched.stream()
                .limit(3).toList();
        if (!filtered.isEmpty()) {
            this.foundRooms = filtered;   // 결과가 있을 때만 갱신
        }
        log.info("event=AI_TOOL_CALL tool=roomSearch region={} matchedCount={} resultCount={}",region,matched.size(),filtered.size());
        if(filtered.isEmpty()){
            return " 조건에 맞는 공실을 찾지 못했어요. 조건을 변경해서 다시 말씀해주세요";
        }

        return filtered.stream()
                .map(r-> r.buildingName()+ " "+r.roomNumber() + " 호 /" + r.region()
                + "/ 보증금 : "+ r.deposit() + " 원 "+ "/ 월세 : "+ r.monthlyRent() + " 원 /" + " 관리비 : "+ r.managementFee() + " 원 /")
                .collect(Collectors.joining("\n"));
    }

}
