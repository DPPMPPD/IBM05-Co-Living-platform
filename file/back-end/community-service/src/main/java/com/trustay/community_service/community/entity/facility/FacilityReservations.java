package com.trustay.community_service.community.entity.facility;

import com.trustay.community_service.common.config.ObjectIdSerializer;
import com.trustay.community_service.common.entity.BaseTimeEntity;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.bson.types.ObjectId;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import tools.jackson.databind.annotation.JsonSerialize;

import java.time.LocalDateTime;

@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Getter
@Document(collection = "facility_reservations")
public class FacilityReservations extends BaseTimeEntity {

    @Id
    @JsonSerialize(using = ObjectIdSerializer.class)
    private ObjectId id;

    @Field("facility_id")
    private ObjectId facilityId;

    @Field("member_id")
    private Long memberId;

    @Field("reservation_date")
    private LocalDateTime reservationDate;

    @Field("start_time")
    private String startTime;

    @Field("end_time")
    private String endTime;

    @Field("cancel_reason")
    private String cancelReason;

    @Builder
    private FacilityReservations(
            ObjectId id,
            ObjectId facilityId,
            Long memberId,
            LocalDateTime reservationDate,
            String startTime,
            String endTime,
            String cancelReason
    ) {
        this.id = id;
        this.facilityId = facilityId;
        this.memberId = memberId;
        this.reservationDate = reservationDate;
        this.startTime = startTime;
        this.endTime = endTime;
        this.cancelReason = cancelReason;
    }
}
