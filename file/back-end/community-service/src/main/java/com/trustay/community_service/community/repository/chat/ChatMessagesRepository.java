package com.trustay.community_service.community.repository.chat;

import com.trustay.community_service.community.entity.chat.ChatMessages;
import com.trustay.community_service.community.enums.chat.ChatMessageStatus;
import org.bson.types.ObjectId;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface ChatMessagesRepository extends MongoRepository<ChatMessages, ObjectId> {

    // 특정 채팅방 메시지 조회
    List<ChatMessages> findByChatRoomIdAndStatusOrderBySentAtDesc(
            ObjectId chatRoomId,
            ChatMessageStatus status
    );

    // 채팅 상태 변경 -> DELETED(soft delete)
    Optional<ChatMessages> findByIdAndStatus(
            ObjectId id,
            ChatMessageStatus status
    );

    // 해당 채팅방의 최근 메시지
    Optional<ChatMessages> findFirstByChatRoomIdAndStatusOrderBySentAtDesc(
            ObjectId chatRoomId,
            ChatMessageStatus status
    );

    // 마지막 읽은 시각 이후 다른 회원이 보낸 메시지 개수
    long countByChatRoomIdAndMemberIdNotAndStatusAndSentAtGreaterThan(
            ObjectId chatRoomId,
            Long memberId,
            ChatMessageStatus status,
            Instant readSince
    );

}
