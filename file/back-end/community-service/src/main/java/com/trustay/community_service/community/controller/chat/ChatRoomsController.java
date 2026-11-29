package com.trustay.community_service.community.controller.chat;

import com.trustay.community_service.community.dto.chat.*;
import com.trustay.community_service.community.entity.chat.ChatRooms;
import com.trustay.community_service.community.service.chat.ChatRoomService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.bson.types.ObjectId;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequestMapping("/api/community/chat-rooms")
@RequiredArgsConstructor
@RestController
public class ChatRoomsController {

    private final ChatRoomService chatRoomService;

    // 참여 가능한 그룹 채팅방 목록 조회(이미 참여중인 채팅방은 서비스단에서 제외)
    @GetMapping("/group")
    public ResponseEntity<?> getGroupChatRooms(
            @RequestHeader("X-MEMBER-ID") Long memberId
    ) {
        List<GroupChatResponseDTO> chatRooms =
                chatRoomService.getGroupChatRooms(memberId);

        return  ResponseEntity.ok(chatRooms);
    }

    // 사용자(그룹) 채팅방 개설
    @PostMapping("/create/group")
    public ResponseEntity<?> createGroupChatRoom(
            @RequestHeader("X-MEMBER-ID") Long memberId,
            @Valid @RequestBody CreateGroupChatDTO dto
    ){

        ChatRooms chatRoom =
                chatRoomService.createGroupRoom(
                        memberId,
                        dto
                );

        return  ResponseEntity.status(HttpStatus.CREATED).body(chatRoom);
    }

    // 관리자 문의하기 - 채팅방 개설 - type private
    @PostMapping("/create/private")
    public ResponseEntity<?> createPrivateChatRoom(
            @RequestHeader("X-MEMBER-ID") Long memberId
    ) {
        ChatRooms chatRoom =
                chatRoomService.createPrivateRoom(memberId);

        PrivateChatRoomResponseDTO response =
                new PrivateChatRoomResponseDTO(
                        chatRoom.getId().toHexString(),
                        chatRoom.getName(),
                        chatRoom.getType()
                );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // 채팅방 이름 변경
    @PutMapping("/update/name")
    public ResponseEntity<?> updateChatRoomName(
            @RequestHeader("X-MEMBER-ID") Long memberId,
            @RequestParam ObjectId chatRoomId,
            @Valid @RequestBody UpdateNameDTO dto
    ) {

        ChatRooms chatRoom =
                chatRoomService.updateRoomName(
                        memberId,
                        chatRoomId,
                        dto
        );

        return ResponseEntity.ok(chatRoom);
    }

}
