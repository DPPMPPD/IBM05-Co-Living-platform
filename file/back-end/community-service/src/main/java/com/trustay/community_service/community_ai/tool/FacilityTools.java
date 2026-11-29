package com.trustay.community_service.community_ai.tool;

import com.trustay.community_service.common.exception.BusinessException;
import com.trustay.community_service.common.exception.ErrorCode;
import com.trustay.community_service.community.entity.member.MemberClient;
import com.trustay.community_service.community_ai.pending.PendingAction;
import com.trustay.community_service.community_ai.pending.PendingActionStore;
import com.trustay.community_service.community_ai.pending.PendingActionType;
import com.trustay.community_service.facility.dto.ReservationForAIDTO;
import com.trustay.community_service.facility.dto.ReservationResponseDTO;
import com.trustay.community_service.facility.dto.SlotResponseDTO;
import com.trustay.community_service.facility.entity.Facility;
import com.trustay.community_service.facility.entity.FacilityStatus;
import com.trustay.community_service.facility.repository.FacilityRepository;
import com.trustay.community_service.facility.repository.FacilityReservationRepository;
import com.trustay.community_service.facility.service.FacilityService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.security.core.parameters.P;

import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@RequiredArgsConstructor
public class FacilityTools {
    private final FacilityService facilityService;
    private final FacilityRepository facilityRepository;
    private final Long memberId;
    private final MemberClient memberClient;
    private final PendingActionStore pendingActionStore;
    private PendingAction pendingAction;


    private Optional<Facility> findFacilityByName(Long buildingId, String facilityName) {
        if(facilityName==null){
            return Optional.empty();
        }
        List<Facility> facilityList = facilityRepository.findByBuildingIdAndStatus(buildingId, FacilityStatus.ACTIVE);
        return facilityList.stream().filter(f -> f.getName().replace(" ","").equalsIgnoreCase(facilityName.replace(" ",""))).findFirst();
    }

    public PendingAction getPendingAction() {
        return pendingAction;
    }

    @Tool(description = "현재 로그인한 회원의 예약 정보를 조회한다. " +
            "오늘 날짜 이후의 확정된 예약만을 포함하고, 이미 지났거나 취소한 예약은 포함하지 않는다. " +
            "사용자가 자신의 예약 정보를 확인하고 싶을 때 사용한다. " +
            "사용자에게는 예약된 공용 시설의 이름,예약 일자, 시작 시간, 종료 시간을 안내한다. " +
            "자신의 예약 정보 이외에 다른 사람의 예약 정보는 확인할 수 없다.")
    public List<ReservationForAIDTO> getMyReservations() {
        log.info("<<< getMyReservations 호출.");
        List<ReservationResponseDTO> myList = facilityService.getMyReservation(memberId);
        Set<String> facilityIds = new HashSet<>();

        for (ReservationResponseDTO r : myList) {
            facilityIds.add(r.facilityId());
        }
        Map<String, String> nameById = new HashMap<>();
        for (Facility f : facilityRepository.findAllById(facilityIds)) {
            nameById.put(f.getId(), f.getName());
        }
        List<ReservationForAIDTO> result = new ArrayList<>();
        for (ReservationResponseDTO r : myList) {
            String name = nameById.getOrDefault(r.facilityId(), "알 수 없는 시설");
            LocalDate date = r.reservationDate();
            String start = r.startTime();
            String end = r.endTime();
            result.add(new ReservationForAIDTO(r.facilityId(), name, date, start, end));
        }
        return result;

    }

    @Tool(description = "현재 로그인한 회원이 공용시설의 예약을 요청할 때 사용합니다." +
            "agent 가 직접 예약을 직접 진행하지 않습니다. 예약은 요청만을 하며, 사용자가 확인해야 예약이 완료됩니다 ")
    public String requestReservation(@ToolParam(description = "공용 시설 이름(예:스터디룸 A)") String facilityName,
                                     @ToolParam(description = "예약할 날짜(예: yyyy-MM-dd)") String date,
                                     @ToolParam(description = "공용 시설 예약 시작 시간, 24시간제, 1시간 단위(예:14:00)") String startTime) {
        log.info(">>> requestReservation 호출: {}, {}, {}", facilityName, date, startTime);
        Long buildingId = memberClient.getMemberInfo(memberId).buildingId();
        if (buildingId == null) {
            return "현재 주거중인 건물 정보를 불러올 수 없어요. 공용 시설 예약 및 취소는 입주민만 가능합니다";
        }
        Optional<Facility> facility = findFacilityByName(buildingId, facilityName);
        if (facility.isEmpty()) {
            return "공용 시설 정보를 찾을 수 없습니다";
        }


        String facilityId = facility.get().getId();
        String id = UUID.randomUUID().toString();
        LocalDate targetDate;
        try {
            targetDate = LocalDate.parse(date);
        } catch (DateTimeParseException e) {
            return "날짜는 yyyy-MM-dd 형식이어야 합니다";
        }

        List<SlotResponseDTO> slots = facilityService.getAvailableList(facilityId, targetDate);

        String times = slots.stream()
                .filter(SlotResponseDTO::available)
                .map(s -> s.startTime() + " ~ " + s.endTime())
                .collect(Collectors.joining(", "));

        boolean ok = slots.stream()
                .anyMatch(s -> s.startTime().equals(startTime) && s.available());

        if (!ok) {
            if (times.isEmpty()) {
                return "그 날짜에는 예약 가능한 시간이 없습니다";
            }
            return "그 시간은 예약할 수 없습니다. 예약 가능한 시간 : " + times;
        }
        PendingAction pending = new PendingAction(
                id,
                facilityId,
                memberId,
                PendingActionType.RESERVATION,
                null,
                targetDate,
                startTime,
                "예약 일자 : " + targetDate + ", 시작 시간 : " + startTime + ", 공용 시설 : " + facility.get().getName(),
                Instant.now().plusSeconds(300)
        );

        pendingActionStore.save(pending);
        this.pendingAction = pending;

        return "아직 예약되지 않았습니다 " + pending.summary() + "  예약 정보가 맞으신가요? 맞다면 확인 버튼을 눌러주세요. 예약이 진행됩니다";

    }
    @Tool(description = "사용자가 공용 시설의 예약 취소를 요청할 때 사용합니다." +
            " agent 가 직접 취소를 진행하지 않습니다. 예약 취소는 요청만을 하며, 사용자가 확인해야 취소가 완료됩니다 ")
    public String requestCancel(@ToolParam(description = "공용 시설 이름(예:스터디룸 A)") String facilityName,
                                @ToolParam(description = "예약된 날짜(예: yyyy-MM-dd)") String date,
                                @ToolParam(description = "공용 시설 예약 시작 시간, 24시간제, 1시간 단위(예:14:00)") String startTime){
        String id = UUID.randomUUID().toString();
        LocalDate targetDate;
        try{
            targetDate = LocalDate.parse(date);
        }catch (DateTimeParseException e){
            return "날짜는 yyyy-MM-dd 형식이어야 합니다";
        }

        List<ReservationResponseDTO> myReservation = facilityService.getMyReservation(memberId);
        Long buildingId = memberClient.getMemberInfo(memberId).buildingId();
        if (buildingId == null) {
            return "현재 주거중인 건물 정보를 불러올 수 없어요. 공용 시설 예약 및 취소는 입주민만 가능합니다";
        }

        Optional<Facility> facility = findFacilityByName(buildingId, facilityName);
        if (facility.isEmpty()) {
            return "공용 시설 정보를 찾을 수 없습니다";
        }

        Optional<ReservationResponseDTO> targetReservation = myReservation.stream().filter(
                s->s.facilityId().equals(facility.get().getId()))
                .filter(s->s.reservationDate().equals(targetDate))
                .filter(s->s.startTime().equals(startTime))
                .findFirst();
        if(targetReservation.isEmpty()){
            return "해당 시설/날짜/시간에 취소할 수 있는 예약이 없습니다.";
        }
        String targetFacilityName = facility.get().getName();
        String reservationId=targetReservation.get().id();
        String targetStartTime = targetReservation.get().startTime();


        String summary = "예약 취소 일자 : "+targetDate +", 시작 시간 : " + targetStartTime +", 공용 시설 : " + targetFacilityName;
                PendingAction pending = new PendingAction(
                id,
                targetReservation.get().facilityId(),
                memberId,
                PendingActionType.CANCEL,
                reservationId,
                targetDate
                        ,targetStartTime,
                summary,
                Instant.now().plusSeconds(300)
        );
        pendingActionStore.save(pending);
        this.pendingAction=pending;

        return "아직 취소되지 않았습니다. " +pending.summary() + " 취소하실 예약 정보가 맞으신가요? 맞다면 확인 버튼을 눌러주세요. 취소가 진행됩니다";







    }



    //현재 모델(ollama)은 성능이 떨어져서 해당 도구 2단 호출이 불가능함(id 방식). 나중에 watsonx 도입 시 테스트해볼 코드
//    @Tool(description = "사용자가 공용 시설의 예약 취소를 요청할 때 사용합니다." +
//            " agent 가 직접 취소를 진행하지 않습니다. 예약 취소는 요청만을 하며, 사용자가 확인해야 취소가 완료됩니다 ")
//    public String requestCancel(@ToolParam(description = "이용자의 예약 정보 ID, getMyReservations 결과의 reservationId")String reservationId){
//
//        log.info(">>> requestCancel 진입: {}", reservationId);
//        String id = UUID.randomUUID().toString();
//        List<ReservationResponseDTO> myReservation = facilityService.getMyReservation(memberId);
//        log.info(">>> requestCancel: 받은 id={}, 내 예약 id들={}",
//                reservationId,
//                myReservation.stream().map(ReservationResponseDTO::id).toList());
//
//        Optional<ReservationResponseDTO> reservation = myReservation.stream().filter(r->r.id().equals(reservationId)).findFirst();
//        if(reservation.isEmpty()){
//            return "예약 정보를 찾을 수 없습니다. 먼저 내 예약 목록을 확인해주세요.";
//        }
//
//
//        String facilityId = reservation.get().facilityId();
//        String facilityName = facilityRepository.findById(reservation.get().facilityId()).map(Facility::getName).orElse("알 수 없는 시설");
//        LocalDate targetDate = reservation.get().reservationDate();
//        String startTime = reservation.get().startTime();
//
//
//        String summary = "예약 취소 일자 : "+targetDate +", 시작 시간 : " + startTime +", 공용 시설 : " + facilityName;
//
//        PendingAction pending = new PendingAction(
//                id,
//                facilityId,
//                memberId,
//                PendingActionType.CANCEL,
//                reservationId,
//                targetDate,
//                startTime,
//                summary,
//                Instant.now().plusSeconds(300)
//        );
//        pendingActionStore.save(pending);
//        this.pendingAction=pending;
//
//        return "아직 취소되지 않았습니다. " +pending.summary() + " 취소하실 예약 정보가 맞으신가요? 맞다면 확인 버튼을 눌러주세요. 취소가 진행됩니다";
//}






}
