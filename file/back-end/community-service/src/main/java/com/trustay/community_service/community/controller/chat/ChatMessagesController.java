package com.trustay.community_service.community.controller.chat;

import com.trustay.community_service.common.exception.BusinessException;
import com.trustay.community_service.common.exception.ErrorCode;
import com.trustay.community_service.community.dto.chat.ChatMessageResponseDTO;
import com.trustay.community_service.community.dto.chat.ChatMessageSendRequestDTO;
import com.trustay.community_service.community.dto.chat.ChatTypingRequestDTO;
import com.trustay.community_service.community.dto.chat.ChatTypingResponseDTO;
import com.trustay.community_service.community.entity.chat.ChatMessages;
import com.trustay.community_service.community.repository.chat.ChatRoomMembersRepository;
import com.trustay.community_service.community.service.chat.ChatMessagesService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.bson.types.ObjectId;
import org.springframework.messaging.handler.annotation.MessageExceptionHandler;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.annotation.SendToUser;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Controller
@RequiredArgsConstructor
@Slf4j
public class ChatMessagesController {

    private final ChatMessagesService chatMessagesService;
    // controller의 routing을 거치지 않고 어디서든 원하는 시점에 특정 목적지로 메시지 전송
    private final SimpMessagingTemplate messagingTemplate;
    private final ChatRoomMembersRepository chatRoomMembersRepository;

    // 변수 추후 DTO 변경 예정
    // chatRoomId 받아오는 path도 추가 예정
    @MessageMapping("/chat.send")
    public void sendMessage(
            @Payload ChatMessageSendRequestDTO dto,
            Principal principal) {

        if (!ObjectId.isValid(dto.getChatRoomId())) {
            throw new BusinessException(ErrorCode.CHAT_ROOM_NOT_FOUND);
        }

        Long memberId = Long.valueOf(principal.getName());

        ChatMessages chatMessage = ChatMessages.builder()
                .chatRoomId(new ObjectId(dto.getChatRoomId()))
                .memberId(memberId)
                .content(dto.getContent())
                .build();

        //  1. 메시지 DB 저장
        ChatMessageResponseDTO savedMessage =
                chatMessagesService.saveMessage(chatMessage);

        // 2. 메시지 구독자 전달
        messagingTemplate.convertAndSend(
                "/topic/chat/"+ savedMessage.getChatRoomId(),
                savedMessage);
    }

    // 채팅 입력 중 상태 전달
    @MessageMapping("/chat.typing")
    public void sendTypingStatus(
            @Payload ChatTypingRequestDTO dto,
            Principal principal
    ) {
        Long memberId = Long.valueOf(principal.getName());

        // ObjectId 형식 검증
        if (!ObjectId.isValid(dto.chatRoomId())) {
            throw new BusinessException(ErrorCode.CHAT_ROOM_NOT_FOUND);
        }

        ObjectId chatRoomId = new ObjectId(dto.chatRoomId());

        // 해당 채팅방에 참여 중인지 검증
        boolean isJoined = chatRoomMembersRepository
                .existsByChatRoomIdAndMemberIdAndLeftAtIsNull(
                        chatRoomId,
                        memberId
                );

        if (!isJoined) {
            throw new BusinessException(
                    ErrorCode.CHAT_ROOM_MEMBER_NOT_FOUND
            );
        }

        ChatTypingResponseDTO response = new ChatTypingResponseDTO(
                dto.chatRoomId(),
                memberId,
                dto.typing()
        );

        messagingTemplate.convertAndSend(
                "/topic/chat/" + dto.chatRoomId() + "/typing",
                response
        );
    }

    @MessageExceptionHandler(BusinessException.class)
    @SendToUser(value = "/queue/errors", broadcast = false)
    public String handleBusinessException(BusinessException ex) {

        log.error("STOMP SEND 예외 핸들러 호출됨: {}", ex.getMessage());
        return ex.getMessage();
    }

}
