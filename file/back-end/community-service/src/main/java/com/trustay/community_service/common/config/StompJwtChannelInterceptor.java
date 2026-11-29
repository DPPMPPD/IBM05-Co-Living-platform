package com.trustay.community_service.common.config;

import com.trustay.community_service.common.exception.BusinessException;
import com.trustay.community_service.common.exception.ErrorCode;
import com.trustay.community_service.community.repository.chat.ChatRoomMembersRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.bson.types.ObjectId;
import org.jspecify.annotations.NonNull;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.stereotype.Component;

import java.security.Principal;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class StompJwtChannelInterceptor implements ChannelInterceptor {

    private final JwtDecoder jwtDecoder;
    private final ChatRoomMembersRepository chatRoomMembersRepository;

    @Override
    public Message<?> preSend(
            @NonNull Message<?> message,
            @NonNull MessageChannel channel
    ) {
        StompHeaderAccessor accessor =
                MessageHeaderAccessor.getAccessor(
                        message,
                        StompHeaderAccessor.class
                );

        if(accessor == null) return message;

        if (StompCommand.CONNECT.equals(accessor.getCommand())) {

            String authorization = accessor.getFirstNativeHeader("Authorization");

            if (authorization == null || !authorization.startsWith("Bearer ")) {
                throw new BusinessException(ErrorCode.JWT_ACCESS_DENIED);
            }

            String token = authorization.substring(7);

            // JWT 서명 및 만료 검증
            Jwt jwt = jwtDecoder.decode(token);

            // JWT의 subject = 회원 ID
            String memberId = jwt.getSubject();

            if (memberId == null || memberId.isBlank()) {
                throw new BusinessException(ErrorCode.NOT_FOUND_MEMBER);
            }

            // 인증된 회원 정보 설정
            UsernamePasswordAuthenticationToken authentication =
                    new UsernamePasswordAuthenticationToken(
                            memberId,
                            null,
                            List.of()
                    );

            accessor.setUser(authentication);

        }

        // 채팅방 구독 권한 검사
        if (StompCommand.SUBSCRIBE.equals(accessor.getCommand())) {

            Principal principal = accessor.getUser();

            if (principal == null) {
                throw new BusinessException(ErrorCode.NOT_FOUND_MEMBER);
            }

            Long memberId = Long.valueOf(principal.getName());

            String destination = accessor.getDestination();

            if (destination == null) {
                throw new BusinessException(ErrorCode.INVALID_REQUEST);
            }

            if("/user/queue/notifications".equals(destination)
                || "/user/queue/erros".equals(destination)) {

                return message;
            }

            // 채팅방 구독 경로인지 확인
            if (destination.startsWith("/topic/chat/")) {

                String chatRoomIdString =
                        destination.substring("/topic/chat/".length());

                // Typing 채널이면 /typing 제거
                if (chatRoomIdString.endsWith("/typing")) {
                    chatRoomIdString = chatRoomIdString.substring(
                            0,
                            chatRoomIdString.length() - "/typing".length()
                    );
                }

                // 참여자 이벤트 채널이면 /members 제거
                else if (chatRoomIdString.endsWith("/members")) {
                    chatRoomIdString = chatRoomIdString.substring(
                            0,
                            chatRoomIdString.length() - "/members".length()
                    );
                }

                // 채팅방 검증
                if (!ObjectId.isValid(chatRoomIdString)) {
                    throw new BusinessException(ErrorCode.CHAT_ROOM_NOT_FOUND);
                }

                ObjectId chatRoomId = new ObjectId(chatRoomIdString);

                // 채팅창 참여 여부 검사
                boolean isJoined =
                        chatRoomMembersRepository
                                .existsByChatRoomIdAndMemberIdAndLeftAtIsNull(
                                        chatRoomId,
                                        memberId
                                );

                if (!isJoined) {
                    log.warn("채팅방 구독 거부 memberId={}, chatRoomId={}",
                            memberId, chatRoomId);
                    throw new BusinessException(ErrorCode.CHAT_ROOM_MEMBER_NOT_FOUND);
                }

                return message;

            }
            throw new BusinessException(ErrorCode.INVALID_REQUEST);
        }

        // 클라이언트의 브로커 주소 직접 발행 차단
        if (StompCommand.SEND.equals(accessor.getCommand())) {

            Principal principal = accessor.getUser();

            if(principal == null) {
                throw new BusinessException(ErrorCode.JWT_ACCESS_DENIED);
            }

            String destination = accessor.getDestination();

            if (destination == null ||
                    !destination.startsWith("/app/")) {

                log.warn(
                        "허용되지 않은 STOMP 메시지 발행 - destination={}",
                        destination
                );

                throw new BusinessException(ErrorCode.INVALID_REQUEST);
            }
        }
        return message;
    }

}
