package com.trustay.community_service.community.controller.chat;

import com.trustay.community_service.community.dto.chat.*;
import com.trustay.community_service.community.entity.chat.ChatRoomMembers;
import com.trustay.community_service.community.service.chat.ChatRoomMemberService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.bson.types.ObjectId;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequestMapping("/api/community")
@RequiredArgsConstructor
@RestController
public class ChatRoomMembersController {

    private final ChatRoomMemberService chatRoomMemberService;

    // 채팅방 참여(입주자 전용 그룹 채팅방)
    // RequestParam 형식인지 PathVariable 인지 확인해야함
    @PostMapping("/join/groupChat")
    public ResponseEntity<ChatRoomMembers> joinGroupChatRoom(
            @RequestParam ObjectId chatRoomId,
            @RequestHeader("X-MEMBER-ID") Long memberId
    ) {

        ChatRoomMembers chatRoomMember =
                chatRoomMemberService.joinGroupChatRoom(
                        chatRoomId,
                        memberId
                );

        return ResponseEntity.status(HttpStatus.CREATED).body(chatRoomMember);

    }

    // 내가 참여중인 채팅방 목록
    @GetMapping("/chat-rooms")
    public ResponseEntity<List<JoinedMyChatRoomResponseDTO>> findJoinChatRooms(
            @RequestHeader("X-MEMBER-ID") Long memberId
    ) {
        List<JoinedMyChatRoomResponseDTO> chatRoomMembers =
                chatRoomMemberService.findJoinChatRooms(memberId);

        return ResponseEntity.ok(chatRoomMembers);
    }

    // 현재 채팅방 참여자 목록
    @GetMapping("/member/list")
    public ResponseEntity<?> findMembers(
            @RequestParam ObjectId chatRoomId,
            @RequestHeader("X-MEMBER-ID") Long memberId
    ) {
        List<ChatMemberResponseDTO> chatRoomMembers =
                chatRoomMemberService.findMembers(
                        chatRoomId,
                        memberId
                );

        return ResponseEntity.ok(chatRoomMembers);
    }

    // [방장 or 관리자] 특정 회원 추방
    @DeleteMapping("/member/banning")
    public ResponseEntity<ChatRoomMembers> banningMembers(
            @RequestHeader("X-MEMBER-ID") Long memberId,
            @RequestHeader("X-MEMBER-ROLE") String role,
            @RequestParam ObjectId chatRoomId,
            @Valid @RequestBody BanningRequestDTO dto
            ) {

        ChatRoomMembers chatRoomMember =
                chatRoomMemberService.banningMembers(
                        chatRoomId,
                        dto,
                        memberId,
                        role
                );

        return ResponseEntity.ok(chatRoomMember);
    }

    // 채팅방 퇴장
    @DeleteMapping("/chat/exit")
    public ResponseEntity<ChatRoomMembers> exitChatRoom(
            @RequestHeader("X-MEMBER-ID") Long memberId,
            @RequestParam ObjectId chatRoomId,
            @RequestBody(required = false) NextOwnerRequestDTO dto
            ) {

        ChatRoomMembers chatRoomMember =
                chatRoomMemberService.leftToChatRoom(
                        chatRoomId,
                        memberId,
                        dto
                );

        return  ResponseEntity.ok(chatRoomMember);
    }

}
