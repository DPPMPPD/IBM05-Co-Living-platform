package com.trustay.community_service.community.service.chat;

import com.trustay.community_service.common.exception.BusinessException;
import com.trustay.community_service.common.exception.ErrorCode;
import com.trustay.community_service.common.service.FeignToMemberService;
import com.trustay.community_service.community.dto.chat.*;
import com.trustay.community_service.community.dto.member.MemberInfoResponseDTO;
import com.trustay.community_service.community.dto.notification.ContractNotificationEventDTO;
import com.trustay.community_service.community.entity.chat.ChatMessages;
import com.trustay.community_service.community.entity.chat.ChatRoomMembers;
import com.trustay.community_service.community.entity.chat.ChatRooms;
import com.trustay.community_service.community.enums.chat.ChatMessageStatus;
import com.trustay.community_service.community.enums.chat.ChatRoomMemberRole;
import com.trustay.community_service.community.enums.chat.ChatRoomStatus;
import com.trustay.community_service.community.enums.chat.ChatRoomType;
import com.trustay.community_service.community.enums.contract.ContractStatus;
import com.trustay.community_service.community.repository.chat.ChatMessagesRepository;
import com.trustay.community_service.community.repository.chat.ChatRoomMembersRepository;
import com.trustay.community_service.community.repository.chat.ChatRoomsRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.bson.types.ObjectId;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.ZoneId;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class ChatRoomMemberService {

    private final ChatRoomMembersRepository chatRoomMembersRepository;
    private final ChatRoomsRepository chatRoomsRepository;
    private final ChatMessagesRepository chatMessagesRepository;
    private final FeignToMemberService memberService;
    private final SimpMessagingTemplate messagingTemplate;

    // 채팅방 참여(입주자 전용 그룹 채팅방)
    public ChatRoomMembers joinGroupChatRoom(
            ObjectId chatRoomId,
            Long memberId
    )  {
        log.info("ChatRoomMemberService - joinGroupChatRoom()");

        // 1. 채팅방 조회
        ChatRooms chatRoom = chatRoomsRepository
                .findByIdAndStatus(chatRoomId, ChatRoomStatus.ACTIVE)
                .orElseThrow(() ->
                        new BusinessException(ErrorCode.CHAT_ROOM_NOT_FOUND)
                );

        if(chatRoom.getType() != ChatRoomType.GROUP) {
            throw new IllegalStateException("그룹 채팅방만 참여할 수 있습니다.");
        }

        // 1-2. feign을 통한 buildingId 수집
        MemberInfoResponseDTO memberInfo = memberService.getMemberInfo(memberId);

        // 2. 회원과 채팅방의 건물이 다른 경우
        if (!memberInfo.buildingId().equals(chatRoom.getBuildingId())) {
            throw new BusinessException(ErrorCode.CHAT_ROOM_ACCESS_DEFINED);
        }

        // 3-1. 강제퇴장 여부 확인
        if(chatRoomMembersRepository
                .existsByChatRoomIdAndMemberIdAndIsBannedTrue(chatRoomId, memberId)) {
            throw new BusinessException(ErrorCode.CHAT_ROOM_ACCESS_DEFINED);
        }

        // 3-2. 이미 참여 중인지 확인
        if (chatRoomMembersRepository
                .existsByChatRoomIdAndMemberIdAndLeftAtIsNull(chatRoomId, memberId)) {
            throw new IllegalStateException("이미 참여한 채팅방입니다.");
        }

        // 엔티티 빌드 (role default - MEMBER)
        // 퇴장한 이력이 있는 회원(isBanned=FALSE)일 경우에도 DB 재생성
        ChatRoomMembers chatRoomMember = ChatRoomMembers.builder()
                .chatRoomId(chatRoomId)
                .memberId(memberId)
                .memberName(memberInfo.name())
                .build();

        ChatRoomMembers savedMember =
                chatRoomMembersRepository.save(chatRoomMember);

        publishMemberEvent(
                chatRoomId,
                "JOIN",
                savedMember
        );

        // DB 저장
        return savedMember;

    }

    // 현재 채팅방의 참여자 목록
    public List<ChatMemberResponseDTO> findMembers(
            ObjectId chatRoomId,
            Long memberId) {
        log.info("ChatRoomMemberService - findMembers()");

        // 1. 본인이 현재 채팅방에 참여 중인지 확인
        if (!chatRoomMembersRepository
                .existsByChatRoomIdAndMemberIdAndLeftAtIsNull(
                        chatRoomId, memberId)) {
            throw new IllegalStateException("채팅방 참여자만 조회할 수 있습니다.");
        }

        // 1. 현재 채팅방의 참여자 조회
        List<ChatRoomMembers> chatRoomMembers = chatRoomMembersRepository
                .findByChatRoomIdAndLeftAtIsNull(chatRoomId);

        // 2. 본인 정보 조회 - 리스트 최상단
        List<ChatRoomMembers> result = new ArrayList<>();

        chatRoomMembers.stream()
                .filter(member -> member.getMemberId().equals(memberId))
                .findFirst()
                .ifPresent(result::add);

        // 3. 본인 제외 나머지 참여자 추가
        chatRoomMembers.stream()
                .filter(member -> !member.getMemberId().equals(memberId))
                .forEach(result::add);

        return result.stream()
                .map(member -> ChatMemberResponseDTO.builder()
                        .memberId(member.getMemberId())
                        .memberName(member.getMemberName())
                        .role(member.getRole())
                        .build())
                .toList();
    }

    // [방장 or 관리자] 특정 회원 추방
    public ChatRoomMembers banningMembers(
            ObjectId chatRoomId,
            BanningRequestDTO dto,
            Long memberId,
            String role) {

        log.info("ChatRoomMemberService - banningMembers");

        // 헤더에서 넘어온 role이 ADMIN인지 확인
        boolean isAdmin = "ADMIN".equals(role);

        boolean isOwner = chatRoomMembersRepository.existsByChatRoomIdAndMemberIdAndRoleAndLeftAtIsNull(
                chatRoomId,
                memberId,
                ChatRoomMemberRole.OWNER
        );

        // ADMIN이 아니거나 해당 채팅방 OWNER가 아닐 시 추방 불가
        if (!isAdmin && !isOwner) {
            throw new IllegalStateException("회원 추방 권한이 없습니다.");
        }

        // 본인 추방 방지
        if(memberId.equals(dto.getMemberId())) {
            throw new IllegalStateException("본인을 직접 추방할 수 없습니다.");
        }

        // 1. 현재 채팅방의 특정 회원 조회
        ChatRoomMembers chatRoomMember = chatRoomMembersRepository
                .findByChatRoomIdAndMemberIdAndLeftAtIsNull(
                        chatRoomId,
                        dto.getMemberId()
                );

        // 2. 회원 존재 여부 확인
        if(chatRoomMember == null) {
            throw new BusinessException(ErrorCode.CHAT_ROOM_MEMBER_NOT_FOUND);
        }

        // 2-1. 방장 추방 방지
        if(chatRoomMember.getRole() == ChatRoomMemberRole.OWNER){
            throw new IllegalStateException("방장은 추방할 수 없습니다.");
        }
        // 3. 강제 퇴장 처리
        chatRoomMember.ban();

        ChatRoomMembers savedMember =
                chatRoomMembersRepository.save(chatRoomMember);

        // 퇴장 이벤트 발행
        publishMemberEvent(chatRoomId, "BAN", savedMember);

        // 4. 변경 사항 저장
        return savedMember;
    }

    // 채팅방 나가기(OWNER 일시 다른 특정 멤버에게 OWNER 권한 부여)
    @Transactional
    public ChatRoomMembers leftToChatRoom(
            ObjectId chatRoomId,
            Long memberId,
            NextOwnerRequestDTO dto
    ) {

        log.info("chatRoomMemberService - leftToChatRoom()");

        // 1. 현재 참여 정보 조회
        ChatRoomMembers chatRoomMember = chatRoomMembersRepository
                .findByChatRoomIdAndMemberIdAndLeftAtIsNull(chatRoomId, memberId);

        if(chatRoomMember == null) {
            throw new BusinessException(
                    ErrorCode.CHAT_ROOM_ACCESS_DEFINED
            );
        }

        // 채팅방 조회
        ChatRooms chatRoom = chatRoomsRepository
                .findByIdAndStatus(chatRoomId, ChatRoomStatus.ACTIVE)
                .orElseThrow(() ->
                        new BusinessException(ErrorCode.CHAT_ROOM_NOT_FOUND)
                );

        // 1. 관리자 문의 채팅방(1:1) 퇴장 처리
        if (chatRoom.getType() == ChatRoomType.PRIVATE) {

            chatRoomMember.leftChatRoom();

            ChatRoomMembers savedMember =
                    chatRoomMembersRepository.save(chatRoomMember);

            long remainingMembers = chatRoomMembersRepository
                    .countByChatRoomIdAndLeftAtIsNull(chatRoom.getId());

            if (remainingMembers == 0) {
                chatRoom.closed();
                chatRoomsRepository.save(chatRoom);
            }

            return savedMember;
        }

        // 2. 현재 회원의 역할 확인
        if(chatRoomMember.getRole() == ChatRoomMemberRole.OWNER) {

            if(chatRoom.getType() == ChatRoomType.PUBLIC) {
                throw new BusinessException(ErrorCode.CHAT_ROOM_PUBLIC_OWNER_CANNOT_LEAVE);
            }

            // 2-1. 현재 OWNER를 제외한 참여자 조회
            List<ChatRoomMembers> otherMembers = chatRoomMembersRepository
                    .findByChatRoomIdAndLeftAtIsNull(chatRoomId)
                    .stream()
                    .filter(member -> !member.getMemberId().equals(memberId))
                    .toList();

            // 2-2. 다른 참여자가 없는 경우
            if (otherMembers.isEmpty()) { // 해당 채팅방에 혼자 남아있을 경우

                chatRoom.closed();
                chatRoomsRepository.save(chatRoom);

            } else{
                // 2-3. 새로운 OWNER 지정 여부 확인
                if (dto == null ||
                        dto.getNextOwnerId() == null ||
                        dto.getNextOwnerId().equals(memberId)) {
                    throw new BusinessException(ErrorCode.CHAT_ROOM_OWNER_REQUIRED);
                }

                // 2-4. 지정한 회원이 해당 채팅방에 참여 중인지 확인
                ChatRoomMembers nextOwnerMember = chatRoomMembersRepository
                        .findByChatRoomIdAndMemberIdAndLeftAtIsNull(
                                chatRoomId, dto.getNextOwnerId()
                        );

                if(nextOwnerMember == null) {
                    throw new BusinessException(ErrorCode.CHAT_ROOM_MEMBER_NOT_FOUND);
                }

                if(nextOwnerMember.getRole() == ChatRoomMemberRole.OWNER) {
                    throw new BusinessException(ErrorCode.CHAT_ROOM_MEMBER_ALREADY_OWNER);
                }

                // 2-4 권한 전환
                chatRoomMember.leftChatRoom();
                chatRoomMembersRepository.save(chatRoomMember);

                // 2-5. OWNER 권한 위임
                nextOwnerMember.changeOwner();
                chatRoomMembersRepository.save(nextOwnerMember);

                publishMemberEvent(chatRoomId, "LEAVE", chatRoomMember);
                publishMemberEvent(chatRoomId, "OWNER_CHANGED", nextOwnerMember);

                return chatRoomMember;
            }
        }

        // 3. 기존 회원 퇴장 처리
        chatRoomMember.leftChatRoom();

        ChatRoomMembers savedMember =
                chatRoomMembersRepository.save(chatRoomMember);

        publishMemberEvent(chatRoomId, "LEAVE", savedMember);

        return savedMember;
    }

    // 이용자가 참여중인 채팅방 조회
    public List<JoinedMyChatRoomResponseDTO> findJoinChatRooms(Long memberId) {

        List<JoinedMyChatRoomResponseDTO> dtoList = new ArrayList<>();

        // list가 비어 있어도 해당 dto 반환
        List<ChatRoomMembers> myChatRooms = chatRoomMembersRepository
                .findByMemberIdAndLeftAtIsNull(memberId);

        // 이용자가 참여중인 채팅방 조회 -> list 저장
        myChatRooms.forEach(chatRoomMember -> {

            chatRoomsRepository.findByIdAndStatus(
                            chatRoomMember.getChatRoomId(),
                            ChatRoomStatus.ACTIVE
                    // 해당 채팅방이 존재 할 경우 리스트에 추가
                    ).ifPresent(chatRoom -> {
                        int countMembers = chatRoomMembersRepository
                                .countByChatRoomIdAndLeftAtIsNull(chatRoom.getId());

                        Optional<ChatMessages> lastMessage =
                                chatMessagesRepository
                                        .findFirstByChatRoomIdAndStatusOrderBySentAtDesc(
                                                chatRoom.getId(),
                                                ChatMessageStatus.ACTIVE
                                        );

                        // 마지막으로 읽은 시각
                        Instant readSince = chatRoomMember.getLastReadAt();

                        ChatRoomMemberRole role = chatRoomMember.getRole();

                        // 아직 읽은 기록이 없다면 채팅방 참여 시각을 기준으로 계산
                        if(readSince == null) {
                            readSince = chatRoomMember.getJoinedAt()
                                    .atZone(ZoneId.of("Asia/Seoul"))
                                    .toInstant();
                        }

                        long unreadCount = chatMessagesRepository
                                .countByChatRoomIdAndMemberIdNotAndStatusAndSentAtGreaterThan(
                                        chatRoom.getId(),
                                        memberId,
                                        ChatMessageStatus.ACTIVE,
                                        readSince
                                );

                        JoinedMyChatRoomResponseDTO dto = JoinedMyChatRoomResponseDTO.builder()
                                .id(chatRoom.getId().toHexString())
                                .name(chatRoom.getName())
                                .type(chatRoom.getType())
                                .countMembers(countMembers)
                                .role(role)
                                .lastMessage(
                                        lastMessage.map(ChatMessages::getContent)
                                                .orElse(null)
                                )
                                .lastMessageAt(
                                        lastMessage.map(ChatMessages::getSentAt)
                                                .orElse(null)
                                )
                                .unreadCount(unreadCount)
                                .build();

                        dtoList.add(dto);
                    });
        });

        // 최근 메시지가 있는 채팅방을 상단으로 정렬
        dtoList.sort(
                Comparator.comparing(
                        JoinedMyChatRoomResponseDTO::getLastMessageAt,
                        Comparator.nullsLast(Comparator.reverseOrder())
                )
        );
        return dtoList;
    }


    // PUBLIC type의 채팅방 즉 건물 공용 채팅방 자동 참여 및 자동 퇴장 Kafka(계약 체결시)
    public void handlePublicChat(ContractNotificationEventDTO dto) {

        if (dto.eventId() == null || dto.eventId().isBlank()) {
            throw new IllegalArgumentException("Kafka eventId는 필수입니다.");
        }

        // idempotency - 멱등성
        if (chatRoomMembersRepository.existsByEventId(dto.eventId())) {
            log.info("이미 처리한 Kafka 이벤트: {}", dto.eventId());
            return;
        }

        // 계약 신청 및 관리자 확인시 => 종료
        if(dto.status() == ContractStatus.APPLIED ||
                dto.status() == ContractStatus.REVIEWING) {
            return;
        }

        // 1. 해당 건물 공용 채팅방 조회
        ChatRooms chatRooms = chatRoomsRepository
                .findFirstByBuildingIdAndTypeAndStatus(
                        dto.buildingId(),
                        ChatRoomType.PUBLIC,
                        ChatRoomStatus.ACTIVE)
                .orElseThrow(() -> new BusinessException(ErrorCode.CHAT_ROOM_NOT_FOUND));

        // 2. 해당 채팅방에 이미 존재하는지 검증
        ChatRoomMembers chatRoomMember = chatRoomMembersRepository
                .findByChatRoomIdAndMemberIdAndLeftAtIsNull(
                        chatRooms.getId(),
                        dto.memberId()
                );

        // 계약 체결 상태 일시 -> 채팅방 자동 참여 + 이미 참여중인 회원인지 검증
        if(dto.status() == ContractStatus.ACTIVE) {
            if(chatRoomMember != null) {
                log.info("이미 공용 채팅방에 참여 중인 회원입니다. memberId={}", dto.memberId());
                return;
            }

            //Feign을 통한 member 이름 조회
            String memberName = memberService.getMemberInfoWithRetry(dto.memberId()).name();

            ChatRoomMembers saveChatRoomMember = ChatRoomMembers.builder()
                    .chatRoomId(chatRooms.getId())
                    .memberName(memberName)
                    .memberId(dto.memberId())
                    .eventId(dto.eventId())
                    .build();

            chatRoomMembersRepository.save(saveChatRoomMember);

        } else {
            if(chatRoomMember == null) {
                log.info("해당 회원이 공용 채팅방에 조회되지 않습니다. memberId={}", dto.memberId());
                return;
            }
            // 채팅방 나가기
            chatRoomMember.leftChatRoom();

            chatRoomMembersRepository.save(chatRoomMember);
        }
    }

    private void publishMemberEvent(
            ObjectId chatRoomId,
            String type,
            ChatRoomMembers member
    ) {
        ChatMemberEventDTO event = new ChatMemberEventDTO(
                type,
                chatRoomId.toHexString(),
                member.getMemberId(),
                member.getMemberName()
        );

        messagingTemplate.convertAndSend(
                "/topic/chat/" + chatRoomId.toHexString() + "/members",
                event
        );
    }
}
