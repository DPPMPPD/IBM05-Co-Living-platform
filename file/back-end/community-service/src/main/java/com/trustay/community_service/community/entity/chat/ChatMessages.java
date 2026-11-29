package com.trustay.community_service.community.entity.chat;

import com.trustay.community_service.common.config.ObjectIdSerializer;
import com.trustay.community_service.community.enums.chat.ChatMessageStatus;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.bson.types.ObjectId;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import tools.jackson.databind.annotation.JsonSerialize;

import java.time.Duration;
import java.time.Instant;

@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Getter
@Document("chat_messages")
public class ChatMessages {

    @Id
    @JsonSerialize(using = ObjectIdSerializer.class)
    private ObjectId id;

    @Field("chat_room_id")
    @JsonSerialize(using = ObjectIdSerializer.class)
    private ObjectId chatRoomId;

    @Field("member_id")
    private Long memberId;

    @Field("content")
    private String content;

    @Field("status")
    private ChatMessageStatus status;

    @Field("sent_at")
    private Instant sentAt;

    @Field("expire_at")
    private Instant expireAt;

    @Builder
    private ChatMessages(
            ObjectId id,
            ObjectId chatRoomId,
            Long memberId,
            String content,
            ChatMessageStatus status
    ) {
        this.id = id;
        this.chatRoomId = chatRoomId;
        this.memberId = memberId;
        this.content = content;
        this.status = status != null ? status : ChatMessageStatus.ACTIVE;
        this.sentAt = Instant.now();
        this.expireAt = this.sentAt.plus(Duration.ofDays(30)); // 만료일은 발송일 기준 30일 자동 설정
    }

    // 메시지 삭제처리(소프트 삭제)
    public void delete(){
        this.status = ChatMessageStatus.DELETED;
    }
}
