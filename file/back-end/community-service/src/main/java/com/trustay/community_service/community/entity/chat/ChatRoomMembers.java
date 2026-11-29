package com.trustay.community_service.community.entity.chat;

import com.trustay.community_service.common.config.ObjectIdSerializer;
import com.trustay.community_service.community.enums.chat.ChatRoomMemberRole;
import jakarta.validation.constraints.NotNull;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.bson.types.ObjectId;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import tools.jackson.databind.annotation.JsonSerialize;

import java.time.Instant;

@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Getter
@Document("chat_room_members")
public class ChatRoomMembers {

    @Id
    @JsonSerialize(using = ObjectIdSerializer.class)
    private ObjectId id;

    @NotNull
    @Field("chat_room_id")
    @JsonSerialize(using = ObjectIdSerializer.class)
    private ObjectId chatRoomId;

    @NotNull
    @Field("member_id")
    private Long memberId;

    @NotNull
    @Field("member_name")
    private String memberName;

    @NotNull
    @Field("role")
    private ChatRoomMemberRole role;

    @NotNull
    @CreatedDate
    @Field("joined_at")
    private Instant joinedAt;

    // isBanned가 수정될때도 시각이 갱신 됨을 방지
    @Field(
            name = "left_at",
            write = Field.Write.ALWAYS
    )
    private Instant leftAt;

    @NotNull
    @Field("is_banned")
    private Boolean isBanned;

    @Field(
            name="last_read_at",
            write = Field.Write.ALWAYS
    )
    private Instant lastReadAt;

    @Field("event_id")
    private String eventId;

    // 생성자에 전달할 필드 명확히 지정
    @Builder
    private ChatRoomMembers(
            ObjectId id,
            ObjectId chatRoomId,
            Long memberId,
            String memberName,
            ChatRoomMemberRole role,
            Instant leftAt,
            Boolean isBanned,
            Instant lastReadAt,
            String eventId
    ) {
        this.id = id;
        this.chatRoomId = chatRoomId;
        this.memberId = memberId;
        this.memberName = memberName;
        this.role = role != null ? role : ChatRoomMemberRole.MEMBER;
        this.leftAt = leftAt;
        this.isBanned = isBanned != null ? isBanned : Boolean.FALSE;
        this.lastReadAt = lastReadAt;
        this.eventId = eventId;
    }

    // 강제퇴장 처리
    public void ban() {
        this.isBanned = true;
        this.leftAt = Instant.now();
    }

    // 채팅방 퇴장
    public void leftChatRoom() {
        this.leftAt = Instant.now();
    }

    // 채팅방 소유권 이전
    public void changeOwner() {
        this.role = ChatRoomMemberRole.OWNER;
    }

    // 채팅 읽음
    public boolean readMessage(Instant lastMessageSentAt) {
        if(lastMessageSentAt == null) {
            return false;
        }

        if(this.lastReadAt == null ||
                lastMessageSentAt.isAfter(this.lastReadAt)) {
            this.lastReadAt = lastMessageSentAt;
            return true;
        }

        return false;
    }
}
