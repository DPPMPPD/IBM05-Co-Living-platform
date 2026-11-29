package com.trustay.community_service.community.controller.chat;

import com.trustay.community_service.community.dto.chat.ChatMessageResponseDTO;
import com.trustay.community_service.community.entity.chat.ChatMessages;
import com.trustay.community_service.community.service.chat.ChatMessagesService;
import com.trustay.community_service.community.service.chat.ChatRoomMemberService;
import lombok.RequiredArgsConstructor;
import org.bson.types.ObjectId;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Objects;

@RestController
@RequestMapping("/api/community")
@RequiredArgsConstructor
public class ChatMessagesApiController {

    private final ChatMessagesService chatMessageService;
    private final ChatRoomMemberService chatRoomMemberService;

    // 특정 채팅방 활성 메시지 조회
    @GetMapping("/chat-rooms/messages")
    public ResponseEntity<List<ChatMessageResponseDTO>> getActiveMessages(
            @RequestParam String chatRoomId,
            @RequestHeader("X-MEMBER-ID") Long memberId
    ) {
        ObjectId roomId = new ObjectId(chatRoomId);

        // 1. 활성 메시지 조회

        return ResponseEntity.ok(chatMessageService
                .getActiveMessages(
                roomId,
                memberId
        ));
    }

    // 채팅 메시지 읽음 처리(채팅방이 열려있을시)
    @PatchMapping("/chat-rooms/messages/read")
    public ResponseEntity<Void> readMessages(
            @RequestHeader("X-MEMBER-ID") Long memberId,
            @RequestParam String chatRoomId,
            @RequestParam String messageId
    ) {
        chatMessageService.readMessages(
                new ObjectId(chatRoomId),
                memberId,
                new ObjectId(messageId)
        );

        return ResponseEntity.ok().build();
    }


    // 메시지 삭제 => 단 본인이 발송한 메시지만 삭제 가능하게 구현할 것
    @DeleteMapping("/messages/delete")
    public void deleteMessage(
            @RequestParam String messageId,
            @RequestHeader("X-MEMBER-ID") Long requestMemberId
    ) throws IllegalAccessException {
        chatMessageService.deleteMessage(
                new ObjectId(messageId),
                requestMemberId
        );
    }


}
