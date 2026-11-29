package com.trustay.community_service.common.exception;

import lombok.NonNull;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.Message;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.MessageBuilder;
import org.springframework.util.MimeTypeUtils;
import org.springframework.web.socket.messaging.StompSubProtocolErrorHandler;

import java.nio.charset.StandardCharsets;

@Slf4j
public class StompErrorHandler extends StompSubProtocolErrorHandler {

    @Override
    public Message<byte[]> handleClientMessageProcessingError(
            Message<byte[]> clientMessage,
            @NonNull Throwable ex){

        // STOMP 처리 과정에서 감싸진 실제 예외 찾기
        Throwable cause = ex;

        while(cause != null) {
            if(cause instanceof BusinessException businessException) {

                // BusinessException의 실제 메시지 반환
                String errorMessage = businessException.getMessage();

                StompHeaderAccessor accessor =
                        StompHeaderAccessor.create(
                                StompCommand.ERROR
                        );

                accessor.setMessage(errorMessage);
                accessor.setContentType(
                        MimeTypeUtils.parseMimeType(
                                "text/plain;charset=UTF-8"
                        )
                );

                accessor.setLeaveMutable(true);

                return MessageBuilder.createMessage(
                        errorMessage.getBytes(StandardCharsets.UTF_8),
                        accessor.getMessageHeaders()
                );
            }

            cause = cause.getCause();
        }
        // BusinessException 이외의 오류는 기존 Spring 처리 유지
        return super.handleClientMessageProcessingError(clientMessage, ex);
    }
}
