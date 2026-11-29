package com.trustay.community_service.facility.entity;

import com.trustay.community_service.common.entity.BaseTimeEntity;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

@Document("facilities")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Facility extends BaseTimeEntity {
    @Id
    private String id;
    @Field(name = "name")
    private String name;
    @Field(name = "description")
    private String description;
    @Field(name = "building_id")
    private Long buildingId;
    @Field(name = "operating_start_time")
    private String operatingStartTime;
    @Field(name = "operating_end_time")
    private String operatingEndTime;
    @Field(name = "status")
    private FacilityStatus status;
    @Field(name = "created_by")
    private Long createdBy;

    public void update(String name,String description,Long buildingId,String operatingStartTime,String operatingEndTime){
        this.name=name;
        this.description=description;
        this.buildingId=buildingId;
        this.operatingStartTime=operatingStartTime;
        this.operatingEndTime=operatingEndTime;
    }
}

