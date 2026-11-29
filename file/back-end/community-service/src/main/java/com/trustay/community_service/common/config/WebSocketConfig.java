package com.trustay.community_service.common.config;

import com.trustay.community_service.common.exception.StompErrorHandler;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;
import org.springframework.web.socket.messaging.StompSubProtocolErrorHandler;

@Configuration
@EnableWebSocketMessageBroker // STOMP 기반 메시지 처리 활성화
@RequiredArgsConstructor
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    // 토큰 검증을 위한 채널 인터셉터 추가
    private final StompJwtChannelInterceptor stompJwtChannelInterceptor;

    // WebSocket 연결 주소 설정(endPoint)
    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {

        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns("*");

        registry.setErrorHandler(new StompErrorHandler());

    }

    // 메시지 전송 및 구독 경로 설정
    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {

        // 클라이언트가 서버로 메시지를 보낼 때 사용하는 접두사
        registry.setApplicationDestinationPrefixes("/app");

        // 클라이언트가 메시지를 구독할 때 사용하는 접두사
        registry.enableSimpleBroker("/topic", "/queue");

        // 회원별 알림 구독 경로
        registry.setUserDestinationPrefix("/user");
    }

    // 로그인한 사용자만 연결 + 메시지 전송을 위한 JWT 검증
    @Override
    public void configureClientInboundChannel(
            ChannelRegistration registration
    ) {
        registration.interceptors(stompJwtChannelInterceptor);
    }
}
