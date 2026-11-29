package com.trustay.community_service.community_ai.config;

import jakarta.validation.Valid;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.Resource;

@Configuration
public class AIServiceConfig {


    @Bean
    public ChatClient publicAIchatClient(ChatClient.Builder builder, @Value("classpath:prompts/public_consultation.txt") Resource systemPrompt){
        return builder
                .defaultSystem(systemPrompt)// 여기에 상담원 역할 프롬프트 추가
                .build();
    }
    @Bean
    public ChatClient memberAIchatClient(ChatClient.Builder builder, @Value("classpath:prompts/member_agent.txt") Resource systemPrompt){
        return builder
                .defaultSystem(systemPrompt)
                .build();
    }
}
