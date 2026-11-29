package com.trustay.community_service.community.entity.notification;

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

@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Getter
@Document("notification_histories")
public class NotificationHistories extends BaseTimeEntity {

    @Id
    @JsonSerialize(using = ObjectIdSerializer.class)
    private ObjectId id;

    @Field("title")
    private String title;

    @Field("content")
    private String content;

    @Field("recipient")
    private String recipient;

    @Field("recipient_count")
    private Long recipientCount;

    @Field("send_by")
    private String sendBy;

    @Builder
    private NotificationHistories(
            ObjectId id,
            String title,
            String content,
            String recipient,
            Long recipientCount,
            String sendBy
    ) {
        this.id = id;
        this.title = title;
        this.content = content;
        this.recipient = recipient;
        this.recipientCount = recipientCount;
        this.sendBy = sendBy;
    }
}