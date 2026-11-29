package com.trustay.community_service.facility.service;

import com.trustay.community_service.common.exception.BusinessException;
import com.trustay.community_service.common.exception.ErrorCode;
import com.trustay.community_service.community.entity.member.MemberInternalClient;
import com.trustay.community_service.community.service.notification.NotificationService;
import com.trustay.community_service.facility.dto.*;
import com.trustay.community_service.facility.entity.Facility;
import com.trustay.community_service.facility.entity.FacilityReservation;
import com.trustay.community_service.facility.entity.FacilityStatus;
import com.trustay.community_service.facility.entity.ReservationStatus;
import com.trustay.community_service.facility.repository.FacilityRepository;
import com.trustay.community_service.facility.repository.FacilityReservationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class FacilityService {
    private final FacilityRepository facilityRepository;
    private final FacilityReservationRepository reservationRepository;
    //Localtime 변수를 HH:mm 형식으로 변환해줌(11:00)
    private static final DateTimeFormatter TIME_FORMAT = DateTimeFormatter.ofPattern("HH:mm");
    // 예약 관련 알림 발송
    private final NotificationService notificationService;
    private final MemberInternalClient memberInternalClient;

    //시작시간,끝나는 시간 변환기(LocalTime 형식으로 변환)
    private void validateOperatingTime(String startTime, String endTime) {
        LocalTime start = LocalTime.parse(startTime);
        LocalTime end = LocalTime.parse(endTime);
        if (!end.isAfter(start)) {
            throw new BusinessException(ErrorCode.INVALID_OPERATING_TIME);
        }
    }
    //활성화된 공용시설(active)/ 존재하지 않는 공용시설
    private Facility getActiveFacility(String facilityId){
        Facility facility =facilityRepository.findById(facilityId).orElseThrow(()->new BusinessException(ErrorCode.FACILITY_NOT_FOUND));
        if(!FacilityStatus.ACTIVE.equals(facility.getStatus())){
            throw new BusinessException(ErrorCode.FACILITY_NOT_AVAILABLE);
        }
        return facility;
    }
    private void validateReservationTime(Facility facility, LocalDate date,LocalTime start,LocalTime end){
        LocalTime open = LocalTime.parse(facility.getOperatingStartTime());
        LocalTime close = LocalTime.parse(facility.getOperatingEndTime());

        if(start.isBefore(open)|| end.isAfter(close)||!end.isAfter(start)){
            throw new BusinessException(ErrorCode.INVALID_RESERVATION_TIME);
        }
        LocalDateTime slotStart = LocalDateTime.of(date,start);
        LocalDateTime now = LocalDateTime.now(ZoneId.of("Asia/Seoul"));
        if(now.isAfter(slotStart)){
            throw new BusinessException(ErrorCode.INVALID_RESERVATION_TIME);
        }

    }
    //예약자의 id를 기반으로 이름을 list화 하는 메서드
    private Map<Long, String> getMemberNameMap(List<Long> memberIds) {
        Map<Long, String> result = new HashMap<>();
        try {
            for (MemberNameResponseDTO m : memberInternalClient.getMemberNames(memberIds)) {
                result.put(m.memberId(), m.name());
            }
        } catch (Exception e) {
            log.warn("회원 이름 조회 실패: {}", e.getMessage());
        }
        return result;
    }



    public FacilityResponseDTO createFacility(FacilityRequestDTO dto,String role,Long memberId){
        if(!"ADMIN".equals(role)){
            throw new BusinessException(ErrorCode.FORBIDDEN_ADMIN_ONLY);
        }
        validateOperatingTime(dto.operatingStartTime(),dto.operatingEndTime());

        Facility facility = Facility.builder()
                .name(dto.name())
                .description(dto.description())
                .buildingId(dto.buildingId())
                .operatingStartTime(dto.operatingStartTime())
                .operatingEndTime(dto.operatingEndTime())
                .status(FacilityStatus.ACTIVE)
                .createdBy(memberId)
                .build();
        facilityRepository.save(facility);

        return FacilityResponseDTO.from(facility);
    }
    public List<FacilityResponseDTO> getFacilities(Long buildingId){
        List<Facility> facilities = facilityRepository.findByBuildingIdAndStatus(buildingId,FacilityStatus.ACTIVE);
        List<FacilityResponseDTO> list = new ArrayList<>();
        for(Facility f : facilities){
            list.add(FacilityResponseDTO.from(f));
        }
        return list;
    }



    //reservations
    public ReservationResponseDTO createReservation(ReservationRequestDTO dto,Long memberId,String facilityId){
        Facility facility = getActiveFacility(facilityId);
        LocalTime start =LocalTime.parse(dto.startTime());
        LocalTime end = start.plusHours(1);
        validateReservationTime(facility,dto.reservationDate(),start,end);

        FacilityReservation reservation = FacilityReservation.builder()
                .facilityId(facilityId)
                .memberId(memberId)
                .reservationDate(dto.reservationDate())
                .startTime(start.format(TIME_FORMAT))
                .endTime(end.format(TIME_FORMAT))
                .status(ReservationStatus.CONFIRMED)
                .build();
        try{
            FacilityReservation saved = reservationRepository.save(reservation);

            notificationService
                    .createFacilityReservationNotification(
                            saved);

            return ReservationResponseDTO.from(saved);
        }catch (DuplicateKeyException e){
            throw new BusinessException(ErrorCode.DUPLICATED_RESERVATION);
        }

    }
    public List<SlotResponseDTO> getAvailableList(String facilityId,LocalDate date){
        Facility facility=getActiveFacility(facilityId);
        List<FacilityReservation> getReservedList = reservationRepository
                .findByFacilityIdAndReservationDateAndStatus(
                        facilityId,
                        date,
                        ReservationStatus.CONFIRMED);
        Set<String> reserved = new HashSet<>();
        for(FacilityReservation r:getReservedList){
            reserved.add(r.getStartTime());
        }
        LocalTime open = LocalTime.parse(facility.getOperatingStartTime());
        LocalTime close = LocalTime.parse(facility.getOperatingEndTime());
        List<SlotResponseDTO> slots = new ArrayList<>();

        LocalTime cursor = open;
        while (cursor.isBefore(close)){
            String startStr =cursor.format(TIME_FORMAT);
            String endStr = cursor.plusHours(1).format(TIME_FORMAT);

            boolean isNotReserved = !reserved.contains(startStr);
            boolean isNotPast = LocalDateTime.of(date,cursor)
                    .isAfter(LocalDateTime.now(ZoneId.of("Asia/Seoul")));

            slots.add(new SlotResponseDTO(startStr,endStr,isNotReserved &&isNotPast));
            cursor = cursor.plusHours(1);
        }
        return slots;
    }
    public List<ReservationResponseDTO> getMyReservation(Long memberId){
        LocalDate today =LocalDate.now(ZoneId.of("Asia/Seoul"));
        List<FacilityReservation> list = reservationRepository.findByMemberIdAndStatusAndReservationDateGreaterThanEqualOrderByReservationDateAscStartTimeAsc(memberId,ReservationStatus.CONFIRMED,today);


        return list.stream().map(ReservationResponseDTO::from).toList();

    }
    public ReservationResponseDTO cancelReservation(ReservationCancelDTO dto,Long memberId,String reservationId){
        String reason = (dto !=null) ? dto.cancelReason() : null;
        FacilityReservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(()->new BusinessException(ErrorCode.RESERVATION_NOT_FOUND));
        if(!memberId.equals(reservation.getMemberId())){
            throw new BusinessException(ErrorCode.FORBIDDEN_NOT_OWNER);
        }
        if(!ReservationStatus.CONFIRMED.equals(reservation.getStatus())){
            throw new BusinessException(ErrorCode.RESERVATION_NOT_CONFIRMED);
        }

        LocalDateTime slotStart = LocalDateTime.of(reservation.getReservationDate(),LocalTime.parse(reservation.getStartTime()));
        if(slotStart.isBefore(LocalDateTime.now(ZoneId.of("Asia/Seoul")))){
            throw new BusinessException(ErrorCode.CANCEL_NOT_ALLOWED);
        }

        reservation.cancel(memberId,reason);
        FacilityReservation saved = reservationRepository.save(reservation);

        // 취소 알림 발송
        notificationService.createFacilityReservationNotification(saved);

        return ReservationResponseDTO.from(saved);
    }
    public List<FacilityResponseDTO> getFacilityList(String role){
        if(!"ADMIN".equals(role)){
            throw new BusinessException(ErrorCode.FORBIDDEN_ADMIN_ONLY);
        }
        List<Facility> list = facilityRepository.findAll();
        return list.stream().map(FacilityResponseDTO::from).toList();
    }
    public void deleteFacility(String role,String facilityId){
        if(!"ADMIN".equals(role)){
            throw new BusinessException(ErrorCode.FORBIDDEN_ADMIN_ONLY);
        }
        Facility facility = facilityRepository.findById(facilityId).orElseThrow(
                ()-> new BusinessException(ErrorCode.FACILITY_NOT_FOUND));

        facilityRepository.delete(facility);
    }
    public FacilityResponseDTO updateFacility(String role,String facilityId,FacilityRequestDTO dto){
        if(!"ADMIN".equals(role)){
            throw new BusinessException(ErrorCode.FORBIDDEN_ADMIN_ONLY);
        }
        Facility facility = facilityRepository.findById(facilityId).orElseThrow(
                ()->new BusinessException(ErrorCode.FACILITY_NOT_FOUND));
        validateOperatingTime(dto.operatingStartTime(), dto.operatingEndTime());

        facility.update(dto.name(), dto.description(), dto.buildingId(), dto.operatingStartTime(), dto.operatingEndTime());
        Facility saved = facilityRepository.save(facility);


        return FacilityResponseDTO.from(saved);
    }
    public List<AdminReservationDTO> getReservations(String role,String facilityId){
        if(!"ADMIN".equals(role)){
            throw new BusinessException(ErrorCode.FORBIDDEN_ADMIN_ONLY);
        }
        facilityRepository.findById(facilityId).orElseThrow(()->new BusinessException(ErrorCode.FACILITY_NOT_FOUND));
        List<FacilityReservation> list = reservationRepository.findByFacilityId(facilityId);
        if(list.isEmpty()){
            return List.of();
        }
        List<Long> memberIds = list.stream().map(FacilityReservation::getMemberId).distinct().toList();
        Map<Long, String> names = getMemberNameMap(memberIds);

        return list.stream()
                .map(r -> AdminReservationDTO.from(r, names.get(r.getMemberId())))
                .toList();
    }
    public ReservationResponseDTO forceCancelReservation(String role,Long adminId,String reservationId,ReservationCancelDTO dto){
        if(!"ADMIN".equals(role)){
            throw new BusinessException(ErrorCode.FORBIDDEN_ADMIN_ONLY);
        }
        String reason = (dto != null && dto.cancelReason() != null && !dto.cancelReason().isBlank())
                ? dto.cancelReason().trim()
                : "관리자에 의한 취소";

        FacilityReservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(()->new BusinessException(ErrorCode.RESERVATION_NOT_FOUND));
        if(!ReservationStatus.CONFIRMED.equals(reservation.getStatus())){
            throw new BusinessException(ErrorCode.RESERVATION_NOT_CONFIRMED);
        }
        LocalDateTime slotStart = LocalDateTime.of(reservation.getReservationDate(),LocalTime.parse(reservation.getStartTime()));
        if(slotStart.isBefore(LocalDateTime.now(ZoneId.of("Asia/Seoul")))){
            throw new BusinessException(ErrorCode.CANCEL_NOT_ALLOWED);
        }

        reservation.forceCancel(adminId,reason);
        FacilityReservation saved = reservationRepository.save(reservation);

        // 취소 알림 발송
        notificationService.createFacilityReservationNotification(saved);

        return ReservationResponseDTO.from(saved);
    }
}
