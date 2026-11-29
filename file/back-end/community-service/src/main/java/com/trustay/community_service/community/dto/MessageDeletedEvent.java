package com.trustay.community_service.community.dto;

import lombok.Builder;
import lombok.Getter;
import org.bson.types.ObjectId;

// 메시지 삭제 이벤트
@Getter
@Builder
public class MessageDeletedEvent {

    private String type;

    private ObjectId chatMessageId;

    private ObjectId chatRoomId;

}
