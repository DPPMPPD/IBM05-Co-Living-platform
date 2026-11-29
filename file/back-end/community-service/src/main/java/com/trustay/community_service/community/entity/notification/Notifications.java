package com.trustay.community_service.community.entity.notification;

import com.trustay.community_service.common.config.ObjectIdSerializer;
import com.trustay.community_service.common.entity.BaseTimeEntity;
import com.trustay.community_service.community.enums.notification.NotificationStatus;
import com.trustay.community_service.community.enums.notification.NotificationType;
import jakarta.validation.constraints.NotNull;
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
@Document("notifications")
public class Notifications extends BaseTimeEntity {

    @Id
    @JsonSerialize(using = ObjectIdSerializer.class)
    private ObjectId id;

    @Field("member_id")
    @NotNull
    private Long memberId;

    @Field("type")
    @NotNull
    private NotificationType type;

    @Field("title")
    @NotNull
    private String title;

    @Field("content")
    @NotNull
    private String content;

    @Field("status")
    @NotNull
    private NotificationStatus status;

    @Field(
            name = "ref_id",
            write = Field.Write.ALWAYS
    )
    private String refId;

    @Field("is_deleted")
    @NotNull
    private Boolean isDeleted;

    @Field("event_id")
    private String eventId;

    @Field("notification_history_id")
    private ObjectId notificationHistoryId;

    @Builder
    private Notifications(
            ObjectId id,
            Long memberId,
            NotificationType type,
            String title,
            String content,
            NotificationStatus status,
            String refId,
            Boolean isDeleted,
            String eventId,
            ObjectId notificationHistoryId
    ) {
        this.id = id;
        this.memberId = memberId;
        this.type = type;
        this.title = title;
        this.content = content;
        this.status = status != null ? status : NotificationStatus.UNREAD;
        this.refId = refId;
        this.isDeleted = isDeleted != null ? isDeleted : Boolean.FALSE; // 삭제여부 기본값 false
        this.eventId = eventId;
        this.notificationHistoryId = notificationHistoryId;
    }

    // 알림 읽음 처리
    public void read() {
        this.status = NotificationStatus.READ;
    }

    // 알림 삭제 처리
    public void delete() {
        this.isDeleted = Boolean.TRUE;
    }
}
