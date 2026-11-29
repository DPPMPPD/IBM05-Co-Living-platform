package com.trustay.community_service.facility.repository;

import com.trustay.community_service.facility.entity.Facility;
import com.trustay.community_service.facility.entity.FacilityStatus;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FacilityRepository extends MongoRepository<Facility,String> {
    List<Facility> findByBuildingIdAndStatus(Long buildingId, FacilityStatus status);
}
