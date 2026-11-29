package com.trustay.community_service.facility.entity;

import com.trustay.community_service.common.entity.BaseTimeEntity;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import org.springframework.data.mongodb.core.mapping.FieldType;

import java.time.LocalDate;

@Builder
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Document("facility_reservations")
public class FacilityReservation extends BaseTimeEntity {
    @Id
    private String id;
    @Field(name ="facility_id",targetType = FieldType.OBJECT_ID)
    private String facilityId;
    @Field(name ="member_id")
    private Long memberId;
    @Field(name ="reservation_date")
    private LocalDate reservationDate;
    @Field(name ="start_time")
    private String startTime;
    @Field(name ="end_time")
    private String endTime;
    @Field(name ="status")
    private ReservationStatus status;
    @Field(name ="canceled_by",write = Field.Write.ALWAYS)
    private Long canceledBy;
    @Field(name ="cancel_reason",write = Field.Write.ALWAYS)
    private String cancelReason;

    public void cancel(Long memberId,String reason){
        this.status = ReservationStatus.CANCELLED;
        this.canceledBy=memberId;
        this.cancelReason = reason;
    }
    public void forceCancel(Long adminId, String reason){
        this.status = ReservationStatus.FORCE_CANCELLED;
        this.canceledBy = adminId;
        this.cancelReason = reason;
    }
}
