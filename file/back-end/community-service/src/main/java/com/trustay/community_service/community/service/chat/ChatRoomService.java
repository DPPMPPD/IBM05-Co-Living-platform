package com.trustay.community_service.community.service.chat;

import com.trustay.community_service.common.exception.BusinessException;
import com.trustay.community_service.common.exception.ErrorCode;
import com.trustay.community_service.common.service.FeignToMemberService;
import com.trustay.community_service.community.dto.chat.CreateGroupChatDTO;
import com.trustay.community_service.community.dto.chat.CreatePublicChatDTO;
import com.trustay.community_service.community.dto.chat.GroupChatResponseDTO;
import com.trustay.community_service.community.dto.chat.UpdateNameDTO;
import com.trustay.community_service.community.dto.member.MemberInfoResponseDTO;
import com.trustay.community_service.community.entity.chat.ChatRoomMembers;
import com.trustay.community_service.community.entity.chat.ChatRooms;
import com.trustay.community_service.community.enums.chat.ChatRoomMemberRole;
import com.trustay.community_service.community.enums.chat.ChatRoomStatus;
import com.trustay.community_service.community.enums.chat.ChatRoomType;
import com.trustay.community_service.community.repository.chat.ChatRoomMembersRepository;
import com.trustay.community_service.community.repository.chat.ChatRoomsRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.bson.types.ObjectId;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ChatRoomService {

    private final ChatRoomsRepository chatRoomsRepository;
    private final ChatRoomMembersRepository chatRoomMembersRepository;
    private final FeignToMemberService memberService;
    private final SimpMessagingTemplate messagingTemplate;
    private static final Long ADMIN_MEMBER_ID = 1L;


    // 일반유저 - 채팅방 개설 type: GROUP
    @Transactional
    public ChatRooms createGroupRoom(
            Long memberId,
            CreateGroupChatDTO dto
    ) {
        log.info("ChatRoomService - createGroupRoom");

        // 0. feign을 통해 member를 조회하여 buildingId 및 멤버명 수집
        MemberInfoResponseDTO memberInfo = memberService.getMemberInfo(memberId);

        // 1. 채팅방 생성
        ChatRooms chatRoom = ChatRooms.builder()
                .name(dto.getTitle())
                .description(dto.getDescription())
                .buildingId(memberInfo.buildingId())
                .createdBy(memberId)
                .build();

        // 2. 채팅방 DB 저장
        ChatRooms saveChatRoom = chatRoomsRepository.save(chatRoom);

        // 3. 채팅방 생성자 참여자로 등록
        ChatRoomMembers chatRoomMember = ChatRoomMembers.builder()
                .chatRoomId(saveChatRoom.getId())
                .memberId(memberId)
                .memberName(memberInfo.name())
                .role(ChatRoomMemberRole.OWNER)
                .build();

        chatRoomMembersRepository.save(chatRoomMember);

        return saveChatRoom;

    }

    // 본인 건물의 채팅방만 조회가능 - 이용자가 이미 참여중인 채팅방은 명단에서 제외
    public List<GroupChatResponseDTO> getGroupChatRooms(Long memberId){
        log.info("본인 건물의 채팅방 조회");

        Long buildingId = memberService.getBuildingId(memberId);

        List<ChatRooms> chatRooms =
                chatRoomsRepository.findByBuildingIdAndTypeAndStatus(
                        buildingId,
                        ChatRoomType.GROUP,
                        ChatRoomStatus.ACTIVE
                );

        // 요청한 이용자가 이미 참여중인 채팅방 조회
        List<ChatRoomMembers> joinedRooms =
                chatRoomMembersRepository.findByMemberIdAndLeftAtIsNull(memberId);

        // 참여중인 채팅방ID 목록 추출
        Set<ObjectId> joinedRoomIds = joinedRooms.stream()
                .map(ChatRoomMembers::getChatRoomId)
                .collect(Collectors.toSet());

        return chatRooms.stream()
                .filter(room -> !joinedRoomIds.contains(room.getId()))
                .map(room -> GroupChatResponseDTO.builder()
                        .id(room.getId().toHexString())
                        .name(room.getName())
                        .description(room.getDescription())
                        .createdAt(room.getCreatedAt())
                        .memberCount(Math.toIntExact(
                                chatRoomMembersRepository
                                        .countByChatRoomIdAndLeftAtIsNull(room.getId())
                        ))
                        .build()
                )
                .toList();
    }

    @Transactional
    // 관리자에게 문의하기 채팅방
    public ChatRooms createPrivateRoom(Long memberId) {

        if (ADMIN_MEMBER_ID.equals(memberId)) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST);
        }

        log.info("관리자에게 문의하기 - 채팅방 개설");

        // 기존 문의 채팅방 조회
        Optional<ChatRooms> existingRoom =
                chatRoomsRepository
                        .findByCreatedByAndTypeAndStatus(
                                memberId,
                                ChatRoomType.PRIVATE,
                                ChatRoomStatus.ACTIVE
                        );

        // 기존 채팅방이 있다면 재사용
        if (existingRoom.isPresent()) {
            return existingRoom.get();
        }

        MemberInfoResponseDTO memberInfo = memberService.getMemberInfo(memberId);

        String name = memberInfo.name() + "님 관리자 문의";

        ChatRooms chatRoom = ChatRooms.builder()
                .name(name)
                .type(ChatRoomType.PRIVATE)
                .buildingId(memberInfo.buildingId())
                .createdBy(memberId)
                .build();

        ChatRooms saveChatRoom = chatRoomsRepository.save(chatRoom);

        // 3. 채팅방 생성자 참여자로 등록
        ChatRoomMembers chatRoomMember = ChatRoomMembers.builder()
                .chatRoomId(saveChatRoom.getId())
                .memberId(memberId)
                .memberName(memberInfo.name())
                .role(ChatRoomMemberRole.OWNER)
                .build();

        chatRoomMembersRepository.save(chatRoomMember);

        // 4. 관리자 자동 참여
        ChatRoomMembers admin = ChatRoomMembers.builder()
                .chatRoomId(saveChatRoom.getId())
                .memberId(ADMIN_MEMBER_ID)
                .memberName("관리자")
                .role(ChatRoomMemberRole.MEMBER)
                .build();

        chatRoomMembersRepository.save(admin);

        return saveChatRoom;
    }

    // 채팅방 이름 수정
    public ChatRooms updateRoomName(
            Long memberId,
            ObjectId chatRoomId,
            UpdateNameDTO dto
    ) {

        // 1. 해당 요청을 한 회원이 해당 방의 OWNER인지 확인
        ChatRoomMembers chatRoomMember = chatRoomMembersRepository
                .findByChatRoomIdAndMemberIdAndLeftAtIsNull(
                        chatRoomId,
                        memberId
                );

        if(chatRoomMember == null ||
                chatRoomMember.getRole() != ChatRoomMemberRole.OWNER) {
            throw new IllegalStateException("채팅방의 이름을 변경할 권한이 없습니다.");
        }

        // 2. 채팅방 조회
        ChatRooms chatRoom =
                chatRoomsRepository.findByIdAndStatus(
                        chatRoomId,
                        ChatRoomStatus.ACTIVE
                ).orElseThrow(() ->
                        new IllegalStateException("존재하지 않는 채팅방입니다."));

        // 2-1 관리자 문의 하기 채팅방은 이름변경 불가
        if(chatRoom.getType() == ChatRoomType.PRIVATE) {
            throw new IllegalStateException("해당 채팅방은 이름 변경이 불가합니다.");
        }

        // 3. 채팅방 이름 수정
        chatRoom.updateName(dto.getName());

        ChatRooms savedChatRoom = chatRoomsRepository.save(chatRoom);

        Object event = Map.of(
                "type", "ROOM_NAME_CHANGED",
                "chatRoomId", chatRoomId.toHexString(),
                "name", savedChatRoom.getName()
        );

        // 채팅방 이름 변경 이벤트 발행
        messagingTemplate.convertAndSend(
                "/topic/chat/" + chatRoomId.toHexString() + "/members",
                event
        );

        return savedChatRoom;

    }

    @Transactional
    // 공용 채팅방 개설
    public void createPublicRoom(
            Long buildingId,
            String buildingName
    ) {
        ChatRooms chatRoom = ChatRooms.builder()
                .name(buildingName + " 공용 채팅방")
                .type(ChatRoomType.PUBLIC)
                .buildingId(buildingId)
                .createdBy(ADMIN_MEMBER_ID)
                .description("TRUSTAY" + " - " + buildingName + " 공용 채팅방입니다.")
                .build();

        chatRoomsRepository.save(chatRoom);

        // 관리자 자동참여
        ChatRoomMembers chatRoomMember = ChatRoomMembers.builder()
                .chatRoomId(chatRoom.getId())
                .memberId(ADMIN_MEMBER_ID)
                .memberName("관리자")
                .role(ChatRoomMemberRole.OWNER)
                .build();

        chatRoomMembersRepository.save(chatRoomMember);


    }

    @Transactional
    // 건물별 PUBLIC 채팅방 초기화
    public void initializePublicChatRoom(
            Long buildingId,
            String buildingName
    ) {
        boolean exists =
                chatRoomsRepository.existsByBuildingIdAndTypeAndStatus(
                        buildingId,
                        ChatRoomType.PUBLIC,
                        ChatRoomStatus.ACTIVE
                );

        if (exists) {
            log.info("PUBLIC 채팅방 이미 존재: buildingId={}", buildingId);
            return;
        }

        log.info("PUBLIC 채팅방 자동 생성: buildingId={}", buildingId);

        createPublicRoom(
                buildingId,
                buildingName
        );
    }
}
