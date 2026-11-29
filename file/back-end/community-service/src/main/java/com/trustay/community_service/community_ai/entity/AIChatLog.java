package com.trustay.community_service.community_ai.entity;


import com.trustay.community_service.common.entity.BaseTimeEntity;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
@Document(collection = "ai_chat_logs")
public class AIChatLog extends BaseTimeEntity {
    @Id
    private String id;
    @Field(name = "member_id", write = Field.Write.ALWAYS)
    private Long memberId;
    @Field(name = "session_id", write = Field.Write.ALWAYS)
    private String sessionId;
    @Field(name = "user_input")
    private String userInput;
    @Field(name = "agent_response")
    private String agentResponse;
}
