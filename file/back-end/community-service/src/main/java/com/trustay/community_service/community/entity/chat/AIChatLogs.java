package com.trustay.community_service.community.entity.chat;

import com.trustay.community_service.common.config.ObjectIdSerializer;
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
@Document(collection = "ai_chat_logs")
public class AIChatLogs {

    @Id
    @JsonSerialize(using = ObjectIdSerializer.class)
    private ObjectId id;

    @Field("member_id")
    private Long memberId;

    @Field("session_id")
    private String sessionId;

    @Field("user_input")
    private String userInput;

    @Field("agent_response")
    private String agentResponse;

    @Field("created_at")
    private LocalDateTime createdAt;

    @Builder
    private AIChatLogs(
            ObjectId id,
            Long memberId,
            String sessionId,
            String userInput,
            String agentResponse
    ) {
        this.id = id;
        this.memberId = memberId;
        this.sessionId = sessionId;
        this.userInput = userInput;
        this.agentResponse = agentResponse;
        this.createdAt = LocalDateTime.now(); // 생성시간 반영
    }
}
