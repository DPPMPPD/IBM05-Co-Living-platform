package com.trustay.community_service.facility.repository;

import com.trustay.community_service.facility.entity.FacilityReservation;
import com.trustay.community_service.facility.entity.ReservationStatus;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface FacilityReservationRepository extends MongoRepository<FacilityReservation,String> {
    List<FacilityReservation> findByFacilityIdAndReservationDateAndStatus(String facilityId, LocalDate reservationDate, ReservationStatus status);
    List<FacilityReservation> findByMemberIdAndStatusAndReservationDateGreaterThanEqualOrderByReservationDateAscStartTimeAsc(
            Long memberId, ReservationStatus status, LocalDate fromDate);
    List<FacilityReservation> findByFacilityId(String facilityId);

}
