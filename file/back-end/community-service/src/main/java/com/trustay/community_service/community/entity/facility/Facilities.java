package com.trustay.community_service.community.entity.facility;

import com.trustay.community_service.common.config.ObjectIdSerializer;
import com.trustay.community_service.common.entity.BaseTimeEntity;
import com.trustay.community_service.community.enums.facility.FacilityStatus;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.bson.types.ObjectId;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import tools.jackson.databind.annotation.JsonSerialize;

@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Getter
@Document(collection = "facilities")
public class Facilities extends BaseTimeEntity {

    @Id
    @JsonSerialize(using = ObjectIdSerializer.class)
    private ObjectId id;

    @Field("name")
    private String name;

    @Field("description")
    private String description;

    @Field("building_id")
    private Long buildingId;

    @Field("operating_start_time")
    private String startTime; // (HH:mm) 운영 시작 시간

    @Field("operating_end_time")
    private String endTime; // (HH:mm) 운영 종료 시간

    @Field("status")
    private FacilityStatus status;

    @Field("created_by")
    private Long createdBy;


    @Builder
    private Facilities(
            ObjectId id,
            String name,
            String description,
            Long buildingId,
            String startTime,
            String endTime,
            FacilityStatus status,
            Long createdBy
    ) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.buildingId = buildingId;
        this.startTime = startTime;
        this.endTime = endTime;
        this.status = status != null ? status : FacilityStatus.ACTIVE;
        this.createdBy = createdBy;
    }


}
