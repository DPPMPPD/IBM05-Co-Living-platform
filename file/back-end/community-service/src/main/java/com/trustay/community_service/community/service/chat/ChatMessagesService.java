package com.trustay.community_service.community.service.chat;

import com.trustay.community_service.common.exception.BusinessException;
import com.trustay.community_service.common.exception.ErrorCode;
import com.trustay.community_service.common.service.FeignToMemberService;
import com.trustay.community_service.community.dto.MessageDeletedEvent;
import com.trustay.community_service.community.dto.chat.ChatMessageResponseDTO;
import com.trustay.community_service.community.dto.member.MemberInfoResponseDTO;
import com.trustay.community_service.community.entity.chat.ChatMessages;
import com.trustay.community_service.community.entity.chat.ChatRoomMembers;
import com.trustay.community_service.community.enums.chat.ChatMessageStatus;
import com.trustay.community_service.community.repository.chat.ChatMessagesRepository;
import com.trustay.community_service.community.repository.chat.ChatRoomMembersRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.bson.types.ObjectId;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ChatMessagesService {

    private final ChatMessagesRepository chatMessagesRepository;
    private final ChatRoomMembersRepository chatRoomMembersRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final FeignToMemberService memberService;

    // 채팅 메시지 저장 - dto 반환
    public ChatMessageResponseDTO saveMessage(ChatMessages chatMessage) {

        boolean isJoined = chatRoomMembersRepository
                .existsByChatRoomIdAndMemberIdAndLeftAtIsNull(
                        chatMessage.getChatRoomId(),
                        chatMessage.getMemberId()
                );

        if(!isJoined) {
            throw new BusinessException(ErrorCode.CHAT_ROOM_MEMBER_NOT_FOUND);
        }

        // feign을 통해 멤버 이름 수집
        MemberInfoResponseDTO memberInfo = memberService.getMemberInfo(chatMessage.getMemberId());

        chatMessagesRepository.save(chatMessage);

        return ChatMessageResponseDTO.builder()
                .id(chatMessage.getId().toHexString())
                .chatRoomId(chatMessage.getChatRoomId().toHexString())
                .memberId(chatMessage.getMemberId())
                .memberName(memberInfo.name())
                .content(chatMessage.getContent())
                .status(chatMessage.getStatus())
                .sentAt(chatMessage.getSentAt())
                .build();
    }

    // 특정 채팅방 활성화된 메시지 조회
    public List<ChatMessageResponseDTO> getActiveMessages(
            ObjectId chatRoomId,
            Long memberId){

        log.info("활성화된 메시지 조회");

        ChatRoomMembers chatRoomMember = chatRoomMembersRepository
                .findByChatRoomIdAndMemberIdAndLeftAtIsNull(
                        chatRoomId,
                        memberId
                );

        if(chatRoomMember == null) {
            throw new BusinessException(ErrorCode.CHAT_ROOM_MEMBER_NOT_FOUND);
        }

        // 활성 메시지 최신순 조회
        List<ChatMessages> chatMessages = chatMessagesRepository
                .findByChatRoomIdAndStatusOrderBySentAtDesc(
                chatRoomId,
                ChatMessageStatus.ACTIVE
        );

        // 해당 채팅방에 참여한 모든 멤버 조회
        List<ChatRoomMembers> chatRoomMembersList = chatRoomMembersRepository
                .findByChatRoomIdAndLeftAtIsNull(chatRoomId);

        // memberId를 key, memberName을 value로 변환
        Map<Long, String> memberNameMap = chatRoomMembersList.stream()
                .collect(Collectors.toMap(
                        ChatRoomMembers::getMemberId,
                        ChatRoomMembers::getMemberName,
                        (existing, replacement) -> replacement
                ));

        return chatMessages.stream()
                .map(message -> {

                    // 퇴장한 회원일시 이름을 알 수 없음으로 표시
                    String memberName = memberNameMap.getOrDefault(
                            message.getMemberId(),
                            "알 수 없음"
                    );

                    return ChatMessageResponseDTO.builder()
                            .id(message.getId().toHexString())
                            .chatRoomId(message.getChatRoomId().toHexString())
                            .memberId(message.getMemberId())
                            .memberName(memberName)
                            .content(message.getContent())
                            .status(message.getStatus())
                            .sentAt(message.getSentAt())
                            .build();
                })
                .toList();
    }

    // 이용자 메시지 삭제
    // 추후 메시지 삭제 권한 확인 추가 예정
    public void deleteMessage(ObjectId messageId, Long requestMemberId) throws IllegalAccessException {
        log.info("메시지 삭제 요청");
        ChatMessages chatMessage = chatMessagesRepository
                .findByIdAndStatus(messageId, ChatMessageStatus.ACTIVE)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "삭제할 메시지가 존재하지 않거나 이미 삭제되었습니다."
                        )
                );

        // 삭제 요청이 메시지 작성자인지 확인
        if(!chatMessage.getMemberId().equals(requestMemberId)) {
            throw new IllegalAccessException(
                    "본인이 작성한 메시지만 삭제할 수 있습니다."
            );
        }

        chatMessage.delete();

        chatMessagesRepository.save(chatMessage);

        // 삭제 됨에 따라 실시간으로 이용자들에게 해당 상태 반영
        MessageDeletedEvent event = MessageDeletedEvent.builder()
                .type("MESSAGE_DELETED")
                .chatMessageId(chatMessage.getId())
                .chatRoomId(chatMessage.getChatRoomId())
                .build();

        // 구독자들에게 실시간 삭제 이벤트 전달
        messagingTemplate.convertAndSend(
                "/topic/chat/" + chatMessage.getChatRoomId(),
                event
        );

        log.info("ChatMessageService - deleteMessage() : {}", messageId);
    }

    // 메시지 읽음 시간 갱신
    public void readMessages(ObjectId chatRoomId, Long memberId, ObjectId messageId) {

        // 해당 채팅방의 멤버 여부 검증
        ChatRoomMembers chatRoomMember =
                chatRoomMembersRepository.findByChatRoomIdAndMemberIdAndLeftAtIsNull(chatRoomId,memberId);

        if(chatRoomMember == null) {
            throw new BusinessException(ErrorCode.CHAT_ROOM_MEMBER_NOT_FOUND);
        }

        // 채팅의 채팅방 여부 검증
        ChatMessages chatMessage =
                chatMessagesRepository.findById(messageId)
                        .orElseThrow(() -> new BusinessException(ErrorCode.CHAT_MESSAGE_EMPTY));

        if(!chatRoomId.equals(chatMessage.getChatRoomId())) {
            throw new BusinessException(ErrorCode.CHAT_MESSAGE_NOT_MATCH_ROOM);
        }

        // 채팅 전송시간 => 이용자의 마지막 메시지 읽음 시간 갱신
        if(chatRoomMember.readMessage(chatMessage.getSentAt())) {
            chatRoomMembersRepository.save(chatRoomMember);

        }
    }
}
