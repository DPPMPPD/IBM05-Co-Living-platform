package com.trustay.community_service.common.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

// 보안 설정 초안 => 모든 http 허용 => jwt 인증 연결시 구조 변경 예정
// websocket/STOMP 검증 방식만 유지할 가능성 높음 => SecurityFilterChain 삭제
@Configuration
public class SecurityConfig {
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception{
        http
                // csrf = 사용자가 의도하지 않은 요청을 인증된 상태에서 유도 공격 방어 기능
                .csrf(csrf -> csrf.disable())
                // STATELESS = HTTP 인증을 위해 서버 측 세션을 유지하지 않음
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )
                .authorizeHttpRequests((auth ->
                        auth.anyRequest().permitAll())
                );

        return http.build();
    }
}
