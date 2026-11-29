package com.trustay.community_service.community.repository.chat;

import com.trustay.community_service.community.entity.chat.ChatRooms;
import com.trustay.community_service.community.enums.chat.ChatRoomStatus;
import com.trustay.community_service.community.enums.chat.ChatRoomType;
import org.bson.types.ObjectId;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ChatRoomsRepository extends MongoRepository<ChatRooms, ObjectId> {

    // 건물 공용 채팅방 조회
    Optional<ChatRooms> findFirstByBuildingIdAndTypeAndStatus(
            Long buildingId,
            ChatRoomType type,
            ChatRoomStatus status
    );

    // GROUP 채팅방 전체 조회
    List<ChatRooms> findByBuildingIdAndTypeAndStatus(
            Long buildingId,
            ChatRoomType type,
            ChatRoomStatus status
    );

    Optional<ChatRooms> findByIdAndStatus(
            ObjectId id,
            ChatRoomStatus status
    );

    Optional<ChatRooms> findByCreatedByAndTypeAndStatus(
            Long memberId,
            ChatRoomType type,
            ChatRoomStatus status
    );

    // public 채팅방 존재 여부
    boolean existsByBuildingIdAndTypeAndStatus(
            Long buildingId,
            ChatRoomType type,
            ChatRoomStatus status
    );

}
