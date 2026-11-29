package com.trustay.community_service.community.repository.chat;

import com.trustay.community_service.community.entity.chat.ChatRoomMembers;
import com.trustay.community_service.community.enums.chat.ChatRoomMemberRole;
import org.bson.types.ObjectId;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ChatRoomMembersRepository extends MongoRepository<ChatRoomMembers, ObjectId> {

    // 이용자가 참여중인 채팅방 확인
    List<ChatRoomMembers> findByMemberIdAndLeftAtIsNull(Long memberId);

    // 이미 참여한 회원 확인
    boolean existsByChatRoomIdAndMemberIdAndLeftAtIsNull(
          ObjectId ChatRoomId,
          Long memberId
    );

    // 해당 채팅방 이용 정지 기록 확인
    boolean existsByChatRoomIdAndMemberIdAndIsBannedTrue(
            ObjectId chatRoomId,
            Long memberId
    );

    // 퇴장하지 않은 현재 채팅방 참여자 목록
    List<ChatRoomMembers> findByChatRoomIdAndLeftAtIsNull(ObjectId ChatRoomId);

    ChatRoomMembers findByChatRoomIdAndMemberIdAndLeftAtIsNull(
            ObjectId chatRoomId,
            Long memberId
    );

    boolean existsByChatRoomIdAndMemberIdAndRoleAndLeftAtIsNull(
            ObjectId chatRoomId,
            Long memberId,
            ChatRoomMemberRole role
    );

    int countByChatRoomIdAndLeftAtIsNull(ObjectId chatRoomId);

    Boolean existsByEventId(String eventId);

}
