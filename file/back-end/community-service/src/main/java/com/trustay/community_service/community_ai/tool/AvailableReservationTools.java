package com.trustay.community_service.community_ai.tool;

import com.trustay.community_service.common.exception.BusinessException;
import com.trustay.community_service.common.exception.ErrorCode;
import com.trustay.community_service.community.dto.member.MemberInfoResponseDTO;
import com.trustay.community_service.community.entity.member.MemberClient;
import com.trustay.community_service.community_ai.dto.MemberInfoForAIDTO;
import com.trustay.community_service.facility.dto.ReservationResponseDTO;
import com.trustay.community_service.facility.dto.SlotResponseDTO;
import com.trustay.community_service.facility.entity.Facility;
import com.trustay.community_service.facility.entity.FacilityReservation;
import com.trustay.community_service.facility.entity.FacilityStatus;
import com.trustay.community_service.facility.repository.FacilityRepository;
import com.trustay.community_service.facility.repository.FacilityReservationRepository;
import com.trustay.community_service.facility.service.FacilityService;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@RequiredArgsConstructor
public class AvailableReservationTools {
    private final FacilityService facilityService;
    private final FacilityRepository facilityRepository;
    private final MemberClient memberClient;
    private final Long memberId;


    @Tool(description = "로그인한 회원이 사는 건물의 공용시설 목록을 조회한다. " +
            "사용자가 어떤 공용시설이 있는지, 시설의 운영시간이 언제인지 물을 때 사용한다." +
            "결과에는 시설 이름, 설명, 운영 시작·종료 시간이 포함된다.")
    public String listFacility(){
        Long buildingId = memberClient.getMemberInfo(memberId).buildingId();
        if(buildingId==null){
            return "건물이 등록되지 않아, 해당 공용시설을 조회할 수 없습니다";
        }
        List<Facility> facilityList = facilityRepository.findByBuildingIdAndStatus(buildingId, FacilityStatus.ACTIVE);
        if(facilityList.isEmpty()){
            return "이용 가능한 공용 시설이 없습니다";
        }
        return facilityList.stream()
                .map(f -> f.getName() + ": "
                        + f.getDescription() + " (운영시간 "
                        + f.getOperatingStartTime() + "~"
                        + f.getOperatingEndTime() + ")")
                .collect(Collectors.joining("\n"));
    }
    @Tool(description = "시설의 이름과 날짜로 예약 가능한  시간을 조회한다." +
            "사용자가 해당 시설을 언제 예약할 수 있는지 물어볼 때 사용한다")
    public String getAvailSlots(@ToolParam(description = "공용 시설 이름(예 :스터디룸 A)") String facilityName,
                                       @ToolParam(description = "조회 할 날짜(예: yyyy-MM-dd 형식)")String date){
        LocalDate targetDate;
        Long buildingId = memberClient.getMemberInfo(memberId).buildingId();
        if(buildingId==null){
            return "건물이 등록되지 않아, 공용 시설 정보를 확인할 수 없습니다";
        }
        try{
            targetDate = LocalDate.parse(date);
        }catch (DateTimeParseException e){
            return "날짜는 yyyy-MM-dd 형식이어야 합니다";
        }
        List<Facility> buildingFacilities = facilityRepository.findByBuildingIdAndStatus(buildingId,FacilityStatus.ACTIVE);
        Optional<Facility> foundFacility = buildingFacilities.stream()
                .filter(f -> f.getName().equals(facilityName)).findFirst();
        if(foundFacility.isEmpty()){
            return "해당 공용시설을 찾을 수 없습니다";
        }
        Facility facility = foundFacility.get();

        List<SlotResponseDTO> slots = facilityService.getAvailableList(facility.getId(),targetDate);

        String times = slots.stream()
                .filter(SlotResponseDTO::available)
                .map(s->s.startTime() + " ~ "+s.endTime())
                .collect(Collectors.joining(", "));
        if(times.isEmpty()){
            return facility.getName() + "는"+date +" 에 예약 가능한 시간이 없습니다";
        }
        return facility.getName() + " 예약 가능한 시간 : "+times;
    }
}
