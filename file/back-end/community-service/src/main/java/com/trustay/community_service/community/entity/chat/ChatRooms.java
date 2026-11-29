package com.trustay.community_service.community.entity.chat;

import com.trustay.community_service.common.config.ObjectIdSerializer;
import com.trustay.community_service.common.entity.BaseTimeEntity;

import com.trustay.community_service.community.enums.chat.ChatRoomStatus;
import com.trustay.community_service.community.enums.chat.ChatRoomType;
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

@NoArgsConstructor(access = AccessLevel.PROTECTED) // 외부패키지 객체 생성 불가
@Getter
@Document(collection = "chat_rooms") // @Entity 역할
public class ChatRooms extends BaseTimeEntity {

    @Id
    @JsonSerialize(using = ObjectIdSerializer.class)
    private ObjectId id;

    @NotNull
    @Field("name")
    private String name;

    @NotNull
    @Field("type")
    private ChatRoomType type;

    @Field("building_id")
    private Long buildingId;

    @NotNull
    @Field("created_by")
    private Long createdBy;

    @NotNull
    @Field("status")
    private ChatRoomStatus status;

    @Field("description")
    private String description;

    // 생성자에 전달할 필드 명확히 지정
    @Builder
    private ChatRooms(
            ObjectId id,
            String name,
            ChatRoomType type,
            Long buildingId,
            Long createdBy,
            ChatRoomStatus status,
            String description
    ) {
        this.id = id;
        this.name = name;
        this.type = type != null ? type : ChatRoomType.GROUP;
        this.buildingId = buildingId;
        this.createdBy = createdBy;
        this.status = status != null ? status : ChatRoomStatus.ACTIVE;
        this.description = description;
    }

    public void closed(){
        this.status = ChatRoomStatus.CLOSED;
    }

    public void updateName(String name) {
        this.name = name;
    }
}
