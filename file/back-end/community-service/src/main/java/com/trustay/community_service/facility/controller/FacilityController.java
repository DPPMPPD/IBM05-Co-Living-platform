package com.trustay.community_service.facility.controller;



import com.trustay.community_service.facility.dto.*;
import com.trustay.community_service.facility.service.FacilityService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/community/facilities")
@RequiredArgsConstructor
public class FacilityController {
    private final FacilityService facilityService;


    @PostMapping
    public ResponseEntity<FacilityResponseDTO> createFacility(@RequestBody @Valid FacilityRequestDTO dto, @RequestHeader("X-MEMBER-ROLE") String role, @RequestHeader("X-MEMBER-ID") Long memberId){
        FacilityResponseDTO facility = facilityService.createFacility(dto,role,memberId);
        return new ResponseEntity<>(facility, HttpStatus.CREATED);
    }
    @PostMapping("/{facilityId}/reservations")
    public ResponseEntity<ReservationResponseDTO> createReservation(@RequestBody @Valid ReservationRequestDTO dto,
                                                                    @PathVariable(name = "facilityId") String facilityId,
                                                                    @RequestHeader("X-MEMBER-ID")Long memberId){
        ReservationResponseDTO reservation = facilityService.createReservation(dto,memberId,facilityId);
        return new ResponseEntity<>(reservation,HttpStatus.CREATED);
    }
    @GetMapping("/{facilityId}/availability")
    public ResponseEntity<List<SlotResponseDTO>> getAvailable(@PathVariable(name = "facilityId")String facilityId,
                                                              @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date){
        List<SlotResponseDTO> availableList = facilityService.getAvailableList(facilityId,date);
        return new ResponseEntity<>(availableList,HttpStatus.OK);
    }
    @GetMapping("/me")
    public ResponseEntity<List<ReservationResponseDTO>> getMyReservation(@RequestHeader("X-MEMBER-ID")Long memberId){
        List<ReservationResponseDTO> myReservation = facilityService.getMyReservation(memberId);
        return new ResponseEntity<>(myReservation,HttpStatus.OK);
    }
    @PatchMapping("/{reservationId}/cancel")
    public ResponseEntity<ReservationResponseDTO> cancelReservation(@PathVariable(value = "reservationId") String reservationId,
                                                                    @RequestHeader("X-MEMBER-ID") Long memberId,
                                                                    @RequestBody(required = false) ReservationCancelDTO dto){
        ReservationResponseDTO canceled = facilityService.cancelReservation(dto, memberId, reservationId);
        return new ResponseEntity<>(canceled,HttpStatus.OK);
    }
    @GetMapping
    public ResponseEntity<List<FacilityResponseDTO>> getFacilities(@RequestParam Long buildingId){
        List<FacilityResponseDTO> list = facilityService.getFacilities(buildingId);
        return new ResponseEntity<>(list,HttpStatus.OK);
    }
    @GetMapping("/admin")
    public ResponseEntity<List<FacilityResponseDTO>> getAllFacilities(@RequestHeader("X-MEMBER-ROLE") String role){
        return new ResponseEntity<>(facilityService.getFacilityList(role),HttpStatus.OK);
    }
    @DeleteMapping("/{facilityId}")
    public ResponseEntity<Void> deleteFacility(@PathVariable(name = "facilityId") String facilityId,
                                               @RequestHeader("X-MEMBER-ROLE") String role){
        facilityService.deleteFacility(role, facilityId);
        return ResponseEntity.noContent().build();
    }
    @PutMapping("/{facilityId}")
    public ResponseEntity<FacilityResponseDTO> updateFacility(@PathVariable(name = "facilityId") String facilityId,
                                                              @RequestBody @Valid FacilityRequestDTO dto,
                                                              @RequestHeader("X-MEMBER-ROLE") String role){
        return ResponseEntity.ok(facilityService.updateFacility(role,facilityId,dto));
    }
    @GetMapping("/{facilityId}/reservations")
    public ResponseEntity<List<AdminReservationDTO>> getReservations(@PathVariable(name = "facilityId") String facilityId,
                                                                     @RequestHeader("X-MEMBER-ROLE") String role){
        return ResponseEntity.ok(facilityService.getReservations(role, facilityId));
    }
    @PatchMapping("/reservations/{reservationId}/force-cancel")
    public ResponseEntity<ReservationResponseDTO> forceCancel(
            @PathVariable(name = "reservationId") String reservationId,
            @RequestHeader("X-MEMBER-ROLE") String role,
            @RequestHeader("X-MEMBER-ID") Long adminId,
            @RequestBody(required = false) @Valid ReservationCancelDTO dto){
        return ResponseEntity.ok(facilityService.forceCancelReservation(role, adminId, reservationId, dto));
    }
}
